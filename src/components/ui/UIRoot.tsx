"use client";

import { AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { useExperience } from "@/lib/store";
import MissionControlHUD from "./MissionControlHUD";
import Countdown from "./Countdown";
import WorldPanel from "./WorldPanel";
import AboutPanel from "./AboutPanel";
import HubOverlay from "./HubOverlay";
import PersistentControls from "./PersistentControls";
import DockingOverlay from "./DockingOverlay";
import AnomalyScanOverlay from "./AnomalyScanOverlay";
import ConstellationHuntOverlay from "./ConstellationHuntOverlay";
import OrbitEntryOverlay from "./OrbitEntryOverlay";

export default function UIRoot() {
  const stage = useExperience((s) => s.stage);
  const panel = useExperience((s) => s.panel);
  const setPanel = useExperience((s) => s.setPanel);
  const closeWorld = useExperience((s) => s.closeWorld);
  const huntMode = useExperience((s) => s.huntMode);
  const setHuntMode = useExperience((s) => s.setHuntMode);
  const enterHub = useExperience((s) => s.enterHub);

  const inHub = stage === "chronosphere" || stage === "docking" || stage === "world";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (huntMode) setHuntMode(false);
        else if (panel) setPanel(null);
        else if (stage === "world") closeWorld();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, stage, setPanel, closeWorld, huntMode, setHuntMode]);

  return (
    <div className="pointer-events-none absolute inset-0 z-30 select-none">
      <div className="vignette opacity-50" />

      <AnimatePresence mode="wait">
        {stage === "mission-control" && <MissionControlHUD key="mc" />}
        {stage === "countdown" && <Countdown key="cd" />}
      </AnimatePresence>

      {(stage === "launch" || stage === "orbit-entry") && (
        <button
          type="button"
          onClick={() => enterHub()}
          className="pointer-events-auto absolute bottom-6 right-6 z-40 rounded-full border border-white/20 bg-space-deep/70 px-8 py-3.5 text-sm font-medium tracking-[0.25em] text-white/90 backdrop-blur-md transition hover:bg-white/10 md:px-10 md:py-4 md:text-base"
        >
          SKIP
        </button>
      )}

      {stage === "orbit-entry" && <OrbitEntryOverlay />}

      {inHub && <HubOverlay />}

      <AnimatePresence>
        {stage === "docking" && <DockingOverlay key="docking" />}
      </AnimatePresence>

      <AnomalyScanOverlay />

      <ConstellationHuntOverlay />

      <AnimatePresence>
        {stage === "world" && <WorldPanel key="world-panel" />}
      </AnimatePresence>

      <AnimatePresence>
        {panel === "about" && <AboutPanel key="about" />}
      </AnimatePresence>

      <PersistentControls />
    </div>
  );
}
