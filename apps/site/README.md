# Khatmine Public Site

Website publik untuk `domain.com` (contoh hostname). Stack **Astro static output**. Kode ini tidak mengimpor Firebase, private app state, atau Quran datasets.

- `bun run dev:site` menjalankan Astro development server pada port 4322.
- `bun run build:site` menghasilkan `apps/site/dist/`.
- `bun run start:site` menyajikan build statis lewat Bun port 4322.
- `PUBLIC_APP_URL=https://app.domain.com` mengatur link keluar ke aplikasi.
- `PUBLIC_SITE_URL=https://domain.com` mengatur canonical URL.

## Acceptance status

Bootstrap site independen sudah dibuat. **Visual parity dengan landing lama belum diverifikasi**, dan konten/kontak masih placeholder. Jangan mengganti DNS atau publikasi production sebelum review konten, metadata, aksesibilitas, dan proof of build. App lama tetap berjalan terpisah.

Tidak ada authorization maupun user data di codebase website publik. Klik CTA adalah navigasi cross-origin; bukan berbagi session atau storage.
