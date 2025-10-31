# Daily Standup Assistant

Daily Standup Assistant is a Visual Studio Code extension that drafts your "yesterday / today" standup update by aggregating the work items you touched across Jira, Redmine, ServiceNow, and other ticketing systems. It keeps the workflow lightweight, privacy-aware, and fully under your control.

> 🚧 **Project status:** Phase 1 (core scaffolding & mock data). Ticket provider integrations and account onboarding are actively in development.

## Highlights
- **One-click preparation** – Run `Daily Standup: Prepare Summary` from the Command Palette to open a curated summary webview.
- **Yesterday vs. Today split** – Review suggested tickets, toggle inclusion, and add blockers before copying the draft.
- **Extensible provider model** – Swappable `ITicketProvider` implementations let you add trackers with minimal plumbing.
- **Local-first caching** – Planned cache layer keeps sensitive ticket data on your machine and provides offline fallbacks.
- **Open roadmap** – Published execution plan tracks progress, upcoming milestones, and integration priorities.

## Screenshots
Screenshots and animated walkthroughs will be added as soon as the live ticket integrations are in place. For now, the mock-provided webview demonstrates the UI layout and interaction flow.

## Installation
The extension is not yet published to the Marketplace. To run it from source:

1. Clone the repository.
2. Install dependencies with `npm install` (Node.js 18+ required).
3. Build once via `npm run compile` (or use the `npm: watch:esbuild` task).
4. Press `F5` in VS Code to launch an Extension Development Host.

## Usage
1. Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`).
2. Run `Daily Standup: Prepare Summary`.
3. Inspect the auto-selected tickets in the Yesterday/Today columns.
4. Toggle checkbox selections, edit blockers, and click **Copy Summary** to place the Markdown draft on your clipboard.

## Roadmap
The project roadmap lives in [`STANDUP_EXTENSION_PLAN.md`](./STANDUP_EXTENSION_PLAN.md). High-level milestones:

1. ✅ **Phase 1** – Core domain models, mock provider, webview shell, and CI pipeline.
2. 🚧 **Phase 2** – Jira Cloud provider with secure credential flow and caching.
3. 🔜 **Phase 3** – Redmine & ServiceNow adapters, provider configuration UX, integration tests.
4. 🔮 **Phase 4+** – Offline cache warnings, export templates, optional AI phrasing assistance.

## Architecture Overview
```
┌────────────────────┐      ┌────────────────────────┐
│Command Registration│──▶──▶│Standup Controller      │──┐
└────────────────────┘      └────────────────────────┘  │
                              │                        ▼
                              ▼               ┌────────────────┐
                        ┌────────────┐        │Summary Builder │
                        │Provider Reg│──▶────▶│(draft merging) │
                        └────────────┘        └────────────────┘
                              │                        │
                              ▼                        ▼
                        ┌────────────┐        ┌────────────────┐
                        │Ticket      │        │Webview Presenter│
                        │Providers   │        └────────────────┘
                        └────────────┘                │
                                                     ▼
                                             Clipboard / UX
```
- `src/providers/` exposes an `ITicketProvider` interface so each tracker stays isolated.
- `src/standup/controller.ts` orchestrates provider fetches, caching, and summary generation.
- `src/webview/standupPanel.ts` renders the React-free webview with vanilla DOM for speed.
- Planned modules (`services/cache.ts`, etc.) will drop into this structure as integrations land.

## Development
```bash
npm install          # first-time setup
npm run compile      # typecheck, lint, and bundle once
npm run watch:esbuild & npm run watch:tsc   # optional live reload
npm test             # runs VS Code integration tests via @vscode/test-electron
```

Useful VS Code tasks:
- **Run Build Task…** → `npm: compile` (default prelaunch)
- **Run Task…** → `npm: watch:esbuild` | `npm: watch:tsc`

## Testing
The test harness wraps `@vscode/test-electron` and spawns a sandboxed Extension Host. Tests live under `src/test/suite`. Recording new provider fixtures will require mock HTTP responders (coming in Phase 3).

## Contributing
We welcome issues, feature proposals, and pull requests. See [CONTRIBUTING.md](./CONTRIBUTING.md) for branching strategy, coding standards, and test expectations. A Code of Conduct will be added prior to the first public release.

## License
License to be finalized before the initial public release. Suggestions welcome—open an issue to discuss.

## Acknowledgements
- Built with the VS Code extension starter, esbuild bundler, and the amazing open-source community.
- Inspired by existing standup assistants while focusing on deep ticket-system integration and offline-first ergonomics.
