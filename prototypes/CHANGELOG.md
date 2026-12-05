# Prototype Changelog

All notable versions of the standalone `file://`-ready HTML prototypes under `prototypes/` are documented in this file. Format follows newest-first chronological order, starting at `v0.0.1`.

See [`README.md`](./README.md) for the latest version pointer, version overview table, and bumping rules.

## [v0.0.1] - 2026-12-06

**Type:** Initial Release (`file://`-ready MPA Snapshot)  
**Author / Agent:** Ujang (`refactor/v3-clean-arch`)  
**Base Source:** `apps/client` (`0.0.8-alpha`, commit `1c151df`, mirroring live `https://khatmine.lustresense.me/`)  
**Generator:** `scripts/build-html-mpa.ts`

### Added
- Created versioned multi-page HTML folder `prototypes/v0.0.1/` runnable directly by opening `index.html` via `file://` (classic IIFE `<script defer>` bundles, zero `type="module"`, zero local server required).
- Added 11 interlinked HTML route files:
  - `index.html` (redirects to `./dashboard.html`)
  - `dashboard.html`, `schedule.html`, `kitab.html`, `quran.html`, `prayer.html`, `account.html`
  - `posisi.html`, `target.html`, `jadwal.html` (onboarding flow)
  - `reader.html` (redirects to `./quran.html`)
- Added `assets/` (per-page IIFE JS/CSS + shared `quran-data.js`) and `fonts/` (6 bundled local Arabic/Mushaf fonts with relative `../fonts/` CSS URLs).

### Verification
- Verified directly via `file://` in headless Chromium (`390x844`) against live `http://127.0.0.1:4321/`:
  - `index.html` -> `dashboard.html` parity (`h1: Assalamualaikum, Udin`, 4 bottom nav links `./dashboard.html`, `./schedule.html`, `./kitab.html`, `./prayer.html`).
  - Cross-page click navigation (`dashboard.html` -> `kitab.html`) and `kitab.html` character-for-character parity with live `/kitab`.
  - `quran.html` renders RTL Arabic Mushaf with local `UthmanicHafs` and `AmiriQuran` fonts loaded over `file://`.
  - All 11 pages loaded with `0` `pageerror`s and `0` failed local file requests; `localStorage` persisted across `file://` pages.
