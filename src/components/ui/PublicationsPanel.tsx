"use client";

import { useState } from "react";
import { useExperience } from "@/lib/store";
import { publications } from "@/lib/resume";
import Panel from "./Panel";

// fixed constellation layout (percent coords)
const layout = [
  { x: 22, y: 20 },
  { x: 55, y: 30 },
  { x: 78, y: 18 },
  { x: 38, y: 58 },
  { x: 70, y: 66 },
];

export default function PublicationsPanel() {
  const setPanel = useExperience((s) => s.setPanel);
  const [active, setActive] = useState(publications[0].id);
  const activePub = publications.find((p) => p.id === active)!;

  return (
    <Panel
      title="Publications"
      subtitle="RESEARCH & TALKS"
      accent="#ffb347"
      onClose={() => setPanel(null)}
    >
      <p className="text-sm leading-relaxed text-white/70">
        Selected publications and presentations from research and open-source work.
      </p>

      {/* constellation */}
      <div className="relative mt-5 h-56 w-full overflow-hidden rounded-xl border border-white/10 bg-space-black">
        <svg className="absolute inset-0 h-full w-full">
          {layout.map((a, i) =>
            i < layout.length - 1 ? (
              <line
                key={i}
                x1={`${a.x}%`}
                y1={`${a.y}%`}
                x2={`${layout[i + 1].x}%`}
                y2={`${layout[i + 1].y}%`}
                stroke="rgba(255,179,71,0.25)"
                strokeWidth="1"
              />
            ) : null
          )}
        </svg>
        {publications.map((p, i) => {
          const pos = layout[i] ?? { x: 50, y: 50 };
          const size = 18 - p.magnitude * 3;
          const isActive = p.id === active;
          return (
            <button
              key={p.id}
              onClick={() => setActive(p.id)}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              aria-label={p.title}
            >
              <span
                className="block rounded-full transition-all"
                style={{
                  width: size,
                  height: size,
                  background: isActive ? "#fff" : "#ffd9a3",
                  boxShadow: `0 0 ${isActive ? 22 : 12}px ${
                    isActive ? "#ffffff" : "#ffb347"
                  }`,
                }}
              />
            </button>
          );
        })}
      </div>

      {/* detail */}
      <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="hud-text text-[9px] text-plasma-amber">
            {activePub.venue}
          </span>
          <span className="font-mono text-[10px] text-white/40">
            {activePub.year}
          </span>
        </div>
        <h3 className="mt-1 text-base font-semibold text-white">
          {activePub.title}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-white/70">
          {activePub.abstract}
        </p>
        {activePub.link && (
          <a
            href={activePub.link}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-[11px] tracking-widest text-plasma-cyan hover:underline"
          >
            VIEW SOURCE {"\u2192"}
          </a>
        )}
      </div>
    </Panel>
  );
}
