"use client";

import { useExperience } from "@/lib/store";
import Starfield from "./Starfield";
import Effects from "./Effects";
import MissionControlScene from "./scenes/MissionControlScene";
import LaunchScene from "./scenes/LaunchScene";
import OrbitEntryScene from "./scenes/OrbitEntryScene";
import WormholeScene from "./scenes/WormholeScene";
import HubScene from "./scenes/HubScene";

export default function SceneRoot() {
  const stage = useExperience((s) => s.stage);

  const showStars = stage !== "wormhole";
  const isLaunch = stage === "countdown" || stage === "launch";
  const isOrbitEntry = stage === "orbit-entry";
  const isHub = stage === "chronosphere" || stage === "docking" || stage === "world";

  return (
    <>
      <color attach="background" args={["#02030a"]} />
      <fog attach="fog" args={["#02030a", 80, 320]} />

      <ambientLight intensity={0.25} />

      {showStars && <Starfield />}

      {(stage === "boot" || stage === "mission-control") && <MissionControlScene />}
      {isLaunch && <LaunchScene />}
      {isOrbitEntry && <OrbitEntryScene />}
      {stage === "wormhole" && <WormholeScene />}
      {isHub && <HubScene />}

      <Effects />
    </>
  );
}
