import { promises as fs } from "fs";
import path from "path";
import { defaultTravelLog, type TravelLog } from "./travel";

const KEY = "travel:log:v1";
const FILE = path.join(process.cwd(), ".travel-log.json");

function hasKV(): boolean {
  return Boolean(
    process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN
  );
}

async function readFile(): Promise<TravelLog | null> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return JSON.parse(raw) as TravelLog;
  } catch {
    return null;
  }
}

async function writeFile(next: TravelLog): Promise<void> {
  try {
    await fs.writeFile(FILE, JSON.stringify(next, null, 2), "utf8");
  } catch {
    /* best-effort in dev */
  }
}

export async function getTravelLog(): Promise<TravelLog> {
  try {
    if (hasKV()) {
      const { kv } = await import("@vercel/kv");
      const raw = await kv.get<TravelLog | null>(KEY);
      if (raw) return { ...defaultTravelLog(), ...raw };
      return defaultTravelLog();
    }
    const raw = await readFile();
    return raw ? { ...defaultTravelLog(), ...raw } : defaultTravelLog();
  } catch {
    // never fail the public read — fall back to an empty log
    return defaultTravelLog();
  }
}

export async function setTravelLog(next: TravelLog): Promise<void> {
  if (hasKV()) {
    const { kv } = await import("@vercel/kv");
    await kv.set(KEY, next);
    return;
  }
  await writeFile(next);
}
