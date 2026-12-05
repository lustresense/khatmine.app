# Changelog

## [Unreleased]

### V3 Clean Architecture Consolidation (2026-12-05)

#### Changed
- Added non-visual DoD security, architecture, supply-chain, and reliability audit report at `docs/security/security-critics.md`.
- Migrated `khatmine-automation/` into `automation/` (`templates/` for HTML/SVG templates, `.gitignore` excluding `node_modules/` and `outputs/`), removing 2,843 tracked `node_modules` files from Git.
- Migrated Git submodules from `khatmine-data/quran-json` and `khatmine-data/adhan-js` to `data/github/quran-json` and `data/github/adhan-js`, updating `.gitmodules`, `packages/domain/src/quran/loader.ts`, `packages/domain/src/quran/waqf.test.ts`, and `data/` metadata.
- Removed legacy/clutter directories and unused UI transition files (`khatmine/`, `khatmine-datascrapping/`, `proto/`, root `debug*.ts`, `plan.md`, `KHATMINE-*.md`, `README-upstream-main.md`, unused Next/Astro route shells in `apps/client/src/`) after archiving them to `/home/user_06/projects/backups/khatmine-legacy-20261205/`.
- Refreshed root `bun.lock`, `README.md`, and `docs/architecture/README.md`. Left `apps/api/` untouched (zero diff).
- Added `file://`-ready multi-page HTML folder `html/` generated via `scripts/build-html-mpa.ts` (classic IIFE `<script defer>` per route + shared `assets/quran-data.js` and `./fonts/`, zero server required).

### Immersive Mushaf Reader Navigation (2026-11-15)

#### Changed
- **Reader-only navigation boundary**: the global four-tab `BottomTabBar` is not rendered for `/reader`. Kitab (`/quran`) and all other application routes retain their existing app navigation. Fixes the CSS Module mismatch seen in the phone screenshot where both navigation systems appeared at once.
- **One floating reader dock**: regrouped the existing Terjemah, Latin, Tafsir Lengkap, unavailable Audio control and RTL page actions into a compact, semi-translucent floating panel above the safe area. Reduced competing outlines on the reader's top and bottom controls, retaining keyboard focus visibility.
- **Reading immersion**: header and dock fade/slide away when scrolling down and return on scrolling up or reaching the page top. A tap on noninteractive paper toggles controls without stealing verse taps, dialogs or page navigation.
- **Responsive reflow**: on narrow viewports, study controls become a two-column layout with 44px targets. Reader-only full-bleed shell and bottom clearance prevent controls from covering the last content.
- Applied relevant [antislop-layoutmobile](https://github.com/miqdadbadjuber/anti-slop/tree/main/skills/antislop-layoutmobile) rules. The upstream skill was reviewed, not vendored or installed. No Quran content, theme preference, API, authentication or backend changes.

#### Verification
- [GitHub Actions run 43693933289](https://github.com/lustresense/khatmine.app/actions/runs/43693933289) passed dependency install, TypeScript typecheck, domain/API tests, data-boundary check, Astro site build, and Preact client build for commit `cfb5709`.
- Physical-device, screenshot-based overlap, and interactive scroll-direction tests have **not** been run as part of this CI result and remain QA gates before release.


### Status
- **Full-app correction IN_PROGRESS** — this is not a public release acceptance. The 0.0.5 entry below documents claimed features that have known defects currently being corrected. No version bump; no release.

### Kitab / Mushaf TSX Reference Port and Agent Documentation (2026-11-15)

#### Implemented in source
- Replaced the `/quran` Kitab layout and `/reader` Mushaf view with TSX versions of the user-supplied per-page adaptive HTML reference. Preserved card geometry, book-style paper, contextual reader header, RTL page arrows/swipe, one/two-page spread, page navigator, and modal layout. Styling changes are scoped to these two routes and palette-mapped to existing Khatmine tokens; the other tabs and global navigation were not edited.
- Replaced the HTML prototype's inline DOM mutation and CDN Tailwind runtime with typed event handlers, React-compatible Preact components and scoped CSS. Reused installed GSAP for the reference's 3D page-turn animation and loaded its Newsreader, Plus Jakarta Sans and Scheherazade New fonts in feature-local CSS.
- Preserved `@khatmine/domain` Quran page, surah, juz and translation data rather than copying sample fallback verses or adding an unreviewed Quran API. Absent tafsir/audio show unavailable states rather than invented content.
- Added user-scoped local Booklist grouping for saved pages and saved ayahs while preserving `bookmarkedPages` in the existing application state.
- Replaced stale root `.agent-context.md` with detailed `AGENTS.md` for the actual Preact/Bun/Astro stack; added `tools/{mcp,plugins,qa,skills}` documentation and references to official Anthropic Security Guidance with the canonical `.claude/claude-security-guidance.md` policy.
- Added `requirements.txt` explicitly documenting that this Bun/TypeScript application has no Python package dependencies, plus architecture, QA parity, and security review documentation.

#### Verification
- GitHub Actions Architecture smoke checks run [43674108559](https://github.com/lustresense/khatmine.app/actions/runs/43674108559) on commit `3f9190e` passed installation, typecheck, domain/API tests, restricted-data boundary check, Astro site build and Preact client build.
- A follow-up booklist parity correction has been applied; its final CI run must also pass.
- Browser screenshot comparisons against the supplied HTML are not yet confirmed by this commit. Do not call the result pixel-verified 1:1 or a production release.
- Actual third-party tafsir, Quran API licensing, audio integration, cross-account sync, and installed Claude Code plugin are not validated by this source change.

### Architecture V3 Implementation (2026-11-15, in branch `can`)

#### Added
- Added independent `apps/site` public Astro static website with dedicated layout, responsive landing, SEO metadata, CTA to separately configurable `PUBLIC_APP_URL`, and build/preview commands.
- Added Bun `scripts/serve-site.ts` serving site output on loopback port 4322, distinct from the existing app on port 4321 and private API on port 4000.
- Added staged `deploy/cloudflared-two-hosts.example.yml`, deployment and rollback runbook, explicit architecture documentation, data provenance/readiness manifest, and restricted scraping usage policy.
- Added project-specific `.claude/claude-security-guidance.md`, installation caveats, and CI workflow plus automated application-source research-data boundary check.

#### Changed
- Updated root `package.json` scripts for separate site and app development/builds, preserving existing app/API commands.
- Updated root `README.md` with actual code boundaries, operational commands, and clearly marked rollout status.

#### Migration status / not yet done
- No DNS or Cloudflare production cutover, no site design parity certification, no plugin installation, and no security audit completion.
- Existing `apps/client`, `apps/api`, root Cloudflare config, Quran loader, `khatmine/`, `khatmine-data/`, `khatmine-datascrapping/`, `khatmine-automation/` and `proto/` remain intact. Large asset and gitlink moves require a separate verified migration.
- Restored `.gitmodules` for the two original gitlinks after checking their tracked commit SHAs exist in the respective upstream repositories; configured CI checkout to fetch them. Actual clean checkout and build remain unverified.
- New site dependencies and CI/build/test results must be verified in a clean installation before release. Root `bun.lock` must be regenerated and reviewed after adding Astro.
- No release/version bump; production behavior is intentionally unchanged.

### Architecture V3 Decision (Approved 2026-11-15)
- **Decision recorded; code migration pending.** Approved the two-public-host monorepo design: `domain.com` hosts the marketing website and `app.domain.com` hosts the product app. These are illustrative hostname placeholders, **not configured DNS or a deployed release**.
- **Deployable boundaries (target):** `apps/site` for the public Astro website; `apps/client` for the existing Preact + Vite + Capacitor application (web, Android, iOS); `apps/api` for the Bun HTTP API backed by PostgreSQL. All three belong under `apps/`; no separate landing-page repository is required.
- **Routing (target):** Keep the marketing website independent of user auth and application state. Its primary CTA navigates to `https://app.domain.com/`. App clients use same-origin `/api/*` proxied to a private Bun origin; do not share auth cookies across subdomains by default.
- **Shared code (target):** Preserve `packages/domain`, `packages/contracts`, and `packages/platform`; introduce `packages/design` only for reusable presentation assets and tokens. Extract public landing components out of `apps/client/src/features/landing` incrementally, with visual and functional parity tests.
- **Repository organization (target):** Consolidate external Git-linked sources under `data/github/` and quarantined Mushaf Makkah/Azkar research under `data/scraping/`, with provenance, license and release manifests. Use `automation/`, `proto-html/`, `deploy/`, `docs/`, and `legacy/` for their distinct responsibilities; preserve the old React/Vite + Google Apps Script app until its dependencies are audited.
- **Security (approved design, not yet enabled):** Adopt Anthropic's official Claude Code `security-guidance` for development reviews with a project-specific `.claude/claude-security-guidance.md` policy, **plus** independent CI, secret/dependency scans, auth and IDOR tests, API validation, CSP/Permissions-Policy review, DB/TLS checks, and deployment security gates. This plugin is not a runtime firewall or proof of application security.
- **Migration constraints:** No rewrite of the active product stack, no automatic promotion of scraped assets, no deletion of gitlinks or legacy code before verification, and no Crux/Rust migration at this stage.
- **Implementation status at approval:** `apps/site`, new hostname routing, folder moves, CI security workflows, Claude Code plugin installation, and production cutover have **not** been implemented or verified by this decision. The existing `can` runtime and release gates remain unchanged. No version bump or deployment.

### Remaining Release Gates
- Real Google OAuth, account sync, production database/TLS, physical Safari and Capacitor are not verified; DELETE profile returns 405.
- Full prototype parity and independent security review remain open; no absolute security or zero-bug claim.
- Dalang application acceptance remains blocked by the unresolved VM/WSL execution mismatch and its release-specific commit requirements. Recording an architecture decision is not app acceptance or deployment.

### Documentation & Bun Tooling Modernization (2026-11-12)
- **Monorepo Architecture & README**: Completely rewrote root `README.md` to document the unified Preact + Capacitor + Bun monorepo architecture, script workflows, and systemd service deployment.
- **Sub-app Documentation**: Added modular `README.md` for `apps/client` and `apps/api`.
- **Bun Tooling Workspaces**: Added standard Bun workspace scripts in root `package.json` (`dev:client`, `dev:api`, `build:client`, `cap:sync`, `test:api`, `test:domain`, `start`).
- **Audit & Verification Report**: Documented full mobile UI audit verification, Playwright video proof, and Bun runtime execution in `docs/report/2026-11-12-migrasi-bun-dan-verifikasi-ui-mobile.md`.

### Fixed (2026-11-12 Mobile UI Live Verification)
- **IntroLoader Lockout**: Added sessionStorage guard (`khatmine_intro_done`) and 2s safety timer to prevent repeated splash lockout on navigation/refresh.
- **Global Dock Overlay**: Applied `padding-bottom: calc(124px + env(safe-area-inset-bottom, 0px)) !important` on `.app-shell` scroll container to prevent bottom floating dock from covering CTAs and pagination.
- **Dashboard Hero Button Optical Parity**: Restored hairline outline pill geometry (`border: 1px solid rgba(0,0,0,0.2)`, `border-radius: 999px`) for "Jadwal" button matching "Lanjut membaca".
- **Schedule 3-Segment Pagination**: Centered and visible 3-segment controls (`<\`, "Hari X dari Y", \`>\`) with zero-wrap flex layout.
- **Typography & Unicode Escapes**: Replaced raw JSX string literal unicode escapes (`\u2019`, `\u0633`, `\u2705`) with native typography in Reader and Prayer tracker.
- **AyahActionSheet & Icons**: Added SVG path implementations for `volume-2`, `volume-x`, and `share-2` in Icon component; single-ring ayah marker verified.
- **Prayer Toggle Geometry**: Enforced `border-radius: 999px !important` on `.prayer-toggle` container and its tab buttons.
- **QuickSettingsDrawer Contrast**: Fixed "Sedekah kolak" support button to use `var(--text, #1E2B22)` with dark green border outline for WCAG AAA contrast against cream backdrop.

### Verified Corrections
- Total 340+ application tests pass across 35+ test files in WSL without regressions.
- API tests: 131 pass (enforced production DB TLS rejectUnauthorized: true, canonical schema.sql for users_progress & sync_requests, profile GET/PUT/405-DELETE (profile GET/PUT/405-DELETE, bounded stream cancel, CAS versioning, fake-pool 17 tests); production authentication/database are not verified.
- Storage tests: 47 pass, including missing real UID rejection and malformed schedule rejection.
- Prayer suite: 26 pass (simulation notices, countdown timezone, compass helper 21 tests); physical sensor not tested.
- Quran interaction: 7 pass (Books opens selected day, fallback page 1).
- Progress display & context toggle: 36 pass (dash-index and legacy underscore parity, single-click toggle undo).
- Client entry-graph typecheck passes (tsc --noEmit -p tsconfig.json exit 0).
- Isolated WSL cache build and Chromium checks: 32/32 pass at mobile/desktop widths, light/dark; this is not full visual parity or physical-device acceptance.

### Added
- Modul Kitab & Reader (`src/features/quran/QuranPage.tsx`, `ReaderPage.tsx`) untuk katalog dan navigasi mushaf.
- Modul Salat & Kiblat (`src/features/prayer/PrayerPage.tsx`, `PrayerTimesList.tsx`, `QiblaFinder.tsx`, `prayerService.ts`).
- Komponen `FocusOverview.tsx` pada Overview (`k-hero-focus`, `k-prayer-glance`, `k-statrow`, `k-reading-summary`).
- 4-tab bar navigasi mobile (`BottomTabBar.tsx`) & navigasi desktop (`AppHeader.tsx`) untuk Overview, Jadwal, Kitab, Salat.
- Icon SVG baru (`book`, `clock`, `pin`) di `Icon.tsx`.
- Dataset `risan/quran-json` & `batoulapps/adhan-js` di `khatmine-data/`
- Visual system documentation (`KHATMINE-VISUALSYSTEM.md`)
- Migration master plan (`KHATMINE_MIGRATION_MASTER_PLAN.md`)
- Landing page with GSAP animations and IntroLoader splash
- Design tokens system (`src/shared/styles/tokens.css`) — Cream Meadow / Moss Night themes
- Responsive layout components: AppHeader, BottomTabBar, HeroSection, Bento grid
- Font: Libre Baskerville with system fallbacks

### Fixed
- Verified source regression RED then GREEN: async API progress reads, demo and blank-auth rejection before fetch, unavailable checkout fails closed (2 tests, 7 assertions). Not deployed.
- Fixed landing page mobile layout: resolved .hero selector collision from tokens.css, defined missing tokens (--gut, --ease, --bg-rgb, --il-*), restored .brand/.tools navbar layout, and enabled mobile body scrolling on landing page.
- Reader keyboard/swipe and device-only display preference persistence verified in isolated Chromium with synthetic touch.
- CSS token import in AstroApp.tsx entrypoint
- Cloudflare Tunnel routing via WSL (localhost:4321)
- BaseLayout slot rendering for hydration islands

### Changed
- Folder scraping lama (Mushaf Makkah & Azkar) diarsipkan ke `khatmine-datascrapping/`
- Repo restructured to branch `can` from `lustresense/khatmine.app`
- Tunnel config consolidated to WSL host (config-moments.yml)

## [0.0.8-alpha] - 2026-11-15

**Tipe:** Perbaikan
**Sumber:** Owner report, iPhone Safari screenshot `IMG_7115.png`
**Status:** Implemented in branch `can`. Not deployed or visually certified on a physical iPhone.

### Implemented
- Fixed the Mushaf upper-left Back button: `/quran` now navigates to `/kitab`, rather than navigating back to the current page.
- Animated the *existing* floating header upward and reading dock downward when hidden; reverse slides restore them during upward scroll. Deferred `visibility:hidden` until transitions complete to avoid an instant disappearance, while blocking pointer events immediately.
- Matched the root HTML canvas to Khatmine's active Light/Dark `--bg-app` for **all routes**, applied root/body overscroll boundaries, and avoided fixed background painting gaps on touch-based Safari without blocking ordinary document scrolling.
- Synchronized non-Mushaf browser `theme-color` with the active theme. Mushaf retains its own browser theme-color logic.
- Extended `scripts/check-mushaf-ui.ts` to protect Back routing, directional slide transitions, and root background behavior. No data, authentication, or server API changes; no new dependencies.

### Verification
- Automated CI **passed** on commit `0118d03`, [GitHub Actions run 43701202936](https://github.com/lustresense/khatmine.app/actions/runs/43701202936). Verified Bun dependency installation, `version:check`, `check:mushaf-ui`, TypeScript typecheck, domain/API tests, data boundary check, Astro site build and Preact client build.
- Physical iPhone pull-to-refresh, overscroll color, slide feel, and navigation remain **unverified on device** until the running release is checked. Safari's browser-owned pull-to-refresh cannot be guaranteed to disappear via CSS.

## [0.0.7-alpha] - 2026-11-15

**Tipe:** Perbaikan

**Sumber:** Revisi iPhone Safari pada tab Mushaf, 15 November 2026

**Perubahan:**
- Applied reader-mode body class before paint to prevent initial application-shell flash when entering or leaving the immersive Mushaf.
- Sync Safari `theme-color` to the active Light/Dark Mushaf canvas while reading, restoring the previous browser color after exit.
- Ensure bottom sheets, buttons, text and modal surfaces inherit the current Mushaf appearance even when the global app appearance previously differed.
- Maintained the same SVG verse markers, route split, no-emoji requirement, and floating dock geometry introduced in `0.0.6-alpha`.

**Verifikasi:** GitHub Actions and physical iPhone Safari results are recorded separately; do not treat this alpha snapshot as production deployment.

## [0.0.6-alpha] - 2026-11-15

Versioned development snapshot. Still alpha, not a production release or public acceptance. Baseline follows the previously documented `0.0.5` application history; the former root `3.0.0` package field was an architecture milestone label, not a coherent product release version.

### Perbaikan Mushaf immersif dan skema versi
- Routes now separate the bookshelf `/kitab` from immersive Quran `/quran`, with legacy `/reader` redirect. Internal TSX screens are renamed `KitabPage` and `MushafPage`, with compatibility exports for older imports. Existing buttons from Beranda and Jadwal use the new route.
- Reader floats separate top and bottom navigation pills directly on the viewport by removing the parent `.page` transform that interfered with fixed positioning. iOS overscroll reveals a matching light/dark canvas, not a white gap.
- Removed warm/cream reader setting. Reader paper, backdrop, labels, study controls and dialogs follow the same light/dark mode. Quran verse endings use SVG medallions with Arabic-Indic numerals instead of unframed numbers.
- Development versioning is tracked in `VERSION` and synchronized with workspace packages using `bun run version:check` and `bun run version:bump`. CI validates versions before builds.
- No fabricated Quran text, no emojis used as UI icons, no extra production deployment or beta status claimed.

#### QA status
- Source and CI gates for this snapshot are documented separately. iPhone Safari physical overscroll, anti-overlap visual checks, and exact HTML parity require manual device verification.

## [0.0.5] - 2026-11-08
### Added
- UI v7.2 Overhaul based on engineering handoff & prototype.
- Floating Semi-Glass Navigation Dock: 4-tab capsule layout (Beranda, Jadwal, Kitab, Salat) with 24px backdrop-filter blur & soft shadow.
- Auto-Theme Solar Engine: 3-mode appearance (Otomatis, Terang, Gelap) dynamically computing day/night transitions between Dhuha and Magrib for user active city.
- Standalone Profile & Appearance Settings page with back button and active city solar time explanations.
- Sapaan Assalamualaikum, {displayName} on Beranda with compact date and top-right profile avatar.
- 4-Day horizontal schedule strip with day status badges, vertical prayer session accordions, and quick page progress inputs.
- Secondary Sidebar overlay navigation.

All notable changes to Khatmine will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.4] - 2026-11-06

### Added
- Engine Mushaf Madinah 604 Halaman di `packages/domain/src/quran/` (`page_map.json`, `getPageVerses`).
- Penomoran ayat Arab di ujung setiap ayat (`formatAyahMarker` dengan simbol `۝` ۝ + angka Arab timur `١`, `٢`, dst.).
- UI Mushaf Per Halaman murni teks Arab di `ReaderPage.tsx` tanpa terjemahan/latin di lembar bacaan.
- Floating AssistiveTouch transparan ala iPhone di pojok layar dengan menu pop-up settings (lompat halaman, ukuran huruf, bookmark).
- Drawer terjemahan terpisah yang muncul saat ayat di-tap (terjemahan Kemenag RI + transliterasi).
- Quran Hub di `QuranPage.tsx` dengan Book List (Lanjut Jadwal Khatam, Bookmark Pribadi, Buka Halaman Bebas 1-604, dan Indeks 114 Surah).
- Auto-GPS Geolocation di `PrayerPage.tsx` untuk hitung jadwal salat seketika dari sensor perangkat.
- Modal Pencarian Kota instan dengan keyboard filter (mencakup 38 provinsi & kota internasional).
- Qibla Compass akurat dengan perhitungan arah Ka'bah berbasis formula spherical trigonometry dan kompas orientasi device.

### Fixed
- Memperbaiki viewport zoom-out/overflow pada mobile Safari & Chrome (`tokens.css`, `width: 100%`, `overflow-x: hidden`).
- Memperbaiki tumpang tindih navigasi `BottomTabBar` pada mode reader Al-Qur'an.
- Memperbaiki typo kunci translasi `tPrayer` menjadi `Jadwal Salat`.


## [0.0.3] - 2026-11-06

### Added
- Database PostgreSQL hardening di `apps/api/src/db/` (`pool.ts`, `store.ts`) dengan parameterized query, anti-SQL injection, dan strict account isolation (`WHERE account_id = $1` dari verified token).
- Integrasi Al-Quran resmi GitHub (`khatmine-data/quran-json`) di `packages/domain/src/quran/` memuat 114 surah (teks Arab Uthmani Tanzil & terjemahan Kemenag RI).
- Integrasi jadwal salat offline `adhan-js` resmi di `packages/domain/src/prayer/` dengan hisab Kemenag RI (Subuh 20°, Isya 18°, +2m ikhtiyat) dan preset kota-kota besar Indonesia.
- UI Al-Quran (`QuranPage.tsx`, `ReaderPage.tsx`) dan Jadwal Salat (`PrayerPage.tsx`, `PrayerTimesList.tsx`) terhubung langsung ke dataset domain resmi.
- Packaging mobile Capacitor (`apps/client/capacitor.config.ts`, `@capacitor/core`, `@capacitor/android`).
- Blueprint 1-server hardening di `deploy/`: Systemd sandbox unit (`khatmine-api.service`) dan Cloudflare Tunnel zero open ports (`cloudflared-khatmine.yml`).

### Security
- Anti-IDOR: Semua operasi baca/tulis data progress dan sync di database PostgreSQL terikat mutlak ke `accountId` token verified.
- Fail-closed database error handling dengan graceful fallback in-memory untuk pengujian lokal.


## [0.0.2] - 2026-11-06

### Added
- Monorepo Bun workspaces (`apps/*`, `packages/*`) dengan `bunfig.toml` dan `tsconfig.base.json`.
- Paket pure domain `packages/domain/` memuat scheduler khatam, kalkulasi progress, profiles, dan calendar/clock helpers tanpa dependensi UI/DOM/DB.
- Paket kontrak & platform `packages/contracts/` dan `packages/platform/` menyediakan runtime schema envelopes dan interface ports (storage, auth, network, location).
- Paket backend `apps/api/` berbasis Bun.serve menggantikan Express backend lama dan Astro API routes.
- Paket client `apps/client/` berbasis Preact + Vite (@preact/preset-vite) dengan UI parity penuh.

### Fixed
- **Critical A1:** Validasi auth fail-closed di backend; `AUTH_MODE=mock` ditolak keras di mode production. Derive UID hanya dari verified Firebase token, mengabaikan header spoofing.
- **High A2:** Item antrean sync outbox wajib ber-scope `accountId`, mencegah replay antrean offline antar-akun saat switch user.
- **High A3:** Perbaikan stale closure pada `toggleSession` / checklist menggunakan functional updater `setState(prev => ...)`.

### Changed
- Hapus tumpukan legacy yang tidak digunakan lagi: `astro.config.mjs`, `backend/`, `src/`, dan `package-lock.json`.
- Build dan test sekarang 100% menggunakan Bun tooling (`bun test` 18/18 pass, `bun run build:client` exit 0).


## [0.1.0] - 2026-10-22

### Added
- Initial Astro + React + TypeScript setup
- Project structure: `src/app`, `src/features/landing`, `src/shared`, `src/layouts`
- Tailwind + CSS modules hybrid styling
- GSAP-based IntroLoader with `kh-splash` animation
- Landing page sections: Hero, Why Khatmine, Features carousel, Reading profiles, How it works, Closing
- Responsive breakpoints: 1100px, 960px, 700px, 600px
- Design tokens for colors, spacing, typography, glass morphism effects

### Infrastructure
- Cloudflare Tunnel `fovene-moments` (ID: bc0d5e0d-673d-49cc-b5b9-538779ddada6)
- Domain: `khatmine.lustresense.me`
- WSL dev server on port 4321
- SSH LAN access VM111 → WSL (10.252.173.211:2222)
