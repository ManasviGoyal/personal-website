"use client";

import { motion } from "framer-motion";

type Dir = "past" | "future";

const DURATION = 1.35;

type Props = {
  dir: Dir;
  label: string;
  /** panel = contained inside the display frame; fullscreen = whole viewport */
  variant?: "panel" | "fullscreen";
};

export default function TimeTravelFX({
  dir,
  label,
  variant = "panel",
}: Props) {
  const streaks = Array.from({ length: variant === "panel" ? 36 : 60 });
  const rings = Array.from({ length: variant === "panel" ? 6 : 8 });
  const tintA = dir === "future" ? "#36e0ff" : "#9d6bff";
  const tintB = dir === "future" ? "#4ade80" : "#ff4ddb";
  const contained = variant === "panel";

  return (
    <motion.div
      className={
        contained
          ? "pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-lg bg-[#020408]"
          : "pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden bg-space-deep"
      }
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
    >
      <motion.div
        className="absolute rounded-full"
        style={{
          width: contained ? "180%" : "150vmax",
          height: contained ? "180%" : "150vmax",
          background: `conic-gradient(from 0deg, ${tintA}, ${tintB}, #ff4ddb, ${tintA})`,
          maskImage:
            "radial-gradient(circle, transparent 4%, black 22%, transparent 70%)",
          WebkitMaskImage:
            "radial-gradient(circle, transparent 4%, black 22%, transparent 70%)",
          filter: contained ? "blur(22px)" : "blur(40px)",
        }}
        initial={{ scale: 0.2, rotate: 0, opacity: 0 }}
        animate={{
          scale: [0.2, 1.3],
          rotate: dir === "past" ? -140 : 140,
          opacity: [0, 0.75, 0],
        }}
        transition={{ duration: DURATION, ease: "easeIn" }}
      />

      {streaks.map((_, i) => {
        const angle = (i / streaks.length) * 360 + (Math.random() * 6 - 3);
        const len = contained ? 18 + Math.random() * 22 : 40 + Math.random() * 45;
        const color = [tintA, tintB, "#bfe6ff", "#ffffff"][i % 4];
        return (
          <motion.div
            key={i}
            className="absolute h-[2px] origin-left"
            style={{
              width: contained ? `${len}%` : `${len}vmax`,
              left: "50%",
              top: "50%",
              rotate: `${angle}deg`,
              background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
            }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: [0, 0.5, 1], opacity: [0, 1, 0] }}
            transition={{
              duration: DURATION,
              delay: (i % 8) * 0.025,
              ease: "easeIn",
            }}
          />
        );
      })}

      {rings.map((_, i) => (
        <motion.div
          key={`r-${i}`}
          className="absolute rounded-full border"
          style={{
            width: contained ? 80 : 150,
            height: contained ? 80 : 150,
            borderColor: `${tintA}99`,
          }}
          initial={{ scale: 0.1, opacity: 0 }}
          animate={{ scale: contained ? 8 : 10, opacity: [0, 0.8, 0] }}
          transition={{ duration: DURATION, delay: i * 0.1, ease: "easeIn" }}
        />
      ))}

      <div className="relative z-10 text-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: DURATION, times: [0, 0.25, 0.75, 1] }}
          className="hud-text mb-1 text-[9px] tracking-[0.35em] text-white/70 md:text-[10px]"
        >
          {dir === "past" ? "REWINDING" : "ADVANCING"}
        </motion.p>
        <motion.div
          initial={{ scale: 1.5, opacity: 0, filter: "blur(12px)" }}
          animate={{
            scale: [1.5, 1, 1, 0.8],
            opacity: [0, 1, 1, 0],
            filter: ["blur(12px)", "blur(0px)", "blur(0px)", "blur(8px)"],
          }}
          transition={{ duration: DURATION, times: [0, 0.3, 0.7, 1] }}
          className={
            contained
              ? "text-3xl font-bold tracking-tighter text-white md:text-4xl"
              : "text-6xl font-bold tracking-tighter text-white md:text-8xl"
          }
          style={{ textShadow: `0 0 50px ${tintA}` }}
        >
          {label}
        </motion.div>
      </div>
    </motion.div>
  );
}
