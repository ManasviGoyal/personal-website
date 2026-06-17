"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useExperience } from "@/lib/store";

export default function AnomalyScanOverlay() {
  const stage = useExperience((s) => s.stage);
  const scanActive = useExperience((s) => s.scanActive);
  const scanProgress = useExperience((s) => s.scanProgress);
  const travelDiscovered = useExperience((s) => s.travelDiscovered);

  const show =
    stage === "chronosphere" && scanActive && !travelDiscovered && scanProgress > 0.01;

  const pct = Math.round(Math.min(1, Math.max(0, scanProgress)) * 100);
  const strength = pct > 66 ? "HIGH" : pct > 33 ? "MEDIUM" : "LOW";

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="pointer-events-none absolute bottom-24 left-1/2 z-40 w-[320px] max-w-[86vw] -translate-x-1/2"
        >
          <div className="glass-strong rounded-lg border border-plasma-cyan/30 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <motion.span
                  animate={{ opacity: [1, 0.25, 1] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                  className="inline-block h-1.5 w-1.5 rounded-full bg-plasma-cyan"
                />
                <span className="hud-text text-[9px] tracking-[0.25em] text-plasma-cyan/80">
                  ANOMALY DETECTED
                </span>
              </div>
              <span className="font-mono text-[10px] text-white/60">{pct}%</span>
            </div>

            {/* scan bar */}
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-plasma-cyan to-plasma-violet"
                style={{ width: `${pct}%` }}
                transition={{ ease: "linear", duration: 0.06 }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between font-mono text-[9px] text-white/50">
              <span>HOLD POSITION — SCANNING</span>
              <span>SIGNAL: {strength}</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
