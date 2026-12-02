# Baha — open-source product planning showcase

Explore strategy, goals, initiatives, ideas, feature boards, releases, roadmaps,
knowledge documents, and an agent proposal inbox. Baha starts immediately as
**Demo User** with a realistic cycling-product workspace. No login, database,
API key, or environment file is required.

## Quick start

Use a current Bun release.

```sh
git clone https://github.com/OpenWeb-Project/baha.git baha
cd baha
bun install
bun run dev
```

Open the local URL printed by Vite.

```sh
bun run test
bun run build
bun run preview
```

## Demo behavior

- Create, edit, delete, move, and review records directly in the browser.
- All workspace edits, documents, saved views, and settings use a versioned
  localStorage entry, `baha-demo-workspace-v1`.
- Reloading preserves changes. Each browser/origin has an independent workspace.
- The reset icon in the top banner restores bundled demo records after confirmation.
  It only clears Baha's demo entry, not other browser storage or existing cloud data.
- If localStorage is blocked or full, changes remain usable in memory for the session.
- Agent suggestions are deterministic examples: apply, dismiss, and undo work locally.
  Connection test proposals are generated locally, with no AI charges or network service.
- Demo records and user identities are fictional/sample content, not production accounts.

## Architecture

React 19, TanStack Start/Router, Vite, and Tailwind CSS power the app. The migrated
workspace retains its original JSX screens, design tokens, and history navigation.

```text
src/routes/              Public entry and deep-link splat
src/components/BahaApp.tsx  Browser startup, demo identity, banner, and reset
src/baha-app/             Feature board, panels, icons, and bundled demo records
src/baha-app/workspace/   Strategy, ideas, roadmaps, documents, record editing
src/baha-app/baha/        Navigation, agent inbox, local proposal intake
src/baha-app/storage.js   Browser persistence boundary (readValue/writeValue)
src/styles.css           Shared tokens and demo banner styling
public/                  Local brand assets
```

`/` and `/$` render the workspace client-only. Keep the splat route: Baha owns
its sub-path navigation. Storage is configured before the workspace module is
loaded. The standalone package contains no hosted-account integration, database migration,
or editor-specific telemetry. No cloud accounts or external data are accessed.

## Deploy your own instance

Fork the repository, install dependencies, and run the build command. The current
TanStack Start configuration emits a Node.js server build with Nitro. Run `bun run build`,
then start the generated server with `node .output/server/index.mjs`. To deploy on
another runtime, change the Nitro preset in `vite.config.ts`. This is not a plain
static-HTML SPA export. No cloud database provisioning
or secrets are required for the default demo deployment.

## Optional external backend

Keep the local demo as the default. To add a database for your own deployment:

1. Implement a storage adapter at `src/baha-app/storage.js`. Preload data before
   rendering in `BahaApp`, and route `readValue`/`writeValue` through the adapter.
   Keep `local:` and `ws:` keys so existing screens require no changes.
2. Provision your own database and schema. A key/value workspace table is sufficient
   for the current shape; design and apply the schema in your own environment.
3. Add authenticated server functions for private reads/writes. Validate every
   request server-side and enforce ownership in the database; UI guards alone are insufficient.
4. Keep database credentials and private API keys server-side. Do not use a `VITE_`
   prefix for secrets or put credentials in source control.
5. Replace deterministic intake with your own authenticated integration only if needed.
   There are no live AI calls in the default showcase.

If you fork Baha, update the GitHub link in `src/components/BahaApp.tsx` to point to your fork.

## Open source

Released under the MIT License. See `LICENSE`.

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and pull request guidance.
