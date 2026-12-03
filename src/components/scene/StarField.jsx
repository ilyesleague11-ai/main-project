import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { scrollState } from '../../state/scrollState.js';

export default function StarField({ isMobile = false }) {
  const pointsRef = useRef(null);
  const materialRef = useRef(null);

  const geometry = useMemo(() => {
    const count = isMobile ? 650 : 1800;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#cfe4ff'),
      new THREE.Color('#ffe8cc'),
      new THREE.Color('#9ec5ff'),
    ];

    for (let i = 0; i < count; i++) {
      // Distribute stars across a deep spherical shell far behind the planet
      const r = 24 + Math.random() * 48;
      const theta = Math.acos(2 * Math.random() - 1);
      const phi = Math.random() * Math.PI * 2;

      positions[i * 3] = r * Math.sin(theta) * Math.cos(phi);
      positions[i * 3 + 1] = r * Math.cos(theta);
      positions[i * 3 + 2] = -Math.abs(r * Math.sin(theta) * Math.sin(phi)) - 6;

      const tint = palette[Math.floor(Math.random() * palette.length)];
      const brightness = 0.45 + Math.random() * 0.55;
      colors[i * 3] = tint.r * brightness;
      colors[i * 3 + 1] = tint.g * brightness;
      colors[i * 3 + 2] = tint.b * brightness;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [isMobile]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((_, delta) => {
    if (pointsRef.current && !scrollState.reducedMotion) {
      pointsRef.current.rotation.y += delta * 0.004;
    }
    if (materialRef.current) {
      materialRef.current.opacity = scrollState.starOpacity * 0.85;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        ref={materialRef}
        size={isMobile ? 0.14 : 0.11}
        vertexColors
        transparent
        opacity={0.85}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}