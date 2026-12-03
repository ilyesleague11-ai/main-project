import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { scrollState } from '../../state/scrollState.js';
import { createEarthHalfGeometry, createFractureCapGeometry } from '../../utils/earthGeometry.js';
import { useEarthTextures } from '../../utils/earthTextures.js';
import EarthCrack from './EarthCrack.jsx';
import EarthHalf from './EarthHalf.jsx';

const EARTH_RADIUS = 2.0;

export default function EarthModel({ device, onReady }) {
  const rootRef = useRef(null);
  const leftGroupRef = useRef(null);
  const rightGroupRef = useRef(null);
  const cloudDriftRef = useRef(0);

  const { viewport } = useThree();
  const textures = useEarthTextures(device.isMobile, onReady);

  // Adaptive geometry complexity for desktop vs mobile
  const geometries = useMemo(() => {
    const wSeg = device.isMobile ? 44 : 72;
    const hSeg = device.isMobile ? 64 : 104;

    return {
      leftCrust: createEarthHalfGeometry('left', EARTH_RADIUS, wSeg, hSeg),
      rightCrust: createEarthHalfGeometry('right', EARTH_RADIUS, wSeg, hSeg),
      leftClouds: createEarthHalfGeometry('left', EARTH_RADIUS * 1.015, wSeg, hSeg),
      rightClouds: createEarthHalfGeometry('right', EARTH_RADIUS * 1.015, wSeg, hSeg),
      leftAtmos: createEarthHalfGeometry('left', EARTH_RADIUS * 1.045, Math.floor(wSeg * 0.75), Math.floor(hSeg * 0.75)),
      rightAtmos: createEarthHalfGeometry('right', EARTH_RADIUS * 1.045, Math.floor(wSeg * 0.75), Math.floor(hSeg * 0.75)),
      leftCap: createFractureCapGeometry('left', EARTH_RADIUS * 0.999, hSeg, device.isMobile ? 6 : 10),
      rightCap: createFractureCapGeometry('right', EARTH_RADIUS * 0.999, hSeg, device.isMobile ? 6 : 10),
    };
  }, [device.isMobile]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  // Responsive planetary scale so the globe fits comfortably on mobile and ultrawide screens
  const responsiveScale = useMemo(() => {
    const minDim = Math.min(viewport.width, viewport.height);
    if (device.isMobile) {
      return THREE.MathUtils.clamp(minDim * 0.175, 0.54, 0.76);
    }
    return THREE.MathUtils.clamp(minDim * 0.215, 0.78, 1.04);
  }, [viewport.width, viewport.height, device.isMobile]);

  useFrame((state, delta) => {
    const root = rootRef.current;
    const left = leftGroupRef.current;
    const right = rightGroupRef.current;
    if (!root || !left || !right) return;

    const t = state.clock.elapsedTime;
    const p = scrollState.progress;
    const split = scrollState.split;
    const shake = scrollState.shake;

    // 1. Subtle intact rotation during 0–15%, smoothly aligning the fracture meridian to center by 18%
    const intactWeight = 1 - THREE.MathUtils.smoothstep(p, 0.05, 0.18);
    const idleSpin = device.reducedMotion ? 0 : Math.sin(t * 0.18) * 0.08 * intactWeight;
    const introTurn = -0.34 * intactWeight;
    root.rotation.y = introTurn + idleSpin;

    // Gentle axial tilt (reduces slightly during split so opening stays symmetrical and poised)
    const axialTilt = 0.14 * (1 - split * 0.55);
    root.rotation.z = axialTilt;
    root.rotation.x = 0.06 * (1 - split * 0.4);

    // 2. Subtle high-frequency seismic tremor during pre-split tension (30–50%)
    if (shake > 0.001 && !device.reducedMotion) {
      const amp = shake * 0.032;
      root.position.x = (Math.sin(t * 53.0) + Math.cos(t * 89.0) * 0.5) * amp;
      root.position.y = (Math.cos(t * 61.0) + Math.sin(t * 97.0) * 0.5) * amp * 0.75;
    } else {
      root.position.x = 0;
      root.position.y = 0;
    }

    // 3. Coordinated outward separation of the two curved halves (50–92%)
    // Ensure halves clear the viewport edges cleanly on any aspect ratio
    const halfClearance = (viewport.width / Math.max(responsiveScale, 0.5)) * 0.62 + 1.35;
    const easedSplit = split * split * (3 - 2 * split);
    const offsetX = easedSplit * halfClearance;

    // Slight forward Z-arc gives cinematic parallax depth as halves open like massive doors
    const depthArcZ = Math.sin(Math.min(1, split * 1.15) * Math.PI) * 0.52;
    const yawOut = easedSplit * 0.68;
    const rollOut = easedSplit * 0.11;

    left.position.set(-offsetX, 0, depthArcZ);
    left.rotation.set(0, -yawOut, rollOut);

    right.position.set(offsetX, 0, depthArcZ);
    right.rotation.set(0, yawOut, -rollOut);

    // 4. Slow natural cloud drift across the surface via texture UV offset
    if (textures?.clouds && !device.reducedMotion) {
      cloudDriftRef.current = (cloudDriftRef.current + delta * 0.0045) % 1;
      textures.clouds.offset.x = cloudDriftRef.current;
    }
  });

  if (!textures) return null;

  return (
    <group ref={rootRef} scale={responsiveScale}>
      <group ref={leftGroupRef}>
        <EarthHalf
          side="left"
          crustGeometry={geometries.leftCrust}
          cloudGeometry={geometries.leftClouds}
          atmosphereGeometry={geometries.leftAtmos}
          capGeometry={geometries.leftCap}
          textures={textures}
        />
      </group>

      <group ref={rightGroupRef}>
        <EarthHalf
          side="right"
          crustGeometry={geometries.rightCrust}
          cloudGeometry={geometries.rightClouds}
          atmosphereGeometry={geometries.rightAtmos}
          capGeometry={geometries.rightCap}
          textures={textures}
        />
      </group>

      <EarthCrack radius={EARTH_RADIUS} isMobile={device.isMobile} />
    </group>
  );
}