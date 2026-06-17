"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import type { WorldId } from "@/lib/worlds";
import { useExperience } from "@/lib/store";
import { getStop } from "@/lib/timeline";
import { energyVertex, energyFragment } from "@/components/r3f/shaders/glsl";

function useEnergyMaterial(a: string, b: string, displace = 0.1) {
  return useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: energyVertex,
        fragmentShader: energyFragment,
        uniforms: {
          uTime: { value: 0 },
          uDisplace: { value: displace },
          uColorA: { value: new THREE.Color(a) },
          uColorB: { value: new THREE.Color(b) },
        },
      }),
    [a, b, displace]
  );
}

function EducationWorld() {
  const mat = useEnergyMaterial("#3a0d4f", "#ff4ddb", 0.12);
  const g = useRef<THREE.Group>(null);
  useFrame((s, d) => {
    mat.uniforms.uTime.value = s.clock.elapsedTime;
    if (g.current) g.current.rotation.y += d * 0.08;
  });
  return (
    <group ref={g}>
      <mesh material={mat}>
        <sphereGeometry args={[1.5, 48, 48]} />
      </mesh>
      <mesh rotation={[Math.PI / 2.2, 0.3, 0]}>
        <torusGeometry args={[2.2, 0.04, 8, 64]} />
        <meshBasicMaterial color="#9d6bff" transparent opacity={0.5} />
      </mesh>
      <pointLight color="#ff4ddb" intensity={2} distance={18} />
    </group>
  );
}

function ExperienceWorld() {
  const index = useExperience((s) => s.timelineIndex);
  const stop = getStop(index);
  const palette = stop.palette;
  const mat = useEnergyMaterial(palette[0], palette[1], 0.14);
  const g = useRef<THREE.Group>(null);
  useFrame((s, d) => {
    mat.uniforms.uTime.value = s.clock.elapsedTime;
    if (g.current) g.current.rotation.y += d * 0.1;
  });
  return (
    <group ref={g}>
      <mesh material={mat}>
        <sphereGeometry args={[1.6, 48, 48]} />
      </mesh>
      <Html center position={[0, 2.4, 0]} className="pointer-events-none">
        <div className="whitespace-nowrap rounded border border-plasma-cyan/40 bg-space-deep/90 px-2 py-1 text-center font-mono text-[10px] text-plasma-cyan">
          {stop.dateLabel} · {stop.org.split(" ")[0]}
        </div>
      </Html>
      <pointLight color={palette[1]} intensity={2.5} distance={20} />
    </group>
  );
}

function ResearchWorld() {
  const mat = useEnergyMaterial("#2a1040", "#9d6bff", 0.2);
  const g = useRef<THREE.Group>(null);
  useFrame((s, d) => {
    mat.uniforms.uTime.value = s.clock.elapsedTime;
    if (g.current) g.current.rotation.y += d * 0.06;
  });
  return (
    <group ref={g}>
      <mesh material={mat} scale={1.8}>
        <sphereGeometry args={[1.2, 48, 48]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation={[i * 1.1, i * 0.8, 0]}>
          <torusGeometry args={[2.4, 0.03, 8, 48]} />
          <meshBasicMaterial color="#36e0ff" transparent opacity={0.4} />
        </mesh>
      ))}
      <pointLight color="#9d6bff" intensity={2} distance={22} />
    </group>
  );
}

function ProjectsWorld() {
  const g = useRef<THREE.Group>(null);
  useFrame((s, d) => {
    if (g.current) g.current.rotation.y += d * 0.12;
  });
  const mods = useMemo(
    () =>
      [0, 1].map((i) => ({
        a: (i / 2) * Math.PI * 2,
        c: i === 0 ? "#ffb347" : "#ff5a2c",
      })),
    []
  );
  return (
    <group ref={g}>
      <mesh>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshStandardMaterial color="#1a2040" emissive="#ffb347" emissiveIntensity={0.5} />
      </mesh>
      {mods.map((m, i) => (
        <mesh
          key={i}
          position={[Math.cos(m.a) * 2.2, 0, Math.sin(m.a) * 2.2]}
        >
          <boxGeometry args={[0.7, 0.5, 0.9]} />
          <meshStandardMaterial color={m.c} emissive={m.c} emissiveIntensity={1.2} />
        </mesh>
      ))}
      <pointLight color="#ffb347" intensity={2} distance={18} />
    </group>
  );
}

function SkillsWorld() {
  const mat = useEnergyMaterial("#0a1c44", "#36e0ff", 0.08);
  const g = useRef<THREE.Group>(null);
  useFrame((s, d) => {
    mat.uniforms.uTime.value = s.clock.elapsedTime;
    if (g.current) g.current.rotation.y += d * 0.08;
  });
  return (
    <group ref={g}>
      <mesh material={mat}>
        <icosahedronGeometry args={[1.5, 2]} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[2, 1]} />
        <meshBasicMaterial color="#36e0ff" wireframe transparent opacity={0.25} />
      </mesh>
      <pointLight color="#36e0ff" intensity={2} distance={18} />
    </group>
  );
}

export default function WorldEnvironment({ id }: { id: WorldId }) {
  switch (id) {
    case "education":
      return <EducationWorld />;
    case "experience":
      return <ExperienceWorld />;
    case "research":
      return <ResearchWorld />;
    case "projects":
      return <ProjectsWorld />;
    case "skills":
      return <SkillsWorld />;
    default:
      return null;
  }
}
