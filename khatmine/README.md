# Khatmine

Web app utama untuk menyusun jadwal khatam Al-Qur'an. Fokusnya offline-first, ringan, dan bisa dipakai tanpa server untuk pemakaian dasar. Folder ini adalah aplikasi inti dari repo `khatmine.app`.

## Gambaran Singkat

- React + Vite sebagai stack utama.
- Menyimpan data lokal lewat browser storage.
- Mendukung sinkronisasi ke backend Apps Script jika diaktifkan.
- Memakai kalender Hijriah dan Masehi untuk pemilihan rentang khatam.
- Ada bilingual Indonesia/English, tema gelap/terang, onboarding tutorial, progress tracking, dan celebration screen.

## Isi Folder Utama

```text
api/                # Endpoint serverless, termasuk health check
public/             # Aset statis seperti logo dan file deploy
src/                # Source code aplikasi React
|-- components/     # UI utama dan step planner
|-- config/         # Konfigurasi Firebase
|-- context/        # Context auth
|-- data/           # Profil baca dan data statis
|-- hooks/          # Custom hooks
|-- i18n/           # Teks bilingual
|-- services/       # API client
`-- utils/          # Utilitas hijri/crypto
```

## Yang Ada Di Aplikasi

- `App.jsx` sebagai pengatur alur utama.
- Komponen step planner: konfigurasi, target, profil, dan hasil jadwal.
- Komponen pendukung seperti navbar, splash screen, progress bar, dialog konfirmasi, tutorial overlay, dan banner iklan.
- Utility untuk kalkulasi Hijriah dan helper storage/crypto.

## Cara Jalanin

```bash
npm install
npm run dev
```

Biasanya Vite jalan di port yang sudah diset di `vite.config.js`.

## Deploy dan Integrasi

- `vercel.json` mengatur deploy, header keamanan, rewrite SPA, dan endpoint kesehatan.
- Backend Apps Script dipakai untuk sinkronisasi jika environment yang dibutuhkan sudah diisi.
- File checklist deploy ada di [DEPLOY-CHECKLIST.md](DEPLOY-CHECKLIST.md).

## Dokumentasi Tambahan

README ini sengaja dibuat sebagai overview. Kalau butuh detail implementasi, struktur komponen, atau langkah deploy yang lebih lengkap, lanjut baca [DEPLOY-CHECKLIST.md](DEPLOY-CHECKLIST.md).

## License

MIT
