# VS Code Daily Standup Assistant Plan

## Vision
- Deliver a VS Code extension that drafts a "yesterday / today" standup summary for individual developers.
- Aggregate work items from multiple ticketing systems (initial focus: Jira, Redmine, ServiceNow) and let the developer curate which items to include.
- Keep the workflow lightweight, privacy-aware, and configurable so it fits existing engineering rituals.

## Success Criteria
- Extension activates on demand inside VS Code, generates a structured standup summary draft in under ~5 seconds using cached data when possible.
- Jira, Redmine, and ServiceNow integrations pass manual smoke scenarios with realistic demo instances.
- Unit tests cover core ticket aggregation and summary generation logic (target ≥80% statements for the data layer).
- Telemetry (optional) or qualitative feedback from pilot users confirms that daily prep time drops measurably (goal: <2 minutes per standup).

## Constraints & Assumptions
- Written in TypeScript targeting VS Code 1.85+ and Node 18 LTS runtime.
- Users supply PAT / OAuth credentials for ticketing systems; no credentials stored off-device.
- Assume accessible REST APIs for Jira (Cloud), Redmine, and ServiceNow; no need to support on-prem auth quirks in v1.
- Extension should operate offline with cached data collected earlier in the day, but warn the user if cache is stale (>12 hours).

## Personas & Use Cases
- **Individual developer**: Wants to generate a standup message quickly, selecting yesterday's completed tickets and today's plan.
- **Team lead (optional later)**: Might request team summary export—out of scope for v1, keep interfaces extensible.
- **Scrum master (optional later)**: Provide feedback on accuracy; future analytics potential.

## UX Outline
- Status bar icon / command palette entry `Daily Standup: Prepare Summary`.
- Webview panel with two columns: "Yesterday" (auto-selected from ticket history) and "Today" (pre-populated with assigned in-progress tickets, user-adjustable).
- Toggle chips or checkboxes to include/exclude tickets; free-text area for blockers.
- CTA buttons: `Regenerate`, `Copy to Clipboard`, `Save Template`.
- Settings (`contributes.configuration`) for workday start time, default lookback window, and ticket provider configuration.

## High-Level Architecture
```
[VS Code Command]
      │
      ▼
[Standup Controller] ──> [Ticket Provider Registry] ──┬─> [Jira Provider]
      │                                               ├─> [Redmine Provider]
      ▼                                               └─> [ServiceNow Provider]
[Summary Builder] <────── [Local Cache Store] <────── [Credential Manager]
      │
      ▼
[Webview Presenter] ──> [User Actions] ──> (feedback loop to Controller)
```
- **Standup Controller** orchestrates activation, orchestrates data fetch, manages cache invalidation.
- **Ticket Provider Registry** exposes a common interface (`ITicketProvider`) so new systems can be added easily.
- **Summary Builder** converts ticket histories into a natural-language outline plus bullet list.
- **Webview Presenter** renders React (or lightweight Svelte) UI bundled via esbuild / webpack.
- **Credential Manager** persists secrets using VS Code `SecretStorage`; refresh tokens handled per provider.

## Core Modules
- `extension.ts`: activation events, command registration, dependency container wiring.
- `providers/`: implementation per ticketing system, each exposing methods `fetchRecentActivity`, `fetchAssignedTickets`, `search`.
- `services/cache.ts`: simple in-memory + globalState cache with TTL support.
- `services/summary.ts`: transforms provider data -> summary sections.
- `ui/`: webview app (React + Chakra UI or Tailwind), built and served via `acquireVsCodeApi` messaging.
- `configuration/`: schema definitions, settings migration helpers.
- `tests/`: Jest or Vitest for provider mocks, summary builder snapshots.

## Data Requirements
- Minimum ticket fields: id/key, title, status, last updated, assignee, worklog/activity entries.
- Optional enrichments: story points, sprint, priority, link to ticket.
- Cache structure keyed by provider + user + day to avoid redundant API calls.

## Integration Strategy
| Provider    | Auth Mechanism | APIs Needed | Notes |
|-------------|----------------|-------------|-------|
| Jira Cloud  | PAT via basic auth header | `/rest/api/3/search`, `/rest/api/3/worklog/` | Limit results via JQL (`assignee=currentUser()`, `updated >= -1d`). |
| Redmine     | API Key in `X-Redmine-API-Key` | `/issues.json` with filters | Add server URL setting; support `updated_on` range. |
| ServiceNow  | Basic auth with PAT or OAuth (v1 PAT) | `/api/now/table/task` queries | Consider pagination handling; map states to "Yesterday" or "Today" buckets. |
- Abstract provider configuration using `contributes.configuration` objects; store secrets via `SecretStorage`.
- Provide UI wizard for initial setup (future); for v1 rely on settings JSON.

## Development Roadmap
1. **Phase 0 – Research & Scaffolding (Week 1)**
   - Evaluate existing standup helper extensions for inspiration.
   - Scaffold extension via `yo code` (TypeScript, webview support) and set up repo tooling (ESLint, Prettier, Vitest/Jest, esbuild for webview).
   - Establish CI (GitHub Actions) running lint + tests.
2. **Phase 1 – Core Summary Flow (Weeks 2-3)**
   - Implement data models, provider registry, and mock providers.
   - Build summary builder logic with static fixtures; validate via unit tests.
   - Implement webview UI skeleton with mock data messaging.
3. **Phase 2 – Jira Integration (Weeks 3-4)**
   - Implement Jira provider (auth, search queries, pagination).
   - Add credential entry commands and secure storage.
   - Manual validation against cloud sandbox instance.
4. **Phase 3 – Redmine & ServiceNow (Weeks 5-6)**
   - Replicate provider pattern; abstract differences in status naming.
   - Expand configuration UI to toggle providers.
   - Add integration tests using recorded responses (nock / msw).
5. **Phase 4 – UX Polish & Export (Week 7)**
   - Finalize webview interactions, add copy-to-clipboard, templated export (Markdown).
   - Implement caching, stale data warnings, and error surfaces.
   - Add telemetry hooks (optional) or logging.
6. **Phase 5 – Harden & Ship (Week 8)**
   - Conduct beta with internal users, collect feedback, adjust summary phrasing.
   - Finalize documentation, prepare marketing assets, publish to VS Code Marketplace.

## Testing Strategy
- **Unit Tests**: Provider fetch functions (mock HTTP), summary builder transformations, settings parsing.
- **Integration Tests**: Run recorded HTTP fixtures to simulate each provider end-to-end.
- **UI Tests**: Use Playwright (headless) against the webview bundle; cover ticket selection and copy action.
- **Manual QA Checklist**: Credential setup, offline mode (cached data), stale cache warning, multiple provider combos.
- **Performance Checks**: Ensure summary generation completes <2s with 20 tickets per provider.

## Tooling & Automation
- CI: GitHub Actions workflow running `npm run lint`, `npm run test`, `npm run build`.
- Bundle webview with esbuild; watch mode via `npm run dev`.
- Use `dotenv` for local secrets during development but never commit.
- Publish pipeline: `vsce package` + `vsce publish` with changelog enforcement.

## Documentation Deliverables
- `README.md`: extension overview, setup steps, screenshots/GIF.
- `docs/providers.md`: instructions for configuring Jira, Redmine, ServiceNow.
- `docs/telemetry.md`: document any data captured (if enabled).
- Release notes template aligned with VS Code Marketplace requirements.

## Risks & Mitigations
- **API Rate Limits**: Implement exponential backoff, cache results, allow manual refresh.
- **Credential Handling**: Use VS Code `SecretStorage`; warn users about scope requirements.
- **Provider Variability**: Start with cloud defaults; make status/category mapping configurable.
- **Time Estimation Accuracy**: Provide manual overrides; clearly label auto-generated text as draft.
- **Scope Creep**: Guard v1 against team-wide analytics; track stretch goals separately.

## Stretch Ideas (Post-v1)
- Integrate calendar events (e.g., Outlook, Google Calendar) to detect meetings/ blockers.
- Offer AI-assisted summary rephrasing via OpenAI API (opt-in only).
- Allow multi-user team sync mode exporting Markdown to Slack/Teams.
- Add CLI companion for non-VS Code users.

## Next Immediate Actions
1. Validate feasibility of required APIs (collect sample credentials, confirm endpoints).
2. Initialize repo with extension scaffold and baseline tooling.
3. Draft Jira provider contract and mock data to inform UI wireframes.

## Phase 0 Progress Log
- **2025-10-31** – Surveyed adjacent tooling to benchmark UX:
  - *Daily Standup Bot* VS Code extension auto-summarizes local Git commits with optional Slack delivery and OpenAI/Gemini backends, underscoring demand for in-editor standup prep but lacking multi-tracker coverage.
  - *Stateful Platform* extension emphasizes daily reflections, productivity metrics, and standup briefs generated from editor activity, highlighting appetite for lightweight in-IDE check-ins without deep ticket integrations.
- Identified differentiators for our MVP: focus on direct ticket system queries, explicit yesterday/today curation, and offline-capable caching.
- **2025-10-31** – Bootstrapped TypeScript extension scaffold using `yo code` with esbuild bundling, installed npm dependencies, and captured baseline config (ESLint 9, TypeScript 5.9, VS Code Test CLI).
- **2025-10-31** – Added CI workflow (`.github/workflows/ci.yml`) executing `npm ci`, type checks, lint, build, and tests on push/PR for `master`/`main` branches.

## Phase 1 Progress Log
- **2025-10-31** – Implemented core domain models (`src/core/models.ts`), provider registry pattern, and seeded mock provider producing yesterday/today ticket splits for iterative development.
- **2025-10-31** – Added standup controller and summary builder pipeline to aggregate provider responses, deduplicate tickets, and emit structured draft payloads.
- **2025-10-31** – Replaced the placeholder command with `daily-standup-assistant.prepareStandup`, wiring a responsive webview panel (`src/webview/standupPanel.ts`) that renders mock data, supports checkbox review, and copies summaries to the clipboard.
- **2025-10-31** – Reworked the test harness around `@vscode/test-electron` with filesystem-based discovery; current `npm test` run fails under the workspace path (`D:\_dev\01 Projects\my-daily-standup`) because VS Code's portable-data resolution looks for `d:\_dev\01\package.json`. Captured logs for follow-up and will investigate a path-stubbing workaround in Phase 1 hardening.
- **2025-10-31** – Introduced a temp junction alias for the repo plus portable data overrides in `src/test/runTest.ts`, enabling stable `npm test` executions despite workspace spaces; added `mocha` runtime dependency and revised suite to execute the standup command without asserting raw command lists. All prepublish scripts now succeed end-to-end locally.
- **2025-10-31** – Authored open-source onboarding docs (`README.md`, `CONTRIBUTING.md`) detailing features, roadmap, development setup, and contribution workflow ahead of publishing.
