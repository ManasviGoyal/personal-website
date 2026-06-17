"use client";

import { Canvas } from "@react-three/fiber";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import ConstellationHuntScene from "@/components/r3f/scenes/ConstellationHuntScene";
import ConstellationInfoCard from "@/components/ui/ConstellationInfoCard";
import {
  CONSTELLATIONS,
  STORAGE_KEY,
  starKey,
  type Constellation,
} from "@/lib/constellations";
import { useExperience } from "@/lib/store";

function edgeKey(a: number, b: number) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function starIndex(k: string) {
  const m = k.match(/:(\d+)$/);
  return m ? Number(m[1]) : -1;
}

function hasLine(c: Constellation, ia: number, ib: number) {
  return c.lines.some(
    ([a, b]) => (a === ia && b === ib) || (b === ia && a === ib)
  );
}

export default function ConstellationHuntOverlay() {
  const huntMode = useExperience((s) => s.huntMode);
  const setHuntMode = useExperience((s) => s.setHuntMode);
  const setFoundCount = useExperience((s) => s.setConstellationsFound);
  const setLastFound = useExperience((s) => s.setLastConstellationFound);

  const [found, setFound] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [hintId, setHintId] = useState<string | null>(null);
  const [hintLabel, setHintLabel] = useState<string | null>(null);
  const hintTimer = useRef<number | null>(null);
  const [justFound, setJustFound] = useState<(typeof CONSTELLATIONS)[number] | null>(
    null
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const ids: string[] = raw ? JSON.parse(raw) : [];
      const allowed = new Set(CONSTELLATIONS.map((c) => c.id));
      const cleaned = ids.filter((id) => allowed.has(id));
      setFound(cleaned);
      setFoundCount(cleaned.length);
    } catch {
      /* ignore */
    }
  }, [setFoundCount]);

  const persist = useCallback(
    (ids: string[]) => {
      setFound(ids);
      setFoundCount(ids.length);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
      } catch {
        /* ignore */
      }
    },
    [setFoundCount]
  );

  const onStarClick = useCallback(
    (cid: string, i: number) => {
      const k = starKey(cid, i);
      const c = CONSTELLATIONS.find((x) => x.id === cid);
      if (!c || found.includes(cid)) return;

      setSelected((prev) => {
        if (prev.includes(k)) return prev.filter((x) => x !== k);

        if (prev.length === 0) return [k];

        const firstCid = prev[0].split(":")[0];
        if (firstCid !== cid) return [k];

        const idx = i;
        const connected = prev.some((pk) =>
          hasLine(c, starIndex(pk), idx)
        );
        if (!connected) return prev;

        return [...prev, k];
      });
    },
    [found]
  );

  // Complete when every line in the constellation has been drawn
  useEffect(() => {
    if (selected.length < 2) return;
    const cid = selected[0].split(":")[0];
    const c = CONSTELLATIONS.find((x) => x.id === cid);
    if (!c || found.includes(c.id)) return;

    const drawn = new Set<string>();
    const selectedIndices = selected
      .filter((k) => k.startsWith(`${c.id}:`))
      .map(starIndex)
      .filter((n) => n >= 0);

    for (const [a, b] of c.lines) {
      if (selectedIndices.includes(a) && selectedIndices.includes(b)) {
        drawn.add(edgeKey(a, b));
      }
    }

    const complete = c.lines.every(([a, b]) => drawn.has(edgeKey(a, b)));
    if (!complete) return;

    const next = [...found, c.id];
    persist(next);
    setSelected([]);
    setJustFound(c);
    setLastFound(c.name);
    window.setTimeout(() => {
      setJustFound(null);
      setLastFound(null);
    }, 3400);
  }, [selected, found, persist, setLastFound]);

  const showHint = () => {
    const next = CONSTELLATIONS.find((c) => !found.includes(c.id));
    if (!next) return;
    if (hintTimer.current) window.clearTimeout(hintTimer.current);
    setHintId(next.id);
    setHintLabel(next.name);
    hintTimer.current = window.setTimeout(() => {
      setHintId(null);
      setHintLabel(null);
      hintTimer.current = null;
    }, 7000);
  };

  const close = () => {
    if (hintTimer.current) window.clearTimeout(hintTimer.current);
    setHuntMode(false);
    setSelected([]);
    setHintId(null);
    setHintLabel(null);
  };

  if (!huntMode) return null;

  const total = CONSTELLATIONS.length;
  const remaining = total - found.length;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        className="pointer-events-auto absolute inset-0 z-50 flex flex-col bg-[#010208]"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 md:px-6">
          <div>
            <h2 className="text-base font-bold tracking-wide text-white md:text-lg">
              Star Atlas
            </h2>
            <p className="text-[10px] text-white/50 md:text-xs">
              Drag to pan the sky · scroll to zoom · connect adjacent stars
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-plasma-cyan/30 bg-plasma-cyan/10 px-3 py-1 font-mono text-[11px] text-plasma-cyan">
              {found.length} / {total}
            </span>
            <button
              type="button"
              onClick={showHint}
              disabled={remaining === 0}
              className="rounded-lg border border-white/15 px-3 py-1 text-[11px] tracking-widest text-white/75 transition hover:bg-white/10 disabled:opacity-35"
            >
              HINT
            </button>
            {selected.length > 0 && (
              <button
                type="button"
                onClick={() => setSelected([])}
                className="rounded-lg border border-white/15 px-3 py-1 text-[11px] tracking-widest text-white/70 transition hover:bg-white/10"
              >
                CLEAR
              </button>
            )}
            <button
              type="button"
              onClick={close}
              className="rounded-lg border border-white/15 px-3 py-1 text-[11px] tracking-widest text-white/80 transition hover:bg-white/10"
            >
              EXIT ✕
            </button>
          </div>
        </header>

        <div className="relative min-h-0 flex-1">
          <Canvas
            className="absolute inset-0"
            camera={{ position: [0, 0, 0], fov: 55, near: 0.01, far: 500 }}
            gl={{ antialias: true, alpha: false }}
            onCreated={({ gl }) => gl.setClearColor("#010208", 1)}
          >
            <ConstellationHuntScene
              found={found}
              selected={selected}
              hintId={hintId}
              onStarClick={onStarClick}
            />
          </Canvas>

          <div className="pointer-events-none absolute bottom-4 left-1/2 w-[min(92vw,560px)] -translate-x-1/2 text-center">
            {hintLabel ? (
              <p className="font-mono text-[11px] text-plasma-amber/90">
                Hint: scanning toward <span className="text-white">{hintLabel}</span> —
                golden stars are pulsing
              </p>
            ) : (
              <p className="font-mono text-[10px] text-white/40">
                Click a star, then its neighbor to draw lines — complete every
                line to log the constellation
              </p>
            )}
            <p className="mt-1 font-mono text-[10px] text-white/30">
              Scroll gently to zoom · hover logged constellations for facts · Esc to exit
            </p>
          </div>

          <AnimatePresence>
            {justFound && (
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.97 }}
                className="pointer-events-none absolute bottom-16 left-1/2 w-[min(90vw,440px)] -translate-x-1/2"
              >
                <ConstellationInfoCard c={justFound} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
