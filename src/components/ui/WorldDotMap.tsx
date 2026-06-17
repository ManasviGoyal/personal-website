"use client";

import { useMemo, useState } from "react";
import { resolveCountry } from "@/lib/countryCentroids";

const MAP_URL =
  "https://upload.wikimedia.org/wikipedia/commons/8/83/Equirectangular_projection_SW.jpg";

type Dot = {
  key: string;
  label: string;
  xPct: number;
  yPct: number;
};

export default function WorldDotMap({ countries }: { countries: string[] }) {
  const [hover, setHover] = useState<string | null>(null);

  const { dots, unmatched } = useMemo(() => {
    const seen = new Set<string>();
    const dots: Dot[] = [];
    const unmatched: string[] = [];
    for (const raw of countries) {
      const resolved = resolveCountry(raw);
      if (!resolved) {
        unmatched.push(raw);
        continue;
      }
      if (seen.has(resolved.key)) continue;
      seen.add(resolved.key);
      const [lat, lon] = resolved.coord;
      dots.push({
        key: resolved.key,
        label: resolved.key,
        xPct: ((lon + 180) / 360) * 100,
        yPct: ((90 - lat) / 180) * 100,
      });
    }
    return { dots, unmatched };
  }, [countries]);

  return (
    <div>
      <div
        className="relative w-full min-h-[min(42vw,420px)] overflow-hidden rounded-xl border border-white/10 bg-[#04070f]"
        style={{ aspectRatio: "2 / 1" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={MAP_URL}
          alt="World map"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
          style={{
            filter:
              "grayscale(1) brightness(0.55) contrast(1.05) hue-rotate(150deg)",
          }}
          loading="lazy"
          referrerPolicy="no-referrer"
          draggable={false}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-plasma-cyan/10 via-transparent to-plasma-violet/10" />

        {dots.map((d) => (
          <div
            key={d.key}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${d.xPct}%`, top: `${d.yPct}%` }}
            onMouseEnter={() => setHover(d.key)}
            onMouseLeave={() => setHover((h) => (h === d.key ? null : h))}
          >
            <span
              className="block h-1.5 w-1.5 rounded-full bg-plasma-cyan shadow-[0_0_6px_rgba(54,224,255,0.9)]"
              aria-hidden
            />
            {hover === d.key && (
              <span className="pointer-events-none absolute left-1/2 top-2 z-10 -translate-x-1/2 whitespace-nowrap rounded border border-white/15 bg-space-deep/95 px-2 py-0.5 text-[10px] text-white/90 backdrop-blur-sm">
                {d.label}
              </span>
            )}
          </div>
        ))}

        {dots.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs text-white/40">No countries to plot yet.</span>
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between text-[10px] text-white/45">
        <span>{dots.length} countries marked</span>
        {unmatched.length > 0 && (
          <span title={unmatched.join(", ")}>
            {unmatched.length} unrecognized name{unmatched.length > 1 ? "s" : ""}
          </span>
        )}
      </div>
    </div>
  );
}
