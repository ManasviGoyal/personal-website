"use client";

import { Stars, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useExperience } from "@/lib/store";
import Sun from "@/components/r3f/Sun";
import OrbitRings from "@/components/r3f/OrbitRings";
import Rocket, { type RocketHandle } from "@/components/r3f/Rocket";

const TEX =
  "https://cdn.jsdelivr.net/gh/jeromeetienne/threex.planets@master/images/";
const DURATION = 6.4;

const CAM_START = new THREE.Vector3(0, 6, 16);
const CAM_END = new THREE.Vector3(0, 38, 68);
const EARTH_START = new THREE.Vector3(0, 0, 0);
const EARTH_END = new THREE.Vector3(20, -1.2, 14);
const SUN_CENTER = new THREE.Vector3(0, 0, 0);

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function setGroupOpacity(group: THREE.Group, alpha: number) {
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (!("opacity" in m)) continue;
      if (m.userData.baseOpacity === undefined) {
        m.userData.baseOpacity = m.opacity;
      }
      m.transparent = true;
      m.opacity = (m.userData.baseOpacity as number) * alpha;
    }
  });
}

function EarthSphere() {
  const earthMap = useTexture(TEX + "earthmap1k.jpg");
  const cloudMap = useTexture(TEX + "earthcloudmap.jpg");
  const group = useRef<THREE.Group>(null);

  useMemo(() => {
    earthMap.colorSpace = THREE.SRGBColorSpace;
    cloudMap.colorSpace = THREE.SRGBColorSpace;
  }, [earthMap, cloudMap]);

  useFrame((state) => {
    if (group.current) group.current.rotation.y = state.clock.elapsedTime * 0.08;
  });

  return (
    <group ref={group}>
      <mesh name="earth-surface">
        <sphereGeometry args={[10, 64, 64]} />
        <meshStandardMaterial
          map={earthMap}
          transparent
          opacity={1}
          roughness={0.85}
          metalness={0.05}
        />
      </mesh>
      <mesh scale={1.015}>
        <sphereGeometry args={[10, 48, 48]} />
        <meshStandardMaterial
          map={cloudMap}
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </mesh>
      <mesh scale={1.06}>
        <sphereGeometry args={[10, 32, 32]} />
        <meshBasicMaterial
          color="#7ec8ff"
          transparent
          opacity={0.18}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export default function OrbitEntryScene() {
  const enterHub = useExperience((s) => s.enterHub);
  const { camera } = useThree();
  const startTime = useRef<number | null>(null);
  const rocket = useRef<RocketHandle>(null);
  const rocketGroup = useRef<THREE.Group>(null);
  const earthGroup = useRef<THREE.Group>(null);
  const solarGroup = useRef<THREE.Group>(null);
  const ringsGroup = useRef<THREE.Group>(null);
  const solarPrimed = useRef(false);
  const ringsPrimed = useRef(false);
  const earthLight = useRef<THREE.PointLight>(null);
  const sunLight = useRef<THREE.DirectionalLight>(null);

  const camPos = useMemo(() => new THREE.Vector3(), []);
  const lookAt = useMemo(() => new THREE.Vector3(), []);
  const earthPos = useMemo(() => new THREE.Vector3(), []);
  const lightOffset = useMemo(() => new THREE.Vector3(8, 10, 6), []);

  useEffect(() => {
    camera.position.copy(CAM_START);
    camera.lookAt(EARTH_START);
  }, [camera]);

  useFrame((state) => {
    if (startTime.current === null) startTime.current = state.clock.elapsedTime;
    const elapsed = state.clock.elapsedTime - startTime.current;
    const u = easeInOutCubic(Math.min(1, elapsed / DURATION));

    earthPos.lerpVectors(EARTH_START, EARTH_END, Math.pow(u, 0.92));
    if (earthGroup.current) {
      earthGroup.current.position.copy(earthPos);
      const earthScale = THREE.MathUtils.lerp(1, 0.13, Math.pow(u, 1.05));
      earthGroup.current.scale.setScalar(earthScale);
      setGroupOpacity(earthGroup.current, THREE.MathUtils.lerp(1, 0.92, u));
    }

    const lookBlend = smoothstep(0.18, 0.72, u);
    lookAt.lerpVectors(earthPos, SUN_CENTER, lookBlend);

    camPos.lerpVectors(CAM_START, CAM_END, u);
    camera.position.copy(camPos);
    camera.lookAt(lookAt);

    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = THREE.MathUtils.lerp(52, 55, u);
    cam.updateProjectionMatrix();

    if (rocketGroup.current) {
      const rocketFade = 1 - smoothstep(0.08, 0.38, u);
      rocketGroup.current.position.set(
        earthPos.x + Math.sin(elapsed * 0.7) * 0.3,
        earthPos.y + 8 + elapsed * 2.2,
        earthPos.z + 1.2 + elapsed * 1.1
      );
      rocketGroup.current.rotation.z = Math.sin(elapsed * 3) * 0.05;
      rocketGroup.current.scale.setScalar(
        THREE.MathUtils.lerp(0.32, 0.04, u) * rocketFade
      );
      setGroupOpacity(rocketGroup.current, rocketFade);
    }
    rocket.current?.setThrust(THREE.MathUtils.lerp(0.75, 0.1, u) * (1 - u));

    if (earthLight.current) {
      earthLight.current.intensity = THREE.MathUtils.lerp(2.4, 0.15, u);
      earthLight.current.position.copy(earthPos).add(lightOffset);
    }
    if (sunLight.current) {
      sunLight.current.intensity = THREE.MathUtils.lerp(0, 1.35, smoothstep(0.2, 0.82, u));
    }

    if (solarGroup.current) {
      if (!solarPrimed.current) {
        setGroupOpacity(solarGroup.current, 0);
        solarPrimed.current = true;
      }

      const sunReveal = smoothstep(0.12, 0.78, u);
      solarGroup.current.visible = sunReveal > 0.02;
      solarGroup.current.scale.setScalar(THREE.MathUtils.lerp(0.12, 1, sunReveal));
      setGroupOpacity(solarGroup.current, sunReveal);
    }

    if (ringsGroup.current) {
      const ringReveal = smoothstep(0.48, 0.95, u);
      if (!ringsPrimed.current) {
        setGroupOpacity(ringsGroup.current, 0);
        ringsPrimed.current = true;
      }
      ringsGroup.current.visible = ringReveal > 0.05;
      setGroupOpacity(ringsGroup.current, ringReveal);
    }

    if (elapsed >= DURATION) enterHub();
  });

  return (
    <group>
      <ambientLight intensity={0.12} />
      <pointLight
        ref={earthLight}
        color="#aecbff"
        intensity={2.4}
        distance={80}
        position={[8, 10, 6]}
      />
      <directionalLight
        ref={sunLight}
        position={[40, 30, 20]}
        intensity={0}
        color="#fff4e8"
      />

      <Stars
        radius={220}
        depth={90}
        count={3200}
        factor={3}
        saturation={0.1}
        fade
        speed={0.08}
      />

      <group ref={earthGroup}>
        <EarthSphere />
      </group>

      <group ref={rocketGroup} position={[0, 8, 1.2]}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <Rocket ref={rocket} scale={0.32} />
        </group>
      </group>

      <group ref={solarGroup} visible={false}>
        <Sun />
      </group>
      <group ref={ringsGroup} visible={false}>
        <OrbitRings />
      </group>
    </group>
  );
}
