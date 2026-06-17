"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

// Landing: starfield only — no planet so hero text stays readable.
export default function MissionControlScene() {
  const { camera, pointer } = useThree();
  const base = useMemo(() => new THREE.Vector3(0, 0, 18), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const desired = new THREE.Vector3(
      base.x + Math.sin(t * 0.08) * 0.4 + pointer.x * 0.3,
      base.y + Math.cos(t * 0.1) * 0.2 + pointer.y * 0.2,
      base.z
    );
    camera.position.lerp(desired, 1 - Math.pow(0.001, delta));
    camera.lookAt(0, 0, 0);
  });

  return null;
}
