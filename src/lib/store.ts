import { create } from "zustand";
import type { WorldId } from "./worlds";
import { DEFAULT_INDEX, travelFuture, travelPast } from "./timeline";

export type Stage =
  | "boot"
  | "mission-control"
  | "countdown"
  | "launch"
  | "orbit-entry"
  | "wormhole"
  | "chronosphere"
  | "docking"
  | "world";

export type QualityTier = "low" | "medium" | "high";

export type Panel =
  | null
  | "about"
  | "systems"
  | "publications"
  | "mission-log";

type ExperienceState = {
  stage: Stage;
  activeWorld: WorldId | null;
  panel: Panel;
  recruiterMode: boolean;
  quality: QualityTier;
  muted: boolean;
  loaded: boolean;
  timelineIndex: number;
  nearWorld: WorldId | null;

  // anomaly scanner (hidden travel asteroid)
  scanActive: boolean;
  scanProgress: number; // 0..1
  travelDiscovered: boolean;

  // constellation mini-game
  huntMode: boolean;
  constellationsFound: number;
  lastConstellationFound: string | null;

  setStage: (stage: Stage) => void;
  initiateMission: () => void;
  enterHub: () => void;
  openWorld: (id: WorldId) => void;
  dockWorld: (id: WorldId) => void;
  completeDock: () => void;
  setNearWorld: (id: WorldId | null) => void;
  setScan: (active: boolean, progress: number) => void;
  setTravelDiscovered: (v: boolean) => void;
  setHuntMode: (v: boolean) => void;
  setConstellationsFound: (n: number) => void;
  setLastConstellationFound: (id: string | null) => void;
  closeWorld: () => void;
  setPanel: (panel: Panel) => void;
  setQuality: (q: QualityTier) => void;
  toggleRecruiter: (on?: boolean) => void;
  toggleMute: () => void;
  setLoaded: (v: boolean) => void;
  setTimelineIndex: (index: number) => void;
  travelToPast: () => void;
  travelToFuture: () => void;
  reset: () => void;
};

export const useExperience = create<ExperienceState>((set, get) => ({
  stage: "boot",
  activeWorld: null,
  panel: null,
  recruiterMode: false,
  quality: "high",
  muted: true,
  loaded: false,
  timelineIndex: DEFAULT_INDEX,
  nearWorld: null,
  scanActive: false,
  scanProgress: 0,
  travelDiscovered: false,
  huntMode: false,
  constellationsFound: 0,
  lastConstellationFound: null,

  setStage: (stage) => set({ stage }),
  initiateMission: () => set({ stage: "countdown" }),
  enterHub: () =>
    set({
      stage: "chronosphere",
      activeWorld: null,
      panel: null,
      timelineIndex: DEFAULT_INDEX,
    }),
  openWorld: (id) => set({ stage: "world", activeWorld: id }),
  dockWorld: (id) =>
    set({ stage: "docking", activeWorld: id, panel: null, nearWorld: null }),
  completeDock: () => set({ stage: "world" }),
  setNearWorld: (nearWorld) => set({ nearWorld }),
  setScan: (scanActive, scanProgress) => set({ scanActive, scanProgress }),
  setTravelDiscovered: (travelDiscovered) => set({ travelDiscovered }),
  setHuntMode: (huntMode) => set({ huntMode }),
  setConstellationsFound: (constellationsFound) => set({ constellationsFound }),
  setLastConstellationFound: (lastConstellationFound) => set({ lastConstellationFound }),
  closeWorld: () => set({ stage: "chronosphere", activeWorld: null }),
  setPanel: (panel) => set({ panel }),
  setQuality: (quality) => set({ quality }),
  toggleRecruiter: (on) =>
    set((s) => ({ recruiterMode: on ?? !s.recruiterMode })),
  toggleMute: () => set((s) => ({ muted: !s.muted })),
  setLoaded: (loaded) => set({ loaded }),
  setTimelineIndex: (timelineIndex) => set({ timelineIndex }),
  travelToPast: () => set({ timelineIndex: travelPast(get().timelineIndex) }),
  travelToFuture: () =>
    set({ timelineIndex: travelFuture(get().timelineIndex) }),
  reset: () =>
    set({
      stage: "mission-control",
      activeWorld: null,
      panel: null,
      timelineIndex: DEFAULT_INDEX,
    }),
}));
