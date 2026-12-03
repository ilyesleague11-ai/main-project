import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { scrollState } from '../../state/scrollState.js';
import Atmosphere from './Atmosphere.jsx';

const capVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPosLocal;

  void main() {
    vUv = uv;
    vPosLocal = position;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const capFragmentShader = /* glsl */ `
  uniform float uGlow;
  uniform vec3 uSunDir;
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPosLocal;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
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
    float distFromCenter = clamp(length(vPosLocal.yz) / 2.0, 0.0, 1.0);
    float rockTex = noise(vPosLocal.yz * 7.5) * 0.65 + noise(vPosLocal.yz * 19.0) * 0.35;

    // Dark fractured basalt crust near outer rim, warmer deep mantle interior
    vec3 crustColor = vec3(0.055, 0.068, 0.095) * (0.75 + rockTex * 0.55);
    vec3 mantleColor = vec3(0.16, 0.07, 0.045) * (0.8 + rockTex * 0.5);
    vec3 baseColor = mix(mantleColor, crustColor, smoothstep(0.32, 0.92, distFromCenter));

    // Directional lighting across the fractured rocky face
    float ndl = max(dot(normalize(vNormalWorld), normalize(uSunDir)), 0.0);
    vec3 lit = baseColor * (0.35 + ndl * 0.95);

    // Restrained incandescent energy veins along the fracture interior
    float veinMask = smoothstep(0.62, 0.92, rockTex);
    float coreHeat = (1.0 - smoothstep(0.0, 0.88, distFromCenter)) * 0.55 + veinMask * 0.45;
    vec3 glowColor = mix(vec3(0.95, 0.36, 0.12), vec3(1.0, 0.78, 0.48), veinMask);
    vec3 finalColor = lit + glowColor * coreHeat * (0.28 + uGlow * 0.95);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export default function EarthHalf({
  side,
  crustGeometry,
  cloudGeometry,
  atmosphereGeometry,
  capGeometry,
  textures,
}) {
  const capMatRef = useRef(null);
  const cloudMatRef = useRef(null);

  const capUniforms = useMemo(
    () => ({
      uGlow: { value: 0 },
      uSunDir: { value: new THREE.Vector3(7.5, 2.8, 5.2).normalize() },
    }),
    []
  );

  useFrame(() => {
    if (capMatRef.current) {
      capMatRef.current.uniforms.uGlow.value = scrollState.crackGlow;
    }
    if (cloudMatRef.current) {
      // Slightly soften clouds as the halves exit at the end of the reveal
      cloudMatRef.current.opacity = 0.72 * (1 - scrollState.split * 0.18);
    }
  });

  return (
    <group name={`earth-half-${side}`}>
      {/* Outer planetary crust with continents, oceans, bump relief, specular roughness, and night lights */}
      <mesh geometry={crustGeometry}>
        <meshStandardMaterial
          map={textures.albedo}
          bumpMap={textures.bump}
          bumpScale={0.045}
          roughnessMap={textures.roughness}
          roughness={1.0}
          metalness={0.06}
          emissiveMap={textures.night}
          emissive="#ffbe73"
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* Natural planetary cloud deck preserving spherical curvature on each half */}
      <mesh geometry={cloudGeometry}>
        <meshStandardMaterial
          ref={cloudMatRef}
          map={textures.clouds}
          transparent
          opacity={0.72}
          depthWrite={false}
          roughness={0.92}
          metalness={0.0}
        />
      </mesh>

      {/* Sculpted fractured inner cross-section cap */}
      <mesh geometry={capGeometry}>
        <shaderMaterial
          ref={capMatRef}
          vertexShader={capVertexShader}
          fragmentShader={capFragmentShader}
          uniforms={capUniforms}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Blue Fresnel atmospheric scattering rim preserved on each curved half */}
      <Atmosphere geometry={atmosphereGeometry} />
    </group>
  );
}