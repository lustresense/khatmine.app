# Laporan Modernisasi Runtime Bun dan Audit Live UI Mobile Khatmine
Tanggal: 2026-11-12
Host: WSL (user_06@10.252.173.211)
Branch: `can`
URL Publik: `https://khatmine.lustresense.me/`

---

## 1. Modernisasi Runtime Bun v1.4+
- **Monorepo Workspaces:** Penataan script root `package.json` untuk mengoperasikan Bun workspace (`dev:client`, `dev:api`, `build:client`, `test:api`, `test:domain`, `start`).
- **Unified Production Server:** `scripts/serve-web.ts` berjalan di runtime Bun pada port 4321 melayani aset Vite SPA dan reverse-proxy rute `/api/*` ke API server port 4000.
- **Service Systemd:** `khatmine-web.service` terkonfigurasi menggunakan binary Bun:
  `ExecStart=/home/user_06/.nvm/versions/node/v20.20.2/bin/bun run scripts/serve-web.ts`
- **Test Runner:** 
  - `bun run test:api`: 131 tes lulus (100% pass) dalam 40ms.
  - `bun run test:domain`: 50 tes lulus (100% pass) dalam 82ms.

---

## 2. Hasil Audit Visual Live Browser (Playwright Mobile 390x844)
Mandat Dalang `m20261112-053907-73dd` tuntas 4/4 task dengan bukti rekaman interaktif Playwright 26 detik (`khatmine_mobile_demo.mp4`):
1. **Dashboard:** Hero button Jadwal bergeometri outline pill 999px sejajar Lanjut Membaca. Padding bawah `calc(124px + safe-area)` mencegah tabrakan dock bottom nav.
2. **Quick Settings:** Kontras tombol Sedekah kolak `var(--text, #1E2B22)` outline pill tegas di atas latar krem; avatar drawer mengarah ke `/account`.
3. **Jadwal Salat:** Navigasi 3-segment `< Hari X dari 30 >` zero-wrap simetris dengan pembatas atas.
4. **Mushaf Reader:** String unicode escape bersih, nomor ayat single-ring rapi, AyahActionSheet dilengkapi icon SVG `volume-2`, `volume-x`, `share-2`.
5. **Arah Kiblat:** Tab toggle pill 999px Salat vs Kiblat, kompas interaktif rotasi arah Ka'bah, sensor gate kontras tinggi.

---

## 3. Status Dokumentasi dan Git
- Root `README.md` diperbarui mencakup arsitektur Monorepo Bun, Preact, Capacitor, hisab domain, dan perintah pengujian.
- Berkas README lokal ditambahkan di `apps/client/` dan `apps/api/`.
- Berkas `CHANGELOG.md` mencatat rilis pembaruan dokumentasi dan runtime Bun.
