"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useExperience } from "@/lib/store";
import { worlds } from "@/lib/worlds";
import Sun from "@/components/r3f/Sun";
import WorldNode from "@/components/r3f/WorldNode";
import WorldEnvironment from "@/components/r3f/worlds/WorldEnvironments";
import OrbitRings from "@/components/r3f/OrbitRings";
import Rocket, { type RocketHandle } from "@/components/r3f/Rocket";
import { beep, staticBurst } from "@/lib/audio";

const DOCK_DURATION = 2.8;
const FLIGHT_SPEED = 22;
const ROCKET_SCALE = 0.38;
const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
// Speed-up factor so orbits are visible while preserving relative periods.
const ORBIT_TIME_SCALE = 10;
// Inner planets use real periods that are very short — cap visual spin so none race.
const MAX_ORBIT_DEG_PER_SEC = 3.5;

function orbitPos(w: (typeof worlds)[number], theta: number, out: THREE.Vector3) {
  const a = w.orbitRadius;
  const e = w.orbitEccentricity ?? 0;
  const inc = w.orbitInclination ?? 0;
  const node = w.orbitNode ?? 0;

  const r = (a * (1 - e * e)) / (1 + e * Math.cos(theta));
  out.set(Math.cos(theta) * r, 0, Math.sin(theta) * r);
  out.applyAxisAngle(new THREE.Vector3(1, 0, 0), inc);
  out.applyAxisAngle(new THREE.Vector3(0, 1, 0), node);
  return out;
}

function nearestPlanet(
  pos: THREE.Vector3,
  positions: THREE.Vector3[]
): { i: number; d: number } {
  let best = { i: -1, d: Infinity };
  for (let i = 0; i < positions.length; i++) {
    if (worlds[i]?.interactive === false) continue;
    const d = positions[i].distanceTo(pos);
    if (d < best.d) best = { i, d };
  }
  return best;
}

export default function HubScene() {
  const stage = useExperience((s) => s.stage);
  const activeWorld = useExperience((s) => s.activeWorld);
  const dockWorld = useExperience((s) => s.dockWorld);
  const completeDock = useExperience((s) => s.completeDock);
  const setNearWorld = useExperience((s) => s.setNearWorld);
  const setPanel = useExperience((s) => s.setPanel);
  const travelDiscovered = useExperience((s) => s.travelDiscovered);
  const setTravelDiscovered = useExperience((s) => s.setTravelDiscovered);
  const setScan = useExperience((s) => s.setScan);
  const { camera, pointer } = useThree();

  const scanProgress = useRef(0);
  const lastScanPush = useRef(0);
  const wasScanning = useRef(false);

  const nodeRefs = useRef<(THREE.Group | null)[]>([]);
  const positions = useRef<THREE.Vector3[]>(
    worlds.map(() => new THREE.Vector3())
  );
  const tRef = useRef(0);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const camTarget = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const currentLook = useRef(new THREE.Vector3(0, 0, 0));
  const forward = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const moveDir = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  const rocketRef = useRef<THREE.Group>(null);
  const rocketApi = useRef<RocketHandle>(null);
  const rocketPos = useRef(new THREE.Vector3(18, 0.6, 0));
  const rocketDir = useRef(new THREE.Vector3(0, 0, -1));
  const lookTmp = useMemo(() => new THREE.Vector3(), []);
  const keys = useRef({
    left: false,
    right: false,
    up: false,
    down: false,
    shift: false,
  });

  const dockT = useRef(0);
  const dockStart = useRef(new THREE.Vector3());
  const dockTarget = useRef(new THREE.Vector3());
  const dockStarted = useRef(false);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (stage !== "chronosphere") return;
      if (e.key === "Shift") keys.current.shift = true;
      if (e.key === "ArrowLeft") keys.current.left = true;
      if (e.key === "ArrowRight") keys.current.right = true;
      if (e.key === "ArrowUp") keys.current.up = true;
      if (e.key === "ArrowDown") keys.current.down = true;
      if (e.key === "Enter") {
        const rp = rocketPos.current;
        const best = nearestPlanet(rp, positions.current);
        if (best.i < 0) return;
        const w = worlds[best.i];
        // can't dock the travel asteroid until it's been scanned/discovered
        if (w.id === "travel" && !useExperience.getState().travelDiscovered) return;
        const threshold = w.size * 5.5;
        if (best.d < threshold) dockWorld(w.id);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === "Shift") keys.current.shift = false;
      if (e.key === "ArrowLeft") keys.current.left = false;
      if (e.key === "ArrowRight") keys.current.right = false;
      if (e.key === "ArrowUp") keys.current.up = false;
      if (e.key === "ArrowDown") keys.current.down = false;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [dockWorld, stage]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (window.localStorage.getItem("discoveredTravelWorld") === "1") {
        setTravelDiscovered(true);
        scanProgress.current = 1;
      }
    } catch {
      /* ignore */
    }
  }, [setTravelDiscovered]);

  useEffect(() => {
    if (stage === "docking") {
      dockT.current = 0;
      dockStarted.current = false;
    }
  }, [stage, activeWorld]);

  useFrame((state, delta) => {
    const orbiting = stage === "chronosphere" || stage === "docking";
    if (orbiting) tRef.current += delta;
    const t = tRef.current;

    worlds.forEach((w, i) => {
      // Approximate "current" positions using mean longitude at J2000 + mean motion.
      const period = w.orbitPeriodDays ?? (Math.PI * 2) / Math.max(1e-6, w.speed);
      const meanLonDeg = w.meanLongitudeDeg ?? (w.angle * 180) / Math.PI;
      const daysSinceJ2000 = (Date.now() - J2000_MS) / 86400000;
      const thetaNow =
        THREE.MathUtils.degToRad(meanLonDeg) +
        (daysSinceJ2000 * Math.PI * 2) / Math.max(1e-6, period);

      const rawSpeed =
        (ORBIT_TIME_SCALE * Math.PI * 2) / Math.max(1e-6, period);
      const maxSpeed = THREE.MathUtils.degToRad(MAX_ORBIT_DEG_PER_SEC);
      const angle = thetaNow + t * Math.min(rawSpeed, maxSpeed);
      orbitPos(w, angle, positions.current[i]);
      const g = nodeRefs.current[i];
      if (g) g.position.copy(positions.current[i]);
    });

    // free 3D flight — no collision, can fly through planets
    if (stage === "chronosphere" && rocketRef.current) {
      const k = keys.current;
      moveDir.set(0, 0, 0);

      if (k.shift) {
        if (k.up) moveDir.y += 1;
        if (k.down) moveDir.y -= 1;
      } else {
        camera.getWorldDirection(forward);
        forward.y = 0;
        if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
        else forward.normalize();
        right.crossVectors(up, forward).normalize();

        if (k.up) moveDir.add(forward);
        if (k.down) moveDir.sub(forward);
        if (k.left) moveDir.add(right);
        if (k.right) moveDir.sub(right);
      }

      const moving = k.up || k.down || k.left || k.right;
      if (moveDir.lengthSq() > 0) {
        moveDir.normalize();
        // smoothly turn the nose toward the new travel direction
        rocketDir.current.lerp(moveDir, Math.min(1, delta * 6)).normalize();
        rocketPos.current.addScaledVector(moveDir, FLIGHT_SPEED * delta);
      }
      // engine fire: strong while thrusting, gentle idle glow otherwise
      rocketApi.current?.setThrust(moving ? 1 : 0.18);

      rocketRef.current.position.copy(rocketPos.current);
      rocketRef.current.scale.setScalar(ROCKET_SCALE);
      // orient nose along direction of travel (model nose is pitched to -Z)
      lookTmp.copy(rocketPos.current).add(rocketDir.current);
      rocketRef.current.lookAt(lookTmp);
      // gentle bank into turns
      rocketRef.current.rotateZ(Math.sin(state.clock.elapsedTime * 2) * 0.04);

      const best = nearestPlanet(rocketPos.current, positions.current);
      if (best.i >= 0) {
        const w = worlds[best.i];
        const hintThreshold = w.size * 5.5;
        const visible =
          !w.hidden || w.id !== "travel" ? true : travelDiscovered || best.d < (w.discoverRadius ?? hintThreshold);
        setNearWorld(best.d < hintThreshold && visible ? w.id : null);
      } else {
        setNearWorld(null);
      }
    }

    // anomaly scanner: fly close to the hidden travel asteroid to "scan" it.
    if (stage === "chronosphere" && !travelDiscovered) {
      const travelIdx = worlds.findIndex((w) => w.id === "travel");
      if (travelIdx >= 0) {
        const w = worlds[travelIdx];
        const d = positions.current[travelIdx].distanceTo(rocketPos.current);
        const scanRadius = w.discoverRadius ?? w.size * 6;

        const inRange = d < scanRadius;
        if (inRange) {
          // closer = faster fill (0.18/s at the edge, ~0.6/s near the core)
          const closeness = 1 - d / scanRadius; // 0..1
          const rate = 0.18 + closeness * 0.42;
          scanProgress.current = Math.min(1, scanProgress.current + rate * delta);
          if (!wasScanning.current) {
            wasScanning.current = true;
            beep(680, 0.07, 0.04);
          }
        } else {
          scanProgress.current = Math.max(0, scanProgress.current - 0.35 * delta);
          if (wasScanning.current) wasScanning.current = false;
        }

        // throttle store writes for the HUD overlay
        const now = state.clock.elapsedTime;
        if (now - lastScanPush.current > 0.06) {
          lastScanPush.current = now;
          setScan(inRange && scanProgress.current < 1, scanProgress.current);
        }

        // completed
        if (scanProgress.current >= 1) {
          setTravelDiscovered(true);
          setScan(false, 1);
          wasScanning.current = false;
          beep(880, 0.09, 0.05);
          window.setTimeout(() => beep(1180, 0.12, 0.05), 110);
          staticBurst(0.18, 0.03);
          try {
            window.localStorage.setItem("discoveredTravelWorld", "1");
          } catch {
            /* ignore */
          }
        }
      }
    } else if (stage !== "chronosphere" && wasScanning.current) {
      wasScanning.current = false;
      setScan(false, scanProgress.current);
    }

    // docking approach — rocket flies into the planet
    if (stage === "docking" && rocketRef.current && activeWorld) {
      const idx = worlds.findIndex((w) => w.id === activeWorld);
      if (idx >= 0) {
        if (!dockStarted.current) {
          dockStart.current.copy(rocketPos.current);
          dockTarget.current.copy(positions.current[idx]);
          dockStarted.current = true;
        }

        dockT.current += delta;
        const progress = Math.min(dockT.current / DOCK_DURATION, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        rocketRef.current.position.lerpVectors(
          dockStart.current,
          dockTarget.current,
          eased
        );
        rocketPos.current.copy(rocketRef.current.position);

        const scale = THREE.MathUtils.lerp(ROCKET_SCALE, 0.12, eased);
        rocketRef.current.scale.setScalar(scale);
        rocketRef.current.rotation.y += delta * 4;
        rocketApi.current?.setThrust(0.9);

        if (progress >= 1) completeDock();
      }
    }

    if (stage === "chronosphere") {
      lookTarget.set(pointer.x * 1.6, pointer.y * 1.0, 0);
    } else if (stage === "world" && activeWorld) {
      const idx = worlds.findIndex((w) => w.id === activeWorld);
      const p = positions.current[idx];
      const dir = tmp.copy(p).normalize();
      const dist = worlds[idx].size * 3.4 + 6;
      camTarget.set(p.x + dir.x * dist, p.y + 3, p.z + dir.z * dist);
      lookTarget.copy(p);
    } else if (stage === "docking" && activeWorld) {
      const idx = worlds.findIndex((w) => w.id === activeWorld);
      const p = positions.current[idx];
      camTarget.set(
        p.x + (rocketPos.current.x - p.x) * 0.3 + 4,
        p.y + 2,
        p.z + (rocketPos.current.z - p.z) * 0.3 + 4
      );
      lookTarget.copy(p);
      camera.position.lerp(camTarget, 1 - Math.pow(0.0015, delta));
      currentLook.current.lerp(lookTarget, 1 - Math.pow(0.0015, delta));
      camera.lookAt(currentLook.current);
    }

    if (stage === "world") {
      camera.position.lerp(camTarget, 1 - Math.pow(0.0025, delta));
      currentLook.current.lerp(lookTarget, 1 - Math.pow(0.0025, delta));
      camera.lookAt(currentLook.current);
    }
  });

  const freeFlight = stage === "chronosphere" || stage === "docking";

  return (
    <group>
      {stage === "chronosphere" && (
        <OrbitControls
          makeDefault
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.5}
          minDistance={10}
          maxDistance={108}
          target={[0, 0, 0]}
        />
      )}
      <OrbitRings />
      <Sun onSelect={() => setPanel("about")} />

      {freeFlight && (
        <group ref={rocketRef} position={[18, 0.6, 0]} scale={ROCKET_SCALE}>
          {/* pitch the model so its nose (+Y) points to +Z; Object3D.lookAt
              orients +Z toward the target, so the nose leads and fire trails */}
          <group rotation={[Math.PI / 2, 0, 0]}>
            <Rocket ref={rocketApi} scale={1} />
          </group>
          {/* fill light so the hull is always readable against deep space */}
          <pointLight color="#cfe6ff" intensity={6} distance={10} position={[1.5, 2, 2]} />
        </group>
      )}

      {worlds.map((w, i) => {
        const hiddenTravel = w.id === "travel" && !travelDiscovered;
        const isActive = activeWorld === w.id && stage === "world";
        return (
          <group
            key={w.id}
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
          >
            {hiddenTravel ? (
              <AnomalyMarker />
            ) : isActive ? (
              <WorldEnvironment id={w.id} />
            ) : (
              <WorldNode
                meta={w}
                dimmed={stage === "world" || stage === "docking"}
                onSelect={() => {
                  if (w.interactive === false) return;
                  dockWorld(w.id);
                }}
              />
            )}
          </group>
        );
      })}
    </group>
  );
}

// Faint, unlabeled "unknown signal" rock shown before the travel asteroid is
// discovered — so the player has something to actually fly toward and scan.
function AnomalyMarker() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (!ref.current) return;
    ref.current.rotation.y += 0.01;
    ref.current.rotation.x += 0.004;
    const p = 0.92 + Math.sin(s.clock.elapsedTime * 2) * 0.08;
    ref.current.scale.setScalar(p);
  });
  return (
    <group>
      <mesh ref={ref}>
        <icosahedronGeometry args={[1.1, 0]} />
        <meshStandardMaterial
          color="#3a3550"
          emissive="#6a54a8"
          emissiveIntensity={0.55}
          roughness={0.95}
          metalness={0.15}
          flatShading
        />
      </mesh>
      <pointLight color="#9d6bff" intensity={1.2} distance={14} />
    </group>
  );
}
