"use client";

import { motion, AnimatePresence } from "framer-motion";
import { profile } from "@/lib/resume";
import { useExperience } from "@/lib/store";
import { getWorld } from "@/lib/worlds";
import { CONSTELLATIONS } from "@/lib/constellations";

export default function HubOverlay() {
  const stage = useExperience((s) => s.stage);
  const inWorld = stage === "world";
  const nearWorld = useExperience((s) => s.nearWorld);
  const travelDiscovered = useExperience((s) => s.travelDiscovered);
  const huntMode = useExperience((s) => s.huntMode);
  const setHuntMode = useExperience((s) => s.setHuntMode);
  const constellationsFound = useExperience((s) => s.constellationsFound);
  const world = nearWorld ? getWorld(nearWorld) : null;
  const showAnomalyHint = stage === "chronosphere" && !travelDiscovered && !world;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="absolute inset-0"
    >
      {/* arrival flash when planets first appear */}
      <motion.div
        initial={{ opacity: 0.75 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0 bg-white"
      />

      {/* identity, top-left */}
      <div className="absolute left-5 top-5 max-w-[260px]">
        <h1 className="text-lg font-bold text-white md:text-xl">
          {profile.name}
        </h1>
        <p className="mt-0.5 text-[11px] text-white/55">
          {profile.roles.join(" · ")}
        </p>

        {/* Constellation hunt launcher */}
        <button
          onClick={() => setHuntMode(!huntMode)}
          className="pointer-events-auto mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-space-deep/60 px-3 py-1.5 text-[11px] tracking-widest text-white/80 backdrop-blur-md transition hover:border-plasma-cyan/50 hover:bg-white/10"
        >
          <span className="text-plasma-cyan">✦</span>{" "}
          {huntMode ? "IN STAR ATLAS…" : "HUNT CONSTELLATIONS"}
          <span className="font-mono text-[10px] text-white/45">
            {constellationsFound}/{CONSTELLATIONS.length}
          </span>
        </button>
      </div>

      {/* hidden-asteroid hint (until discovered) */}
      <AnimatePresence>
        {showAnomalyHint && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="pointer-events-none absolute left-1/2 top-5 -translate-x-1/2 text-center"
          >
            <motion.p
              animate={{ opacity: [0.45, 1, 0.45] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              className="hud-text text-[10px] tracking-[0.25em] text-plasma-violet/90"
            >
              ◇ UNCHARTED SIGNAL DETECTED
            </motion.p>
            <p className="mt-1 font-mono text-[10px] text-white/45">
              fly your rocket far past the outer planets — and off the orbit plane (Shift + ↑/↓) — to scan it
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* bottom hint — only on the orbital map, not when a planet is open */}
      <AnimatePresence>
        {!inWorld && !huntMode && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 text-center"
          >
            {world ? (
              <>
                <p className="hud-text text-[10px] tracking-[0.25em] text-plasma-cyan/90">
                  ENTER TO DOCK
                </p>
                <p className="mt-2 text-base font-bold text-white md:text-xl">
                  {world.title}
                </p>
              </>
            ) : (
              <p className="hud-text text-[10px] tracking-[0.25em] text-plasma-cyan/80">
                SELECT A PLANET TO EXPLORE
              </p>
            )}
            <p className="mt-1 font-mono text-[10px] text-white/40">
              center black hole = about me
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
