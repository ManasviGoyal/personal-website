import type { QualityTier } from "./store";

// Lightweight heuristic quality detection without extra deps.
export function detectQuality(): QualityTier {
  if (typeof window === "undefined") return "high";

  const reduced = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (reduced) return "low";

  const mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;

  if (mobile || cores <= 4 || mem <= 4) return "medium";
  if (cores <= 2) return "low";
  return "high";
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}
