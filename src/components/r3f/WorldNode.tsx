"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import type { WorldMeta } from "@/lib/worlds";
import { PlanetVisual } from "./PlanetVisuals";

export default function WorldNode({
  meta,
  onSelect,
  dimmed,
}: {
  meta: WorldMeta;
  onSelect: () => void;
  dimmed: boolean;
}) {
  const body = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const phase = useMemo(() => meta.angle * 1.7, [meta.angle]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const breathe = 1 + Math.sin(t * 1.3 + phase) * 0.04;
    const hoverBoost = hovered ? 1.12 : 1;

    if (body.current) {
      const target = hoverBoost * breathe;
      body.current.scale.lerp(
        new THREE.Vector3(target, target, target),
        hovered ? 0.12 : 0.08
      );
      body.current.rotation.y += delta * 0.15;
    }

  });

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        if (meta.interactive === false) return;
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (meta.interactive === false) return;
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      {/* no hub halo rings: keep the system realistic */}

      <PlanetVisual
        meta={meta}
        dimmed={dimmed}
        hovered={hovered}
        bodyRef={body}
      />

      {hovered && meta.interactive !== false && (
        <pointLight
          color={meta.accent}
          intensity={2.5}
          distance={12}
          position={[0, meta.size, 0]}
        />
      )}

      {meta.label !== false && (
        <Html
          center
          position={[0, meta.size + 2.4, 0]}
          distanceFactor={20}
          className="pointer-events-none select-none"
          zIndexRange={[0, 0]}
        >
          <div
            className="whitespace-nowrap text-center transition-all duration-200"
            style={{
              opacity: dimmed ? 0.3 : hovered ? 1 : 0.85,
              transform: hovered ? "scale(1.08)" : "scale(1)",
            }}
          >
            <div
              className="rounded-lg border bg-space-deep/90 px-4 py-2.5 shadow-lg backdrop-blur-md"
              style={{
                borderColor: hovered ? meta.color : "rgba(255,255,255,0.15)",
                boxShadow: hovered
                  ? `0 0 36px ${meta.color}77`
                  : undefined,
              }}
            >
              <div
                className="text-base font-bold tracking-wide text-white md:text-xl"
                style={{ textShadow: hovered ? `0 0 20px ${meta.color}` : undefined }}
              >
                {meta.title}
              </div>
              <div className="mt-1 text-xs text-plasma-cyan/90 md:text-sm">
                {meta.subtitle}
              </div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
