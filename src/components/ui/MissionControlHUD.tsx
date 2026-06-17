"use client";

import { motion } from "framer-motion";
import { useExperience } from "@/lib/store";
import { profile } from "@/lib/resume";
import { unlockAudio, setMuted } from "@/lib/audio";

export default function MissionControlHUD() {
  const initiate = useExperience((s) => s.initiateMission);
  const setStoreMuted = useExperience((s) => s.toggleMute);

  const handleEnter = () => {
    // user gesture unlocks WebAudio + speech for the launch comms
    unlockAudio();
    // keep launch muted by default; user can unmute in the persistent controls
    setMuted(true);
    initiate();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className="absolute inset-0 flex items-center justify-center px-6"
    >
      <div className="pointer-events-none relative max-w-2xl rounded-2xl border border-white/10 bg-space-deep/70 px-8 py-10 text-center shadow-2xl backdrop-blur-md md:px-12 md:py-12">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-xs tracking-widest text-plasma-cyan"
        >
          PERSONAL WEBSITE
        </motion.p>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-3 text-4xl font-bold text-white md:text-6xl"
        >
          {profile.name}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-3 text-base text-white/75 md:text-lg"
        >
          {profile.roles.join(" · ")}
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65 }}
          className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-white/60"
        >
          {profile.bio}
        </motion.p>

        <motion.button
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.9 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleEnter}
          className="pointer-events-auto group relative mt-8 overflow-hidden rounded-full border border-plasma-cyan/60 bg-plasma-cyan/10 px-10 py-4 text-sm font-semibold tracking-[0.18em] text-white shadow-glow transition hover:bg-plasma-cyan/20"
        >
          ENTER MY UNIVERSE
        </motion.button>
      </div>
    </motion.div>
  );
}
