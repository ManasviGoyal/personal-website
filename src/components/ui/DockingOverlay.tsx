"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { announce, dockSound } from "@/lib/audio";
import { useExperience } from "@/lib/store";
import { getWorld } from "@/lib/worlds";

const phases = [
  "APPROACH VECTOR LOCKED",
  "INITIATING PLANETARY DOCK",
  "ATMOSPHERIC ENTRY",
  "DOCKING COMPLETE",
] as const;

export default function DockingOverlay() {
  const activeWorld = useExperience((s) => s.activeWorld);
  const [phaseIdx, setPhaseIdx] = useState(0);

  const world = activeWorld ? getWorld(activeWorld) : null;

  useEffect(() => {
    setPhaseIdx(0);
    const stopSound = dockSound(2.8);
    announce("Approach vector locked. Initiating planetary dock.");

    const timers = [
      window.setTimeout(() => setPhaseIdx(1), 700),
      window.setTimeout(() => setPhaseIdx(2), 1500),
      window.setTimeout(() => setPhaseIdx(3), 2300),
    ];

    return () => {
      stopSound();
      timers.forEach(clearTimeout);
    };
  }, [activeWorld]);

  if (!world) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
    >
      <motion.div
        initial={{ opacity: 0.85 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle, ${world.color}44 0%, transparent 70%)`,
        }}
      />

      <div className="hud-text mb-3 text-[10px] tracking-[0.3em] text-plasma-cyan/70">
        {phases[phaseIdx]}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={world.id}
          initial={{ opacity: 0, scale: 1.5, filter: "blur(12px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 0.7, filter: "blur(16px)" }}
          transition={{ duration: 0.55 }}
          className="text-center"
        >
          <div
            className="text-4xl font-bold tracking-tight text-white md:text-6xl"
            style={{ textShadow: `0 0 60px ${world.color}` }}
          >
            {world.title}
          </div>
          <div className="mt-2 text-sm text-plasma-cyan/80 md:text-base">
            {world.subtitle}
          </div>
        </motion.div>
      </AnimatePresence>

      <motion.div
        animate={{ opacity: [0.15, 0.5, 0.15] }}
        transition={{ repeat: Infinity, duration: 0.6 }}
        className="mt-8 font-mono text-[10px] tracking-[0.35em] text-white/50"
      >
        ROCKET ENTRY SEQUENCE
      </motion.div>
    </motion.div>
  );
}
