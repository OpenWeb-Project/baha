# Inside Baha

[← Overview](../README.md) · [User guide](user-guide.md) · [Hosting](hosting.md)

## How an action becomes saved data

```mermaid
flowchart LR
    UI[Planning screens] --> State[Workspace state]
    State --> Adapter[readValue / writeValue]
    Adapter --> Local[Browser localStorage]
    Proposal[Local proposal intake] --> Review[Review changes]
    Review --> State
```

The default application uses browser persistence. The diagram shows the active path; a hosting provider serving the app is not a workspace database.

## Code map

```text
src/components/BahaApp.tsx  Startup, local identity, OpenWeb links, reset UI
src/baha-app/               Board, panels, source records, shared workspace UI
src/baha-app/workspace/     Strategy, ideas, roadmaps, documents, record editing
src/baha-app/baha/          Navigation, proposal inbox, local intake
src/baha-app/storage.js     readValue / writeValue persistence boundary
src/routes/                Root and deep-link splat route
src/styles.css             Shared styling and top banner
vite.config.ts             TanStack Start + React + Tailwind + Nitro Node server
```

React 19 renders the interface. TanStack Start/Router supplies the application entry and routing, Vite builds it, and Nitro produces the deployment runtime. Read the actual package scripts and `vite.config.ts` before changing build assumptions.

## Invariants worth preserving

- Configure storage before loading the workspace module. Baha's existing screens depend on that initialization order.
- Keep the root and splat routes: the workspace owns sub-path navigation.
- Preserve existing storage keys and record identifiers when changing labels. Renaming them without a migration can disconnect people from their saved records.
- Keep proposal review separate from application. A connection test is a local example, not evidence that a remote platform is connected.
- If storage is blocked or full, the app can continue in memory; that is not a guarantee that edits survive a reload.

## Customize your fork

| Change | Start here |
| --- | --- |
| Update the top banner or repository link | `src/components/BahaApp.tsx` |
| Adapt navigation | `src/baha-app/baha/Navigation.jsx` and `src/baha-app/workspace/navigation.js` |
| Change the sample product | `src/baha-app/data.js` and the workspace JSON source records |
| Extend planning screens | `src/baha-app/workspace/` |
| Add remote persistence | `src/baha-app/storage.js` plus server-side handlers |
| Adjust styling | `src/styles.css` and component/workspace styles |

Change a small area at a time. If you change persisted data shapes, plan a migration and exercise both a fresh browser and an existing workspace. Updating sample source records alone does not overwrite data already saved in a visitor's browser.

## Contributor workflow

1. Read this guide and any repository `AGENTS.md` instructions.
2. Run the app with the included sample workspace.
3. Find the state/action boundary for the behavior you want to change.
4. Make the change without bypassing that boundary.
5. Add meaningful behavioral tests for new logic; run `bun run test` and `bun run build`.
6. Inspect the affected screen and capture an updated screenshot when the visual guide changes.
7. Open a focused pull request with the problem, resulting behavior, and validation.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for contribution expectations and [screenshots/README.md](screenshots/README.md) for image provenance and refresh guidance.
