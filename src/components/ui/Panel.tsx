"use client";

import { motion } from "framer-motion";

export default function Panel({
  title,
  subtitle,
  accent = "#36e0ff",
  onClose,
  children,
  side = "right",
}: {
  title: string;
  subtitle?: string;
  accent?: string;
  onClose: () => void;
  children: React.ReactNode;
  side?: "right" | "left";
}) {
  const x = side === "right" ? 60 : -60;
  return (
    <motion.div
      initial={{ opacity: 0, x }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={`pointer-events-auto absolute top-0 z-40 flex h-full w-full flex-col md:w-[440px] ${
        side === "right" ? "right-0" : "left-0"
      }`}
    >
      <div className="scroll-cosmic glass-strong relative m-0 flex h-full flex-col overflow-y-auto md:m-4 md:h-[calc(100%-2rem)] md:rounded-2xl">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1"
          style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
        />
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 bg-gradient-to-b from-space-deep/95 to-transparent p-6 pb-4 backdrop-blur">
          <div>
            {subtitle && (
              <div className="hud-text text-[9px]" style={{ color: accent }}>
                {subtitle}
              </div>
            )}
            <h2 className="mt-1 text-2xl font-bold text-white">{title}</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close panel"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 pb-10">{children}</div>
      </div>
    </motion.div>
  );
}
