import { adminCookieName, verifyAdminToken } from "@/lib/adminSession";
import { cookies } from "next/headers";
import {
  CONTINENTS,
  formatTravelLogUpdatedAt,
  MUST_DO_EXPERIENCES,
  SEVEN_WONDERS,
} from "@/lib/travel";
import { loadTravelLog, adminLogin, adminLogout, saveTravelLog } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminTravelPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const saved = sp.saved === "1";
  const error = sp.error ?? null;
  const jar = await cookies();
  const authed = verifyAdminToken(jar.get(adminCookieName())?.value);

  if (!authed) {
    return (
      <main className="min-h-screen bg-space-black px-4 py-10 text-white">
        <div className="mx-auto w-full max-w-md rounded-2xl border border-white/10 bg-space-deep/60 p-6 shadow-2xl backdrop-blur-md">
          <h1 className="text-2xl font-bold">Travel Admin</h1>
          <p className="mt-1 text-sm text-white/60">Login to update your travel log.</p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-white/80">
              {error === "invalid_password"
                ? "Invalid password."
                : error === "missing_password"
                  ? "Server is missing ADMIN_PASSWORD."
                  : "Unable to login."}
            </div>
          )}

          <form action={adminLogin} className="mt-6 space-y-3">
            <label className="block text-xs font-semibold tracking-widest text-plasma-cyan/80">
              PASSWORD
            </label>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              className="w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-plasma-cyan/60"
            />
            <button
              type="submit"
              className="w-full rounded-lg border border-white/15 bg-white/5 py-2 text-xs font-semibold tracking-widest text-white/80 transition hover:bg-white/10"
            >
              LOGIN
            </button>
          </form>
        </div>
      </main>
    );
  }

  const log = await loadTravelLog();

  return (
    <main className="min-h-screen bg-space-black px-4 py-10 text-white">
      <div className="mx-auto w-full max-w-4xl space-y-4">
        <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-space-deep/60 p-6 shadow-2xl backdrop-blur-md md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Travel Log</h1>
            <p className="mt-1 text-sm text-white/60">
              Last updated:{" "}
              <span className="text-xs text-white/70" title={log.updatedAt}>
                {formatTravelLogUpdatedAt(log.updatedAt)}
              </span>
            </p>
          </div>
          <form action={adminLogout}>
            <button
              type="submit"
              className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold tracking-widest text-white/80 transition hover:bg-white/10"
            >
              LOGOUT
            </button>
          </form>
        </div>

        {saved && (
          <div className="rounded-xl border border-plasma-cyan/30 bg-plasma-cyan/10 px-4 py-3 text-sm text-white/80">
            Saved.
          </div>
        )}

        <form
          action={saveTravelLog}
          className="rounded-2xl border border-white/10 bg-space-deep/60 p-6 shadow-2xl backdrop-blur-md"
        >
          <div className="grid max-h-[72vh] gap-6 overflow-y-auto pr-2 md:grid-cols-2">
            <section>
              <h2 className="text-sm font-semibold tracking-widest text-plasma-cyan/80">
                SEVEN WONDERS
              </h2>
              <div className="mt-3 grid gap-2">
                {SEVEN_WONDERS.map((w) => {
                  const checked = log.wondersVisited.includes(w.id);
                  return (
                    <label
                      key={w.id}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm"
                    >
                      <span className="text-white/80">
                        {w.name} <span className="text-white/40">({w.country})</span>
                      </span>
                      <input
                        type="checkbox"
                        name="wondersVisited"
                        value={w.id}
                        defaultChecked={checked}
                        className="h-4 w-4 accent-[#36e0ff]"
                      />
                    </label>
                  );
                })}
              </div>
            </section>

            <section>
              <h2 className="text-sm font-semibold tracking-widest text-plasma-cyan/80">
                MUST‑DO EXPERIENCES
              </h2>
              <div className="mt-3 grid gap-2">
                {MUST_DO_EXPERIENCES.map((x) => {
                  const checked = log.mustDoVisited.includes(x.id);
                  return (
                    <label
                      key={x.id}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm"
                    >
                      <span className="text-white/80">{x.name}</span>
                      <input
                        type="checkbox"
                        name="mustDoVisited"
                        value={x.id}
                        defaultChecked={checked}
                        className="h-4 w-4 accent-[#36e0ff]"
                      />
                    </label>
                  );
                })}
              </div>
            </section>

            <section>
              <h2 className="text-sm font-semibold tracking-widest text-plasma-cyan/80">
                CONTINENTS
              </h2>
              <div className="mt-3 grid gap-2">
                {CONTINENTS.map((c) => {
                  const checked = log.continentsVisited.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm"
                    >
                      <span className="text-white/80">{c.name}</span>
                      <input
                        type="checkbox"
                        name="continentsVisited"
                        value={c.id}
                        defaultChecked={checked}
                        className="h-4 w-4 accent-[#36e0ff]"
                      />
                    </label>
                  );
                })}
              </div>
            </section>
            <section className="md:col-span-2">
              <h2 className="text-sm font-semibold tracking-widest text-plasma-cyan/80">
                COUNTRIES VISITED (comma or newline separated)
              </h2>
              <textarea
                name="countriesVisited"
                defaultValue={log.countriesVisited.join("\n")}
                rows={8}
                className="mt-3 w-full rounded-xl border border-white/15 bg-black/30 p-3 font-mono text-xs text-white/80 outline-none focus:border-plasma-cyan/60"
                placeholder={"Japan\nFrance\nUnited States"}
              />
            </section>

            <section className="md:col-span-2">
              <h2 className="text-sm font-semibold tracking-widest text-plasma-cyan/80">
                NOTES
              </h2>
              <textarea
                name="notes"
                defaultValue={log.notes ?? ""}
                rows={4}
                className="mt-3 w-full rounded-xl border border-white/15 bg-black/30 p-3 text-sm text-white/80 outline-none focus:border-plasma-cyan/60"
                placeholder="Highlights, trip log, wishlist..."
              />
            </section>
          </div>

          <button
            type="submit"
            className="mt-6 w-full rounded-xl border border-white/15 bg-white/5 py-3 text-xs font-semibold tracking-widest text-white/80 transition hover:bg-white/10"
          >
            SAVE
          </button>
        </form>
      </div>
    </main>
  );
}

