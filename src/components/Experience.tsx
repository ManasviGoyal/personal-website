"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect } from "react";
import { AdaptiveDpr, Preload } from "@react-three/drei";
import { useExperience } from "@/lib/store";
import SceneRoot from "@/components/r3f/SceneRoot";
import UIRoot from "@/components/ui/UIRoot";
import Loader from "@/components/ui/Loader";
import { detectQuality } from "@/lib/quality";

export default function Experience() {
  const setQuality = useExperience((s) => s.setQuality);
  const setLoaded = useExperience((s) => s.setLoaded);
  const quality = useExperience((s) => s.quality);

  useEffect(() => {
    setQuality(detectQuality());
    // Respect reduced motion: jump straight to recruiter-friendly hub is handled in UI.
  }, [setQuality]);

  const dpr: [number, number] =
    quality === "low" ? [1, 1] : quality === "medium" ? [1, 1.5] : [1, 2];

  return (
    <div className="relative h-full w-full">
      <Canvas
        className="absolute inset-0"
        dpr={dpr}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          stencil: false,
        }}
        camera={{ position: [0, 38, 68], fov: 55, near: 0.1, far: 2000 }}
        onCreated={({ gl }) => {
          gl.setClearColor("#02030a", 1);
        }}
      >
        <Suspense fallback={null}>
          <SceneRoot />
          <Preload all />
        </Suspense>
        <AdaptiveDpr pixelated />
      </Canvas>

      <Loader onReady={() => setLoaded(true)} />
      <UIRoot />
    </div>
  );
}
