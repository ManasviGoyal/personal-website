"use client";

import { useExperience } from "@/lib/store";
import { missionLog, experience, research } from "@/lib/resume";
import Panel from "./Panel";

export default function MissionLog() {
  const setPanel = useExperience((s) => s.setPanel);

  return (
    <Panel
      title="Experience"
      subtitle="WORK & RESEARCH TIMELINE"
      accent="#36e0ff"
      onClose={() => setPanel(null)}
      side="left"
    >
      <p className="text-sm leading-relaxed text-white/70">
        A chronological view of roles and research, most recent first.
      </p>

      <div className="relative mt-6 pl-6">
        <div className="absolute left-[7px] top-1 h-full w-px bg-gradient-to-b from-plasma-cyan via-plasma-violet to-transparent" />
        {missionLog.map((m) => (
          <div key={m.year} className="relative mb-6">
            <span className="absolute -left-[22px] top-1 h-3 w-3 rounded-full border border-plasma-cyan bg-space-black shadow-glow" />
            <div className="font-mono text-xs text-plasma-cyan">{m.year}</div>
            <div className="text-base font-semibold text-white">{m.title}</div>
            <div className="text-xs text-white/60">{m.detail}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 border-t border-white/10 pt-6">
        <div className="hud-text mb-3 text-[9px] text-plasma-cyan/70">
          DETAILED RECORDS
        </div>
        {experience.map((e) => (
          <div key={e.org} className="mb-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-white">{e.org}</span>
              <span className="font-mono text-[10px] text-white/40">
                {e.period}
              </span>
            </div>
            <div className="text-xs text-plasma-cyan">{e.role}</div>
            <ul className="mt-2 space-y-1">
              {e.points.map((p, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-xs leading-relaxed text-white/70"
                >
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-plasma-cyan" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="hud-text mb-3 mt-6 text-[9px] text-plasma-violet/80">
          RESEARCH RECORDS
        </div>
        {research.map((r) => (
          <div key={r.lab} className="mb-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-white">{r.lab}</span>
            </div>
            <span className="font-mono text-[10px] text-white/40">
              {r.period}
            </span>
            <ul className="mt-2 space-y-1">
              {r.points.map((p, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-xs leading-relaxed text-white/70"
                >
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-plasma-violet" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Panel>
  );
}
