"use client";

import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const TEX =
  "https://cdn.jsdelivr.net/gh/jeromeetienne/threex.planets@master/images/";

function makeGlowTexture() {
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
  g.addColorStop(0, "rgba(255,240,200,0.95)");
  g.addColorStop(0.22, "rgba(255,188,90,0.65)");
  g.addColorStop(0.55, "rgba(255,140,70,0.25)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function Sun({ onSelect }: { onSelect?: () => void }) {
  const group = useRef<THREE.Group>(null);
  const corona = useRef<THREE.Sprite>(null);

  const sunMap = useTexture(TEX + "sunmap.jpg");
  const coronaTex = useMemo(() => makeGlowTexture(), []);

  const coronaMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: coronaTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.85,
      }),
    [coronaTex]
  );

  useMemo(() => {
    sunMap.colorSpace = THREE.SRGBColorSpace;
  }, [sunMap]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) group.current.rotation.y = t * 0.03;
    if (corona.current) {
      const pulse = 1 + Math.sin(t * 0.9) * 0.035;
      corona.current.scale.setScalar(22 * pulse);
      (corona.current.material as THREE.SpriteMaterial).opacity =
        0.82 + Math.sin(t * 1.2) * 0.06;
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
      {/* corona sprite behind the photosphere */}
      <sprite ref={corona} material={coronaMat} scale={[22, 22, 1]} />

      {/* photosphere */}
      <mesh>
        <sphereGeometry args={[5.2, 64, 64]} />
        <meshStandardMaterial
          map={sunMap}
          emissive={"#ffffff"}
          emissiveMap={sunMap}
          emissiveIntensity={1.35}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* warm key light for the whole system */}
      <pointLight color="#ffd9a8" intensity={14} distance={260} />
    </group>
  );
}

