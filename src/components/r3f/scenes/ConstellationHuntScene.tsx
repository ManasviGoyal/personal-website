"use client";

import { Billboard, Html, Line, Stars } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import ConstellationInfoCard from "@/components/ui/ConstellationInfoCard";
import {
  CONSTELLATIONS,
  constellationCentroid,
  constellationLookDirection,
  starKey,
  starToSphere,
  type Constellation,
} from "@/lib/constellations";

const SKY_RADIUS = 120;
const MAG_BASE = 3.8;

function dirToYawPitch(dir: { x: number; y: number; z: number }) {
  const pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1));
  const yaw = Math.atan2(dir.x, -dir.z);
  return { yaw, pitch };
}

function magToSize(mag = 3.5) {
  return THREE.MathUtils.clamp(MAG_BASE - mag * 0.55, 0.35, 2.8);
}

/** Pan/zoom — direct drag, no drift; gentle scroll zoom. */
function SkyNavigation({
  hintDirection,
}: {
  hintDirection: THREE.Vector3 | null;
}) {
  const yaw = useRef(0);
  const pitch = useRef(0);
  const fov = useRef(55);
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });
  const hinting = useRef(false);
  const wheelAccum = useRef(0);

  const { camera, gl } = useThree();

  useEffect(() => {
    if (!hintDirection) {
      hinting.current = false;
      return;
    }
    const { yaw: ty, pitch: tp } = dirToYawPitch(hintDirection);
    yaw.current = ty;
    pitch.current = tp;
    hinting.current = true;
  }, [hintDirection]);

  useEffect(() => {
    const el = gl.domElement;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging.current = true;
      hinting.current = false;
      last.current = { x: e.clientX, y: e.clientY };
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - last.current.x;
      const dy = e.clientY - last.current.y;
      last.current = { x: e.clientX, y: e.clientY };
      yaw.current -= dx * 0.0018;
      pitch.current -= dy * 0.0018;
      pitch.current = THREE.MathUtils.clamp(pitch.current, -1.45, 1.45);
    };

    const onUp = () => {
      dragging.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      wheelAccum.current += e.deltaY;
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onUp);
      el.removeEventListener("wheel", onWheel);
    };
  }, [gl]);

  useFrame((_, delta) => {
    if (hinting.current && hintDirection) {
      const { yaw: ty, pitch: tp } = dirToYawPitch(hintDirection);
      yaw.current = THREE.MathUtils.lerp(
        yaw.current,
        ty,
        1 - Math.pow(0.001, delta)
      );
      pitch.current = THREE.MathUtils.lerp(
        pitch.current,
        tp,
        1 - Math.pow(0.001, delta)
      );
    }

    if (Math.abs(wheelAccum.current) > 0.5) {
      const step = THREE.MathUtils.clamp(wheelAccum.current * 0.004, -1.2, 1.2);
      fov.current = THREE.MathUtils.clamp(fov.current + step, 40, 64);
      wheelAccum.current *= 0.55;
    } else {
      wheelAccum.current = 0;
    }

    const cosP = Math.cos(pitch.current);
    const lookX = cosP * Math.sin(yaw.current);
    const lookY = Math.sin(pitch.current);
    const lookZ = -cosP * Math.cos(yaw.current);

    camera.position.set(0, 0, 0);
    camera.lookAt(lookX, lookY, lookZ);

    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = THREE.MathUtils.lerp(
      cam.fov,
      fov.current,
      1 - Math.pow(0.00003, delta)
    );
    cam.updateProjectionMatrix();
  });

  return null;
}

function FoundConstellation({
  c,
  radius,
}: {
  c: Constellation;
  radius: number;
}) {
  const [hovered, setHovered] = useState(false);

  const centerV = useMemo(() => {
    const cen = constellationCentroid(c);
    return new THREE.Vector3(cen.x * radius, cen.y * radius, cen.z * radius);
  }, [c, radius]);

  const hitRadius = useMemo(() => {
    let maxD = 6;
    for (const s of c.stars) {
      const p = starToSphere(s, radius);
      const d = new THREE.Vector3(p.x, p.y, p.z).distanceTo(centerV);
      maxD = Math.max(maxD, d);
    }
    return maxD * 1.35;
  }, [c, radius, centerV]);

  const lines = useMemo(() => {
    return c.lines.map(([a, b]) => {
      const p1 = starToSphere(c.stars[a], radius);
      const p2 = starToSphere(c.stars[b], radius);
      return [
        new THREE.Vector3(p1.x, p1.y, p1.z),
        new THREE.Vector3(p2.x, p2.y, p2.z),
      ] as [THREE.Vector3, THREE.Vector3];
    });
  }, [c, radius]);

  const stroke = c.zodiac ? "#ffd27a" : "#6ec8ff";

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = "pointer";
  };

  const onOut = () => {
    setHovered(false);
    document.body.style.cursor = "auto";
  };

  return (
    <group>
      {lines.map((pts, idx) => (
        <Line
          key={`${c.id}-l-${idx}`}
          points={pts}
          color={stroke}
          lineWidth={1.5}
          transparent
          opacity={0.95}
          depthWrite={false}
        />
      ))}
      {c.stars.map((s, i) => {
        const p = starToSphere(s, radius);
        const sz = magToSize(s.mag) * 0.12;
        return (
          <mesh key={`${c.id}-s-${i}`} position={[p.x, p.y, p.z]}>
            <sphereGeometry args={[sz, 8, 8]} />
            <meshBasicMaterial color="#ffffff" depthWrite={false} />
          </mesh>
        );
      })}

      <mesh
        position={centerV}
        onPointerOver={onOver}
        onPointerOut={onOut}
        renderOrder={12}
      >
        <sphereGeometry args={[hitRadius, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {hovered && (
        <Billboard position={centerV} follow>
          <Html
            center
            distanceFactor={14}
            zIndexRange={[10, 10]}
            style={{ pointerEvents: "none" }}
          >
            <ConstellationInfoCard
              c={c}
              compact
              className="w-[min(72vw,280px)]"
            />
          </Html>
        </Billboard>
      )}
    </group>
  );
}

function SelectionPath({
  selected,
  nodes,
  constellation,
}: {
  selected: string[];
  nodes: StarNode[];
  constellation: Constellation | null;
}) {
  const segments = useMemo(() => {
    if (!constellation) return [];
    const selectedIndices = selected
      .filter((k) => k.startsWith(`${constellation.id}:`))
      .map((k) => {
        const m = k.match(/:(\d+)$/);
        return m ? Number(m[1]) : -1;
      })
      .filter((n) => n >= 0);

    const out: [THREE.Vector3, THREE.Vector3][] = [];
    for (const [a, b] of constellation.lines) {
      if (!selectedIndices.includes(a) || !selectedIndices.includes(b)) continue;
      const na = nodes.find((n) => n.k === starKey(constellation.id, a));
      const nb = nodes.find((n) => n.k === starKey(constellation.id, b));
      if (na && nb) out.push([na.pos.clone(), nb.pos.clone()]);
    }
    return out;
  }, [selected, nodes, constellation]);

  const ghostEdges = useMemo(() => {
    if (!constellation || selected.length === 0) return [];
    const selectedIndices = selected
      .filter((k) => k.startsWith(`${constellation.id}:`))
      .map((k) => {
        const m = k.match(/:(\d+)$/);
        return m ? Number(m[1]) : -1;
      })
      .filter((n) => n >= 0);

    const out: [THREE.Vector3, THREE.Vector3][] = [];
    for (const [a, b] of constellation.lines) {
      const aSel = selectedIndices.includes(a);
      const bSel = selectedIndices.includes(b);
      if (aSel === bSel) continue;
      const other = aSel ? b : a;
      const ok = starKey(constellation.id, other);
      if (selected.includes(ok)) continue;
      const anchor = nodes.find((n) =>
        n.k === starKey(constellation.id, aSel ? a : b)
      );
      const nb = nodes.find((n) => n.k === ok);
      if (anchor && nb) out.push([anchor.pos.clone(), nb.pos.clone()]);
    }
    return out;
  }, [constellation, selected, nodes]);

  return (
    <group renderOrder={10}>
      {ghostEdges.map((pts, idx) => (
        <Line
          key={`ghost-${idx}`}
          points={pts}
          color="#ffd27a"
          transparent
          opacity={0.35}
          depthWrite={false}
          dashed
          dashSize={0.8}
          gapSize={0.5}
        />
      ))}
      {segments.map((pts, idx) => (
        <Line
          key={`sel-${idx}`}
          points={pts}
          color="#ffffff"
          lineWidth={2}
          transparent
          opacity={0.98}
          depthWrite={false}
        />
      ))}
    </group>
  );
}

type StarNode = {
  k: string;
  cid: string;
  i: number;
  pos: THREE.Vector3;
  mag: number;
};

type Props = {
  found: string[];
  selected: string[];
  hintId: string | null;
  onStarClick: (cid: string, i: number) => void;
};

export default function ConstellationHuntScene({
  found,
  selected,
  hintId,
  onStarClick,
}: Props) {
  const nodes = useMemo<StarNode[]>(() => {
    const out: StarNode[] = [];
    for (const c of CONSTELLATIONS) {
      c.stars.forEach((s, i) => {
        const p = starToSphere(s, SKY_RADIUS);
        out.push({
          k: starKey(c.id, i),
          cid: c.id,
          i,
          pos: new THREE.Vector3(p.x, p.y, p.z),
          mag: s.mag ?? 3.5,
        });
      });
    }
    return out;
  }, []);

  const hintDirection = useMemo(() => {
    if (!hintId) return null;
    const c = CONSTELLATIONS.find((x) => x.id === hintId);
    if (!c) return null;
    const d = constellationLookDirection(c);
    return new THREE.Vector3(d.x, d.y, d.z);
  }, [hintId]);

  const activeConstellation = useMemo(() => {
    if (selected.length === 0) return hintId
      ? CONSTELLATIONS.find((c) => c.id === hintId) ?? null
      : null;
    const cid = selected[0].split(":")[0];
    return CONSTELLATIONS.find((c) => c.id === cid) ?? null;
  }, [selected, hintId]);

  const validNext = useMemo(() => {
    const set = new Set<string>();
    if (!activeConstellation) return set;

    const cid = activeConstellation.id;
    const selectedIndices = selected
      .filter((k) => k.startsWith(`${cid}:`))
      .map((k) => {
        const m = k.match(/:(\d+)$/);
        return m ? Number(m[1]) : -1;
      })
      .filter((n) => n >= 0);

    if (selectedIndices.length === 0) {
      if (hintId === cid) {
        for (let i = 0; i < activeConstellation.stars.length; i++) {
          set.add(starKey(cid, i));
        }
      }
      return set;
    }

    for (let i = 0; i < activeConstellation.stars.length; i++) {
      if (selectedIndices.includes(i)) continue;
      const linked = selectedIndices.some((si) =>
        activeConstellation.lines.some(
          ([la, lb]) => (la === si && lb === i) || (lb === si && la === i)
        )
      );
      if (linked) set.add(starKey(cid, i));
    }
    return set;
  }, [activeConstellation, selected, hintId]);

  return (
    <>
      <color attach="background" args={["#010208"]} />
      <fog attach="fog" args={["#010208", 90, 280]} />

      <Stars
        radius={200}
        depth={80}
        count={4500}
        factor={3.2}
        saturation={0.15}
        fade
        speed={0.15}
      />

      <mesh renderOrder={-3}>
        <sphereGeometry args={[SKY_RADIUS * 1.01, 64, 64]} />
        <meshBasicMaterial
          color="#040810"
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <mesh renderOrder={-2} rotation={[0.4, 0.8, 1.2]}>
        <sphereGeometry args={[SKY_RADIUS * 0.99, 32, 32]} />
        <meshBasicMaterial
          color="#1a2848"
          transparent
          opacity={0.14}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <SkyNavigation hintDirection={hintDirection} />

      {CONSTELLATIONS.filter((c) => found.includes(c.id)).map((c) => (
        <FoundConstellation key={c.id} c={c} radius={SKY_RADIUS} />
      ))}

      <SelectionPath
        selected={selected}
        nodes={nodes}
        constellation={activeConstellation}
      />

      {nodes.map((n) => {
        if (found.includes(n.cid)) return null;
        const isSel = selected.includes(n.k);
        const isHint = hintId === n.cid;
        const isNext =
          validNext.has(n.k) && !isSel && activeConstellation?.id === n.cid;

        return (
          <HuntStar
            key={n.k}
            node={n}
            isSel={isSel}
            isHint={isHint}
            isNext={isNext}
            onStarClick={onStarClick}
          />
        );
      })}
    </>
  );
}

function HuntStar({
  node,
  isSel,
  isHint,
  isNext,
  onStarClick,
}: {
  node: StarNode;
  isSel: boolean;
  isHint: boolean;
  isNext: boolean;
  onStarClick: (cid: string, i: number) => void;
}) {
  const glowRef = useRef<THREE.Mesh>(null);
  const core = magToSize(node.mag) * 0.1;
  const hit = Math.max(2.2, core * 16);
  const downPos = useRef<{ x: number; y: number } | null>(null);

  useFrame((state) => {
    if (!glowRef.current) return;
    if (!isHint && !isNext) return;
    const pulse = 0.3 + Math.sin(state.clock.elapsedTime * 4) * 0.22;
    const mat = glowRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = isHint ? pulse + 0.25 : pulse * 0.6 + 0.15;
  });

  const pick = (e: ThreeEvent<PointerEvent>) => {
    if (downPos.current) {
      const dx = e.clientX - downPos.current.x;
      const dy = e.clientY - downPos.current.y;
      if (dx * dx + dy * dy > 36) return;
    }
    e.stopPropagation();
    onStarClick(node.cid, node.i);
  };

  const coreColor = isSel
    ? "#ffffff"
    : isHint || isNext
      ? "#ffe9a8"
      : node.mag && node.mag < 2
        ? "#fff8f0"
        : "#e8eeff";

  return (
    <group position={node.pos} renderOrder={8}>
      {(isHint || isNext || isSel) && (
        <mesh ref={glowRef} renderOrder={7}>
          <sphereGeometry args={[core * 4.5, 10, 10]} />
          <meshBasicMaterial
            color={isHint || isNext ? "#ffd27a" : "#9fe6ff"}
            transparent
            opacity={0.35}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}
      <mesh
        renderOrder={8}
        onPointerDown={(e) => {
          downPos.current = { x: e.clientX, y: e.clientY };
        }}
        onClick={pick}
      >
        <sphereGeometry args={[core, 10, 10]} />
        <meshBasicMaterial
          color={coreColor}
          transparent
          opacity={1}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh
        renderOrder={9}
        onPointerDown={(e) => {
          downPos.current = { x: e.clientX, y: e.clientY };
        }}
        onClick={pick}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[hit, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
