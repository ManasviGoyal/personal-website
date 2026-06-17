"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useExperience } from "@/lib/store";
import {
  CONSTELLATIONS,
  SKY_H,
  SKY_W,
  STORAGE_KEY,
} from "@/lib/constellations";

// deterministic background stars so they don't reshuffle on every render
function makeDecoys(count: number) {
  let seed = 1337;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  return Array.from({ length: count }, () => ({
    x: rand() * SKY_W,
    y: rand() * SKY_H,
    r: 0.5 + rand() * 1.3,
    o: 0.15 + rand() * 0.4,
  }));
}

const key = (cid: string, i: number) => `${cid}:${i}`;

export default function StarAtlas() {
  const open = useExperience((s) => s.atlasOpen);
  const setOpen = useExperience((s) => s.setAtlasOpen);
  const setFoundCount = useExperience((s) => s.setConstellationsFound);

  const decoys = useMemo(() => makeDecoys(150), []);

  const [found, setFound] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [justFound, setJustFound] = useState<string | null>(null);
  const [hintId, setHintId] = useState<string | null>(null);

  // load saved progress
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

  // check whether the current selection completes a constellation
  useEffect(() => {
    if (selected.length < 3) return;
    const sel = new Set(selected);
    for (const c of CONSTELLATIONS) {
      if (found.includes(c.id)) continue;
      if (c.stars.length !== sel.size) continue;
      const all = c.stars.every((_, i) => sel.has(key(c.id, i)));
      if (all) {
        persist([...found, c.id]);
        setJustFound(c.id);
        setSelected([]);
        window.setTimeout(() => setJustFound(null), 3200);
        break;
      }
    }
  }, [selected, found, persist]);

  const toggle = (cid: string, i: number) => {
    const k = key(cid, i);
    setSelected((prev) =>
      prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]
    );
  };

  const showHint = () => {
    const next = CONSTELLATIONS.find((c) => !found.includes(c.id));
    if (!next) return;
    setHintId(next.id);
    window.setTimeout(() => setHintId(null), 1800);
  };

  const reset = () => {
    if (!window.confirm("Reset all discovered constellations?")) return;
    persist([]);
    setSelected([]);
  };

  const total = CONSTELLATIONS.length;
  const foundC = CONSTELLATIONS.find((c) => c.id === justFound);

  // selection path (in click order)
  const selPoints = selected
    .map((k) => {
      const [cid, idx] = k.split(":");
      const c = CONSTELLATIONS.find((x) => x.id === cid);
      return c ? c.stars[Number(idx)] : null;
    })
    .filter(Boolean) as { x: number; y: number }[];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="pointer-events-auto absolute inset-0 z-40 flex flex-col bg-[#02030a]"
        >
          {/* header */}
          <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-6">
            <div>
              <h2 className="text-base font-bold tracking-wide text-white md:text-xl">
                STAR ATLAS
              </h2>
              <p className="text-[10px] text-white/50 md:text-xs">
                Find the patterns and connect their stars
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-plasma-cyan/30 bg-plasma-cyan/10 px-3 py-1 font-mono text-[11px] text-plasma-cyan">
                {found.length} / {total}
              </span>
              <button
                onClick={showHint}
                className="rounded-lg border border-white/15 px-3 py-1 text-[11px] tracking-widest text-white/70 transition hover:bg-white/10"
              >
                HINT
              </button>
              {selected.length > 0 && (
                <button
                  onClick={() => setSelected([])}
                  className="rounded-lg border border-white/15 px-3 py-1 text-[11px] tracking-widest text-white/70 transition hover:bg-white/10"
                >
                  CLEAR
                </button>
              )}
              <button
                onClick={reset}
                className="rounded-lg border border-white/10 px-3 py-1 text-[11px] tracking-widest text-white/40 transition hover:bg-white/10"
              >
                RESET
              </button>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg border border-white/15 px-3 py-1 text-[11px] tracking-widest text-white/80 transition hover:bg-white/10"
              >
                CLOSE ✕
              </button>
            </div>
          </div>

          {/* sky */}
          <div className="relative min-h-0 flex-1">
            <svg
              viewBox={`0 0 ${SKY_W} ${SKY_H}`}
              preserveAspectRatio="xMidYMid meet"
              className="h-full w-full"
            >
              <defs>
                <radialGradient id="atlasGlow" cx="50%" cy="40%" r="75%">
                  <stop offset="0%" stopColor="#0a1230" />
                  <stop offset="100%" stopColor="#02030a" />
                </radialGradient>
              </defs>
              <rect width={SKY_W} height={SKY_H} fill="url(#atlasGlow)" />

              {/* decoy field */}
              {decoys.map((d, i) => (
                <circle
                  key={`d${i}`}
                  cx={d.x}
                  cy={d.y}
                  r={d.r}
                  fill="#cdd8ff"
                  opacity={d.o}
                />
              ))}

              {/* completed constellation figures */}
              {CONSTELLATIONS.filter((c) => found.includes(c.id)).map((c) => (
                <g key={`f${c.id}`}>
                  {c.lines.map(([a, b], i) => (
                    <line
                      key={i}
                      x1={c.stars[a].x}
                      y1={c.stars[a].y}
                      x2={c.stars[b].x}
                      y2={c.stars[b].y}
                      stroke={c.zodiac ? "#ffd27a" : "#36e0ff"}
                      strokeWidth={1.4}
                      opacity={0.8}
                    />
                  ))}
                  {c.stars.map((s, i) => (
                    <circle
                      key={i}
                      cx={s.x}
                      cy={s.y}
                      r={2.4}
                      fill="#ffffff"
                    />
                  ))}
                  <text
                    x={c.stars[0].x}
                    y={c.stars[0].y - 12}
                    fill={c.zodiac ? "#ffd27a" : "#9fe6ff"}
                    fontSize={11}
                    fontFamily="monospace"
                    textAnchor="middle"
                    opacity={0.85}
                  >
                    {c.name}
                  </text>
                </g>
              ))}

              {/* in-progress selection path */}
              {selPoints.length > 1 && (
                <polyline
                  points={selPoints.map((p) => `${p.x},${p.y}`).join(" ")}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={1.2}
                  strokeDasharray="3 3"
                  opacity={0.6}
                />
              )}

              {/* interactive constellation stars (only for undiscovered) */}
              {CONSTELLATIONS.filter((c) => !found.includes(c.id)).map((c) =>
                c.stars.map((s, i) => {
                  const k = key(c.id, i);
                  const isSel = selected.includes(k);
                  const isHint = hintId === c.id;
                  return (
                    <g key={k} className="cursor-pointer">
                      {(isSel || isHint) && (
                        <circle
                          cx={s.x}
                          cy={s.y}
                          r={6}
                          fill={isSel ? "#36e0ff" : "#ffd27a"}
                          opacity={0.25}
                        >
                          {isHint && (
                            <animate
                              attributeName="opacity"
                              values="0.05;0.5;0.05"
                              dur="0.9s"
                              repeatCount="indefinite"
                            />
                          )}
                        </circle>
                      )}
                      <circle
                        cx={s.x}
                        cy={s.y}
                        r={isSel ? 3 : 2.3}
                        fill={isSel ? "#9fe6ff" : "#eef3ff"}
                      />
                      {/* generous invisible hit area */}
                      <circle
                        cx={s.x}
                        cy={s.y}
                        r={11}
                        fill="transparent"
                        onClick={() => toggle(c.id, i)}
                      />
                    </g>
                  );
                })
              )}
            </svg>

            {/* footer hint */}
            <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-center">
              <p className="font-mono text-[10px] text-white/40">
                Click a constellation&apos;s stars to connect them — complete the
                shape to log it.
              </p>
            </div>

            {/* reveal card */}
            <AnimatePresence>
              {foundC && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="pointer-events-none absolute bottom-10 left-1/2 w-[min(90vw,420px)] -translate-x-1/2 rounded-2xl border border-plasma-cyan/30 bg-space-deep/90 p-5 text-center shadow-2xl backdrop-blur-md"
                >
                  <p className="text-[10px] font-semibold tracking-[0.3em] text-plasma-cyan/80">
                    CONSTELLATION LOGGED
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-white">
                    {foundC.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/70">
                    {foundC.blurb}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
