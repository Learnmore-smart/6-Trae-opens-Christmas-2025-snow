import { MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';

export const Globe = ({ onClick }: { onClick: () => void }) => {
  return (
    <mesh 
      onPointerDown={(e) => {
        e.stopPropagation();
        onClick();
      }} 
      castShadow 
      receiveShadow
    >
      <sphereGeometry args={[2.2, 64, 64]} />
      <MeshTransmissionMaterial 
        backside
        samples={16}
        resolution={512}
        thickness={1.0}
        roughness={0.05}
        ior={1.6}
        chromaticAberration={0.08}
        anisotropy={0.15}
        distortion={0.15}
        distortionScale={0.15}
        temporalDistortion={0.15}
        color="#e8f4ff"
        transmission={0.85}
        attenuationDistance={3}
        attenuationColor="#a0c4ff"
        envMapIntensity={1.5}
      />
    </mesh>
  );
};
