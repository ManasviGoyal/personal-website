"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CONTINENTS,
  formatTravelLogUpdatedAt,
  MUST_DO_EXPERIENCES,
  SEVEN_WONDERS,
  TOTAL_COUNTRIES,
  type TravelLog,
} from "@/lib/travel";
import WorldDotMap from "./WorldDotMap";

function normalizeCountry(s: string) {
  return s.trim().replace(/\s+/g, " ");
}

function uniqueCount(list: string[]) {
  const set = new Set(list.map((c) => c.toLowerCase()));
  return set.size;
}

export default function TravelLogPanel() {
  const [log, setLog] = useState<TravelLog | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/travel", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as TravelLog;
        if (!alive) return;
        setLog(json);
      } catch {
        if (!alive) return;
        setErr("Unable to load travel log.");
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const countries = useMemo(() => {
    const raw = log?.countriesVisited ?? [];
    return raw.map(normalizeCountry).filter(Boolean);
  }, [log]);

  const countryCount = useMemo(() => uniqueCount(countries), [countries]);

  if (err) {
    return (
      <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/70">
        {err}
      </div>
    );
  }

  if (!log) {
    return (
      <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/70">
        Loading travel log…
      </div>
    );
  }

  return (
    <div className="mt-5 grid gap-8 xl:grid-cols-[minmax(520px,1.55fr)_1fr]">
      {/* left: map always visible */}
      <section className="xl:sticky xl:top-4 xl:self-start">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold tracking-widest text-plasma-cyan/80">
              COUNTRIES
            </p>
            <p className="mt-1 text-sm text-white/70">
              {countryCount} / {TOTAL_COUNTRIES} visited
            </p>
          </div>
          <p className="text-[10px] text-white/45" title={log.updatedAt}>
            Updated {formatTravelLogUpdatedAt(log.updatedAt)}
          </p>
        </div>

        <div className="mt-2 text-xs text-white/45">
          {countries.length === 0
            ? "No countries logged yet."
            : "Visited countries are highlighted on the map below."}
        </div>

        <div className="mt-4 min-h-[min(42vw,420px)]">
          <WorldDotMap countries={countries} />
        </div>
      </section>

      {/* right: scrollable content column */}
      <div className="min-h-0 space-y-6 xl:max-h-[72vh] xl:overflow-y-auto xl:pr-2">
        <section>
          <p className="text-[10px] font-semibold tracking-widest text-plasma-cyan/80">
            CONTINENTS
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {CONTINENTS.map((c) => {
              const visited = log.continentsVisited.includes(c.id);
              return (
                <span
                  key={c.id}
                  className={`rounded-full border px-3 py-1 text-[11px] ${
                    visited
                      ? "border-plasma-cyan/40 bg-plasma-cyan/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/55"
                  }`}
                >
                  {c.name}
                </span>
              );
            })}
          </div>
        </section>

        <section>
          <p className="text-[10px] font-semibold tracking-widest text-plasma-cyan/80">
            SEVEN WONDERS
          </p>
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {SEVEN_WONDERS.map((w) => {
              const visited = log.wondersVisited.includes(w.id);
              const objectPos =
                w.id === "christRedeemer" ? "object-[50%_15%]" : "object-center";
              return (
                <div key={w.id} className="group" title={`${w.name} — ${w.country}`}>
                  <div
                    className={`relative aspect-square overflow-hidden rounded-lg border bg-white/[0.02] ${
                      visited ? "border-white/15" : "border-white/8"
                    }`}
                    style={{
                      filter: visited ? "none" : "grayscale(0.4) brightness(0.7)",
                      opacity: visited ? 1 : 0.7,
                    }}
                  >
                    <div
                      aria-hidden
                      className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-white/[0.06] to-white/[0.01] p-1 text-center text-[9px] font-semibold leading-tight tracking-wide text-white/40"
                    >
                      {w.name}
                    </div>
                    <img
                      src={w.imageUrl}
                      alt={w.name}
                      className={`relative h-full w-full object-cover transition group-hover:scale-110 ${objectPos}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    {visited ? (
                      <div className="absolute right-1 top-1 z-[3] h-2.5 w-2.5 rounded-full bg-plasma-cyan shadow-[0_0_8px_#36e0ff]" />
                    ) : (
                      <div className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center">
                        <div className="flex h-5 w-5 items-center justify-center rounded-md border border-white/35 bg-black/55">
                          <svg
                            aria-hidden
                            viewBox="0 0 16 16"
                            className="h-3 w-3 text-white/80"
                          >
                            <rect
                              x="3.5"
                              y="6.5"
                              width="9"
                              height="6"
                              rx="1"
                              className="fill-current"
                            />
                            <path
                              d="M5.2 7V5.4A2.8 2.8 0 0 1 8 2.6a2.8 2.8 0 0 1 2.8 2.8V7"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.2"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>
                  <p className="mt-1 truncate text-center text-[9px] text-white/55">
                    {w.name}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <div className="flex items-end justify-between gap-3">
            <p className="text-[10px] font-semibold tracking-widest text-plasma-cyan/80">
              ICONIC MUST‑DO EXPERIENCES
            </p>
            <p className="font-mono text-[10px] text-white/45">
              {log.mustDoVisited.length}/{MUST_DO_EXPERIENCES.length}
            </p>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-6">
            {MUST_DO_EXPERIENCES.map((x) => {
              const done = log.mustDoVisited.includes(x.id);
              return (
                <div key={x.id} className="group" title={x.name}>
                  <div
                    className={`relative aspect-square overflow-hidden rounded-lg border bg-white/[0.02] ${
                      done ? "border-white/15" : "border-white/8"
                    }`}
                    style={{
                      filter: done ? "none" : "grayscale(0.45) brightness(0.68)",
                      opacity: done ? 1 : 0.72,
                    }}
                  >
                    <div
                      aria-hidden
                      className="absolute inset-0 z-0 flex items-center justify-center bg-gradient-to-br from-white/[0.06] to-white/[0.01] p-1 text-center text-[9px] font-semibold leading-tight tracking-wide text-white/40"
                    >
                      {x.name}
                    </div>
                    <img
                      src={x.imageUrl}
                      alt={x.name}
                      className="absolute inset-0 z-[1] h-full w-full object-cover transition group-hover:scale-110"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    {done ? (
                      <div className="absolute right-1 top-1 z-[3] h-2.5 w-2.5 rounded-full bg-plasma-cyan shadow-[0_0_8px_#36e0ff]" />
                    ) : (
                      <div className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center">
                        <div className="flex h-5 w-5 items-center justify-center rounded-md border border-white/35 bg-black/55">
                          <svg
                            aria-hidden
                            viewBox="0 0 16 16"
                            className="h-3 w-3 text-white/80"
                          >
                            <rect
                              x="3.5"
                              y="6.5"
                              width="9"
                              height="6"
                              rx="1"
                              className="fill-current"
                            />
                            <path
                              d="M5.2 7V5.4A2.8 2.8 0 0 1 8 2.6a2.8 2.8 0 0 1 2.8 2.8V7"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.2"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>
                  <p className="mt-1 truncate text-center text-[9px] text-white/55">
                    {x.name}
                  </p>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[10px] text-white/40">
            Locked tiles are experiences you haven’t checked off yet.
          </p>
        </section>

        {log.notes && log.notes.trim().length > 0 && (
          <section>
            <p className="text-[10px] font-semibold tracking-widest text-plasma-cyan/80">
              NOTES
            </p>
            <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-white/75">
              {log.notes}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

