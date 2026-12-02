# Hosting Baha

[← Overview](../README.md) · [Local setup](getting-started.md) · [Architecture](architecture.md)

## Choose the outcome you need

| Outcome | What you deploy | Where workspace data lives |
| --- | --- | --- |
| A personal instance or public product walkthrough | The current application build | Each visitor's browser |
| A shared team service | The application plus a new or re-enabled authenticated backend | Your database and object storage |

Hosting the current application makes the interface available at your URL. It does **not** give visitors a shared database, synchronize browser edits, or create accounts.

## Deploy the current application

The checked-in `vite.config.ts` selects Nitro's `node-server` preset. Build and start it with:

```sh
bun install --frozen-lockfile
bun run build
node .output/server/index.mjs
```

Deploy the complete `.output` directory to a Node-capable service. Configure its process manager, port, HTTPS, and restart behavior for your environment. Keep the server entry and public assets together. `bun run preview` is useful for a local inspection of the build.

For a different runtime, explicitly change the Nitro preset in `vite.config.ts`, rebuild, and use the output expected by that runtime. The current output is an application server, not a plain static HTML export.

After publishing, open the home page and a nested route, reload the nested route, make a sample edit, and reload again. Check that the repository and OpenWeb links point where you intend. Repeat in a second browser to confirm the expected independent-workspace behavior.

## Implement a shared backend

This is an engineering implementation path, not a one-command feature switch:

1. Start at `src/baha-app/storage.js`, the `readValue`/`writeValue` persistence boundary. Preserve the existing `local:` and `ws:` key semantics used by screens.
2. Define a schema you control. A workspace-scoped key/value document table can represent the current data shape; decide how to handle concurrency, validation, and history before treating it as shared storage.
3. Add authenticated server functions for reads and writes, and enforce membership/ownership server-side and in database policies.
4. Preload the authenticated workspace before the main application renders in `BahaApp.tsx`. Keep a clear loading/error state, and never silently replace local data with an empty remote response.
5. Add revision checks or another explicit conflict policy. Test two independent sessions editing the same record, including offline and failed-save cases.
6. Replace local proposal intake with an authenticated integration only when you need it. Keep the review/apply/dismiss boundary; do not apply external suggestions without review.
7. Add a deliberate import/export and backup path for existing browser data before migrating users.

## Operating your own service

Once you add shared storage, you are responsible for authentication, authorization, data retention, backups and restoration, deployment updates, monitoring, and account lifecycle. Keep database admin credentials and private model keys out of browser bundles; a `VITE_` variable is browser-visible. Test that an unauthorized user cannot access another workspace through direct requests.

Keep the no-account browser path usable for contributors unless your fork deliberately changes that product choice. Document your own environment variables, migrations, and deployment procedures alongside the code you add.

## OpenWeb connections

The standard app links to its GitHub repository and [OpenWeb](https://openweb.co.nz/). For a fork, update the source URL in the location described by the [architecture guide](architecture.md). The ecosystem workflow is currently manual; implementing real cross-app synchronization requires authenticated APIs, permission mapping, stable record identifiers, and retry/conflict behavior in addition to changing links.
