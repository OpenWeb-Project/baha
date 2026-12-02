<div align="center">

<a href="https://gobaha.com/">
  <img src="public/assets/brand/baha-app-icon.svg" alt="Baha logo" width="104" height="104">
</a>

# Baha

**Product planning, from the first idea to the release.**

[Open Baha](https://gobaha.com/) · [Visual guide](docs/user-guide.md) · [Run it yourself](docs/getting-started.md) · [OpenWeb](https://openweb.co.nz/)

[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e.svg)](LICENSE)
[![OpenWeb project](https://img.shields.io/badge/OpenWeb-Community-4f46e5.svg)](https://openweb.co.nz/projects/baha)

</div>

Baha is an open-source product planning platform for deciding what to build, why it matters, and when it should ship. Bring strategy, customer ideas, prioritization, releases, roadmaps, and product knowledge into one workspace.

![Baha features board with cards grouped into three product releases](docs/screenshots/features-board.jpg)

*The actual application, running from this repository with its included sample workspace. Select any screenshot to inspect it at full size.*

## Start here

| I want to… | Go to… |
| --- | --- |
| Understand the platform visually | [Feature tour and guided workflow](docs/user-guide.md) |
| Run my own copy | [Installation, commands, and troubleshooting](docs/getting-started.md) |
| Publish an instance or build shared team hosting | [Hosting and backend guide](docs/hosting.md) |
| Understand the code and customize it | [Architecture and extension guide](docs/architecture.md) |
| Contribute an improvement | [Contribution guide](CONTRIBUTING.md) |

## Who is it for?

Product managers, founders, product operations teams, and contributors who want to understand or build a planning system they can own.

The repository contains a working application, editable source, an MIT license, and an example workspace to learn from. **The default storage model is browser-local:** you can create and edit records immediately without signing in or provisioning a backend. A shared, authenticated team service requires the backend work described in the [hosting guide](docs/hosting.md).

## What you can do

| Area | What it helps you do | Where to start |
| --- | --- | --- |
| Strategy and goals | Describe the direction and outcomes that make the work worthwhile. | Strategy |
| Ideas | Capture feedback, discuss opportunities, and promote ideas into planned work. | Ideas |
| Features and priorities | Compare value, edit details, and organize features across releases. | Features → Board / Prioritization |
| Releases and roadmaps | See delivery windows and communicate the plan visually. | Releases / Roadmaps |
| Knowledge | Keep product context and documents next to planning decisions. | Knowledge |
| Agent inbox | Review a proposed change with its before-and-after context; apply, dismiss, or undo it. | Agent inbox |

## See the platform

### Give the work a direction

![Give the work a direction in Baha](docs/screenshots/strategy.jpg)

Strategy and goals explain the outcomes behind your roadmap.

### Communicate the plan

![Communicate the plan in Baha](docs/screenshots/roadmap.jpg)

Use the roadmap to see planned work across time.

### Review suggestions before applying them

![Review suggestions before applying them in Baha](docs/screenshots/agent-inbox.jpg)

The inbox makes proposed changes inspectable. The included suggestions are generated locally, without a model service.

[See the full walkthrough →](docs/user-guide.md)

## Your first workflow

```text
Feedback → Idea → Prioritized feature → Release → Roadmap
```

Open the Fredwin Cycling Product workspace. Read a goal, compare a few feature cards, open a release, and review a proposal in the Agent inbox. Then change a record and reload to see browser persistence in action.

The [step-by-step guide](docs/user-guide.md) explains where to click, what each area does, and how the pieces connect.

## Run it locally

Install Git, Node.js 22.12+ (Node 24 was used for repository validation), and Bun. Then:

```sh
git clone https://github.com/OpenWeb-Project/baha.git
cd baha
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed in your terminal. No `.env`, account, database, or API key is required for this default build. Prefer npm? See the [alternative setup instructions](docs/getting-started.md#using-npm).

```sh
bun run test
bun run build
bun run preview
```

Build output and deployment differ between the three platforms; follow this repository's [hosting guide](docs/hosting.md).

## Data and capabilities

- Edits are saved in localStorage for this browser and site address. A different browser, device, port, or domain has a separate workspace.
- The included people and records are sample content. Selecting a person is a local workspace action, not authentication.
- Reloading normally preserves edits. Clearing site data, using temporary browsing storage, or restoring sample data can remove them.
- The application does not currently synchronize work between visitors or devices. Publishing the site does not change that storage model.
- The Agent inbox uses deterministic local suggestions. Connection examples do not establish a live integration with the other platforms.

## Part of the OpenWeb ecosystem

| Platform | Role in the workflow | Explore |
| --- | --- | --- |
| **Slackish** | Discuss feedback, collect context, and share decisions | [App](https://slackish.app/) · [Source](https://github.com/OpenWeb-Project/slackish) |
| **Baha** | Set direction, prioritize opportunities, and plan releases | [App](https://gobaha.com/) · [Source](https://github.com/OpenWeb-Project/baha) |
| **Tessera** | Track delivery and maintain the supporting documentation | [App](https://tessera.openweb.co.nz/) · [Source](https://github.com/OpenWeb-Project/tessera) |

A practical loop: discuss a problem in Slackish → capture and prioritize it in Baha → create delivery issues and documentation in Tessera → share the outcome in Slackish. These are independent applications; today the handoffs are manual. There is no shared account, automatic record sync, or live cross-platform integration in the default builds.

[Explore OpenWeb](https://openweb.co.nz/) · [Platform guide](https://openweb.co.nz/projects/baha) · [Community repositories](https://github.com/OpenWeb-Project)

## Contribute and make it yours

Fork the project, adapt it to your workflow, and share improvements through a pull request. Good starting points include accessibility, clearer empty states, documentation, persistence reliability, and backend adapters. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow and validation commands.

[Report an issue](https://github.com/OpenWeb-Project/baha/issues) · [Download source ZIP](https://github.com/OpenWeb-Project/baha/archive/refs/heads/main.zip)

Released under the [MIT License](LICENSE). You may use, modify, and redistribute the software, including commercially, subject to the license terms.
