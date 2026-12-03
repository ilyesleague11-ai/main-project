import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { scrollState } from '../../state/scrollState.js';
import { createCrackRibbonGeometry, getSeamAngleOffset } from '../../utils/earthGeometry.js';

const crackVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const crackFragmentShader = /* glsl */ `
  uniform float uProgress;
  uniform float uGlow;
  uniform float uSplitFade;
  uniform float uTime;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    // Distance from equator (vUv.y = 0.5) toward poles (0.0 and 1.0)
    float distFromCenter = abs(vUv.y - 0.5) * 2.0;
    float tipNoise = noise(vec2(vUv.y * 18.0, 1.5)) * 0.08;

    // Progressive propagation from center outward
    float reach = uProgress * 1.08;
    float verticalMask = 1.0 - smoothstep(reach - 0.14, reach, distFromCenter + tipNoise);

    // Jagged fissure profile across ribbon width
    float jaggedOffset = (noise(vec2(vUv.y * 34.0, 4.2)) - 0.5) * 0.24;
    float xDist = abs((vUv.x - 0.5) + jaggedOffset);

    // Narrow dark physical chasm + bright glowing subsurface core
    float widthScale = 0.045 + uProgress * 0.085;
    float coreLine = 1.0 - smoothstep(0.0, widthScale, xDist);
    float outerHalo = 1.0 - smoothstep(widthScale * 0.6, widthScale * 3.8, xDist);

    // Micro stress-fracture veins branching faintly from the main seam
    float branchNoise = noise(vec2(vUv.x * 22.0, vUv.y * 46.0));
    float branches = smoothstep(0.68, 0.88, branchNoise) * outerHalo * 0.55;

    float pulse = 0.92 + 0.08 * sin(uTime * 4.5 + vUv.y * 16.0);

    // Hot white-amber core transitioning to subtle atmospheric cyan-blue edge
    vec3 hotCore = vec3(1.0, 0.86, 0.62);
    vec3 magmaMid = vec3(0.95, 0.36, 0.12);
    vec3 atmosEdge = vec3(0.32, 0.72, 1.0);

    vec3 color = mix(atmosEdge, magmaMid, smoothstep(0.0, 0.6, outerHalo));
    color = mix(color, hotCore, coreLine);

    float alpha = (coreLine * 0.98 + outerHalo * 0.42 * uGlow + branches * uGlow)
      * verticalMask
      * pulse
      * uSplitFade;

    if (alpha < 0.005) discard;
    gl_FragColor = vec4(color * (1.1 + uGlow * 0.75), alpha);
  }
`;

export default function EarthCrack({ radius = 2.0, isMobile = false }) {
  const crackMatRef = useRef(null);
  const particlesRef = useRef(null);
  const particleMatRef = useRef(null);

  const ribbonGeometry = useMemo(
    () => createCrackRibbonGeometry(radius + 0.012, isMobile ? 72 : 128, 0.055),
    [radius, isMobile]
  );

  // Controlled mineral debris & fine ocean-mist particles concentrated strictly along the vertical seam
  const particleData = useMemo(() => {
    const count = isMobile ? 70 : 220;
    const basePositions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const positions = new Float32Array(count * 3);

    const emberColor = new THREE.Color('#ff9d5c');
    const mistColor = new THREE.Color('#8cd0ff');
    const rockColor = new THREE.Color('#cbd5e1');

    for (let i = 0; i < count; i++) {
      // Biased toward the visible front hemisphere arc
      const theta = 0.25 + Math.random() * (Math.PI - 0.5);
      const phi = Math.PI * 0.5 + getSeamAngleOffset(theta, false) + (Math.random() - 0.5) * 0.04;
      const r = radius + (Math.random() - 0.3) * 0.05;

      const x = -Math.cos(phi) * Math.sin(theta) * r;
      const y = Math.cos(theta) * r;
      const z = Math.sin(phi) * Math.sin(theta) * r;

      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const dirX = Math.random() < 0.5 ? -1 : 1;
      velocities[i * 3] = dirX * (0.45 + Math.random() * 1.4);
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.45;
      velocities[i * 3 + 2] = 0.25 + Math.random() * 0.9;

      const roll = Math.random();
      const c = roll < 0.35 ? emberColor : roll < 0.72 ? mistColor : rockColor;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    return { count, basePositions, velocities, geometry };
  }, [radius, isMobile]);

  useEffect(() => {
    return () => {
      ribbonGeometry.dispose();
      particleData.geometry.dispose();
    };
  }, [ribbonGeometry, particleData]);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uGlow: { value: 0 },
      uSplitFade: { value: 1 },
      uTime: { value: 0 },
    }),
    []
  );

  useFrame((state) => {
    const crackP = scrollState.crackProgress;
    const split = scrollState.split;

    // Update intact seam glow ribbon (fades cleanly right as halves separate)
    if (crackMatRef.current) {
      crackMatRef.current.uniforms.uProgress.value = crackP;
      crackMatRef.current.uniforms.uGlow.value = scrollState.crackGlow;
      crackMatRef.current.uniforms.uSplitFade.value = 1 - THREE.MathUtils.smoothstep(split, 0.0, 0.14);
      crackMatRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }

    // Update controlled seam particles (emerge subtly during crack peak & early separation)
    if (particlesRef.current && particleMatRef.current) {
      if (scrollState.reducedMotion) {
        particleMatRef.current.opacity = 0;
        return;
      }

      const active =
        THREE.MathUtils.smoothstep(crackP, 0.55, 1.0) *
        (1 - THREE.MathUtils.smoothstep(split, 0.42, 0.92));

      particleMatRef.current.opacity = active * 0.72;

      if (active > 0.005) {
        const posAttr = particleData.geometry.attributes.position;
        const arr = posAttr.array;
        const drift = Math.max(0, crackP - 0.55) * 0.2 + split * 1.85;

        for (let i = 0; i < particleData.count; i++) {
          const i3 = i * 3;
          arr[i3] = particleData.basePositions[i3] + particleData.velocities[i3] * drift;
          arr[i3 + 1] = particleData.basePositions[i3 + 1] + particleData.velocities[i3 + 1] * drift;
          arr[i3 + 2] = particleData.basePositions[i3 + 2] + particleData.velocities[i3 + 2] * drift;
        }
        posAttr.needsUpdate = true;
      }
    }
  });

  return (
    <group name="earth-crack">
      <mesh geometry={ribbonGeometry}>
        <shaderMaterial
          ref={crackMatRef}
          vertexShader={crackVertexShader}
          fragmentShader={crackFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <points ref={particlesRef} geometry={particleData.geometry}>
        <pointsMaterial
          ref={particleMatRef}
          size={isMobile ? 0.028 : 0.024}
          vertexColors
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  );
}