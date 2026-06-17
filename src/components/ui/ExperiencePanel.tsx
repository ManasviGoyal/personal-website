"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import { useExperience } from "@/lib/store";
import type { WorldMeta } from "@/lib/worlds";
import { TIMELINE_STOPS, STOP_COUNT, getStop } from "@/lib/timeline";
import { timeTravelSound } from "@/lib/audio";
import TimeTravelFX from "./TimeTravelFX";

type Dir = "past" | "future";

function NavArrow({
  dir,
  disabled,
  onClick,
  accent,
}: {
  dir: "left" | "right";
  disabled: boolean;
  onClick: () => void;
  accent: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "left" ? "Travel to the past" : "Travel to the future"}
      className="flex h-full min-h-[260px] w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-space-deep/80 text-white/80 transition hover:border-plasma-cyan/40 hover:bg-plasma-cyan/10 disabled:cursor-not-allowed disabled:opacity-25 md:min-h-[300px] md:w-14"
      style={{ boxShadow: disabled ? undefined : `inset 0 0 20px ${accent}22` }}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      >
        {dir === "left" ? (
          <path d="M15 18l-6-6 6-6" />
        ) : (
          <path d="M9 18l6-6-6-6" />
        )}
      </svg>
    </button>
  );
}

function SideThumb({
  stop,
  active,
  dimmed,
  onClick,
}: {
  stop: (typeof TIMELINE_STOPS)[number];
  active: boolean;
  dimmed: boolean;
  onClick: () => void;
}) {
  const [a, b] = stop.palette;
  return (
    <button
      onClick={onClick}
      className={`group relative w-full overflow-hidden rounded-lg border text-left transition ${
        active
          ? "border-plasma-cyan/60 bg-plasma-cyan/10"
          : "border-white/12 bg-space-deep/60 hover:border-white/25 hover:bg-white/5"
      } ${dimmed ? "opacity-50" : ""}`}
    >
      {/* preview viewport */}
      <div
        className="relative h-14 w-full overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${a} 0%, ${b} 100%)`,
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.15),transparent_60%)]" />
        <div className="absolute bottom-1 left-1.5 font-mono text-[9px] font-bold text-white/90">
          {stop.dateLabel}
        </div>
        {active && (
          <div className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-plasma-cyan shadow-[0_0_6px_#36e0ff]" />
        )}
      </div>
      <div className="px-2 py-1.5">
        <p className="truncate text-[10px] font-semibold text-white">
          {stop.org.split("—")[0].split("(")[0].trim()}
        </p>
        <p className="truncate text-[9px] text-white/45">{stop.role}</p>
      </div>
    </button>
  );
}

export default function ExperiencePanel({ w }: { w: WorldMeta }) {
  const index = useExperience((s) => s.timelineIndex);
  const setTimelineIndex = useExperience((s) => s.setTimelineIndex);
  const closeWorld = useExperience((s) => s.closeWorld);

  const stop = getStop(index);
  const atPresent = index === 0;
  const atOldest = index === STOP_COUNT - 1;

  const [warping, setWarping] = useState(false);
  const [dir, setDir] = useState<Dir>("past");
  const [destLabel, setDestLabel] = useState(stop.dateLabel);
  const warpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const goToIndex = (target: number, d: Dir) => {
    if (target === index || warping) return;
    const dest = getStop(target);
    setDir(d);
    setDestLabel(dest.dateLabel);
    setWarping(true);
    timeTravelSound(d);
    if (warpTimer.current) clearTimeout(warpTimer.current);
    warpTimer.current = setTimeout(() => {
      setTimelineIndex(target);
      setWarping(false);
    }, 1350);
  };

  const handlePast = () => {
    if (atOldest) return;
    goToIndex(index + 1, "past");
  };

  const handleFuture = () => {
    if (atPresent) return;
    goToIndex(index - 1, "future");
  };

  const handleThumb = (i: number) => {
    if (i === index || warping) return;
    goToIndex(i, i > index ? "past" : "future");
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-2 md:p-5"
    >
      <div className="pointer-events-none absolute inset-0 bg-black/55 backdrop-blur-[2px]" />

      <div className="pointer-events-auto relative flex w-full max-w-6xl flex-col items-center gap-2">
        {/* mobile timeline chips */}
        <div className="flex flex-wrap justify-center gap-1 md:hidden">
          {TIMELINE_STOPS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => handleThumb(i)}
              disabled={warping}
              className={`rounded px-1.5 py-0.5 font-mono text-[9px] ${
                i === index
                  ? "bg-plasma-cyan/30 text-white"
                  : "bg-white/10 text-white/50"
              }`}
            >
              {s.dateLabel}
            </button>
          ))}
        </div>

        <div className="flex w-full gap-3 md:gap-4">
          <div className="flex min-w-0 flex-1 items-stretch gap-2 md:gap-3">
          <NavArrow
            dir="left"
            disabled={atOldest || warping}
            onClick={handlePast}
            accent={w.accent}
          />

          {/* framed display panel */}
          <div
            className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border-2 bg-space-deep/90 shadow-2xl backdrop-blur-md"
            style={{ borderColor: `${w.color}55` }}
          >
            {/* top HUD bar */}
            <div
              className="flex items-center justify-between border-b border-white/10 px-4 py-2"
              style={{
                background: `linear-gradient(90deg, ${w.color}18, transparent, ${w.accent}18)`,
              }}
            >
              <div className="min-w-0">
                <p className="hud-text text-[9px] text-plasma-cyan/70">
                  WORK EXPERIENCE · TIME MACHINE
                </p>
                <p className="truncate text-sm font-bold text-white md:text-base">
                  {stop.org}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p
                  className="font-mono text-lg font-bold text-white md:text-xl"
                  style={{ textShadow: `0 0 16px ${w.color}` }}
                >
                  {stop.dateLabel}
                </p>
                <p className="font-mono text-[9px] text-white/40">
                  {stop.present ? "PRESENT" : stop.period}
                </p>
              </div>
            </div>

            {/* display viewport */}
            <div className="relative min-h-[260px] flex-1 overflow-hidden p-5 md:min-h-[300px] md:p-6">
              <AnimatePresence mode="wait">
                {warping ? (
                  <TimeTravelFX
                    key="warp"
                    dir={dir}
                    label={destLabel}
                    variant="panel"
                  />
                ) : (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: dir === "past" ? 28 : -28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="h-full"
                  >
                    <p className="text-xs font-semibold text-plasma-cyan">
                      {stop.role}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-white/40">
                      {stop.location}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-white/80">
                      {stop.summary}
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {stop.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex gap-2 text-xs text-white/70"
                        >
                          <span
                            className="mt-1.5 h-1 w-1 shrink-0 rounded-full"
                            style={{ background: w.accent }}
                          />
                          {h}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {stop.tech.map((t) => (
                        <span
                          key={t}
                          className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] text-white/70"
                          style={{ borderColor: `${w.accent}40` }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* scanline overlay on display */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.04]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.5) 2px, rgba(0,0,0,0.5) 4px)",
                }}
              />
            </div>

            {/* bottom status strip */}
            <div className="flex items-center justify-between border-t border-white/10 px-4 py-1.5">
              <button
                onClick={closeWorld}
                className="text-[10px] tracking-widest text-white/50 transition hover:text-plasma-cyan"
              >
                ← RETURN TO ORBIT
              </button>
              <span className="font-mono text-[9px] text-white/35">
                STOP {index + 1} / {STOP_COUNT}
              </span>
              <span className="font-mono text-[9px] text-plasma-cyan/60">
                ◀ PAST · FUTURE ▶
              </span>
            </div>
          </div>

          <NavArrow
            dir="right"
            disabled={atPresent || warping}
            onClick={handleFuture}
            accent={w.accent}
          />
          </div>

        {/* —— side rack (reference-style vertical thumbnails) —— */}
        <div className="hidden w-[min(160px,20vw)] shrink-0 flex-col gap-1.5 md:flex">
          <p className="hud-text mb-0.5 text-center text-[8px] text-plasma-cyan/60">
            TIMELINE
          </p>
          <div className="scroll-cosmic flex max-h-[min(380px,52vh)] flex-col gap-1.5 overflow-y-auto pr-0.5">
            {TIMELINE_STOPS.map((s, i) => (
              <SideThumb
                key={s.id}
                stop={s}
                active={i === index}
                dimmed={warping}
                onClick={() => handleThumb(i)}
              />
            ))}
          </div>
        </div>
        </div>
      </div>
    </motion.div>
  );
}
