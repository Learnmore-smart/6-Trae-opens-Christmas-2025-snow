import { useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls,
  Environment,
  Stars,
  Sparkles
} from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { RotateCcw, Upload, Sparkles as SparklesIcon } from 'lucide-react';
import { Globe } from './Globe';
import { Particles } from './Particles';
import { HandTracker } from './HandTracker';

export const SnowGlobe = () => {
  const [isExploded, setIsExploded] = useState(false);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const controlsRef = useRef<any>(null);

  const handleInteraction = () => {
    setIsExploded((prev) => !prev);
  };

  const handleHandMove = (x: number, y: number) => {
     if (controlsRef.current) {
         const currentAzimuth = controlsRef.current.getAzimuthalAngle();
         const targetAzimuth = x * Math.PI;
         controlsRef.current.autoRotate = false;
         controlsRef.current.setAzimuthalAngle(currentAzimuth + (targetAzimuth - currentAzimuth) * 0.05);
         controlsRef.current.setPolarAngle(Math.PI / 2 - y * 0.5);
         controlsRef.current.update();
     }
  };

  const handleHandAction = (isOpen: boolean) => {
    if (isOpen && !isExploded) setIsExploded(true);
    if (!isOpen && isExploded) setIsExploded(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setCustomImage(result);
        setIsExploded(true);
      };
      reader.readAsDataURL(file);
      event.target.value = '';
    }
  };

  const handleReset = () => {
    setCustomImage(null);
    setIsExploded(false);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: 'linear-gradient(135deg, #0a0a1a 0%, #1a1a3a 50%, #0a0a2a 100%)', overflow: 'hidden', position: 'relative' }}>
      {/* Decorative background elements */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: '25%',
          width: '384px',
          height: '384px',
          background: 'rgba(59, 130, 246, 0.1)',
          borderRadius: '50%',
          filter: 'blur(48px)',
          animation: 'pulse 2s ease-in-out infinite'
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: 0,
          right: '25%',
          width: '384px',
          height: '384px',
          background: 'rgba(147, 51, 234, 0.1)',
          borderRadius: '50%',
          filter: 'blur(48px)',
          animation: 'pulse 2s ease-in-out infinite',
          animationDelay: '1s'
        }}></div>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px',
          height: '600px',
          background: 'rgba(6, 182, 212, 0.05)',
          borderRadius: '50%',
          filter: 'blur(48px)'
        }}></div>
      </div>

      <HandTracker
        onHandMove={handleHandMove}
        onHandAction={handleHandAction}
      />

      {/* UI Controls */}
      <div style={{
        position: 'absolute',
        top: '16px',
        left: '16px',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        <button
          onClick={handleInteraction}
          style={{
            padding: '10px 20px',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.4), rgba(147, 51, 234, 0.4))',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            color: 'white',
            fontWeight: 500,
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
            transition: 'all 0.2s ease'
          }}
        >
          <SparklesIcon size={18} />
          {isExploded ? '✨ 聚合' : '💥 爆炸'}
        </button>

        <button
          onClick={handleReset}
          style={{
            padding: '10px 20px',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, rgba(107, 114, 128, 0.4), rgba(75, 85, 99, 0.4))',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            color: 'white',
            fontWeight: 500,
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 4px 15px rgba(107, 114, 128, 0.3)',
            transition: 'all 0.2s ease'
          }}
        >
          <RotateCcw size={18} />
          重置
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          style={{
            padding: '10px 20px',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.4), rgba(20, 184, 166, 0.4))',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            color: 'white',
            fontWeight: 500,
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)',
            transition: 'all 0.2s ease'
          }}
        >
          <Upload size={18} />
          上传
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          style={{ display: 'none' }}
        />
      </div>

      {/* Instructions */}
      <div style={{
        position: 'absolute',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 50,
        pointerEvents: 'none'
      }}>
        <div style={{
          backdropFilter: 'blur(16px)',
          background: 'rgba(0, 0, 0, 0.5)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          borderRadius: '12px',
          padding: '12px 24px',
          textAlign: 'center',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
        }}>
          <p style={{ color: 'rgba(255, 255, 255, 0.95)', fontSize: '12px', fontWeight: 600, marginBottom: '6px', letterSpacing: '0.5px', margin: '0 0 6px 0' }}>🎄 圣诞雪球魔法 🎄</p>
          <p style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '10px', margin: 0 }}>
            <span style={{ display: 'block' }}>✨ 点击触发爆炸 · 自动切换形状</span>
            <span style={{ display: 'block' }}>📸 上传图片创建专属形状</span>
          </p>
        </div>
      </div>

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0, 12], fov: 45 }}
        gl={{
            antialias: true,
            alpha: true,
            stencil: false,
            depth: true,
            powerPreference: "high-performance",
            preserveDrawingBuffer: true
        }}
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        <color attach="background" args={['transparent']} />

        {/* Enhanced Background */}
        <Stars radius={150} depth={60} count={8000} factor={4} saturation={0} fade speed={1} />
        <Sparkles count={800} scale={30} size={6} speed={0.5} opacity={0.6} color="#60a0ff" />
        <Sparkles count={400} scale={25} size={4} speed={0.3} opacity={0.4} color="#ff60a0" />
        <Sparkles count={300} scale={20} size={5} speed={0.4} opacity={0.5} color="#ffd700" />
        <Sparkles count={200} scale={15} size={3} speed={0.35} opacity={0.45} color="#00ffff" />

        {/* Enhanced Lighting */}
        <ambientLight intensity={1.2} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={3} castShadow color="#ffffff" />
        <spotLight position={[-10, 5, 10]} angle={0.2} penumbra={1} intensity={1.5} color="#4080ff" />
        <pointLight position={[-10, -10, -10]} intensity={1.5} color="#8040ff" />
        <pointLight position={[10, -5, -5]} intensity={1} color="#ff4080" />

        <Environment preset="night" background={false} blur={0.8} />

        <group position={[0, 0, 0]}>
          <Globe onClick={handleInteraction} />
          <Particles
            isExploded={isExploded}
            customImage={customImage}
          />
        </group>

        <OrbitControls
            ref={controlsRef}
            enablePan={false}
            enableZoom={true}
            minDistance={8}
            maxDistance={20}
            autoRotate={!isExploded}
            autoRotateSpeed={0.5}
            domElement={document.body}
        />

        <EffectComposer enableNormalPass={false}>
            <Bloom luminanceThreshold={0.8} mipmapBlur intensity={2} radius={0.5} />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};
