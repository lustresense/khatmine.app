# Security, Architecture & Reliability Critics (`khatmine`)

**Audit Date:** 2026-12-05  
**Audited Codebase:** `/home/user_06/projects/khatmine-v3-clean` (branch `refactor/v3-clean-arch`, commit `1c151df`, synced to `origin/can`)  
**Live Runtime Checked:** `khatmine-web.service` (`WorkingDirectory=/home/user_06/projects/khatmine`, commit `e48f202`, ports `:4321` / `:4000`, public tunnel `https://khatmine.lustresense.me/`)  
**Scope:** Strictly non-visual (Security, Trust Boundaries, Architecture, Contracts, CI/Testing, Supply Chain, Reliability/Health, Operations/Deploy, Data Governance). Zero secrets, tokens, `.env`, or private keys were read or exposed.

---

## Executive Summary

| ID | Severity | Domain | Finding | Target |
| --- | --- | --- | --- | --- |
| SEC-01 | CRITICAL | Auth / Network | Live unauthenticated API bypass (`AUTH_MODE=mock` in live runtime) + wildcard port binding (`*:4000`, `0.0.0.0:4321`) | `apps/api/src/config/env.ts`, `apps/api/src/middleware/auth.ts`, `apps/api/src/index.ts`, `scripts/serve-web.ts` |
| SEC-02 | HIGH | Auth / Availability | `verifyFirebaseIdToken` rejects string `exp` from Google `tokeninfo` + un-timeouted outbound `fetch` per request | `apps/api/src/middleware/auth.ts` |
| SEC-03 | HIGH | Input / Prototype | Schema & prototype-pollution (`__proto__`/`constructor`) checks bypassed on `/api/sync` and `/api/progress` + `Object.assign` merge | `apps/api/src/handlers/progress.ts`, `apps/api/src/db/store.ts`, `apps/api/src/routes/sync.ts` |
| SEC-04 | HIGH | HTTP Headers | Zero security headers (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `no-store`) on live `:4321` and public tunnel | `scripts/serve-web.ts`, `vercel.json` |
| SEC-05 | HIGH | Abuse / Privacy | Zero rate limiting, missing `Origin`/`Host` guard on mutations, PII (`x-user-email`, `x-user-uid`) sent in custom HTTP headers | `apps/api/src/index.ts`, `apps/client/src/shared/services/apiClient.ts` |
| ARC-01 | HIGH | CI / Typecheck | Root `tsconfig.json` masks compile errors across `@khatmine/contracts`, `@khatmine/platform`, `packages/domain`, and `apps/api` | `tsconfig.json`, `packages/contracts/src/sync.ts`, `apps/api/src/` |
| ARC-02 | HIGH | CI / Tests | `apps/client` `"test"` script is a no-op echo; running `bun test apps/client/src` yields 20 failures & 2 errors hidden from CI | `apps/client/package.json`, `.github/workflows/architecture-ci.yml`, `apps/client/src/**/*.test.*` |
| ARC-03 | HIGH | Monorepo Contracts | `@khatmine/contracts` and `@khatmine/platform` have 0 imports in `apps/*`; schemas/domain duplicated; `DELETE /profile` returns 405; `/api/sync` unused by client | `packages/contracts/`, `packages/platform/`, `apps/client/src/shared/`, `apps/api/src/handlers/` |
| SUP-01 | HIGH | Supply Chain | `bun audit` reports 60 CVEs (3 critical, 39 high, 13 moderate, 5 low) + 2 blocked postinstall scripts | `bun.lock`, `apps/site/package.json`, `apps/client/package.json` |
| REL-01 | MEDIUM | Health / Storage | `/healthz` never probes PostgreSQL; silent fallback to RAM `MemorySyncStore` (unbounded `requests` array + behavior mismatch vs Postgres) | `apps/api/src/routes/health.ts`, `apps/api/src/routes/sync.ts`, `apps/api/src/db/store.ts` |
| REL-02 | MEDIUM | Observability / DB | Zero structured access/error logs, zero `x-request-id`, no `SIGINT`/`SIGTERM` pool drain, no DB migrations/TTL/backup script | `apps/api/src/index.ts`, `apps/api/src/db/pool.ts`, `apps/api/src/db/schema.sql` |
| OPS-01 | MEDIUM | Proxy / Systemd | Live `khatmine-web.service` unhardened & drifted (`e48f202`); `deploy/` configs drifted (`PORT=3000`, `MemoryDenyWriteExecute=true`); 502 error leaks exception string; path traversal guard misses `+ sep` | `scripts/serve-web.ts`, `deploy/khatmine-api.service`, `deploy/cloudflared-khatmine.yml` |
| REL-03 | MEDIUM | Offline Sync / Bundle | `useSyncEngine` retries poisoned queue items infinitely without `idempotencyKey`/`expectedVersion`; `packages/domain` barrel couples `4.0 MB` Quran JSON into non-Quran routes | `apps/client/src/shared/hooks/useSyncEngine.ts`, `packages/domain/src/index.ts` |
| GOV-01 | LOW | Data / Cleanup | `data/source-manifest.json` lists `releaseApproved: false` for shipped `quran-json`; leftover server files in `apps/client/src/db/` and dead `features/landing`, `features/store` | `data/source-manifest.json`, `scripts/check-data-boundary.ts`, `apps/client/src/` |

---

## 1. Security Findings

### SEC-01 [CRITICAL] Live Authentication Bypass (`AUTH_MODE=mock`) & All-Interface Socket Binding
- **Observed Live Evidence:**
  - Unauthenticated requests to both local proxy and public Cloudflare Tunnel bypass authentication and query the store as mock user `udin-dev-1` (`udin@gmail.com`) instead of returning `401 Unauthorized`:
    - `curl -sS https://khatmine.lustresense.me/api/profile` -> `HTTP 404 {"status":404,"data":{"exists":false,"profile":null}}`
    - `curl -sS http://127.0.0.1:4321/api/progress` -> `HTTP 404 {"status":404,"data":{"exists":false,"progress":null}}`
  - Live sockets (`ss -tulpn | grep -E "4321|4000|4322"`):
    - `0.0.0.0:4321` (Bun web + proxy, PID 458)
    - `*:4000` (Bun private API, PID 458)
    - `127.0.0.1:4322` (Astro site preview, PID 457)
- **Root Cause in Code:**
  - `apps/api/src/config/env.ts:12-16` only forbids `AUTH_MODE=mock` when `NODE_ENV === "production"`. When `NODE_ENV` is unset, it defaults to `"development"` (`line 12`), allowing `AUTH_MODE=mock` in `apps/api/src/middleware/auth.ts:4`.
  - `apps/api/src/index.ts:2` calls `Bun.serve({ port: env.port, ... })` without `hostname: "127.0.0.1"`, exposing `:4000` on all network interfaces in violation of `deploy/README.md` (`"Do not expose :4000, :4321 or :4322 to the Internet directly"`).
  - `scripts/serve-web.ts:10-11` binds `hostname: "0.0.0.0"` on port `4321`.
- **Attack / Failure Scenario:** Any unauthenticated client on the internet hitting `/api/profile`, `/api/progress`, or `/api/sync` reads/writes/overwrites the `udin-dev-1` account state, and any LAN host can hit `:4000` directly bypassing the `:4321` proxy.
- **Remediation:**
  1. Set `NODE_ENV=production` and `AUTH_MODE=firebase` in the runtime environment immediately.
  2. Fail closed in `resolveConfig()` (`apps/api/src/config/env.ts`) if `AUTH_MODE=mock` unless `ALLOW_UNSAFE_DEV_MOCK=true` AND `HOST=127.0.0.1`.
  3. Bind both `apps/api/src/index.ts` and `scripts/serve-web.ts` to `hostname: process.env.HOST || "127.0.0.1"`.
- **Acceptance Check:** `curl -i https://khatmine.lustresense.me/api/profile` returns `401 Unauthorized`; `ss -tulpn` shows `127.0.0.1:4000` and `127.0.0.1:4321`.

### SEC-02 [HIGH] Firebase Token `exp` Type Bug & Unbounded External `tokeninfo` Dependency
- **Evidence:** `apps/api/src/middleware/auth.ts:3`:
  ```ts
  if(typeof payload.exp!=="number"||!Number.isFinite(payload.exp)||payload.exp<=now)
  ```
  and un-timeouted `await fetcher(\`https://oauth2.googleapis.com/tokeninfo?id_token=...\`)`.
- **Risk:**
  1. Google's `tokeninfo` endpoint frequently serializes `exp` as a numeric string (as handled in `apps/client/src/db/auth.ts:52` via `Number(payload.exp)`). Strict `typeof payload.exp !== "number"` can reject valid Firebase tokens once `AUTH_MODE=firebase` is enabled in production.
  2. Every authenticated API call triggers an outbound network request without `AbortSignal.timeout`, exposing the API to latency spikes, Google quota throttling, and slow-loris / upstream outage DoS, with zero token revocation checks.
- **Remediation:** Verify Firebase ID tokens locally using Google's cached JWKS (`https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com`) via `jose` (or `firebase-admin`), coerce/validate `exp` and `iat`/`auth_time`, and enforce a strict `AbortSignal.timeout(5000)` on JWKS refresh.

### SEC-03 [HIGH] Schema & Prototype-Pollution Validation Bypass on `/api/sync` and `/api/progress`
- **Evidence:**
  - `apps/api/src/handlers/profile.ts:108-147` validates `profileData` fields and rejects own `__proto__` / `constructor` keys (`line 123`), though it does not reject own `prototype` or unknown extra keys inside `pd` (`displayName`, `kitabName`, `customSlots`, `planResult.schedule` also lack per-field length/array bounds beyond the 64 KB total limit).
  - `apps/api/src/handlers/progress.ts:68-76` (`validateProgressPayload`) and `lines 118-133` (`validateSyncPayload`) accept any non-null, non-array object without validating keys/types and without checking `__proto__` / `constructor` / `prototype`.
  - `apps/api/src/db/store.ts:92-93` and `apps/api/src/routes/sync.ts:37-40` merge untrusted objects via `Object.assign({}, current, data.profileData)` and `Object.assign({}, current, data.progressData)`.
- **Attack Scenario:** An authenticated caller sends `POST /api/sync` or `POST /api/progress` with malformed/oversized nested structures or an own `"__proto__"` key from `JSON.parse()`, bypassing schema constraints and triggering prototype mutation during `Object.assign`.
- **Remediation:** Enforce a shared strict recursive validator (from `@khatmine/contracts`) across `PUT /api/profile`, `POST/PUT /api/progress`, and `POST /api/sync`; reject own `__proto__`, `constructor`, and `prototype` keys recursively and strip unexpected fields via explicit allowlists.

### SEC-04 [HIGH] Missing HTTP Security Headers on `:4321` and Public Tunnel
- **Observed Live Evidence (`curl -sSI https://khatmine.lustresense.me/` & `http://127.0.0.1:4321/`):**
  Response returns only `content-type: text/html; charset=utf-8` (and Cloudflare `cf-*` headers), with zero application security headers.
- **Code Evidence:**
  - `scripts/serve-web.ts:16-44` sets no `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, or `Cache-Control: no-store` on `/api/*`.
  - `scripts/serve-site.ts:24-29` sets `X-Content-Type-Options`, `Referrer-Policy`, and `X-Frame-Options`, but omits `CSP` and `HSTS`.
  - `vercel.json:14` defines a CSP, but permits `'unsafe-inline'`, `'unsafe-eval'`, and AdSense origins (`pagead2.googlesyndication.com`, `adservice.google.com`, `www.googletagservices.com`), and omits `HSTS`.
- **Remediation:** Inject hardened security headers centrally in `scripts/serve-web.ts` and `scripts/serve-site.ts` (remove `'unsafe-eval'`/`'unsafe-inline'` scripts, set `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `HSTS` at edge/origin, and `Cache-Control: no-store` on all `/api/*` responses).

### SEC-05 [HIGH] Missing Rate Limiting, `Origin`/`Host` Guard, and PII Header Leakage
- **Evidence:**
  - Zero rate limiting in `apps/api/src/index.ts` and `scripts/serve-web.ts`.
  - `OPTIONS /api/progress` returns `404 Endpoint not found` (no explicit `OPTIONS`/CORS/`Origin`/`Host` policy).
  - `apps/client/src/shared/services/apiClient.ts:63-65` sends `'x-user-email': user.email` and `'x-user-uid': user.uid` on every API call even though `apps/api` ignores them and extracts identity from the JWT.
  - `apps/api/src/index.ts:2` only handles `GET` for `/healthz` and `/api/catalog`; `HEAD /api/catalog` returns `404`.
- **Remediation:** Add token-bucket/IP+UID rate limiting (especially on `/api/sync`, `/api/progress`, `/api/profile`), enforce strict `Origin`/`Host` checks on state-changing routes, and remove `x-user-email`/`x-user-uid` from `apiClient.ts`.

---

## 2. Architecture, Contracts & CI/Testing Findings

### ARC-01 [HIGH] Broken Typechecks Masked by Narrow Root `tsconfig.json`
- **Evidence:** Root `tsconfig.json` only includes `apps/client/src/main.tsx`, `apps/client/src/vite-env.d.ts`, and `apps/client/vite.config.ts`. Running `tsc --noEmit` directly on the other packages fails:
  - `packages/contracts`: `packages/contracts/src/sync.ts(8,89): error TS2552: Cannot find name 'DeletePrayerPreferencesPayload'` + missing `bun:test` types in tests.
  - `packages/platform`: fails via transitive import of `packages/contracts/src/sync.ts(8,89)`.
  - `packages/domain`: fails `tsconfig.json` (`allowImportingTsExtensions` mismatch, missing `bun-types`, and `packages/domain/src/quran/search.test.ts(5)` missing `textUthmaniNumbered` on `AyahItem`).
  - `apps/api`: has no `tsconfig.json`; running `tsc --noEmit` reports missing `../types` in `apps/api/src/data/products.ts(1,34)`, unexported `SyncStoreInterface` in `handlers/{profile,progress}.ts`, `MemorySyncStore.read` sync return mismatch against `Promise<AccountSnapshot | undefined>`, `unknown` `expectedVersion` in `progress.ts:126,132`, and missing `@types/bun`.
- **Remediation:** Fix the broken types/exports across `packages/contracts`, `packages/domain`, and `apps/api`, add `tsconfig.json` per workspace, and wire `bun run typecheck` to run project-references / all workspaces.

### ARC-02 [HIGH] Client Test Suite Disabled in CI (`20` Failures, `2` Errors)
- **Evidence:**
  - `apps/client/package.json:9`: `"test": "echo \"No client tests configured\""` (never runs in `.github/workflows/architecture-ci.yml`).
  - `packages/contracts/tests/` (10 passing tests) is also absent from `.github/workflows/architecture-ci.yml`.
  - Running `bun test apps/client/src` directly yields **99 pass, 20 fail, 2 errors** across 13 files:
    - `apps/client/src/features/quran/interaction-parity.test.tsx`: `Cannot find module './QuranPage'` (stale import after `MushafPage.tsx` refactor).
    - `apps/client/src/shared/components/ui/BottomTabBar.test.tsx` & `apps/client/src/shared/context/KhatmineContext.test.tsx`: fail in full-suite runs due to global `mock.module("react-router-dom", ...)` / hook mock pollution across test files in `bun test` (they pass when executed standalone).
- **Remediation:** Fix `interaction-parity.test.tsx` to target `MushafPage`, isolate module mocks cleanly (or run isolated test contexts), wire `apps/client` and `packages/contracts` tests into CI, and remove `"No client tests configured"`.

### ARC-03 [HIGH] Unwired Packages, Duplicated Domain/Schemas, & Broken API Contracts
- **Evidence:**
  - `@khatmine/contracts` and `@khatmine/platform` have **0 imports** across `apps/client`, `apps/api`, and `apps/site` (`packages/platform` defines interfaces only with zero runtime adapters and imports `../../../contracts/src/...` via relative paths instead of `@khatmine/contracts`).
  - **Contract drift:** `packages/contracts/src/sync.ts` defines `SyncProgressPayload` as `{ checklist, cart, readerPage, bookmarkedPages }`, whereas `apps/client/src/shared/services/apiClient.ts` defines `{ currentPage, checklist, streakDays?, lastReadDate?, cart? }`.
  - **Duplicated logic:** `apps/client/src/shared/domain/khatam/scheduler.ts`, `shared/data/profiles.ts`, `shared/utils/hijri.ts`, and `shared/data/products.ts` duplicate `packages/domain` and `apps/api/src/data/products.ts`.
  - **Dead / mismatched endpoints:**
    - `KhatmineContext.tsx:388` calls `apiClient.deleteProfile()` (`DELETE /api/profile`) and swallows failures (`.catch(() => {})`), while `apps/api/src/handlers/profile.ts:196` hardcodes `405 Method Not Allowed`. Resetting a plan leaves server data intact, which re-hydrates on next `initialSync`.
    - `apps/api/src/index.ts` implements `POST /api/sync` (`expectedVersion` + `requestId` CAS), but `apps/client` never calls `/api/sync`, instead calling `PUT /api/profile` and `PUT /api/progress` without version or idempotency keys.
- **Remediation:** Wire `apps/client` and `apps/api` to `@khatmine/contracts` as the single schema authority, consolidate `apps/client/src/shared/domain` into `@khatmine/domain`, implement `DELETE /api/profile` (or explicitly remove server-side delete promises), and migrate client sync to `POST /api/sync` with CAS + idempotency.

---

## 3. Supply Chain Findings

### SUP-01 [HIGH] Lockfile Advisories (`bun audit`: 60 CVEs) & Blocked Lifecycle Scripts
- **Evidence:**
  - `bun audit` on `bun.lock` reports **60 vulnerabilities (3 critical, 39 high, 13 moderate, 5 low)**:
    - **Critical:**
      - `astro@5.18.2` (`@khatmine/site`) — `GHSA-26w7-cxv4-gfx2` (RCE via AVIF image optimization `<7.2.8`), plus 12 additional high/moderate/low advisories.
      - `cross-spawn@7.0.6` (`@capacitor/cli`) — `GHSA-ghv9-86vm-4v8m` (Windows batch command injection `<7.1.0`) + 2 high advisories.
      - `websocket-driver@0.7.5` (`firebase > @firebase/database-compat`) — `GHSA-v36f-rjg3-3v46` (DoS/message corruption `<0.8.0`) + 7 high advisories.
    - **Notable High:** `react-router@7.18.4` (`GHSA-2rq8-3rm6-2w8f`, `GHSA-qhgm-jj2j-75wj`), `tar@7.5.22` (via `@capacitor/cli`), `sharp@0.34.5` (via `astro`), `@grpc/grpc-js@1.9.16` (via `firebase`), `minimatch@11.0.5`.
  - `bun pm untrusted`: 2 packages had postinstall scripts blocked (`@firebase/util@1.15.3`, `protobufjs@7.6.6`).
  - `automation/package.json` pins `puppeteer: ^20.0.0` outside root workspaces.
- **Remediation:** Upgrade `astro` (to patched major/release), `react-router` (`>=7.18.5`), `@capacitor/cli`, and `firebase` (or trim unused `firebase/*-compat` subpackages via modular imports) in a reviewed lockfile PR, and add `bun audit` as a CI gate.

---

## 4. Reliability, Health, Operations & Governance Findings

### REL-01 [MEDIUM] Shallow `/healthz` Probe & Silent Volatile Memory Fallback
- **Evidence:**
  - `apps/api/src/routes/health.ts:1` unconditionally returns `{ status: 200, data: { healthy: true } }` without probing `dbPool` (`SELECT 1`).
  - `apps/api/src/routes/sync.ts:51` silently falls back to `MemorySyncStore` when `DATABASE_URL` is absent, even in `production`.
  - `MemorySyncStore.requests` appends `{ requestId, result }` indefinitely (memory growth), and `MemorySyncStore.apply` replaces `profileData`/`progressData` while `PostgresSyncStore.apply` shallow-merges via `Object.assign` (`store.ts:92-93`).
- **Remediation:** Fail closed at startup in `NODE_ENV=production` if `DATABASE_URL` is unset; split `/livez` (process alive) from `/healthz` / `/readyz` (`SELECT 1` with 2s timeout returning `503` when DB is down); unify `MemorySyncStore` and `PostgresSyncStore` merge semantics.

### REL-02 [MEDIUM] Zero Structured Logging, Missing Graceful Shutdown, & Unmanaged DB Schema
- **Evidence:**
  - `apps/api/src/` has a single startup `console.log` (`index.ts:3`), no request ID (`x-request-id`), and catch blocks swallow underlying errors before returning `401`/`503`.
  - Zero `SIGINT`/`SIGTERM` handlers or `dbPool.end()` calls anywhere in `apps/api` or `scripts/serve-web.ts`.
  - `apps/api/src/db/schema.sql` has no `NOT NULL` constraints, no `DEFAULT` values, no migration versioning, no TTL/pruning job or index on `sync_requests(created_at)`, and no backup/restore runbook or script.
- **Remediation:** Add JSON structured logging + `x-request-id` propagation (redacting tokens/PII), register `SIGTERM`/`SIGINT` handlers calling `server.stop(true)` + `await dbPool?.end()`, introduce versioned SQL migrations, and schedule `sync_requests` pruning + `pg_dump` backups.

### OPS-01 [MEDIUM] Systemd/Tunnel Config Drift, Proxy Error Leakage & Traversal Prefix Gap
- **Evidence:**
  - Live `khatmine-web.service` runs at commit `e48f202` (3 commits behind `origin/can` `1c151df`) with no systemd sandboxing (`PrivateTmp=no`, `ProtectSystem=no`, `NoNewPrivileges=no`).
  - `deploy/khatmine-api.service` sets `PORT=3000` (`line 17`, conflicting with `serve-web.ts` proxy target `127.0.0.1:4000`) and `MemoryDenyWriteExecute=true` (`line 30`, which commonly breaks Bun's JSC JIT).
  - `deploy/cloudflared-khatmine.yml` points `/api/*` & `/healthz` to `:3000` and sets `service: http_status:200` on root instead of `:4321`/`:4322`, while committing the tunnel UUID & credentials file path (`lines 2-3`).
  - `scripts/serve-web.ts:25` leaks `detail: String(e)` on 502 responses, and `line 31` checks `!filePath.startsWith(DIST_DIR)` without `+ sep` (compare `scripts/serve-site.ts:20`).
- **Remediation:** Align all `deploy/` units and tunnel ingress to `:4000`/`:4321`/`:4322`, remove `detail: String(e)` from 502s, enforce `DIST_DIR + sep` + null-byte checks, and harden systemd units (testing `MemoryDenyWriteExecute` compatibility on Bun before enabling).

### REL-03 [MEDIUM] Client Offline Sync Reliability & Domain Bundle Coupling
- **Evidence:**
  - `apps/client/src/shared/hooks/useSyncEngine.ts:83-108` retries failed queue items indefinitely without max attempts, backoff, or dead-lettering; `SyncQueueItem` lacks `idempotencyKey`/`expectedVersion`; `localStorage` quota failures are silently ignored; `initialSync` shallow-overwrites `localState.checked` with `remoteProgress.checklist` (`line 167`).
  - `packages/domain/src/index.ts` re-exports `quran/loader.ts` (static import of `4.0 MB` `quran.json`), and `AstroApp.tsx` eagerly imports all pages without `lazy()`, resulting in a `4.3 MB` single JS chunk in `apps/client/dist`.
- **Remediation:** Add `idempotencyKey`, `expectedVersion`, retry cap/backoff, and conflict visibility to `useSyncEngine`; split `@khatmine/domain/quran` from lightweight prayer/khatam subpaths so non-Quran routes do not load `4.0 MB` of Quran JSON.

### GOV-01 [LOW] Data Release Gate & Client Dead Files
- **Evidence:**
  - `data/source-manifest.json` marks `releaseApproved: false` on all 4 entries (including `quran-json`, which is already bundled into `apps/client/dist`), while `scripts/check-data-boundary.ts` only blocks `khatmine-datascrapping` / `data/scraping/` strings.
  - Unused `apps/client/src/db/{auth.ts,pool.ts,schema.sql}`, `features/landing/`, `features/store/`, and `features/quran/reader.css` remain inside `apps/client/src/`.
- **Remediation:** Record verified upstream license approval (`MIT`/`CC-BY` audit) for `quran-json` & `adhan-js` in `data/source-manifest.json` and enforce `releaseApproved: true` for shipped sources in `check-data-boundary.ts`; archive/remove dead `apps/client/src/db`, `features/landing`, and `features/store` after verification.

---

## Prioritized Execution Roadmap

1. **P0 (Immediate Hotfix Before Any Public Traffic):**
   - Set `NODE_ENV=production` & `AUTH_MODE=firebase` on live service; bind `apps/api` & `serve-web.ts` to `127.0.0.1`.
   - Fix `verifyFirebaseIdToken` (`exp` string/number + local JWKS + timeout) so production Firebase auth works reliably.
   - Fail closed in `sync.ts` when `NODE_ENV=production` and `DATABASE_URL` is missing.
2. **P1 (Security & Operational Hardening):**
   - Add recursive schema + `__proto__`/`constructor`/`prototype` validation on `/api/sync` & `/api/progress`.
   - Add HTTP security headers (`CSP`, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `no-store`) and rate limiting to `serve-web.ts` / `apps/api`.
   - Upgrade `/healthz` to probe PostgreSQL (`SELECT 1`), add structured JSON logging + `SIGTERM`/`SIGINT` drain, fix `serve-web.ts` 502 leak & `DIST_DIR + sep`, and reconcile `deploy/` configs.
3. **P2 (Architecture, CI, & Supply Chain):**
   - Fix broken types in `@khatmine/contracts` (`DeletePrayerPreferencesPayload`) & `apps/api`, enable full workspace `tsc` and `apps/client` + `packages/contracts` tests in CI.
   - Wire client + API to shared `@khatmine/contracts` and `POST /api/sync` (CAS + idempotency), fix `DELETE /api/profile`, deduplicate `apps/client/src/shared/domain`, split `@khatmine/domain/quran`, and upgrade vulnerable dependencies (`astro`, `react-router`, `@capacitor/cli`, `firebase`).
