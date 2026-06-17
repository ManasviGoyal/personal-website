"use client";

import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Vignette,
  Noise,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { Vector2 } from "three";
import { useMemo } from "react";
import { useExperience } from "@/lib/store";

export default function Effects() {
  const quality = useExperience((s) => s.quality);
  const stage = useExperience((s) => s.stage);

  const caOffset = useMemo(() => {
    const base = stage === "wormhole" ? 0.004 : 0.0009;
    return new Vector2(base, base);
  }, [stage]);

  if (quality === "low") {
    return (
      <EffectComposer multisampling={0}>
        <Bloom
          intensity={0.7}
          luminanceThreshold={0.25}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.25} darkness={0.85} />
      </EffectComposer>
    );
  }

  return (
    <EffectComposer multisampling={quality === "high" ? 4 : 0}>
      <Bloom
        intensity={stage === "wormhole" ? 1.6 : 1.05}
        luminanceThreshold={0.2}
        luminanceSmoothing={0.9}
        mipmapBlur
        radius={0.8}
      />
      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={caOffset}
      />
      <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.045} />
      <Vignette eskil={false} offset={0.22} darkness={0.92} />
    </EffectComposer>
  );
}
