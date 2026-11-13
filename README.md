# Khatmine

> **Aplikasi Mushaf Al-Quran Digital, Manajemen Target Khatam, Jadwal Salat Presisi, dan Kompas Arah Kiblat.**  
> Arsitektur Monorepo Modern berbasis **Bun**, **Preact**, **Vite**, dan **Capacitor**.

---

## Arsitektur Monorepo

Repo ini dikelola sebagai monorepo modular dengan pembagian tanggung jawab terisolasi:

```
khatmine/
├── apps/
│   ├── client/          # Frontend Preact 10 + Vite 6 + Capacitor 8 + React Router 7
│   └── api/             # Backend API HTTP Server berbasis runtime Bun + PostgreSQL
├── packages/
│   └── domain/          # Pure TypeScript business logic (Khatam, Prayer, Qibla, Quran, KHGT)
├── docs/
│   ├── plan/            # Rencana berkala bertanggal teknis dan optik (revisi UI dan fitur)
│   └── report/          # Laporan audit eksekusi dan hasil verifikasi visual live
└── scripts/
    └── serve-web.ts     # Bun server production (melayani static client dist + proxy /api/*)
```

---

## Tech Stack

| Domain | Teknologi Utama | Keterangan |
|---|---|---|
| **Runtime dan Workspace** | **Bun** (v1.4+) | Package manager kilat, test runner native, dan execution runtime server |
| **Client / Mobile** | **Preact 10** + **Vite 6** | Ultra-lightweight reactive UI (~3kB core), performa instan tanpa bundle overhead |
| **Mobile Native Shell** | **Capacitor 8** | Standar iOS dan Android native wrapper untuk offline-first mobile app |
| **Styling dan Motion** | **CSS Variables (Tokens)** + **GSAP 3** | Anti-slop 999px pill geometry, dark/light theme, fluid GSAP timeline intro |
| **Backend API** | **Bun HTTP Server** | REST endpoints (`/api/profile`, `/api/progress`, `/api/sync`, `/api/health`) |
| **Database** | **PostgreSQL** (`pg`) | Transaksional compare-and-swap (CAS), TLS mandatory (`rejectUnauthorized: true`) |
| **Hisab dan Kalender** | **@khatmine/domain** | Hisab trigonometri bola arah kiblat, 25 metode jadwal salat, dan kalender KHGT |

---

## Memulai Pengembangan (Quickstart dengan Bun)

### Prasyarat
- [Bun](https://bun.sh) v1.4+ terpasang di sistem.
- Node.js v20+ (opsional untuk bundling Vite client).

### 1. Instalasi Dependensi
```sh
bun install
```

### 2. Konfigurasi Lingkungan (.env)
Salin berkas contoh konfigurasi:
```sh
cp .env.example .env.local
```
Sesuaikan variabel database (`DATABASE_URL`), auth mode (`AUTH_MODE`), dan Firebase API keys.

### 3. Menjalankan Server Pengembangan

- **Menjalankan Client (Vite Dev Server):**
  ```sh
  bun run dev:client
  ```
- **Menjalankan API Server (Bun Watch):**
  ```sh
  bun run dev:api
  ```

### 4. Build dan Production Preview

- **Build Client (Vite bundle):**
  ```sh
  bun run build:client
  ```
- **Menjalankan Unified Production Server (Bun):**
  ```sh
  bun run start
  ```
  *Server aktif di http://0.0.0.0:4321 melayani file dist frontend dan meneruskan route /api/* ke backend API.*

---

## Pengujian (Test Suite)

Pengujian unit dan integrasi dijalankan langsung menggunakan test runner native Bun:

- **Uji Backend API dan Security Gates:**
  ```sh
  bun run test:api
  ```
  *(131 tes lulus: CAS idempotency, token validation, Content-Type strictness, TLS verification).*

- **Uji Domain Logic (Khatam, Hisab Salat, Kalender KHGT, Waqf Mushaf):**
  ```sh
  bun run test:domain
  ```
  *(50 tes lulus: Adhan-js mathematical parity, Kemenag waqf markers, 604 pages mushaf engine).*

- **Typecheck Monorepo:**
  ```sh
  bun run typecheck
  ```

---

## Sinkronisasi Mobile (Capacitor)

Untuk menyinkronkan aset web hasil build ke platform native (Android / iOS):
```sh
bun run cap:sync
```

---

## Layanan Produksi dan Daemon

- **Systemd Service:** `khatmine-web.service` (berjalan via Bun melayani `scripts/serve-web.ts` pada port `4321`).
- **Endpoint Publik:** Terhubung aman via Cloudflare Tunnel ke https://khatmine.lustresense.me/.
