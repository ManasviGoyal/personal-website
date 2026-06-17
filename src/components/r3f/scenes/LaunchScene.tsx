"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useExperience } from "@/lib/store";
import Rocket, { RocketHandle } from "@/components/r3f/Rocket";
import { launchRoar } from "@/lib/audio";

function makeSoftTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d")!;
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.4, "rgba(225,230,250,0.45)");
  g.addColorStop(1, "rgba(190,200,230,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

// Billowing ground smoke cloud at the pad.
function GroundSmoke({ active }: { active: boolean }) {
  const count = 340;
  const ref = useRef<THREE.Points>(null);
  const tex = useMemo(() => makeSoftTexture(), []);
  const data = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const vel: number[] = [];
    const life: number[] = [];
    const seed: number[] = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 1.4;
      positions[i * 3 + 1] = -1.3;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
      vel.push(
        (Math.random() - 0.5) * 2.2,
        Math.random() * 0.5 + 0.1,
        (Math.random() - 0.5) * 2.2
      );
      life.push(Math.random());
      seed.push(0.6 + Math.random() * 1.2);
    }
    return { positions, vel, life, seed };
  }, []);

  useFrame((_, delta) => {
    if (!ref.current || !active) return;
    const pos = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      data.life[i] += delta * 0.4;
      if (data.life[i] > 1) {
        data.life[i] = 0;
        pos[i * 3] = (Math.random() - 0.5) * 1.2;
        pos[i * 3 + 1] = -1.3;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 1.2;
      }
      pos[i * 3] += data.vel[i * 3] * delta;
      pos[i * 3 + 1] += data.vel[i * 3 + 1] * delta;
      pos[i * 3 + 2] += data.vel[i * 3 + 2] * delta;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={tex}
        size={3.4}
        sizeAttenuation
        transparent
        opacity={0.55}
        depthWrite={false}
        color="#e6ebfb"
        blending={THREE.NormalBlending}
      />
    </points>
  );
}

// Glowing exhaust trail that follows the rising rocket.
function ExhaustTrail({
  rocketGroup,
  launching,
}: {
  rocketGroup: React.RefObject<THREE.Group | null>;
  launching: boolean;
}) {
  const count = 120;
  const ref = useRef<THREE.Points>(null);
  const tex = useMemo(() => makeSoftTexture(), []);
  const cursor = useRef(0);
  const positions = useMemo(() => new Float32Array(count * 3), []);
  const alphas = useMemo(() => new Float32Array(count).fill(0), []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position.array as Float32Array;

    if (launching && rocketGroup.current) {
      const y = rocketGroup.current.position.y;
      // spawn a couple particles at the nozzle each frame
      for (let k = 0; k < 2; k++) {
        const i = cursor.current % count;
        pos[i * 3] = (Math.random() - 0.5) * 0.3;
        pos[i * 3 + 1] = y - 1.0;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
        alphas[i] = 1;
        cursor.current++;
      }
    }
    for (let i = 0; i < count; i++) {
      alphas[i] = Math.max(0, alphas[i] - delta * 0.8);
      pos[i * 3 + 1] -= delta * 1.5; // drift down/back
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={tex}
        size={1.4}
        sizeAttenuation
        transparent
        opacity={0.8}
        depthWrite={false}
        color="#ffb066"
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function LaunchScene() {
  const stage = useExperience((s) => s.stage);
  const setStage = useExperience((s) => s.setStage);
  const rocket = useRef<RocketHandle>(null);
  const rocketGroup = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const launchTime = useRef<number | null>(null);
  const startY = useRef(0);
  const stopRoar = useRef<null | (() => void)>(null);

  useEffect(() => {
    camera.position.set(5.5, 2.2, 11);
    camera.lookAt(0, 2, 0);
  }, [camera]);

  // engine roar starts exactly when the rocket starts rising
  useEffect(() => {
    if (stage === "launch") {
      stopRoar.current = launchRoar(3.4);
    }
    return () => {
      if (stopRoar.current) {
        stopRoar.current();
        stopRoar.current = null;
      }
    };
  }, [stage]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (stage === "countdown") {
      rocket.current?.setThrust(0.18 + Math.sin(t * 9) * 0.07);
      const desired = new THREE.Vector3(
        5 + Math.sin(t * 0.3) * 0.4,
        2.1,
        10
      );
      camera.position.lerp(desired, 1 - Math.pow(0.01, delta));
      camera.lookAt(0, 1.6, 0);
    }

    if (stage === "launch") {
      if (launchTime.current === null) {
        launchTime.current = t;
        startY.current = rocketGroup.current?.position.y ?? 0;
      }
      const elapsed = t - launchTime.current;

      // Build thrust over the first ~0.7s (engines spool while held on the
      // pad), then release — keeps the visual in sync with the roar audio.
      const hold = 0.7;
      rocket.current?.setThrust(Math.min(1, 0.3 + (elapsed / hold) * 0.7));
      const climb = Math.max(0, elapsed - hold);
      const y = startY.current + 0.5 * 4.2 * climb * climb;

      if (rocketGroup.current) {
        rocketGroup.current.position.y = y;
        rocketGroup.current.rotation.z = Math.sin(t * 26) * 0.006;
      }

      // strong shake during the hold/ignition, easing as it climbs away
      const shake = Math.max(0, 1 - climb * 0.3);
      const desired = new THREE.Vector3(
        4 + Math.sin(t * 42) * 0.32 * shake,
        y + 2 + Math.cos(t * 37) * 0.28 * shake,
        9
      );
      camera.position.lerp(desired, 1 - Math.pow(0.0001, delta));
      camera.lookAt(
        Math.sin(t * 50) * 0.05 * shake,
        y + 1.2 + Math.cos(t * 44) * 0.05 * shake,
        0
      );

      if (elapsed > 3.2) setStage("orbit-entry");
    }
  });

  const launching = stage === "launch";

  return (
    <group>
      <directionalLight position={[8, 12, 6]} intensity={1.3} color="#aecbff" />
      <pointLight position={[0, 6, 6]} intensity={1.6} color="#36e0ff" />

      <group ref={rocketGroup}>
        <Rocket ref={rocket} scale={1.05} />
      </group>

      <GroundSmoke active />
      <ExhaustTrail rocketGroup={rocketGroup} launching={launching} />

      {/* launch pad */}
      <mesh position={[0, -1.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6, 48]} />
        <meshStandardMaterial color="#0a1130" metalness={0.6} roughness={0.6} />
      </mesh>
      <gridHelper
        args={[40, 40, "#1b3a6b", "#0d1f44"]}
        position={[0, -1.49, 0]}
      />

      {/* gantry towers */}
      <mesh position={[2.4, 0.5, 0]}>
        <boxGeometry args={[0.16, 5, 0.16]} />
        <meshStandardMaterial color="#26314f" metalness={0.7} roughness={0.5} />
      </mesh>
      <mesh position={[-2.2, 0.2, -0.8]}>
        <boxGeometry args={[0.14, 4.2, 0.14]} />
        <meshStandardMaterial color="#26314f" metalness={0.7} roughness={0.5} />
      </mesh>
    </group>
  );
}
