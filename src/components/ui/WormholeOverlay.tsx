"use client";

import { motion } from "framer-motion";
import { useEffect } from "react";
import { wormholeSound } from "@/lib/audio";

export default function WormholeOverlay() {
  useEffect(() => {
    const stopSound = wormholeSound(2.2);
    return () => stopSound();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex flex-col items-center justify-center"
    >
      {/* punchy entry flash */}
      <motion.div
        initial={{ opacity: 0.9 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0 bg-white"
      />
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="hud-text text-[10px] tracking-[0.35em] text-plasma-cyan/80"
      >
        WARP TRANSIT
      </motion.p>
      <motion.p
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.25, duration: 0.55 }}
        className="mt-4 text-2xl font-bold tracking-tight text-white md:text-4xl"
        style={{ textShadow: "0 0 60px rgba(157,107,255,0.65)" }}
      >
        Entering portfolio orbit
      </motion.p>
      <motion.div
        animate={{ opacity: [0.2, 0.05, 0.2] }}
        transition={{ repeat: Infinity, duration: 0.4 }}
        className="mt-6 font-mono text-[10px] tracking-[0.4em] text-plasma-violet"
      >
        CHRONOSPHERE ONLINE
      </motion.div>
    </motion.div>
  );
}
