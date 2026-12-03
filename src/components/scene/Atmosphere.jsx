import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { scrollState } from '../../state/scrollState.js';

const atmosVertexShader = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const atmosFragmentShader = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uIntensity;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(uSunDir);

    // Grazing-angle Rayleigh atmospheric scattering rim
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 3.6);

    // Stronger scattering along the sunlit horizon, soft deep blue on shadow limb
    float sunWrap = smoothstep(-0.45, 0.75, dot(N, L));
    vec3 dayColor = vec3(0.32, 0.68, 1.0);
    vec3 duskColor = vec3(0.11, 0.28, 0.62);
    vec3 color = mix(duskColor, dayColor, sunWrap);

    float alpha = fresnel * (0.28 + sunWrap * 0.72) * uIntensity;
    gl_FragColor = vec4(color, alpha);
  }
`;

export default function Atmosphere({ geometry }) {
  const materialRef = useRef(null);

  const uniforms = useMemo(
    () => ({
      uSunDir: { value: new THREE.Vector3(7.5, 2.8, 5.2).normalize() },
      uIntensity: { value: 0.92 },
    }),
    []
  );

  useFrame(() => {
    if (!materialRef.current) return;
    // Keep strong rim lighting on both halves, tapering gracefully only as canvas exits
    materialRef.current.uniforms.uIntensity.value =
      0.92 * Math.max(0.2, scrollState.canvasOpacity);
  });

  return (
    <mesh geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={atmosVertexShader}
        fragmentShader={atmosFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.FrontSide}
      />
    </mesh>
  );
}