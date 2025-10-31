# Contributing to Daily Standup Assistant

Thanks for your interest in helping Daily Standup Assistant grow! This document captures how to set up a local environment, the workflow we follow, and expectations for code quality and collaboration.

## Table of Contents
1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Workflow](#development-workflow)
4. [Coding Standards](#coding-standards)
5. [Testing](#testing)
6. [Documentation](#documentation)
7. [Commit Messages](#commit-messages)
8. [Issue Reporting](#issue-reporting)
9. [Release Process](#release-process)

## Code of Conduct
A formal Code of Conduct will be established before the first public release. Until then, please:
- Assume positive intent, be respectful, and keep discussions inclusive.
- Avoid sharing sensitive ticket or company data in issues or pull requests.

## Getting Started

1. **Fork and clone** the repository.
2. **Install prerequisites:** Node.js 18+, npm 9+, and VS Code 1.105+.
3. Run `npm install` to bootstrap dependencies.
4. Run `npm run compile` to build once; use F5 in VS Code to launch an Extension Development Host.

If you hit test runner path issues on Windows (spaces in directories), re-run `npm test`; the harness automatically creates a temporary junction to avoid the `VSCODE_PORTABLE` bug.

## Development Workflow

We track high-level milestones in [`STANDUP_EXTENSION_PLAN.md`](./STANDUP_EXTENSION_PLAN.md). For feature work:

1. **Open / find an issue** describing the proposed change. For major features, outline the scope, ticket system impacted, and acceptance criteria.
2. **Create a feature branch** from `master` (e.g., `feature/jira-provider`).
3. **Keep pull requests focused.** Prefer multiple small PRs over a giant change-set.
4. **Discuss design decisions** via draft PRs or GitHub Discussions if you expect large architectural impact (new provider type, UI framework, etc.).
5. **Rebase or merge master** as needed, but avoid force-pushes to shared branches.

## Coding Standards

- **Language:** TypeScript (strict mode). Stick to project defaults (`tsconfig.json`).
- **Style:** Controlled by ESLint (`npm run lint`). No automatic formatting tool is enforced yet; please keep diffs clean and focused.
- **Commenting:** Only where logic is non-obvious. Avoid restating code.
- **Providers:** Implement `TicketProvider` interface (`src/providers/provider.ts`). Expose registration helpers (see `registerMockProvider`).
- **Secrets:** Never hard-code API tokens. Use VS Code `SecretStorage` in future provider work.

## Testing

- **Unit & integration tests** live under `src/test/suite`. Use Mocha APIs via the VS Code test runner.
- Run `npm test` before submitting a PR. It compiles sources, lints, and executes the Extension Host in headless mode.
- Add test coverage for new providers, summary transformations, and configuration parsing.
- For HTTP integrations, prefer recording fixtures with `msw`/`nock` (coming soon) rather than hitting live services.

## Documentation

- Update `README.md` for user-facing changes (new commands, settings, screenshots).
- Update `STANDUP_EXTENSION_PLAN.md` with milestone progress or architectural decisions.
- For provider-specific instructions, contribute to the future `docs/providers.md` directory.

## Commit Messages

Follow the conventional style: `type(scope): short description`. Common `type` values include `feat`, `fix`, `docs`, `chore`, `refactor`, `test`.

Examples:
- `feat(jira): add search API client`
- `fix(webview): debounce copy button state`
- `docs(readme): add roadmap badge`

## Issue Reporting

When filing a bug, include:
- VS Code version and OS.
- Exact steps to reproduce.
- Terminal output or screenshots if relevant.
- Whether you’re using mock data or a specific provider instance.

For feature requests, outline the problem you’re solving and any constraints (security, on-prem APIs, etc.).

## Release Process

We’ll tag releases once integrations solidify. A typical release checklist will include:
1. Update `CHANGELOG.md`.
2. Bump version in `package.json`.
3. Run `npm run compile` and `npm test`.
4. Package with `vsce package` and publish (`vsce publish`) once Marketplace launch is ready.

---

Thanks again for contributing! If anything in this guide is unclear, open a documentation issue so we can keep improving it.
