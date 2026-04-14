import { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const PARTICLE_COUNT = 10000;

const createTextPoints = (text: string, count: number) => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Float32Array(count * 3);

  canvas.width = 512;
  canvas.height = 512;
  ctx.fillStyle = 'white';
  ctx.font = 'bold 140px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 256);

  const imageData = ctx.getImageData(0, 0, 512, 512);
  const points: [number, number][] = [];
  for (let y = 0; y < 512; y += 1) {
    for (let x = 0; x < 512; x += 1) {
      if (imageData.data[(y * 512 + x) * 4 + 3] > 128) {
        points.push([(x - 256) / 100, (256 - y) / 100]);
      }
    }
  }

  const result = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = points[i % points.length];
    result[i * 3] = p[0] + (Math.random() - 0.5) * 0.05;
    result[i * 3 + 1] = p[1] + (Math.random() - 0.5) * 0.05;
    result[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
  }
  return result;
};

  const createTreePoints = (count: number) => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const colorPalette = [
        new THREE.Color('#ff0000'), // Red
        new THREE.Color('#ffd700'), // Gold
        new THREE.Color('#00ff00'), // Green
        new THREE.Color('#00ffff'), // Cyan
        new THREE.Color('#ff00ff'), // Magenta
        new THREE.Color('#ffffff'), // White
    ];

    for (let i = 0; i < count; i++) {
      const h = Math.random(); // height 0 to 1
      const layers = 7;
      const layer = Math.floor(h * layers);
      const layerProgress = (h * layers) % 1;

      // Better tree shape - more triangular
      const baseRadius = 2.0 * (1 - h * 0.8);
      const radius = baseRadius * (0.3 + 0.7 * layerProgress);
      const angle = Math.random() * Math.PI * 2;

      const isOrnament = Math.random() < 0.25; // 25% ornaments

      if (isOrnament) {
         positions[i * 3] = Math.cos(angle) * (radius + 0.2);
         positions[i * 3 + 1] = h * 4.0 - 2.0;
         positions[i * 3 + 2] = Math.sin(angle) * (radius + 0.2);

         // Random ornament color
         const col = colorPalette[Math.floor(Math.random() * colorPalette.length)];
         colors[i * 3] = col.r;
         colors[i * 3 + 1] = col.g;
         colors[i * 3 + 2] = col.b;
      } else {
         positions[i * 3] = Math.cos(angle) * radius;
         positions[i * 3 + 1] = h * 4.0 - 2.0;
         positions[i * 3 + 2] = Math.sin(angle) * radius;

         // Tree color (variations of green/white)
         const mix = Math.random();
         const col = new THREE.Color().lerpColors(
             new THREE.Color('#aaffcc'), 
             new THREE.Color('#00ff88'), 
             mix
         );
         colors[i * 3] = col.r;
         colors[i * 3 + 1] = col.g;
         colors[i * 3 + 2] = col.b;
      }

      // Star at top
      if (i > count * 0.985) {
          const starAngle = Math.random() * Math.PI * 2;
          const starRadius = Math.random() * 0.4;
          positions[i * 3] = Math.cos(starAngle) * starRadius;
          positions[i * 3 + 1] = 2.1 + (Math.random() - 0.5) * 0.4;
          positions[i * 3 + 2] = Math.sin(starAngle) * starRadius;

          colors[i * 3] = 1; // Gold/Yellow
          colors[i * 3 + 1] = 0.95;
          colors[i * 3 + 2] = 0.3;
      }
    }
    return { positions, colors };
  };

export const Particles = ({ isExploded, customImage }: {
  isExploded: boolean,
  customImage: string | null
}) => {
  const pointsRef = useRef<THREE.Points>(null!);
  const [morphTarget, setMorphTarget] = useState<'trae' | 'tree' | 'custom'>('trae');

  const traePoints = useMemo(() => createTextPoints('TRAE', PARTICLE_COUNT), []);
  const treeData = useMemo(() => createTreePoints(PARTICLE_COUNT), []);
  const presetImagePoints = useMemo(() => {
    // We will generate a simple "Heart" shape as a preset "Warm Image"
    // Since loading an external image might be tricky without a URL, let's procedurally generate a heart shape.
    const count = PARTICLE_COUNT;
    const positions = new Float32Array(count * 3);
    for(let i=0; i<count; i++) {
        const t = Math.random() * Math.PI * 2;
        // Heart formula
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);

        // Scale down
        const scale = 0.15;
        // Add some random volume
        const r = (Math.random() - 0.5) * 0.5;

        positions[i*3] = x * scale + (Math.random()-0.5)*0.2;
        positions[i*3+1] = y * scale + (Math.random()-0.5)*0.2;
        positions[i*3+2] = (Math.random() - 0.5) * 1.5; // Thickness
    }
    return positions;
  }, []);

  const [customPoints, setCustomPoints] = useState<Float32Array | null>(null);

  const velocities = useMemo(() => new Float32Array(PARTICLE_COUNT * 3), []);
  const currentPositions = useMemo(() => new Float32Array(traePoints), [traePoints]);

  const currentColors = useRef(new Float32Array(PARTICLE_COUNT * 3));
  useMemo(() => {
      for(let i=0; i<PARTICLE_COUNT*3; i++) currentColors.current[i] = 1;
  }, []);

  // ... (keep customImage useEffect)

  useEffect(() => {
    if (customImage) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = customImage;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Match aspect ratio
        const size = 512;
        canvas.width = size;
        canvas.height = size;

        // Draw image centered and contained
        const scale = Math.min(size / img.width, size / img.height) * 0.8;
        const x = (size - img.width * scale) / 2;
        const y = (size - img.height * scale) / 2;
        ctx.fillStyle = 'black'; // Fill background
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

        const imageData = ctx.getImageData(0, 0, size, size);
        const points: [number, number, number][] = [];

        // Increased sampling sensitivity
        for (let py = 0; py < size; py += 2) { // More granular sampling
          for (let px = 0; px < size; px += 2) {
            const i = (py * size + px) * 4;
            const r = imageData.data[i];
            const g = imageData.data[i + 1];
            const b = imageData.data[i + 2];
            const a = imageData.data[i + 3];

            // Luminance threshold - sample if bright enough or colored
            const luminance = (0.299 * r + 0.587 * g + 0.114 * b);

            // Check for any significant color or brightness
            if (a > 50 && (luminance > 20 || r > 30 || g > 30 || b > 30)) {
              points.push([
                (px - size/2) / (size/4),
                (size/2 - py) / (size/4),
                (Math.random() - 0.5) * 0.5
              ]);
            }
          }
        }

        // Fallback grid if no points found
        if (points.length < 100) {
            console.log("Fallback sampling triggered");
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                points.push([
                    (Math.random() - 0.5) * 4,
                    (Math.random() - 0.5) * 4,
                    (Math.random() - 0.5) * 4
                ]);
            }
        }

        const result = new Float32Array(PARTICLE_COUNT * 3);
        if (points.length > 0) {
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                const p = points[Math.floor(Math.random() * points.length)];
                result[i * 3] = p[0];
                result[i * 3 + 1] = p[1];
                result[i * 3 + 2] = p[2];
            }
        }
        setCustomPoints(result);
        setMorphTarget('custom');
      };
    }
  }, [customImage]);

  useEffect(() => {
    if (isExploded) {
      // Force immediate particle positions update from the current state
      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const x = positions[i * 3];
        const y = positions[i * 3 + 1];
        const z = positions[i * 3 + 2];
        const dist = Math.sqrt(x*x + y*y + z*z) || 1;

        // Dramatic explosion force
        const force = 0.25 + Math.random() * 0.25;
        velocities[i * 3] = (x / dist) * force + (Math.random() - 0.5) * 0.15;
        velocities[i * 3 + 1] = (y / dist) * force + (Math.random() - 0.5) * 0.15;
        velocities[i * 3 + 2] = (z / dist) * force + (Math.random() - 0.5) * 0.15;
      }
    } else {
        // When returning to shape (imploding)
        if (!customImage) {
            // Cycle: TRAE -> Tree -> Heart (Preset) -> TRAE
            if (morphTarget === 'trae') {
                setMorphTarget('tree');
            } else if (morphTarget === 'tree') {
                setCustomPoints(presetImagePoints);
                setMorphTarget('custom');
            } else {
                setMorphTarget('trae');
            }
        } else {
            setMorphTarget('custom');
        }
    }
  }, [isExploded]);

  useFrame((state) => {
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    let target = morphTarget === 'trae' ? traePoints : treeData.positions;
     if (morphTarget === 'custom') {
         if (customImage && customPoints) {
             target = customPoints;
         } else if (!customImage) {
             target = presetImagePoints;
         }
     }
    const time = state.clock.getElapsedTime();

    if (!isExploded) {
        pointsRef.current.rotation.y = time * 0.1;
    }

    if (pointsRef.current.geometry) {
        // Update colors based on morph target
        const colorAttribute = pointsRef.current.geometry.attributes.color;
        if (colorAttribute) {
            const colors = colorAttribute.array as Float32Array;

            if (morphTarget === 'tree') {
                // Lerp to tree colors
                for(let i=0; i<PARTICLE_COUNT; i++) {
                    colors[i*3] += (treeData.colors[i*3] - colors[i*3]) * 0.05;
                    colors[i*3+1] += (treeData.colors[i*3+1] - colors[i*3+1]) * 0.05;
                    colors[i*3+2] += (treeData.colors[i*3+2] - colors[i*3+2]) * 0.05;
                }
            } else if (morphTarget === 'custom' && !customImage) {
                 // Heart Colors (Red/Pink)
                 for(let i=0; i<PARTICLE_COUNT; i++) {
                    colors[i*3] += (1 - colors[i*3]) * 0.05; // R = 1
                    colors[i*3+1] += (0.2 - colors[i*3+1]) * 0.05; // G = 0.2
                    colors[i*3+2] += (0.4 - colors[i*3+2]) * 0.05; // B = 0.4
                }
            } else {
                // Lerp to white
                 for(let i=0; i<PARTICLE_COUNT; i++) {
                    colors[i*3] += (1 - colors[i*3]) * 0.05;
                    colors[i*3+1] += (1 - colors[i*3+1]) * 0.05;
                    colors[i*3+2] += (1 - colors[i*3+2]) * 0.05;
                }
            }
            colorAttribute.needsUpdate = true;
        }
    }

    if (pointsRef.current.material instanceof THREE.PointsMaterial) {
        // Pulsing glow effect
        const pulse = Math.sin(time * 3) * 0.1 + 0.9;
        pointsRef.current.material.opacity = 0.85 * pulse;
        pointsRef.current.material.size = 0.06 * pulse;
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (isExploded) {
        // Apply physics
        positions[i * 3] += velocities[i * 3];
        positions[i * 3 + 1] += velocities[i * 3 + 1];
        positions[i * 3 + 2] += velocities[i * 3 + 2];

        // Gravity and drag
        velocities[i * 3] *= 0.99;
        velocities[i * 3 + 1] *= 0.99;
        velocities[i * 3 + 1] -= 0.002; // Gravity
        velocities[i * 3 + 2] *= 0.99;

        // Wind/Snow drift
        positions[i * 3] += Math.sin(time + i) * 0.005;

        // Floor collision (allow falling below the globe)
        if (positions[i * 3 + 1] < -4) {
            positions[i * 3 + 1] = -4;
            velocities[i * 3 + 1] *= -0.5; // Less bounce
            velocities[i * 3] *= 0.9; // Friction on ground
            velocities[i * 3 + 2] *= 0.9;
        }

        // Sphere container (only keep them somewhat near, radius 8)
        const x = positions[i * 3];
        const y = positions[i * 3 + 1];
        const z = positions[i * 3 + 2];
        const dist = Math.sqrt(x*x + y*y + z*z);
        if (dist > 8) {
            const nx = x / dist;
            const ny = y / dist;
            const nz = z / dist;
            // Soft push back
            velocities[i * 3] -= nx * 0.01;
            velocities[i * 3 + 1] -= ny * 0.01;
            velocities[i * 3 + 2] -= nz * 0.01;
        }
      } else {
        // Morphing
        const tx = target[i * 3];
        const ty = target[i * 3 + 1];
        const tz = target[i * 3 + 2];

        // Smooth morphing with easing
        positions[i * 3] += (tx - positions[i * 3]) * 0.03;
        positions[i * 3 + 1] += (ty - positions[i * 3 + 1]) * 0.03;
        positions[i * 3 + 2] += (tz - positions[i * 3 + 2]) * 0.03;

        // Micro-jitter for sparkle
        positions[i * 3] += (Math.random() - 0.5) * 0.005;
        positions[i * 3 + 1] += (Math.random() - 0.5) * 0.005;
        positions[i * 3 + 2] += (Math.random() - 0.5) * 0.005;
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={currentPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={PARTICLE_COUNT}
          array={currentColors.current}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        vertexColors
        transparent
        opacity={0.95}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};
