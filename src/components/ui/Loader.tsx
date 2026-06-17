"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useExperience } from "@/lib/store";
import { profile } from "@/lib/resume";

// Abstract hex / telemetry fragments — never real portfolio labels.
const GLITCH_CHARS = "01ABCDEF▓░▒■□◆◇○●╱╲⌁⌂⌃⌄";

function randomHex(len: number) {
  let s = "";
  for (let i = 0; i < len; i++) {
    s += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
  }
  return s;
}

function GlitchField() {
  const cols = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        id: i,
        left: `${(i % 12) * 8.3 + Math.random() * 2}%`,
        top: `${Math.floor(i / 12) * 22 + Math.random() * 8}%`,
        text: randomHex(6 + Math.floor(Math.random() * 14)),
        delay: Math.random() * 4,
        dur: 2 + Math.random() * 3,
      })),
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-40">
      {cols.map((c) => (
        <motion.span
          key={c.id}
          className="absolute font-mono text-[9px] leading-tight text-plasma-cyan/50"
          style={{ left: c.left, top: c.top }}
          animate={{
            opacity: [0.05, 0.45, 0.08, 0.35, 0.05],
            x: [0, Math.random() * 6 - 3, 0],
          }}
          transition={{
            duration: c.dur,
            repeat: Infinity,
            delay: c.delay,
            ease: "linear",
          }}
        >
          {c.text}
        </motion.span>
      ))}
    </div>
  );
}

export default function Loader({ onReady }: { onReady: () => void }) {
  const stage = useExperience((s) => s.stage);
  const setStage = useExperience((s) => s.setStage);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    const prog = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(p + 10 + Math.random() * 9, 100);
        if (next >= 100) setDone(true);
        return next;
      });
    }, 110);
    return () => clearInterval(prog);
  }, []);

  useEffect(() => {
    const g = setInterval(() => setGlitch((v) => !v), 180 + Math.random() * 220);
    return () => clearInterval(g);
  }, []);

  useEffect(() => {
    if (done && stage === "boot") {
      onReady();
      const t = setTimeout(() => setStage("mission-control"), 500);
      return () => clearTimeout(t);
    }
  }, [done, stage, onReady, setStage]);

  const pct = Math.round(progress);

  return (
    <AnimatePresence>
      {stage === "boot" && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55 }}
          className="absolute inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#020408]"
        >
          {/* HUD grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage: `
                linear-gradient(rgba(54,224,255,0.35) 1px, transparent 1px),
                linear-gradient(90deg, rgba(54,224,255,0.35) 1px, transparent 1px)
              `,
              backgroundSize: "48px 48px",
            }}
          />

          {/* world-map style data blobs (abstract) */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(54,224,255,0.08),transparent_50%),radial-gradient(ellipse_at_70%_60%,rgba(157,107,255,0.06),transparent_45%)]" />

          <GlitchField />

          {/* scanlines */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.5) 2px, rgba(0,0,0,0.5) 4px)",
            }}
          />

          {/* horizontal glitch bars */}
          <motion.div
            className="pointer-events-none absolute left-0 right-0 h-px bg-plasma-cyan/60"
            style={{ top: "32%" }}
            animate={{ opacity: glitch ? [0, 1, 0] : 0, x: glitch ? [-20, 40] : 0 }}
            transition={{ duration: 0.12 }}
          />
          <motion.div
            className="pointer-events-none absolute left-0 right-0 h-[2px] bg-plasma-violet/40"
            style={{ top: "68%" }}
            animate={{ opacity: glitch ? [0, 0.8, 0] : 0, x: glitch ? [30, -15] : 0 }}
            transition={{ duration: 0.1 }}
          />

          {/* center panel */}
          <motion.div
            animate={{ x: glitch ? [0, -3, 2, 0] : 0 }}
            transition={{ duration: 0.08 }}
            className="relative z-10 flex w-[min(420px,88vw)] flex-col items-center"
          >
            <div className="mb-8 w-full rounded border border-plasma-cyan/25 bg-space-deep/60 p-6 backdrop-blur-sm">
              <p className="hud-text text-center text-[10px] text-plasma-cyan/70">
                SYSTEM INITIALIZATION
              </p>
              <p className="mt-3 text-center text-xl font-bold text-white md:text-2xl">
                {profile.name}
              </p>
              <p className="mt-1 text-center font-mono text-[10px] text-white/40">
                ORBITAL PORTFOLIO INTERFACE v1.0
              </p>
            </div>

            {/* striped loading bar (reference style) */}
            <div className="relative h-3 w-full overflow-hidden rounded-full border border-plasma-cyan/50 bg-black/60 shadow-[0_0_20px_rgba(54,224,255,0.25)]">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{
                  width: `${Math.max(pct, 4)}%`,
                  background: `repeating-linear-gradient(
                    -45deg,
                    #36e0ff,
                    #36e0ff 6px,
                    #0ea5c9 6px,
                    #0ea5c9 12px
                  )`,
                  boxShadow: "0 0 16px rgba(54,224,255,0.6)",
                }}
                animate={{ opacity: [0.85, 1, 0.85] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
              />
            </div>

            <p className="mt-4 font-mono text-sm tracking-[0.35em] text-plasma-cyan">
              LOADING… {pct}%
            </p>
          </motion.div>

          {/* corner brackets */}
          <div className="pointer-events-none absolute left-6 top-6 h-10 w-10 border-l-2 border-t-2 border-plasma-cyan/40" />
          <div className="pointer-events-none absolute right-6 top-6 h-10 w-10 border-r-2 border-t-2 border-plasma-cyan/40" />
          <div className="pointer-events-none absolute bottom-6 left-6 h-10 w-10 border-b-2 border-l-2 border-plasma-cyan/40" />
          <div className="pointer-events-none absolute bottom-6 right-6 h-10 w-10 border-b-2 border-r-2 border-plasma-cyan/40" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
