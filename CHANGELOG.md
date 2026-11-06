# Changelog

All notable changes to Khatmine will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
- CSS token import in AstroApp.tsx entrypoint
- Cloudflare Tunnel routing via WSL (localhost:4321)
- BaseLayout slot rendering for hydration islands

### Changed
- Folder scraping lama (Mushaf Makkah & Azkar) diarsipkan ke `khatmine-datascrapping/`
- Repo restructured to branch `can` from `lustresense/khatmine.app`
- Tunnel config consolidated to WSL host (config-moments.yml)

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

