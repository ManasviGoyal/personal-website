"use client";

import { forwardRef, useRef, useMemo, useImperativeHandle } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type RocketHandle = {
  setThrust: (v: number) => void;
};

// Procedural exhaust flame shader (animated noise plume).
const flameVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const flameFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uThrust;
  uniform vec3 uHot;
  uniform vec3 uMid;
  uniform vec3 uTip;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f*f*(3.0-2.0*f);
    return mix(a,b,u.x) + (c-a)*u.y*(1.0-u.x) + (d-b)*u.x*u.y;
  }

  void main(){
    // vUv.y: 0 at nozzle (top), 1 at plume tip (bottom)
    float y = vUv.y;
    float centered = abs(vUv.x - 0.5) * 2.0;

    // flame tapers to a point toward the tip
    float width = 1.0 - smoothstep(0.0, 1.0, y);
    float core = smoothstep(width, width - 0.5, centered);

    float flick = noise(vec2(vUv.x * 6.0, y * 5.0 - uTime * 9.0));
    float body = core * (0.7 + 0.5 * flick);
    body *= smoothstep(1.05, 0.2, y); // fade near the tip

    vec3 col = mix(uHot, uMid, smoothstep(0.0, 0.45, y));
    col = mix(col, uTip, smoothstep(0.4, 1.0, y));

    float alpha = clamp(body * uThrust * 1.6, 0.0, 1.0);
    if(alpha < 0.02) discard;
    gl_FragColor = vec4(col * (1.2 + flick), alpha);
  }
`;

const Rocket = forwardRef<RocketHandle, { scale?: number }>(function Rocket(
  { scale = 1 },
  ref
) {
  const thrust = useRef(0);
  const plume = useRef<THREE.Group>(null);
  const glow = useRef<THREE.PointLight>(null);

  useImperativeHandle(ref, () => ({
    setThrust: (v: number) => {
      thrust.current = v;
    },
  }));

  const bodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#f6f8ff",
        emissive: "#20304f",
        emissiveIntensity: 0.35,
        metalness: 0.55,
        roughness: 0.32,
        envMapIntensity: 1.3,
      }),
    []
  );
  const trimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c0392b",
        emissive: "#3a0f0a",
        emissiveIntensity: 0.4,
        metalness: 0.6,
        roughness: 0.45,
      }),
    []
  );
  const accentMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#36e0ff",
        emissive: "#36e0ff",
        emissiveIntensity: 1.8,
        metalness: 0.4,
        roughness: 0.5,
      }),
    []
  );
  const nozzleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0c1330",
        metalness: 0.95,
        roughness: 0.3,
      }),
    []
  );

  const flameMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: flameVertex,
        fragmentShader: flameFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uThrust: { value: 0 },
          uHot: { value: new THREE.Color("#fff6d8") },
          uMid: { value: new THREE.Color("#ffae3c") },
          uTip: { value: new THREE.Color("#36e0ff") },
        },
      }),
    []
  );

  // three engine bell positions
  const bells = useMemo(
    () => [
      [0, 0, 0],
      [0.22, 0, 0.13],
      [-0.22, 0, 0.13],
    ] as [number, number, number][],
    []
  );

  useFrame((state) => {
    const t = thrust.current;
    const time = state.clock.elapsedTime;
    const flick = 0.85 + Math.sin(time * 38) * 0.15;

    flameMaterial.uniforms.uTime.value = time;
    flameMaterial.uniforms.uThrust.value = t;

    if (plume.current) {
      const len = t * flick;
      plume.current.scale.set(1 + t * 0.2, len * 1.2 + 0.05, 1 + t * 0.2);
      plume.current.visible = t > 0.02;
    }
    if (glow.current) glow.current.intensity = t * 14 * flick;
  });

  return (
    <group scale={scale}>
      {/* ---- airframe ---- */}
      {/* main fuselage (tapered) */}
      <mesh material={bodyMat} position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.42, 0.5, 2.6, 40]} />
      </mesh>
      {/* shoulder taper to nose */}
      <mesh material={bodyMat} position={[0, 2.72, 0]}>
        <cylinderGeometry args={[0.28, 0.42, 0.5, 40]} />
      </mesh>
      {/* nose cone (long, sleek) */}
      <mesh material={bodyMat} position={[0, 3.55, 0]}>
        <coneGeometry args={[0.28, 1.4, 40]} />
      </mesh>
      {/* nose tip accent */}
      <mesh material={accentMat} position={[0, 4.3, 0]}>
        <sphereGeometry args={[0.05, 16, 16]} />
      </mesh>

      {/* accent stripes */}
      <mesh material={accentMat} position={[0, 2.0, 0]}>
        <cylinderGeometry args={[0.435, 0.435, 0.08, 40]} />
      </mesh>
      <mesh material={trimMat} position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.49, 0.49, 0.18, 40]} />
      </mesh>

      {/* window / capsule porthole */}
      <mesh material={accentMat} position={[0, 2.45, 0.3]} scale={[0.12, 0.12, 0.06]}>
        <sphereGeometry args={[1, 16, 16]} />
      </mesh>

      {/* engine skirt */}
      <mesh material={trimMat} position={[0, -0.18, 0]}>
        <cylinderGeometry args={[0.5, 0.42, 0.45, 40]} />
      </mesh>

      {/* ---- swept fins (3) ---- */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, -a, 0]}>
            <mesh material={trimMat} position={[0.46, 0.05, 0]} rotation={[0, 0, -0.18]}>
              <boxGeometry args={[0.5, 0.7, 0.05]} />
            </mesh>
            <mesh material={accentMat} position={[0.66, -0.18, 0]} rotation={[0, 0, -0.18]}>
              <boxGeometry args={[0.12, 0.34, 0.04]} />
            </mesh>
          </group>
        );
      })}

      {/* ---- engine bells ---- */}
      {bells.map((p, i) => (
        <mesh key={i} material={nozzleMat} position={[p[0], -0.5, p[2]]}>
          <cylinderGeometry args={[0.16, 0.1, 0.3, 20]} />
        </mesh>
      ))}

      {/* ---- exhaust plume (shader) ---- */}
      <group ref={plume} position={[0, -0.65, 0]}>
        <mesh material={flameMaterial} position={[0, -0.9, 0]}>
          <planeGeometry args={[1.0, 2.4, 1, 1]} />
        </mesh>
        <mesh
          material={flameMaterial}
          position={[0, -0.9, 0]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <planeGeometry args={[1.0, 2.4, 1, 1]} />
        </mesh>
      </group>

      <pointLight ref={glow} position={[0, -1.2, 0]} color="#ff9a3c" distance={16} />
    </group>
  );
});

export default Rocket;
