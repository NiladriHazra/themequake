# App template

The app every Runable agent starts from: a SvelteKit web app and an Expo mobile
app sharing one typed API.

When someone asks the agent for a website or an app, the agent copies this
folder, installs it, and builds on it. `apps/web` is one SvelteKit process with
pages and API procedures; `apps/mobile` is an Expo app that calls the same
procedures. Both reach the API through oRPC and TanStack Query, so a change to a
procedure's types shows up in every screen. It runs with no Runable services,
and it already carries what deploying needs: a `Dockerfile` and a
`website.json`.

```mermaid
flowchart LR
  WebPage["apps/web +page.svelte"] -- "createQuery(orpc.ping.queryOptions)" --> Handler["apps/web routes/api/rpc/[...rest]"]
  Screen["apps/mobile app/index.tsx"] -- "useQuery(orpc.ping.queryOptions)" --> Handler
  Handler --> Router["apps/web lib/server/router"] --> Ping["procedures/ping.ts"]
  Screen -. "import type { Router }" .-> Router
```

## Use it

```sh
cp -r templates/app ~/apps/acme && cd ~/apps/acme
bun install
bun run dev          # web + API on :5173
bun run dev:mobile   # Expo on :8081
curl -X POST localhost:5173/api/rpc/ping -H 'content-type: application/json' \
  -d '{"json":{"name":"Runable"}}'
# {"json":{"message":"Hello, Runable.","at":"2026-10-01T09:00:00.000Z"}}
```

- The agent's guide inside the app is [AGENTS.md](AGENTS.md).
- Every box image carries a read-only copy at `/opt/runable/templates/app`, with
  a `bun.lock` and every package in Bun's cache, so `bun install` in a copy is
  offline. A change here reaches boxes when the box image is rebuilt.
- Mobile imports only the router's type (`@app/web/router`); the API allows
  cross-origin calls (oRPC's `CORSPlugin`) for Expo's web preview.
- `docker build .` installs only `@app/web`, builds it with
  `@sveltejs/adapter-node`, and ships `build/` alone, run by Bun as `bun`.
- Pinned to Expo SDK 57: React Native 0.86.3, React 19.2.3. Both apps pin
  `@tanstack/query-core` 5.103.1 so oRPC and TanStack Query share one core.

## Change the template

- In v3, `templates/app/apps/*` are workspaces, so CI type-checks and builds
  both apps; the template root is not, so turbo does not run its scripts twice.
- It must also work alone: versions are pinned, the only `workspace:*` is
  mobile's dependency on `@app/web`, and a copy outside the repo installs with
  `bun install`.
- Its dev servers run only in a copy, so v3's `bun run dev` skips them: inside
  v3 Metro looks for `templates/app/node_modules`, which v3's install does not
  create. `bunx expo export` works in both.
- In this repo the template has no `bun.lock` of its own; v3's root lockfile
  covers it. The box image's copy has one, written by the image build's
  `bun install`, and a copy of it keeps that lockfile.
- In dev only, `+layout.svelte` loads
  [Runable's preview script](../../packages/preview-bridge/README.md), so the
  site tab can report errors and annotate elements; the build drops it.
- `src/hooks.server.ts` gates a work app, one that runs on the box for its owner
  (AGENTS.md, "A work app"): with `RUNABLE_PANEL_ONLY=true` it answers only the
  Runable panel's pass and the agent's `RUNABLE_LOCAL_KEY`.
- Not here yet: database, storage, mail, sign-in, desktop. See
  `.scratch/managed-app-template/` for the plan.
