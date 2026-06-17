"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useExperience } from "@/lib/store";
import {
  wormholeVertex,
  wormholeFragment,
} from "@/components/r3f/shaders/glsl";

function StarStreaks() {
  const ref = useRef<THREE.LineSegments>(null);
  const count = 400;
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 2 + Math.random() * 7;
      const z = -Math.random() * 120;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      positions[i * 6] = x;
      positions[i * 6 + 1] = y;
      positions[i * 6 + 2] = z;
      positions[i * 6 + 3] = x;
      positions[i * 6 + 4] = y;
      positions[i * 6 + 5] = z - 4;
    }
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const dz = delta * 120;
      pos[i * 6 + 2] += dz;
      pos[i * 6 + 5] += dz;
      if (pos[i * 6 + 2] > 5) {
        const off = -120 - Math.random() * 20;
        pos[i * 6 + 2] = off;
        pos[i * 6 + 5] = off - 4;
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <lineSegments ref={ref} geometry={geometry}>
      <lineBasicMaterial
        color="#bfe6ff"
        transparent
        opacity={0.7}
        blending={THREE.AdditiveBlending}
      />
    </lineSegments>
  );
}

export default function WormholeScene() {
  const setStage = useExperience((s) => s.setStage);
  const { camera } = useThree();
  const start = useRef<number | null>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: wormholeVertex,
        fragmentShader: wormholeFragment,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uSpeed: { value: 1.2 },
          uColorA: { value: new THREE.Color("#4a1f8f") },
          uColorB: { value: new THREE.Color("#36e0ff") },
        },
      }),
    []
  );

  useEffect(() => {
    camera.position.set(0, 0, 8);
    camera.lookAt(0, 0, -1);
  }, [camera]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    material.uniforms.uTime.value = t;
    if (start.current === null) start.current = t;
    const elapsed = t - start.current;

    material.uniforms.uSpeed.value = 1.8 + elapsed * 1.1;

    // gentle camera roll + slight wobble for relativistic feel
    camera.rotation.z = Math.sin(t * 0.6) * 0.15;
    camera.position.x = Math.sin(t * 0.9) * 0.4;
    camera.position.y = Math.cos(t * 0.7) * 0.4;

    if (elapsed > 2.1) {
      camera.rotation.z = 0;
      setStage("chronosphere");
    }
  });

  return (
    <group>
      <mesh material={material} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -55]}>
        <cylinderGeometry args={[10, 10, 130, 64, 1, true]} />
      </mesh>
      <StarStreaks />
      <pointLight position={[0, 0, -10]} intensity={3} color="#9d6bff" distance={60} />
    </group>
  );
}
