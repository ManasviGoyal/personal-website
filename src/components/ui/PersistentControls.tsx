"use client";

import { motion } from "framer-motion";
import { useExperience } from "@/lib/store";
import { profile } from "@/lib/resume";
import { setMuted as setAudioMuted, unlockAudio } from "@/lib/audio";

const links = [
  { id: "resume", label: "Resume", href: profile.links.resume },
  { id: "github", label: "GitHub", href: profile.links.github },
  { id: "linkedin", label: "LinkedIn", href: profile.links.linkedin },
  { id: "email", label: "Gmail", href: profile.links.email },
] as const;

type IconId = (typeof links)[number]["id"] | "sound";

function BrandIcon({ id, muted }: { id: IconId; muted?: boolean }) {
  const size = "h-7 w-7";

  if (id === "github") {
    return (
      <svg viewBox="0 0 24 24" className={size} aria-hidden>
        <path
          fill="#ffffff"
          d="M12 .3a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.26.8-.56v-2c-3.3.72-4-1.42-4-1.42-.55-1.42-1.34-1.8-1.34-1.8-1.08-.74.08-.73.08-.73 1.2.08 1.83 1.25 1.83 1.25 1.05 1.87 2.75 1.33 3.42.98.1-.76.42-1.33.76-1.63-2.64-.3-5.42-1.34-5.42-6 0-1.32.47-2.4 1.24-3.24-.12-.3-.54-1.56.12-3.23 0 0 1-.32 3.32 1.24a11.5 11.5 0 0 1 6.08 0c2.28-1.55 3.28-1.24 3.28-1.24.66 1.67.24 2.93.12 3.23.77.84 1.24 1.92 1.24 3.24 0 4.68-2.79 5.7-5.44 6 .43.37.81 1.1.81 2.23v3.3c0 .3.2.66.82.55A11.7 11.7 0 0 0 12 .3z"
        />
      </svg>
    );
  }

  if (id === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" className={size} aria-hidden>
        <rect width="24" height="24" rx="4" fill="#0A66C2" />
        <path
          fill="#fff"
          d="M6.5 9.5h2.6V19H6.5V9.5zM7.8 5.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM11.2 9.5h2.5v1.3h.04c.35-.66 1.2-1.35 2.48-1.35 2.65 0 3.14 1.74 3.14 4.01V19h-2.6v-5.6c0-1.34-.02-3.06-1.87-3.06-1.87 0-2.16 1.46-2.16 2.97V19h-2.6V9.5z"
        />
      </svg>
    );
  }

  if (id === "email") {
    // Official Google Gmail mark
    return (
      <svg viewBox="0 0 48 48" className={size} aria-hidden>
        <path
          fill="#4caf50"
          d="M45,16.2l-5,2.75l-5,4.75L35,40h7c1.657,0,3-1.343,3-3V16.2z"
        />
        <path
          fill="#1e88e5"
          d="M3,16.2l3.614,1.71L13,23.7V40H6c-1.657,0-3-1.343-3-3V16.2z"
        />
        <polygon
          fill="#e53935"
          points="35,11.2 24,19.45 13,11.2 12,17 13,23.7 24,31.95 35,23.7 36,17"
        />
        <path
          fill="#c62828"
          d="M3,12.298V16.2l10,7.5V11.2L9.876,8.859C9.132,8.301,8.228,8,7.298,8h0C4.924,8,3,9.924,3,12.298z"
        />
        <path
          fill="#fbc02d"
          d="M45,12.298V16.2l-10,7.5V11.2l3.124-2.341C38.868,8.301,39.772,8,40.702,8h0C43.076,8,45,9.924,45,12.298z"
        />
      </svg>
    );
  }

  if (id === "resume") {
    return (
      <svg viewBox="0 0 24 24" className={size} aria-hidden>
        <path fill="#36e0ff" d="M7 2h8l4 4v16H7V2z" opacity="0.22" />
        <path fill="none" stroke="#36e0ff" strokeWidth="1.8" d="M7 2h8l4 4v16H7V2z" />
        <path fill="none" stroke="#9d6bff" strokeWidth="1.8" d="M15 2v5h5" />
        <path stroke="#e8ecff" strokeWidth="1.6" d="M9 11h6M9 15h6" />
      </svg>
    );
  }

  // sound
  return (
    <svg viewBox="0 0 24 24" className={size} aria-hidden>
      <path fill={muted ? "#6b7280" : "#36e0ff"} d="M4 9v6h4l5 4V5L8 9H4z" />
      {!muted ? (
        <>
          <path fill="none" stroke="#9d6bff" strokeWidth="1.6" d="M15.5 9a4.5 4.5 0 0 1 0 6" />
          <path fill="none" stroke="#36e0ff" strokeWidth="1.4" opacity="0.7" d="M18 7a8 8 0 0 1 0 10" />
        </>
      ) : (
        <path stroke="#9aa3b2" strokeWidth="1.7" d="M15.5 9.5l5 5m0-5l-5 5" />
      )}
    </svg>
  );
}

function glowFor(id: IconId, muted?: boolean) {
  switch (id) {
    case "github":
      return "rgba(220,228,255,0.45)";
    case "linkedin":
      return "rgba(10,102,194,0.6)";
    case "email":
      return "rgba(234,67,53,0.45)";
    case "resume":
      return "rgba(54,224,255,0.5)";
    default:
      return muted ? "rgba(120,130,150,0.3)" : "rgba(54,224,255,0.5)";
  }
}

function Planet({
  label,
  href,
  onClick,
  iconId,
  muted,
  delay = 0,
}: {
  label: string;
  href?: string;
  onClick?: () => void;
  iconId: IconId;
  muted?: boolean;
  delay?: number;
}) {
  const glow = glowFor(iconId, muted);

  const body = (
    <motion.div
      className="group relative flex flex-col items-center"
      animate={{ y: [0, -4, 0] }}
      transition={{
        duration: 4 + delay * 0.5,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    >
      {/* orb + ring share one centered, perspective box so the ring stays on the orb */}
      <div
        className="relative flex h-14 w-14 items-center justify-center"
        style={{ perspective: "240px" }}
      >
        {/* planetary ring (Saturn-style), centered on the orb and tilted */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[3.6rem] w-[5.6rem] rounded-[100%] border-[1.5px] opacity-80 transition group-hover:opacity-100"
          style={{
            transform: "translate(-50%, -50%) rotateX(78deg) rotateZ(-22deg)",
            borderColor: glow,
            boxShadow: `0 0 16px ${glow}`,
          }}
        />

        {/* the planet orb */}
        <div
          className="relative flex h-14 w-14 items-center justify-center rounded-full border border-white/15 transition group-hover:scale-[1.07]"
          style={{
            background:
              "radial-gradient(circle at 34% 28%, rgba(255,255,255,0.20), rgba(11,20,46,0.96) 62%, rgba(4,8,20,0.98) 100%)",
            boxShadow: `0 0 26px ${glow}, inset 0 0 18px rgba(255,255,255,0.06)`,
          }}
        >
          {/* soft specular highlight */}
          <span className="pointer-events-none absolute left-2 top-2 h-3 w-3 rounded-full bg-white/25 blur-[3px]" />
          <BrandIcon id={iconId} muted={muted} />
        </div>
      </div>

      {/* hover label */}
      <span className="mt-2 rounded-full border border-white/10 bg-space-deep/80 px-2 py-0.5 text-[9px] font-medium tracking-wide text-white/75 opacity-0 transition group-hover:opacity-100">
        {label}
      </span>
    </motion.div>
  );

  if (href) {
    return (
      <a
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel="noreferrer"
        aria-label={label}
        title={label}
        className="inline-block"
        style={{ perspective: "300px" }}
      >
        {body}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-block"
      style={{ perspective: "300px" }}
    >
      {body}
    </button>
  );
}

export default function PersistentControls() {
  const stage = useExperience((s) => s.stage);
  const muted = useExperience((s) => s.muted);
  const toggleMute = useExperience((s) => s.toggleMute);

  if (stage === "boot") return null;

  const showLinks =
    stage === "mission-control" ||
    stage === "chronosphere" ||
    stage === "world";

  const handleSound = () => {
    const nextMuted = !muted;
    if (!nextMuted) unlockAudio();
    setAudioMuted(nextMuted);
    toggleMute();
  };

  return (
    <div className="pointer-events-auto absolute right-2 top-2 z-40 flex items-start gap-3 md:right-4 md:top-4 md:gap-4">
      {showLinks &&
        links.map((s, i) => (
          <Planet
            key={s.id}
            label={s.label}
            href={s.href}
            iconId={s.id}
            delay={i * 0.18}
          />
        ))}
      <Planet
        label={muted ? "Sound off" : "Sound on"}
        onClick={handleSound}
        iconId="sound"
        muted={muted}
        delay={0.7}
      />
    </div>
  );
}
