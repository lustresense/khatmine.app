# Khatmine Architecture (V3 execution record)

## Current committed boundaries

```text
khatmine.app/
├── apps/
│   ├── site/       Astro public marketing website (NEW scaffold)
│   ├── client/     Preact Vite Capacitor product (existing unchanged)
│   └── api/        Bun PostgreSQL API (existing unchanged)
├── packages/
│   ├── domain/
│   ├── contracts/
│   └── platform/
├── data/
│   ├── github/     upstream manifest, paths NOT YET moved
│   └── scraping/   quarantine manifest, assets NOT YET moved
├── .claude/        project security review policy
├── .github/        CI validation
├── deploy/         live legacy config + staged two-host example
├── scripts/
├── khatmine/       old React + Vite 5 + Apps Script app, still preserved
├── khatmine-data/  existing external gitlinks, still preserved
├── khatmine-datascrapping/ large research data, still preserved
├── khatmine-automation/ legacy template renderer, still preserved
└── proto/          old HTML references, still preserved
```

### Runtime ownership

- `apps/site` is independent and does not read auth, sync, or Quran data. Public landing page routing belongs to the root domain.
- `apps/client` serves the interactive application at `app.domain.com`; mobile Capacitor wraps this client, not the marketing website.
- `apps/api` is a private Bun service reached from app's same-origin `/api/*`.
- `packages/domain` is the canonical cross-platform business logic. No Rust/Crux rewrite is part of V3 bootstrap.

### Where implementation stands

The above app split, site scaffold, root scripts, and security policy are actual repository changes. **DNS, production services, migration of data/automation/legacy/proto folders, and pixel-parity extraction of legacy landing UI are not complete.** No user data was modified.

### Required next steps before production cutover

1. Review public site copy, accessibility, legal pages, brand parity, metadata, and exact domain names.
2. Clean-install dependencies, build both site/client, run API/domain tests and typecheck, and manually QA at 320/390/768/1280.
3. Fix gitlink metadata and clean-checkout behavior; classify licenses and asset permission.
4. Validate live port/service inventory and deploy staged two-host config with rollback.
5. Audit duplicated app-layer routes/sync models and reconcile reader completion with the schedule progress model.
6. Only after functional equivalence is verified, archive or move legacy code and research data in small reviewable commits.

Security guidance: `.claude/claude-security-guidance.md`, `docs/security/README.md`.

### Submodule repair (2026-11-15)

Restored root `.gitmodules` to map existing `khatmine-data/quran-json` to `https://github.com/risan/quran-json.git` at `6523a9ad3b73bb7e8cb3a9cdf0ea774b8bab3123`, and `khatmine-data/adhan-js` to `https://github.com/batoulapps/adhan-js.git` at `e779a32a9bb9c7849c7612b0bdbdf8cbad60b080`. Upstream commit SHA lookup succeeded. CI checkout now requests submodules, but clean checkout and full build still need a workflow run to verify.
