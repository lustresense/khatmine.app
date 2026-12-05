# KHATMINE MIGRATION MASTER PLAN
**Arsitektur Target:** Frontend React 19 + TypeScript Modular (`frontend/`) & Backend Node.js ESM + PostgreSQL (`backend/`)  
**Sumber Kebenaran Visual & Fungsional:**
- `claude/khatmine-landing-revharis.html` (Landing Page Editorial + Animasi Scroll + Carousel + Accordion Profil)
- `claude/app-dashboard.html` (Aplikasi Utama: Wizard 3 Langkah + 4 Tab Utama: Beranda, Jadwal, Toko, Akun + Keranjang Slide-Over)
- `claude/app-onboarding.html` (Transisi halus `.reader` pada `HeroPathArt` & alur onboarding)
- `KHATMINE-VISUALSYSTEM.md` (Aturan Emas Design System: Cream Meadow / Moss Night, Libre Baskerville, Token `--il-*`, `<SvgDefs />`)

---

## Bagian 1: Ringkasan Eksekutif & Tujuan Migrasi

1. **Eliminasi Bottleneck Google Apps Script & Google Sheets:** Mengganti seluruh backend `/server/*.gs` dan serverless proxy `/api/apps-script.js` dengan layanan REST API berbasis **Node.js (JavaScript ESM) + Express + PostgreSQL (`pg`)** di folder `backend/`.
2. **Modularisasi Penuh ke TypeScript (`frontend/`):** Mengonversi kode frontend monolitik `.jsx` menjadi arsitektur **Feature-Sliced Modular TypeScript** di `frontend/src/` dengan pemisahan tegas antara `shared/`, `features/`, dan `app/`.
3. **Kepatuhan Visual 100% ("Plek") dengan Prototipe Claude:** Menyatukan sistem desain dari `claude/khatmine-landing-revharis.html`, `claude/app-dashboard.html`, dan `claude/app-onboarding.html` sesuai `KHATMINE-VISUALSYSTEM.md`.
4. **Offline-First & Guest Mode Seamless:** Pengguna dapat langsung menggunakan seluruh fitur wizard, jadwal, toko, dan pengaturan tanpa wajib login terlebih dahulu (Guest Mode berbasis `localStorage`), dan otomatis tersinkronisasi ke PostgreSQL saat login dengan Google (Firebase Auth).

---

## Bagian 2: Struktur Direktori Target

```text
khatmine/
├── .agent-context.md                 # Panduan utama AI Agent (mengacu pada Master Plan ini)
├── KHATMINE_MIGRATION_MASTER_PLAN.md # Blueprint teknis migrasi (dokumen ini)
├── KHATMINE-VISUALSYSTEM.md          # Spesifikasi sistem visual Cream Meadow & Moss Night
├── README.md                         # Dokumentasi arsitektur & cara menjalankan
├── package.json                      # Root scripts orchestrator (frontend + backend)
├── backend/                          # Worker 1 (worker-backend-db) — Node.js ESM + PostgreSQL
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── index.js                  # Entry point server HTTP
│       ├── app.js                    # Express app, middleware, CORS, routing, error handler
│       ├── config/
│       │   └── env.js                # Konfigurasi environment terpusat
│       ├── db/
│       │   ├── pool.js               # Koneksi pg.Pool & helper transaksi
│       │   ├── schema.sql            # Skema DDL PostgreSQL lengkap
│       │   ├── migrate.js            # Script eksekusi migrasi schema.sql
│       │   └── seed.js               # Seed 8 produk resmi dari claude/app-dashboard.html
│       ├── middleware/
│       │   ├── auth.js               # Verifikasi Firebase ID Token & HMAC / Mock Auth
│       │   └── rateLimit.js          # Rate limiter berbasis PostgreSQL (10s write, 3s read)
│       └── routes/
│           ├── health.routes.js      # GET /api/health
│           ├── profile.routes.js     # GET/PUT/POST/DELETE /api/profile
│           ├── progress.routes.js    # GET/PUT/POST /api/progress
│           ├── catalog.routes.js     # GET /api/catalog & POST /api/orders
│           └── sync.routes.js        # POST /api/sync (batch/action sync kompatibel)
└── frontend/                         # Worker 2–6 — Vite + React 19 + TypeScript Modular
    ├── package.json
    ├── tsconfig.json
    ├── tsconfig.node.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx                   # Root provider + <SvgDefs /> + <AppRouter />
        ├── app/
        │   └── router.tsx            # Routing terpadu (/, /posisi, /target, /jadwal, /dashboard, /schedule, /store, /account)
        ├── shared/                   # Worker 2 (worker-design-system) & Worker 6 (sync/context)
        │   ├── index.ts
        │   ├── styles/
        │   │   └── tokens.css        # Penyatuan CSS variables & komponen dasar
        │   ├── types/
        │   │   └── index.ts          # Kontrak TypeScript lintas modul
        │   ├── utils/
        │   │   └── hijri.ts          # Engine kalender Hijriah (KHGT + fallback tabular + hijriNow)
        │   ├── data/
        │   │   ├── profiles.ts       # 5 profil membaca (santri, pekerja, night, merata, custom)
        │   │   └── products.ts       # 8 produk katalog toko (p1..p8)
        │   ├── i18n/
        │   │   ├── translations.ts   # Kamus lengkap ID & EN (landing + onboarding + app tabs)
        │   │   └── useTranslation.ts # Hook translasi & interpolasi parameter {n}
        │   ├── components/
        │   │   ├── ui/
        │   │   │   ├── Icon.tsx
        │   │   │   ├── Button.tsx
        │   │   │   ├── IconButton.tsx
        │   │   │   ├── SegmentedControl.tsx
        │   │   │   ├── AppHeader.tsx
        │   │   │   ├── BottomTabBar.tsx
        │   │   │   ├── VersePanel.tsx
        │   │   │   ├── FooterProfileCard.tsx
        │   │   │   ├── ConfirmModal.tsx
        │   │   │   └── Toast.tsx
        │   │   └── svg/
        │   │       ├── SvgDefs.tsx
        │   │       ├── BrandLogo.tsx
        │   │       ├── HeroPathArt.tsx
        │   │       ├── FeatureCardArt.tsx
        │   │       ├── ProductArt.tsx
        │   │       └── FooterMascots.tsx
        │   ├── context/
        │   │   ├── AuthContext.tsx
        │   │   └── KhatmineContext.tsx
        │   ├── services/
        │   │   └── apiClient.ts
        │   └── hooks/
        │       └── useSyncEngine.ts
        └── features/
            ├── landing/              # Worker 3 (worker-landing-revharis)
            │   ├── index.ts
            │   ├── landing.css
            │   ├── LandingPage.tsx
            │   ├── LandingNavbar.tsx
            │   ├── HeroSection.tsx
            │   ├── BackgroundSection.tsx
            │   ├── FeatureCarousel.tsx
            │   ├── ReadingProfilesAccordion.tsx
            │   ├── HowItWorksSection.tsx
            │   └── ClosingSection.tsx
            ├── onboarding/           # Worker 4 (worker-wizard-onboarding)
            │   ├── index.ts
            │   ├── scheduleBuilder.ts
            │   ├── WizardLayout.tsx
            │   ├── StepIndicator.tsx
            │   ├── PosisiStep.tsx
            │   ├── TargetStep.tsx
            │   ├── DualModeCalendar.tsx
            │   ├── JadwalStep.tsx
            │   └── CustomSlotEditor.tsx
            ├── dashboard/            # Worker 5 (worker-app-tabs)
            │   ├── index.ts
            │   └── DashboardPage.tsx
            ├── schedule/             # Worker 5 (worker-app-tabs)
            │   ├── index.ts
            │   └── SchedulePage.tsx
            ├── store/                # Worker 5 (worker-app-tabs)
            │   ├── index.ts
            │   ├── StorePage.tsx
            │   └── CartDrawer.tsx
            └── account/              # Worker 5 (worker-app-tabs)
                ├── index.ts
                └── AccountPage.tsx
```

---

## Bagian 3: Skema Database PostgreSQL (`backend/src/db/`)

Menggantikan 4 sheet Google Spreadsheet (`UsersProfile`, `UsersProgress`, `StoreCatalog`, `RateLimitLog`) ditambah tabel `orders` untuk simulasi checkout:

1. **`users_profile`**:
   - `email VARCHAR(255) PRIMARY KEY`
   - `uid VARCHAR(128)`
   - `display_name VARCHAR(100) NOT NULL DEFAULT ''`
   - `kitab_name VARCHAR(120) NOT NULL DEFAULT 'Al-Qur''an'`
   - `total_pages INTEGER NOT NULL DEFAULT 604 CHECK (total_pages >= 1 AND total_pages <= 5000)`
   - `current_page INTEGER NOT NULL DEFAULT 0 CHECK (current_page >= 0)`
   - `target_mode VARCHAR(16) NOT NULL DEFAULT 'days'`
   - `target_days INTEGER`
   - `start_date TIMESTAMPTZ`
   - `end_date TIMESTAMPTZ`
   - `profile_type VARCHAR(32) NOT NULL DEFAULT 'santri'`
   - `custom_slots JSONB NOT NULL DEFAULT '[]'::jsonb`
   - `plan_result JSONB`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
2. **`users_progress`**:
   - `email VARCHAR(255) PRIMARY KEY REFERENCES users_profile(email) ON DELETE CASCADE`
   - `last_sync TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - `current_page INTEGER NOT NULL DEFAULT 0`
   - `checklist_json JSONB NOT NULL DEFAULT '{}'::jsonb`
   - `streak_days INTEGER NOT NULL DEFAULT 0`
   - `last_read_date VARCHAR(32) NOT NULL DEFAULT ''`
   - `cart_json JSONB NOT NULL DEFAULT '{}'::jsonb`
3. **`store_catalog`**:
   - `id VARCHAR(32) PRIMARY KEY` (`p1` s/d `p8`)
   - `category VARCHAR(32) NOT NULL` (`mushaf`, `tafsir`, `acc`)
   - `art_type VARCHAR(32) NOT NULL` (`book`, `tajwid`, `pocket`, `set`, `thick`, `rehal`, `bookmark`)
   - `color VARCHAR(16)`
   - `price INTEGER NOT NULL`
   - `badge_id VARCHAR(64)`
   - `badge_en VARCHAR(64)`
   - `name VARCHAR(160) NOT NULL`
   - `desc_id TEXT NOT NULL`
   - `desc_en TEXT NOT NULL`
   - `affiliate_url TEXT`
   - `is_active BOOLEAN NOT NULL DEFAULT TRUE`
   - `sort_order INTEGER NOT NULL DEFAULT 0`
4. **`demo_orders`**:
   - `order_no VARCHAR(32) PRIMARY KEY`
   - `email VARCHAR(255)`
   - `items_json JSONB NOT NULL`
   - `total_price INTEGER NOT NULL`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
5. **`rate_limit_log`**:
   - `id BIGSERIAL PRIMARY KEY`
   - `email VARCHAR(255) NOT NULL`
   - `action VARCHAR(64) NOT NULL`
   - `details TEXT`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`

---

## Bagian 4: Spesifikasi Backend Node.js ESM (`backend/`)

- **Runtime & Modul:** Node.js >= 18 dengan `"type": "module"` di `backend/package.json`.
- **Middleware Auth (`src/middleware/auth.js`):**
  - Memverifikasi Bearer token Firebase (`https://oauth2.googleapis.com/tokeninfo?id_token=...`) atau menerima header `x-mock-user` saat `AUTH_MODE=mock`.
  - Memvalidasi opsional HMAC signature (`x-khatmine-signature`) jika `SECRET_KEY` dikonfigurasi.
- **Endpoint REST API:**
  - `GET /api/health` — Status layanan & koneksi DB.
  - `GET /api/catalog` — Mengambil 8 produk aktif dari `store_catalog` (publik).
  - `POST /api/orders` — Menyimpan pesanan demo (`KHT-XXXXXX`) ke `demo_orders`.
  - `GET /api/profile` — Mengambil profil & rencana khatam user yang sedang login.
  - `PUT /api/profile` (dan `POST /api/profile`) — Upsert profil & rencana khatam ke `users_profile`.
  - `DELETE /api/profile` — Reset/hapus data profil & progres user.
  - `GET /api/progress` — Mengambil checklist & progres user dari `users_progress`.
  - `PUT /api/progress` (dan `POST /api/progress`) — Menyimpan checklist, halaman terakhir, keranjang, dan mengecek rate-limit (10 detik antar write).
  - `POST /api/sync` — Endpoint kompatibilitas aksi (`saveProfile`, `loadProfile`, `syncProgress`, `getProgress`, `getCatalog`).

---

## Bagian 5: Fondasi Design System & Shared Module (`frontend/src/shared/`)

1. **`tokens.css`:**
   - Menyatukan seluruh CSS variables dari `claude/khatmine-landing-revharis.html` dan `claude/app-dashboard.html`.
   - Menyelesaikan seluruh 13 temuan utang konsistensi di `KHATMINE-VISUALSYSTEM.md` (menghapus duplikasi dead-code `@media`, memisahkan `<SvgDefs />` global, menyediakan token mushaf `--il-page-left`, `--il-page-right`, `--il-page-line`).
2. **Komponen Global `<SvgDefs />`:**
   - Menyediakan `<pattern id="mow">`, `<radialGradient id="sand">`, `<filter id="grain">`, dan `<pattern id="hizb">` di level root `App.tsx` sehingga ilustrasi di halaman mana pun tidak pernah kehilangan referensi `url(#...)`.
3. **Kontrak Tipe (`src/shared/types/index.ts`):**
   - Mendefinisikan seluruh tipe data domain untuk state aplikasi, jadwal harian, sesi waktu sholat, kalender Hijriah, katalog produk, keranjang, dan sinkronisasi API.
4. **Ilustrasi SVG Modular (`src/shared/components/svg/`):**
   - `BrandLogo.tsx` (mendukung varian `mark`, `mushafLogo`, dan `watermark` `.wm-logo`).
   - `HeroPathArt.tsx` (mendukung `stepIndex` `0..4` dengan `.reader` yang memiliki `transition: transform .6s cubic-bezier(.4,0,.2,1)`).
   - `FeatureCardArt.tsx` (4 kartu ilustrasi fitur: `posisi`, `target`, `profil`, `jadwal`).
   - `ProductArt.tsx` (7 tipe visual produk toko: `book`, `tajwid`, `pocket`, `set`, `thick`, `rehal`, `bookmark`).
   - `FooterMascots.tsx` (`CharFemale`, `CharMale`, dan `FooterBannerBg`).

---

## Bagian 6: Spesifikasi Modul Landing (`frontend/src/features/landing/`)

Konversi penuh 1:1 dari `claude/khatmine-landing-revharis.html`:
- **Navbar `.is-scrolled`:** Menggunakan `IntersectionObserver` pada sentinel 64px di puncak halaman untuk mengubah `.nav-box` menjadi lebar penuh dengan gradasi lembut saat di-scroll.
- **Animasi `[data-reveal]`:** Menggunakan `IntersectionObserver` (`threshold: 0.12`, `rootMargin: '0px 0px -6% 0px'`) untuk menambahkan class `.in`.
- **Strip Ramadan Dinamis (`hijriNow`):** Menghitung tahun Hijriah saat ini via `Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn')` (dengan fallback `gToH`) dan menampilkan `Ramadan {last}H` hingga `Ramadan {last+1}H`.
- **Feature Carousel (`#carTrack`):** Menghitung CSS variable `--tail` secara dinamis saat resize/font-load, menyediakan navigasi titik (`.car-dot`), tombol panah (`.car-btn`), pause saat hover/fokus/interaksi, dan auto-advance tiap 5600ms.
- **Reading Profiles Accordion (`.pf-row.open`):** Grid interaktif 5 profil membaca yang bergeser membuka panel deskripsi bergradasi saat diklik.
- **Cara Kerja (`#how .path.in`):** Animasi garis putus-putus (`draw-h` di desktop, `draw-v` di mobile <=700px), animasi `pop` pada lingkaran `.stone` dan `.finish`, serta animasi `fall` pada judul & deskripsi langkah.
- **Watermark Kaca Buram (`.wm-logo`):** Tampil di dalam `.verse-panel` dan `.cl-box`.

---

## Bagian 7: Spesifikasi Modul Onboarding Wizard (`frontend/src/features/onboarding/`)

Konversi penuh 1:1 dari `claude/app-dashboard.html` & `claude/app-onboarding.html`:
- **Rute:** `/posisi` (Langkah 1), `/target` (Langkah 2), `/jadwal` (Langkah 3).
- **Kalender Dua Mode (`DualModeCalendar.tsx`):** Mendukung mode `Hijriah` (KHGT + fallback tabular) dan `Masehi`, konversi bulan otomatis berbasis tanggal ke-15 saat berganti mode, blokir tanggal masa lalu (`.past`), highlight rentang (`.sel`, `.inr`, `.today`), dan sub-label tanggal silang.
- **Editor Distribusi Custom (`CustomSlotEditor.tsx`):** Menampilkan badge `Saldo: {saldo} hal` (`.saldo.ok` saat `0`), tombol `-` / `+` per waktu sholat, pesan bantuan alokasi/pengurangan halaman, dan mengunci tombol `Buat jadwal` kecuali `saldo === 0`.
- **Fungsi Murni (`scheduleBuilder.ts`):** Menghasilkan objek `KhatamPlanResult` lengkap dengan jadwal harian, tanggal Hijriah per hari, rentang halaman (`ps`–`pe`), dan pembagian halaman per sesi waktu sholat.

---

## Bagian 8: Spesifikasi Modul 4 Tab Aplikasi (`frontend/src/features/dashboard|schedule|store|account/`)

Konversi penuh 1:1 dari `claude/app-dashboard.html`:
- **Beranda (`/dashboard`):** Menampilkan sapaan dinamis, halaman target hari ini (`Hal. {ps}–{pe}`), chip sesi hari ini yang bisa langsung dicentang, bar progres keseluruhan, `HeroPathArt` yang bergerak mengikuti persentase progres (`artK(pct)`), 4 kartu statistik `.bento`, kartu ringkasan `Rencanamu`, kartu `Pilihan dari toko` harian, dan `<VersePanel />`.
- **Jadwal (`/schedule`):** Menampilkan filter `Semua` / `Belum selesai`, tombol `Ke hari ini` (`scrollIntoView` ke `#day-today`), kartu progres & distribusi rata-rata, serta daftar kartu harian dengan badge `Hari ini`.
- **Toko (`/store`):** Menampilkan filter kategori (`Semua`, `Mushaf`, `Terjemah & Tafsir`, `Aksesori`), grid 8 produk dengan `<ProductArt />`, badge produk, indikator jumlah di keranjang, toast `Ditambahkan ke keranjang`, serta `CartDrawer` slide-over dan modal konfirmasi pesanan demo (`KHT-XXXXXX`).
- **Akun (`/account`):** Menampilkan avatar inisial & input nama panggilan, pengaturan tampilan (`Terang`/`Gelap`) & bahasa (`ID`/`EN`), status sinkronisasi cloud / login Google, ringkasan rencana aktif + tombol `Mulai ulang rencana` dengan modal konfirmasi, serta tautan dukungan (`Traktir kolak`, `TikTok`, `Instagram`).

---

## Bagian 9: Integrasi, Sync Engine, & Cleanup (Wave 3)

- **`AuthContext.tsx`:** Mendukung Guest Mode (tanpa paksaan login) sekaligus Google Sign-In via Firebase Auth atau Mock Auth.
- **`KhatmineContext.tsx` & `useSyncEngine.ts`:** Menyimpan seluruh perubahan ke `localStorage` secara instan (`khatmine-state`, `khatmine-lang`, `khatmine-theme`), lalu menyinkronkan ke PostgreSQL di latar belakang saat pengguna terautentikasi, lengkap dengan antrean offline (`khatmine_pendingSync`).
- **Pembersihan Legacy:** Menghapus seluruh file Google Apps Script (`server/*.gs`, `server/appsscript.json`), proxy lama (`api/apps-script.js`, `netlify/functions/apps-script.js`), dan komponen `.jsx` monolitik lama.

---

## Bagian 10: Checklist Verifikasi Akhir (Advisor Gatekeeper)

- [ ] Seluruh file TypeScript (`.ts` / `.tsx`) di `frontend/` lolos pemeriksaan tipe & kompilasi tanpa error.
- [ ] Seluruh file JavaScript ESM di `backend/` lolos pemeriksaan sintaks (`node --check`) dan uji route/handler.
- [ ] Audit kepatuhan terhadap `KHATMINE-VISUALSYSTEM.md` (CSS variables, font Libre Baskerville, `<SvgDefs />` global, dark mode Moss Night, `prefers-reduced-motion`).
- [ ] Seluruh fitur spesifik `claude/khatmine-landing-revharis.html`, `claude/app-dashboard.html`, dan `claude/app-onboarding.html` terimplementasi 100%.
- [ ] File legacy `.gs`, proxy Apps Script, dan komponen `.jsx` monolitik lama telah dibersihkan.
