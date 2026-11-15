# Khatmine Agent Operating Contract

> Status: active engineering instructions for the `can` branch. Read this file before editing, followed by the linked architecture, security, and feature documents. Applies to humans and coding agents. An instruction in a README never overrides the code/runtime actually checked into this branch.

## 1. Mission and boundaries

Khatmine is a mobile-first application for reading the Quran, planning a sustainable khatam, tracking actual progress, and providing prayer/qibla utilities. User progress must remain correct and private offline and across authenticated devices. Do not fabricate Quran text, translation, tafsir, audio or prayer-time accuracy claims.

**Protected product surfaces:** Beranda, Jadwal, Kitab, Reader, Salat, Account, Onboarding, Landing. For scoped tasks edit only the specified surface and its feature-local dependencies. Do not modify accepted designs, token values, navigation, authentication, database schema, or deployment as collateral changes.

## 2. Runtime truth (2026-11-15)

| Role | Actual implementation | Location |
| --- | --- | --- |
| Public site | Astro 5 static build (V3 scaffold, not production cutover) | `apps/site/` |
| Web and mobile client | **Preact 10 with React compatibility imports**, Vite 6, TypeScript TSX, React Router 7, Capacitor 8 | `apps/client/` |
| API | Bun HTTP server, Firebase token verification, PostgreSQL | `apps/api/` |
| Shared business rules | TypeScript `@khatmine/domain` | `packages/domain/` |
| API/sync shapes | `@khatmine/contracts` | `packages/contracts/` |
| Platform interfaces | `@khatmine/platform` | `packages/platform/` |
| Canonical UI palette | CSS tokens `--bg-app`, `--bg-panel`, `--text`, `--accent`, `--accent-soft`, `--panel-dark`, etc. | `apps/client/src/shared/styles/tokens.css` |

**Important precision:** TSX source often imports `React` and uses `React.FC`, but the build aliases `react` to `preact/compat` via `apps/client/vite.config.ts`. Do not incorrectly describe this as a separately bundled React 19 runtime. Do not introduce a second copy of React. Components use semantic JSX elements such as `<section>`, `<button>`, `<article>`, `<header>`, `<nav>` and `<dialog role>`; typecheck JSX against TypeScript and Preact.

Bun workspaces are managed by root `package.json` and lockfile, not Python. **`requirements.txt` contains no application dependencies by design.** Do not pip-install JavaScript packages or claim a Python runtime is part of the product. Python >=3.8 is only an optional prerequisite of Anthropic's plugin, not the Khatmine application.

## 3. Domain and deployment ownership

- Root `domain.com` placeholder belongs to `apps/site` (marketing, SEO, public legal content).
- `app.domain.com` placeholder belongs to `apps/client` (interactive Preact client and Capacitor web bundle).
- Browser API requests go through same-origin `/api/*` proxy to private `apps/api` Bun origin. Never expose database credentials or internal port.
- These are placeholder hostnames, not a claim that DNS or TLS has been migrated.
- Only `packages/domain` is allowed to define canonical page mapping, Khatam scheduling, Quran reading math and prayer calculations. Do not maintain multiple contradictory copies of business logic.
- Existing `khatmine/` is the old React/Vite + Google Apps Script app. It is not the current `apps/client` entrypoint; archive only when audited.
- `khatmine-data/` and `khatmine-datascrapping/` remain on original paths pending migration. Read `data/README.md`; scraping is restricted, not a production content source.

## 4. Feature-specific source map

| Feature | Primary source |
| --- | --- |
| Routing and global app shell | `apps/client/src/app/AstroApp.tsx` |
| Global state and persistence | `apps/client/src/shared/context/KhatmineContext.tsx` |
| Authentication | `apps/client/src/shared/context/AuthContext.tsx` |
| Bottom navigation | `apps/client/src/shared/components/ui/BottomTabBar.tsx` |
| Beranda | `apps/client/src/features/dashboard/` |
| Jadwal | `apps/client/src/features/schedule/` |
| Kitab | `apps/client/src/features/quran/QuranPage.tsx` |
| Mushaf | `apps/client/src/features/quran/ReaderPage.tsx` |
| Reader reference components and styles | `apps/client/src/features/quran/ReferenceSheets.tsx`, `reference.css` |
| Salat and Qibla | `apps/client/src/features/prayer/` |
| Quran canonical data | `packages/domain/src/quran/loader.ts` |
| Public site | `apps/site/src/pages/index.astro` |

**HTML-to-TSX requirements:** Convert markup to typed JSX and React-compatible event props; never paste inline `onclick`, `innerHTML`, global `window.*` handlers, CDN Tailwind runtime scripts, or invented Quran placeholders. Preserve visual geometry, icons, semantics, RTL navigation, and source data; adjust only approved palette where the task specifies color parity. Namespace feature CSS to prevent leakage into other tabs.

## 5. Mandatory security value check

Before **every** code change read **all** of:

1. [Security plugin inventory and provenance](tools/plugins/security-guidance/README.md)
2. [Canonical review policy consumed by the official plugin](.claude/claude-security-guidance.md)
3. [Security review protocol and independent gates](docs/security/SECURITY_REVIEW_WORKFLOW.md)
4. [Operational security baseline](docs/security/README.md)

Apply those documents as a mandatory security value check even when the plugin is unavailable. Security must fail closed. Specifically: authenticated subject comes only from verified Firebase token; SQL and synced progress must be scoped by UID; separate guest/demo/real storage; validate all inputs and request sizes; use parameterized queries; prevent XSS and unsafe URLs; keep restricted content out of builds; protect secrets and grant least privilege; test cross-account access and offline sync conflicts.

**Anthropic Security Guidance is a developer plugin, not a cloud server/node/MCP or runtime firewall.** Its official repository is `anthropics/claude-plugins-official/plugins/security-guidance`. Register and operate it under `tools/plugins/`; install into Claude Code independently with `/plugin install security-guidance@claude-plugins-official`. The plugin reads `.claude/claude-security-guidance.md` for project-level diff review; the AGENTS policy does not automatically mean the plugin is installed. Plugins may transmit diff context to the configured reviewer. Never include secrets in policy files.

## 6. Tooling conventions

- `tools/mcp/`: MCP integration inventory and allowed scopes, not plugin installations.
- `tools/plugins/`: sanctioned development plugins, including Security Guidance.
- `tools/qa/`: manual and automated verification practices.
- `tools/skills/`: reusable agent guides. No unreviewed third-party skill should receive secret or write access.
- `scripts/`: executable repository and build scripts; do not confuse them with tool integrations.
- Prefer least-privilege read before writing, isolate all migrations and preserve rollback paths.
- Credential values belong in environment or secret managers, **never** Git.

## 7. Required engineering workflow

1. Read this file and the related source and test files. Compare scope with the last accepted UI/technical specification.
2. Audit potential consumers, stored data compatibility, content licensing, and current deployment assumptions before changing architecture.
3. Write the smallest typed patch. Do not add a new dependency/framework/remote API without documenting why existing code is insufficient.
4. Run `bun install` after dependency changes and review `bun.lock`. Run `bun run typecheck`, `bun run test:domain`, `bun run test:api`, `bun run check:data-boundary`, `bun run build:client` and `bun run build:site` as applicable.
5. For Kitab/Reader, test 320/360/390/430/768/1024/1280 widths and RTL, modal, back, tap, keyboard, bookmarks, cross-account storage and offline Quran availability. Explicitly inspect layout collisions and bottom safe areas on mobile.
6. Test with real Firebase tokens and PostgreSQL before claiming production authentication/sync; offline mocks and unit tests alone are not production verification.
7. Record only verified results. Update `CHANGELOG.md`, applicable `docs/report/` or `docs/qa/` files, current architectural decisions, and rollback guidance.
8. Commit only requested scope. Never declare production release, security certification, or 1:1 visual parity without corresponding executed evidence.

## 8. Definition of done

- Correct behavior and no regressions outside the authorized surface.
- Typecheck, functional and relevant security tests pass in a reproducible environment.
- Quran text matches the vetted upstream and is never fabricated or silently normalized.
- Icons and interactions have accessible names, keyboard support, mobile hit targets >=44px and no overflow.
- Clear CHANGELOG entry distinguishes **implemented**, **tested**, **not verified**, and **planned**.
- No silent deletion/migration of existing data, backups, user preferences, or previous approved features.

## 9. Documentation authority

Read [repository README](README.md), [Architecture boundaries](docs/architecture/README.md), [Actual stack](docs/architecture/STACK_AND_BOUNDARIES.md), [Feature map](docs/architecture/CLIENT_FEATURE_MAP.md), [Reader parity audit](docs/qa/READER_REFERENCE_PARITY.md), [Two-host rollout](docs/operations/DEPLOY_TWO_HOSTS.md), [Data policy](data/README.md) and [CHANGELOG](CHANGELOG.md). If a document conflicts with source code, source code determines *what currently runs*, while approved architecture documents determine *the target*. Flag and resolve discrepancies instead of silently rewriting source to fit stale docs.
