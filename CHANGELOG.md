# Changelog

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

