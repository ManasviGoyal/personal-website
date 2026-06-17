"use client";

import { motion } from "framer-motion";
import { useExperience } from "@/lib/store";
import { getWorld } from "@/lib/worlds";
import ExperiencePanel from "./ExperiencePanel";
import TravelLogPanel from "./TravelLogPanel";

export default function WorldPanel() {
  const activeWorld = useExperience((s) => s.activeWorld);
  const closeWorld = useExperience((s) => s.closeWorld);
  if (!activeWorld) return null;

  const w = getWorld(activeWorld);

  // Work Experience gets the dedicated time-machine layout.
  if (w.hasTimeline) return <ExperiencePanel w={w} />;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-3 md:p-6"
    >
      {/* dim backdrop so panel reads as centered modal */}
      <div className="pointer-events-none absolute inset-0 bg-black/55 backdrop-blur-[2px]" />

      <div
        className={`pointer-events-auto relative flex max-h-[90vh] w-full flex-col rounded-2xl glass-strong ${
          activeWorld === "travel" ? "max-w-[min(96vw,90rem)]" : "max-w-3xl"
        }`}
        style={{ borderColor: `${w.accent}55` }}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-xl"
          style={{
            background: `linear-gradient(90deg, transparent, ${w.color}, transparent)`,
          }}
        />

        {/* fixed header */}
        <div className="shrink-0 px-6 pt-6 md:px-8 md:pt-8">
          <h2 className="text-2xl font-bold text-white md:text-3xl">{w.title}</h2>
          <p className="mt-1 text-sm text-white/55 md:text-base">{w.subtitle}</p>
        </div>

        {/* scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-2 pt-4 md:px-8">
        {w.id === "travel" ? (
          <TravelLogPanel />
        ) : (
        <p className="text-sm leading-relaxed text-white/80 md:text-base">
          {w.summary}
        </p>
        )}

        {w.id !== "travel" && w.subs && w.subs.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-[10px] font-semibold tracking-widest text-plasma-cyan">
              SECTIONS
            </p>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {w.subs.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-2"
                >
                  <p className="text-xs font-semibold text-white">{sub.title}</p>
                  <p className="text-[11px] text-white/55">{sub.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {w.id !== "travel" && (
          <div className="mt-4 grid gap-1.5">
            {w.highlights.map((h) => (
              <div key={h} className="flex gap-2 text-xs text-white/75">
                <span
                  className="mt-1.5 h-1 w-1 shrink-0 rounded-full"
                  style={{ background: w.accent }}
                />
                {h}
              </div>
            ))}
          </div>
        )}

        {w.id !== "travel" && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {w.tech.map((t) => (
              <span
                key={t}
                className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] text-white/70"
                style={{ borderColor: `${w.accent}40` }}
              >
                {t}
              </span>
            ))}
          </div>
        )}

        </div>

        {/* fixed footer — always reachable */}
        <div className="shrink-0 px-6 pb-6 pt-3 md:px-8 md:pb-8">
          <button
            onClick={closeWorld}
            className="w-full rounded-lg border border-white/15 py-2 text-[11px] tracking-widest text-white/80 transition hover:bg-white/10"
          >
            RETURN TO ORBIT
          </button>
        </div>
      </div>
    </motion.div>
  );
}
