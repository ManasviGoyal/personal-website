"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

export default function OrbitEntryOverlay() {
  const [phase, setPhase] = useState<"leave" | "enter">("leave");

  useEffect(() => {
    const t = window.setTimeout(() => setPhase("enter"), 3600);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end pb-16">
      <AnimatePresence mode="wait">
        {phase === "leave" ? (
          <motion.div
            key="leave"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <p className="hud-text text-[10px] tracking-[0.35em] text-plasma-cyan/80">
              LEAVING EARTH ORBIT
            </p>
            <p className="mt-2 font-mono text-[10px] text-white/45">
              ascending to deep space
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="enter"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            className="text-center"
          >
            <p className="hud-text text-[10px] tracking-[0.35em] text-plasma-violet/90">
              CHRONOSPHERE DETECTED
            </p>
            <p className="mt-2 text-sm font-medium text-white/80">
              Entering portfolio solar system
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
