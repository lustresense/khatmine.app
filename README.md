# Khatmine

Current development version `0.0.8-alpha` (not a production release). See [VERSION](VERSION), [Version policy](docs/architecture/VERSIONING.md), and [CHANGELOG](CHANGELOG.md). 

> Agent instructions: [AGENTS.md](AGENTS.md). Security review tooling: [tools/plugins/security-guidance](tools/plugins/security-guidance/README.md). Current technical stack and package ownership: [docs/architecture/STACK_AND_BOUNDARIES.md](docs/architecture/STACK_AND_BOUNDARIES.md).


Khatmine is a Quran reading and daily khatam planning product built as a Bun workspace monorepo. Architecture V3 separates the public website, the interactive product, and the API as independently deployable applications.

**Status:** Architecture V3 source split bootstrapped on branch `can`. **DNS and production traffic have not been switched.** This is not a full app release or evidence that all audit gates passed.

## Runtime structure

```text
apps/
  site/           Astro static marketing site, root domain
  client/         Preact + Vite + Capacitor, app subdomain and native shell
  api/            Bun HTTP API, private PostgreSQL backend
packages/
  domain/         Khatam, Quran and prayer logic
  contracts/      Shared API and sync definitions
  platform/       Native/web capability interfaces
automation/       Standalone Puppeteer poster/template renderer
data/
  github/         Git-linked Quran and Adhan submodules
  scraping/       Quarantine manifest (research archived outside repo)
deploy/           Current deployment plus staged two-host templates
docs/             Architecture, security and operations decisions
```

Legacy directories (`khatmine/`, `khatmine-data/`, `khatmine-datascrapping/`, `khatmine-automation/`, `proto/`) have been migrated to this clean V3 layout or archived outside the active repository.

## Domain ownership

| Public hostname | Workspace | Purpose |
| --- | --- | --- |
| `domain.com` | `apps/site` | Fast public marketing pages, indexing and SEO |
| `app.domain.com` | `apps/client` | Authenticated/guest product, Quran reader, progress, Salat |
| Private loopback | `apps/api` | `/api/*` via app's same-origin web proxy |

Hostname strings are **examples**, not configured live domains.

## Quickstart

Prerequisite: Bun 1.4+ and Node 20+.

```sh
bun install
bun run dev:site        # Astro on :4322
bun run dev:client      # Vite on :4321, in separate terminal
bun run dev:api         # Bun API on :4000, in separate terminal
```

Build for separate deployment:

```sh
bun run build:site
bun run build:client
bun run start:site      # serves apps/site/dist on 127.0.0.1:4322
bun run start           # serves apps/client/dist on :4321; API proxy to :4000
```

Run existing verification suites:

```sh
bun run typecheck
bun run test:domain
bun run test:api
bun run check:data-boundary
bun run cap:sync
```

`PUBLIC_SITE_URL` and `PUBLIC_APP_URL` configure the Astro site. Use actual HTTPS hostnames before production. Firebase and API server variables are managed separately. Do not put secrets in `PUBLIC_*` or `VITE_*` variables.

## Documentation and security

- [Canonical agent contract](AGENTS.md)
- [Developer tools registry](tools/README.md)
- [Feature and routing map](docs/architecture/CLIENT_FEATURE_MAP.md)
- [Kitab and Mushaf HTML parity checklist](docs/qa/READER_REFERENCE_PARITY.md)
- [Security validation checklist](docs/security/SECURITY_REVIEW_WORKFLOW.md)

- [Architecture boundary and rollout status](docs/architecture/README.md)
- [Two-host deployment and rollback](docs/operations/DEPLOY_TWO_HOSTS.md)
- [Security process and plugin caveats](docs/security/README.md)
- [Data provenance, license, and quarantine](data/README.md)
- [Public site owner instructions](apps/site/README.md)
- [Full change history](CHANGELOG.md)

Claude Code [security-guidance](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance) uses rules from `.claude/claude-security-guidance.md` after independent plugin installation. This is not a substitute for CI or security testing.

The previous root README architecture (one client only) is superseded by this bootstrapped two-frontend design. Existing app APIs and production routing have not been silently changed.

## Current Kitab/Mushaf routes

- `/kitab`: Kitab library and booklists, with the application navbar.
- `/quran`: immersive Mushaf, independent floating header and reader controls; application navbar intentionally absent.
- `/reader`: legacy URL redirect to `/quran`.

Light and Dark appearance are shared with Khatmine's existing automatic Dhuha/Maghrib preference; no additional cream paper option exists. The reference UI's Arabic verse medallions are SVG (no emoji icons). See `docs/qa/READER_REFERENCE_PARITY.md`.

<!-- github-mcp test: author check -->
