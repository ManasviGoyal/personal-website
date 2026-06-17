"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useExperience } from "@/lib/store";
import {
  comms,
  beep,
  staticBurst,
  radioHiss,
  startRadioGlitch,
} from "@/lib/audio";

type Step = { label: string; say: string; line: string; tally: string };

const steps: Step[] = [
  {
    label: "T-3",
    say: "Three.",
    line: "All systems nominal.",
    tally: "T minus three.",
  },
  {
    label: "T-2",
    say: "Two.",
    line: "Guidance is internal.",
    tally: "T minus two.",
  },
  {
    label: "T-1",
    say: "One.",
    line: "Ignition sequence start.",
    tally: "T minus one.",
  },
  { label: "IGNITION", say: "Liftoff.", line: "We have liftoff.", tally: "" },
];

export default function Countdown() {
  const setStage = useExperience((s) => s.setStage);
  const enterHub = useExperience((s) => s.enterHub);
  const [idx, setIdx] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const intro = useRef(false);
  const timers = useRef<number[]>([]);
  const started = useRef(false);

  // opening comms call once + ambient radio hiss + random glitches
  useEffect(() => {
    if (intro.current) return;
    intro.current = true;
    setLog(["Mission Control: All systems are go for launch."]);
    comms("All systems are go for launch.");
    const stopHiss = radioHiss(0.012);
    const stopGlitch = startRadioGlitch();
    return () => {
      stopHiss();
      stopGlitch();
    };
  }, []);

  // Schedule the *whole* countdown on one timeline so visuals + audio stay aligned.
  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const clearAll = () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };

    // timeline (ms) — tweak here to match the comms cadence
    const at = {
      t3: 1700,
      t2: 3200,
      t1: 4700,
      ign: 6200,
      launch: 7000,
    };

    const push = (ms: number, fn: () => void) => {
      timers.current.push(window.setTimeout(fn, ms));
    };

    // T-3
    push(at.t3, () => {
      setIdx(0);
      comms(steps[0].say);
      setLog((l) => [...l, `Control: ${steps[0].line}`, steps[0].tally]);
    });
    // T-2
    push(at.t2, () => {
      setIdx(1);
      comms(steps[1].say);
      setLog((l) => [...l, `Control: ${steps[1].line}`, steps[1].tally]);
    });
    // T-1
    push(at.t1, () => {
      setIdx(2);
      comms(steps[2].say);
      setLog((l) => [...l, `Control: ${steps[2].line}`, steps[2].tally]);
    });
    // IGNITION
    push(at.ign, () => {
      setIdx(3);
      comms(steps[3].say);
      setLog((l) => [...l, `Control: ${steps[3].line}`]);
      beep(540, 0.25, 0.07);
      staticBurst(0.3, 0.03);
    });
    // into launch scene
    push(at.launch, () => setStage("launch"));

    return () => clearAll();
  }, [setStage]);

  const ignition = idx === steps.length - 1;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        x: ignition ? [0, -4, 5, -3, 3, 0] : 0,
        y: ignition ? [0, 3, -4, 2, -2, 0] : 0,
      }}
      transition={{
        x: { repeat: Infinity, duration: 0.16 },
        y: { repeat: Infinity, duration: 0.18 },
      }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex items-center justify-center"
    >
      <button
        type="button"
        onClick={() => enterHub()}
        className="pointer-events-auto absolute bottom-6 right-6 rounded-full border border-white/20 bg-space-deep/70 px-8 py-3.5 text-sm font-medium tracking-[0.25em] text-white/90 backdrop-blur-md transition hover:bg-white/10 md:px-10 md:py-4 md:text-base"
      >
        SKIP
      </button>
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-center">
        <div className="hud-text text-[10px] text-plasma-amber/80">
          LAUNCH SEQUENCE ENGAGED
        </div>
      </div>

      {/* radio comms transcript */}
      <div className="pointer-events-none absolute bottom-8 left-6 w-[min(440px,88vw)]">
        <div className="glass-strong rounded-md border border-plasma-cyan/20 p-3.5">
          <div className="mb-2 flex items-center gap-2">
            <motion.span
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="inline-block h-1.5 w-1.5 rounded-full bg-plasma-amber"
            />
            <span className="hud-text text-[10px] text-plasma-cyan/70">
              COMMS · CHANNEL 01
            </span>
          </div>
          <div className="space-y-1.5">
            <AnimatePresence initial={false}>
              {log.slice(-6).map((line, i) => (
                <motion.div
                  key={line + i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`font-mono text-[11px] leading-snug md:text-xs ${
                    line.startsWith("T minus")
                      ? "pl-4 text-plasma-amber/90"
                      : "text-white/80"
                  }`}
                >
                  {!line.startsWith("T minus") && (
                    <span className="text-plasma-amber/70">▸ </span>
                  )}
                  {line}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={steps[idx].label}
          initial={{ scale: 2.4, opacity: 0, filter: "blur(12px)" }}
          animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
          exit={{ scale: 0.5, opacity: 0, filter: "blur(8px)" }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className={`font-bold tracking-tighter ${
            ignition
              ? "text-7xl text-plasma-amber md:text-9xl"
              : "text-6xl text-white md:text-8xl"
          }`}
          style={{
            textShadow: ignition
              ? "0 0 60px rgba(255,90,44,0.9)"
              : "0 0 40px rgba(54,224,255,0.6)",
          }}
        >
          {steps[idx].label}
        </motion.div>
      </AnimatePresence>

      {ignition && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.6, 0] }}
          transition={{ duration: 1.1 }}
          className="absolute inset-0 bg-gradient-to-t from-plasma-ember/40 via-transparent to-transparent"
        />
      )}
    </motion.div>
  );
}
