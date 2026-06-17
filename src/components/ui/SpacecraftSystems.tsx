"use client";

import { useExperience } from "@/lib/store";
import { spacecraftModules } from "@/lib/resume";
import Panel from "./Panel";

export default function SpacecraftSystems() {
  const setPanel = useExperience((s) => s.setPanel);

  return (
    <Panel
      title="Skills"
      subtitle="TECHNICAL STACK"
      accent="#9d6bff"
      onClose={() => setPanel(null)}
      side="left"
    >
      <p className="text-sm leading-relaxed text-white/70">
        Languages, frameworks, and systems I use to build research and
        production software.
      </p>

      <div className="mt-6 space-y-4">
        {spacecraftModules.map((m) => (
          <div
            key={m.id}
            className="rounded-xl border p-4"
            style={{ borderColor: `${m.color}40`, background: `${m.color}0d` }}
          >
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-white">{m.name}</div>
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: m.color, boxShadow: `0 0 12px ${m.color}` }}
              />
            </div>
            <div className="hud-text text-[9px]" style={{ color: m.color }}>
              {m.subtitle}
            </div>
            <p className="mt-2 text-xs text-white/60">{m.blurb}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {m.items.map((it) => (
                <span
                  key={it}
                  className="rounded-md bg-white/5 px-2.5 py-1 font-mono text-[10px] text-white/80"
                >
                  {it}
                </span>
              ))}
            </div>
            {/* integrity bar */}
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full"
                style={{
                  width: `${82 + Math.round(Math.random() * 16)}%`,
                  background: m.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
