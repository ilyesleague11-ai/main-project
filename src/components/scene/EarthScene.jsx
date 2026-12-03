import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import EarthModel from './EarthModel.jsx';
import StarField from './StarField.jsx';

export default function EarthScene({ device, onReady }) {
  return (
    <Canvas
      dpr={device.dpr}
      camera={{ position: [0, 0, 7.2], fov: 36, near: 0.1, far: 120 }}
      gl={{
        antialias: !device.isMobile,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      className="h-full w-full"
    >
      {/* Subtle deep-space ambient fill so the night side retains realistic depth */}
      <ambientLight intensity={0.07} color="#6b93c9" />

      {/* Primary cinematic sunlight: creates crisp terminator and ocean specular glint */}
      <directionalLight
        position={[7.5, 2.8, 5.2]}
        intensity={3.1}
        color="#fff6e8"
      />

      {/* Cool orbital atmospheric rim light sculpting the shadowed limb */}
      <directionalLight
        position={[-6.5, -1.8, -4.5]}
        intensity={0.55}
        color="#4da6ff"
      />

      <StarField isMobile={device.isMobile} />
      <EarthModel device={device} onReady={onReady} />
    </Canvas>
  );
}