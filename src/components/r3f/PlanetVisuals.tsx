"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";
import type { WorldId, WorldMeta } from "@/lib/worlds";

type Props = {
  meta: WorldMeta;
  dimmed: boolean;
  hovered: boolean;
  bodyRef: React.RefObject<THREE.Group | null>;
};

// CORS-enabled CDN (jsDelivr) serving real planet texture maps.
const TEX =
  "https://cdn.jsdelivr.net/gh/jeromeetienne/threex.planets@master/images/";

type PlanetCfg = {
  map: string;
  bump?: string;
  clouds?: string;
  ring?: { tex: string; inner: number; outer: number };
  atmosphere?: string; // rim-glow color
  tilt?: number; // axial tilt (radians)
  roughness?: number;
  metalness?: number;
};

// Each portfolio world is mapped to a real solar-system body.
const PLANETS: Record<WorldId, PlanetCfg> = {
  experience: {
    map: "jupitermap.jpg", // banded gas giant
    tilt: 0.05,
    roughness: 1,
  },
  education: {
    map: "saturnmap.jpg",
    ring: { tex: "saturnringcolor.jpg", inner: 1.35, outer: 2.3 },
    tilt: 0.47,
    roughness: 1,
  },
  research: {
    map: "neptunemap.jpg", // deep icy blue
    atmosphere: "#3d6cff",
    tilt: 0.49,
    roughness: 1,
  },
  projects: {
    map: "marsmap1k.jpg",
    bump: "marsbump1k.jpg",
    tilt: 0.44,
    roughness: 1,
  },
  skills: {
    map: "earthmap1k.jpg",
    bump: "earthbump1k.jpg",
    clouds: "earthcloudmap.jpg",
    atmosphere: "#5aa9ff",
    tilt: 0.41,
    roughness: 0.85,
  },
  travel: {
    map: "mercurymap.jpg", // rocky little world
    bump: "mercurybump.jpg",
    tilt: 0.02,
    roughness: 1,
  },
  uranus: {
    map: "uranusmap.jpg",
    tilt: 1.71, // Uranus' extreme tilt (visual flourish)
    roughness: 1,
  },
  neptune: {
    map: "neptunemap.jpg",
    atmosphere: "#3d6cff",
    tilt: 0.49,
    roughness: 1,
  },
};

function buildRingGeometry(inner: number, outer: number) {
  const geo = new THREE.RingGeometry(inner, outer, 96);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const r = v.length();
    const u = (r - inner) / (outer - inner);
    uv.setXY(i, u, 0.5);
  }
  uv.needsUpdate = true;
  return geo;
}

function RealisticPlanet({ meta, dimmed, hovered, bodyRef }: Props) {
  const cfg = PLANETS[meta.id as WorldId] ?? PLANETS.travel;

  const urls = useMemo(() => {
    const list: string[] = [TEX + cfg.map];
    if (cfg.bump) list.push(TEX + cfg.bump);
    if (cfg.clouds) list.push(TEX + cfg.clouds);
    if (cfg.ring) list.push(TEX + cfg.ring.tex);
    return list;
  }, [cfg]);

  const textures = useTexture(urls);

  let idx = 0;
  const map = textures[idx++];
  const bumpMap = cfg.bump ? textures[idx++] : null;
  const cloudMap = cfg.clouds ? textures[idx++] : null;
  const ringMap = cfg.ring ? textures[idx++] : null;

  useMemo(() => {
    if (map) map.colorSpace = THREE.SRGBColorSpace;
    if (ringMap) {
      ringMap.colorSpace = THREE.SRGBColorSpace;
      ringMap.wrapS = THREE.ClampToEdgeWrapping;
      ringMap.wrapT = THREE.ClampToEdgeWrapping;
    }
  }, [map, ringMap]);

  const ringGeo = useMemo(
    () =>
      cfg.ring
        ? buildRingGeometry(meta.size * cfg.ring.inner, meta.size * cfg.ring.outer)
        : null,
    [cfg.ring, meta.size]
  );

  const clouds = useRef<THREE.Mesh>(null);
  useFrame((_, d) => {
    if (clouds.current) clouds.current.rotation.y += d * 0.04;
  });

  const emissiveIntensity = dimmed ? 0.12 : hovered ? 0.5 : 0.28;

  return (
    <group ref={bodyRef}>
      <group rotation={[cfg.tilt ?? 0, 0, 0]}>
        {/* planet body */}
        <mesh>
          <sphereGeometry args={[meta.size, 64, 64]} />
          <meshStandardMaterial
            map={map}
            bumpMap={bumpMap ?? undefined}
            bumpScale={bumpMap ? 0.04 : 0}
            // self-illuminate softly so the night side stays readable in deep space
            emissive={"#ffffff"}
            emissiveMap={map}
            emissiveIntensity={emissiveIntensity}
            roughness={cfg.roughness ?? 1}
            metalness={cfg.metalness ?? 0.05}
          />
        </mesh>

        {/* clouds (Earth) */}
        {cloudMap && (
          <mesh ref={clouds} scale={1.015}>
            <sphereGeometry args={[meta.size, 48, 48]} />
            <meshStandardMaterial
              map={cloudMap}
              alphaMap={cloudMap}
              transparent
              opacity={0.55}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* atmosphere rim glow (Earth/Neptune) */}
        {cfg.atmosphere && (
          <mesh scale={1.12}>
            <sphereGeometry args={[meta.size, 32, 32]} />
            <meshBasicMaterial
              color={cfg.atmosphere}
              transparent
              opacity={hovered ? 0.22 : 0.14}
              side={THREE.BackSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* ring system (Saturn) */}
        {ringGeo && ringMap && (
          <mesh geometry={ringGeo} rotation={[Math.PI / 2 - 0.45, 0, 0]}>
            <meshBasicMaterial
              map={ringMap}
              side={THREE.DoubleSide}
              transparent
              opacity={dimmed ? 0.5 : 0.9}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {/* gentle ambiance light so the planet pops near the dark core */}
      <pointLight
        color={meta.accent}
        intensity={hovered ? 1.6 : 0.6}
        distance={meta.size * 6}
      />
    </group>
  );
}

export function PlanetVisual(props: Props) {
  return <RealisticPlanet {...props} />;
}
