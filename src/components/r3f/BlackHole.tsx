"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  accretionVertex,
  accretionFragment,
  blackholeVertex,
  blackholeFragment,
} from "@/components/r3f/shaders/glsl";

function makeGlowTexture(inner: string, outer: string) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  g.addColorStop(0, inner);
  g.addColorStop(0.45, outer);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function BlackHole({
  onSelect,
}: {
  onSelect?: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const diskRef = useRef<THREE.Mesh>(null);
  const coronaRef = useRef<THREE.Group>(null);

  // warm "compressed star" corona behind the event horizon
  const coronaTex = useMemo(
    () => makeGlowTexture("rgba(255,228,170,0.85)", "rgba(255,150,70,0.35)"),
    []
  );
  const coronaMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: coronaTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.55,
      }),
    [coronaTex]
  );

  const diskMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: accretionVertex,
        fragmentShader: accretionFragment,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uColorA: { value: new THREE.Color("#ffb347") },
          uColorB: { value: new THREE.Color("#ff5a2c") },
          uColorC: { value: new THREE.Color("#36e0ff") },
        },
      }),
    []
  );

  const coreMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: blackholeVertex,
        fragmentShader: blackholeFragment,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color("#9fd8ff") },
        },
      }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    diskMaterial.uniforms.uTime.value = t;
    coreMaterial.uniforms.uTime.value = t;
    if (diskRef.current) diskRef.current.rotation.z = t * 0.06;
    if (group.current) group.current.rotation.y = t * 0.02;
    if (coronaRef.current) {
      const pulse = 1 + Math.sin(t * 0.9) * 0.04;
      coronaRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group
      ref={group}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "auto")}
    >
      {/* corona / halo — soft warm glow so the core reads as a compressed star */}
      <group ref={coronaRef}>
        <sprite material={coronaMat} scale={[9, 9, 1]} renderOrder={0} />
      </group>

      {/* event horizon — solid sphere, no billboard square behind it */}
      <mesh renderOrder={1}>
        <sphereGeometry args={[2.05, 64, 64]} />
        <meshBasicMaterial color="#000000" depthWrite={true} />
      </mesh>

      {/* photon ring — glow only, fully transparent elsewhere */}
      <Billboard>
        <mesh material={coreMaterial} renderOrder={2}>
          <planeGeometry args={[7, 7]} />
        </mesh>
      </Billboard>

      {/* accretion disk */}
      <mesh
        ref={diskRef}
        material={diskMaterial}
        rotation={[Math.PI / 2 - 0.45, 0, 0]}
      >
        <planeGeometry args={[16, 16]} />
      </mesh>

      {/* secondary tilted disk for depth */}
      <mesh
        material={diskMaterial}
        rotation={[Math.PI / 2 - 0.45, 0, Math.PI / 2]}
        scale={0.92}
      >
        <planeGeometry args={[16, 16]} />
      </mesh>

      <pointLight color="#ffb347" intensity={3} distance={40} />
      <pointLight color="#36e0ff" intensity={2} distance={50} position={[0, 4, 0]} />
    </group>
  );
}

// Minimal billboard wrapper (avoids importing drei Billboard to reduce coupling)
function Billboard({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ camera }) => {
    if (ref.current) ref.current.quaternion.copy(camera.quaternion);
  });
  return <group ref={ref}>{children}</group>;
}
