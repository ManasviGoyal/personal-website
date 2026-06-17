# The Manasvi Space-Time Explorer

A cinematic, interactive personal portfolio that takes visitors on a journey
through space and time across the milestones of Manasvi Goyal's career. Built as
an immersive WebGL experience rather than a traditional portfolio.

Launch from Mission Control, ride a rocket through a wormhole that reverses time,
and arrive at **The Chronosphere** - a black-hole hub orbited by themed worlds,
one per milestone (Harvard thesis, AWS, Harvard galaxy, CERN, Princeton, and an
Unknown Frontier). A persistent **Skip to Summary** button opens a clean,
recruiter-friendly portfolio at any time.

## Tech stack

- **Next.js 15** (App Router) + **TypeScript**
- **Tailwind CSS**
- **React Three Fiber** + **Three.js** + **drei**
- **@react-three/postprocessing** (Bloom, DOF, Chromatic Aberration, Vignette, Noise)
- **GSAP-style** camera choreography + **Framer Motion** for HUD/UI
- **Zustand** for the global stage state machine
- Custom **GLSL** shaders for the black hole, accretion disk, wormhole, and energy fields

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Travel Log persistence (Admin + KV)

The hidden **Travel Log** asteroid is backed by a small persistence layer:

- **Production (recommended)**: Vercel KV (Upstash Redis) via `@vercel/kv`
- **Local dev fallback**: a local `.travel-log.json` file (only used when KV env vars are not set)

### Why a local fallback exists

Vercel KV requires these environment variables to connect:

- `KV_REST_API_URL`
- `KV_REST_API_TOKEN`

If they aren’t set (typical in local dev before you create/link KV), KV reads/writes will fail. The code automatically falls back to `.travel-log.json` so the site and the Travel Log panel still work during development.

**Note**: the file fallback is for local dev only; on serverless deployments the filesystem is ephemeral, so **use KV in production**.

### Admin editor (write access is restricted)

Travel Log edits are only allowed via the private admin page:

- Visit `/admin/travel`
- Set these env vars:
  - `ADMIN_PASSWORD`: password to access the admin editor
  - `ADMIN_SECRET`: secret used to sign the HttpOnly admin session cookie

Visitors can view the Travel Log, but cannot edit because all writes are protected behind server actions that require a valid signed admin session.

## Scripts

- `npm run dev` - start the dev server
- `npm run build` - production build
- `npm run start` - serve the production build
- `npm run lint` - lint
- `node scripts/make-resume-pdf.mjs` - regenerate the placeholder `public/resume.pdf`

## Project structure

```
src/
  app/                 # Next.js app router (layout, page, globals)
  lib/                 # resume data, world metadata, store, quality detection
  components/
    Experience.tsx     # Canvas + Suspense + UI mount
    r3f/               # all 3D: scenes, shaders, black hole, worlds, starfield
    ui/                # HUD, panels, recruiter mode, controls
```

## Customizing

- Edit content in [`src/lib/resume.ts`](src/lib/resume.ts) and
  [`src/lib/worlds.ts`](src/lib/worlds.ts).
- Replace [`public/resume.pdf`](public/resume.pdf) with the real resume export.
- Add an ambient audio track and wire it into the sound toggle in
  `PersistentControls` if desired.

## Accessibility & performance

- Quality tiers are auto-detected (cores / memory / mobile / reduced-motion).
- `prefers-reduced-motion` lowers effects.
- ESC closes panels and returns from worlds; the experience is fully usable via
  the Skip to Summary recruiter view.
