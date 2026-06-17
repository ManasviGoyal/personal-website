"use client";

import type { Constellation } from "@/lib/constellations";

type Props = {
  c: Constellation;
  compact?: boolean;
  className?: string;
};

export default function ConstellationInfoCard({
  c,
  compact = false,
  className = "",
}: Props) {
  return (
    <div
      className={`rounded-xl border border-plasma-cyan/30 bg-space-deep/95 text-left shadow-2xl backdrop-blur-md ${
        compact ? "p-3" : "p-5"
      } ${className}`}
    >
      <p className="text-[10px] font-semibold tracking-[0.3em] text-plasma-cyan/80">
        CONSTELLATION LOGGED
      </p>
      <h3
        className={`mt-1 font-bold text-white ${compact ? "text-base" : "text-2xl"}`}
      >
        {c.name}
      </h3>
      <p
        className={`mt-2 leading-relaxed text-white/75 ${
          compact ? "text-[11px]" : "text-xs"
        }`}
      >
        {c.blurb}
      </p>
      <ul className={`mt-2 space-y-1 ${compact ? "text-[10px]" : "text-[11px]"}`}>
        {c.facts.map((fact) => (
          <li key={fact} className="flex gap-2 text-white/65">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-plasma-cyan/70" />
            <span>{fact}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
