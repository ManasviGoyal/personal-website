"use server";

import { redirect } from "next/navigation";
import { adminCookieName, clearAdminCookie, setAdminCookie, verifyAdminToken } from "@/lib/adminSession";
import { cookies } from "next/headers";
import { getTravelLog, setTravelLog } from "@/lib/travelStore";
import { CONTINENTS, MUST_DO_EXPERIENCES, SEVEN_WONDERS, TOTAL_COUNTRIES, type ContinentId, type MustDoId, type TravelLog, type WonderId } from "@/lib/travel";

async function requireAdmin() {
  const jar = await cookies();
  if (!verifyAdminToken(jar.get(adminCookieName())?.value)) throw new Error("Unauthorized");
}

export async function adminLogin(formData: FormData) {
  const pw = String(formData.get("password") ?? "");
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    redirect("/admin/travel?error=missing_password");
  }
  if (pw !== expected) {
    redirect("/admin/travel?error=invalid_password");
  }
  const jar = await cookies();
  await setAdminCookie(jar);
  redirect("/admin/travel");
}

export async function adminLogout() {
  const jar = await cookies();
  await clearAdminCookie(jar);
  redirect("/admin/travel");
}

export async function loadTravelLog(): Promise<TravelLog> {
  await requireAdmin();
  return await getTravelLog();
}

function normalizeCountryList(raw: string): string[] {
  const parts = raw
    .split(/\r?\n|,/g)
    .map((s) => s.trim())
    .filter(Boolean);
  // de-dupe (case-insensitive), preserve order
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of parts) {
    const k = p.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(p);
  }
  return out;
}

function asIdList<T extends string>(raw: unknown, allowed: readonly T[]): T[] {
  if (!Array.isArray(raw)) return [];
  const set = new Set(allowed);
  return raw.filter((x): x is T => typeof x === "string" && set.has(x as T));
}

export async function saveTravelLog(formData: FormData) {
  await requireAdmin();

  const wondersVisited = asIdList<WonderId>(
    formData.getAll("wondersVisited"),
    SEVEN_WONDERS.map((w) => w.id)
  );

  const mustDoVisited = asIdList<MustDoId>(
    formData.getAll("mustDoVisited"),
    MUST_DO_EXPERIENCES.map((x) => x.id)
  );

  const continentsVisited = asIdList<ContinentId>(
    formData.getAll("continentsVisited"),
    CONTINENTS.map((c) => c.id)
  );

  const countriesVisited = normalizeCountryList(String(formData.get("countriesVisited") ?? ""));
  const notes = String(formData.get("notes") ?? "");

  const next: TravelLog = {
    wondersVisited,
    mustDoVisited,
    continentsVisited,
    countriesVisited,
    notes,
    updatedAt: new Date().toISOString(),
  };

  // quick sanity bounds
  if (next.countriesVisited.length > TOTAL_COUNTRIES) {
    throw new Error("Countries visited exceeds total countries.");
  }

  await setTravelLog(next);
  redirect("/admin/travel?saved=1");
}

