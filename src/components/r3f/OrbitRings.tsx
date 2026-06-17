"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { worlds } from "@/lib/worlds";

function orbitPoint(w: (typeof worlds)[number], theta: number) {
  const a = w.orbitRadius;
  const e = w.orbitEccentricity ?? 0;
  const inc = w.orbitInclination ?? 0;
  const node = w.orbitNode ?? 0;

  // Polar form of ellipse with focus at origin (Kepler-ish feel).
  const r = (a * (1 - e * e)) / (1 + e * Math.cos(theta));
  const p = new THREE.Vector3(Math.cos(theta) * r, 0, Math.sin(theta) * r);

  // Inclination about X, then rotate orbital plane around Y (ascending node).
  p.applyAxisAngle(new THREE.Vector3(1, 0, 0), inc);
  p.applyAxisAngle(new THREE.Vector3(0, 1, 0), node);
  return p;
}

export default function OrbitRings() {
  const rings = useMemo(
    () =>
      worlds.map((w) => {
        const pts: THREE.Vector3[] = [];
        const seg = 128;
        for (let i = 0; i <= seg; i++) {
          const a = (i / seg) * Math.PI * 2;
          pts.push(orbitPoint(w, a));
        }
        return new THREE.BufferGeometry().setFromPoints(pts);
      }),
    []
  );

  return (
    <group>
      {rings.map((g, i) => (
        <primitive
          key={i}
          object={
            new THREE.Line(
              g,
              new THREE.LineBasicMaterial({
                color: worlds[i].accent,
                transparent: true,
                opacity: 0.12,
              })
            )
          }
        />
      ))}
    </group>
  );
}
