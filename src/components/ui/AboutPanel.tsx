"use client";

import { useExperience } from "@/lib/store";
import { profile, education } from "@/lib/resume";
import Panel from "./Panel";

function GlyphAvatar() {
  return (
    <div className="relative mx-auto h-28 w-28">
      <div className="absolute inset-0 rounded-full bg-black" />
      <div
        className="absolute inset-0 animate-spin-slow rounded-full"
        style={{
          background:
            "conic-gradient(from 0deg, #ffb347, #ff5a2c, #36e0ff, #9d6bff, #ffb347)",
          mask: "radial-gradient(circle, transparent 52%, #000 53%, #000 64%, transparent 66%)",
          WebkitMask:
            "radial-gradient(circle, transparent 52%, #000 53%, #000 64%, transparent 66%)",
        }}
      />
      <div className="absolute inset-[30%] rounded-full bg-black shadow-[0_0_40px_rgba(54,224,255,0.6)]" />
    </div>
  );
}

export default function AboutPanel() {
  const setPanel = useExperience((s) => s.setPanel);

  const links = [
    { label: "GitHub", href: profile.links.github },
    { label: "LinkedIn", href: profile.links.linkedin },
    { label: "Email", href: profile.links.email },
    { label: "Resume", href: profile.links.resume },
  ];

  return (
    <Panel
      title={profile.name}
      subtitle="ABOUT"
      accent="#36e0ff"
      onClose={() => setPanel(null)}
    >
      <GlyphAvatar />
      <div className="mt-5 text-center">
        <div className="text-xl font-bold text-white">{profile.name}</div>
        <div className="mt-1 text-sm text-plasma-cyan">
          {profile.roles.join(" / ")}
        </div>
        <div className="mt-1 font-mono text-[11px] text-white/40">
          {profile.location}
        </div>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-white/80">{profile.bio}</p>

      <div className="mt-6 grid grid-cols-2 gap-2">
        {links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target={l.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="rounded-lg border border-white/15 px-3 py-2.5 text-center text-[11px] tracking-widest text-white/80 transition hover:border-plasma-cyan/60 hover:bg-plasma-cyan/10"
          >
            {l.label.toUpperCase()}
          </a>
        ))}
      </div>

      <div className="mt-8">
        <div className="hud-text mb-3 text-[9px] text-plasma-cyan/70">
          EDUCATION
        </div>
        {education.map((e) => (
          <div key={e.school} className="mb-4 border-l border-white/10 pl-4">
            <div className="text-sm font-semibold text-white">{e.school}</div>
            <div className="text-xs text-white/70">{e.degree}</div>
            <div className="font-mono text-[10px] text-plasma-cyan">
              {e.period} {"\u00B7"} {e.detail}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
