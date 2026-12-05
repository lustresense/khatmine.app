# Khatmine Automation

Folder ini berisi tool pendukung untuk membuat dan merender template visual Khatmine secara otomatis. Fokusnya bukan aplikasi utama, melainkan renderer HTML/CSS + Puppeteer untuk menghasilkan output gambar dari teks dinamis.

## Gambaran Singkat

- Template visual 1080 x 1350 px.
- Dua tema utama: biru dan putih.
- Rendering otomatis lewat Puppeteer.
- Cocok untuk batch output quote, poster, atau konten sosial media.

## Isi Folder Utama

```text
template.html         # Versi template lama berbasis SVG
template-v2.html      # Versi template pure HTML/CSS
render.js             # Script render / test Puppeteer
customize-template.js # Script customisasi template
outputs/              # Hasil PNG yang dihasilkan
README-v2.md          # Dokumentasi versi template terbaru
SETUP.md              # Panduan setup dan workflow lebih rinci
```

## Alur Pakai

```bash
npm install
npm run test
```

Script test akan menjalankan renderer dan menyimpan hasil ke folder `outputs/`.

## Yang Bisa Diubah

- Teks dinamis / quote.
- Tema warna biru atau putih.
- Header, subtitle, dan footer campaign.
- Ukuran, font, dan styling di template HTML.

## Dokumentasi Tambahan

README ini hanya overview. Untuk penjelasan yang lebih detail tentang template v2, alur automation, dan setup production, baca [README-v2.md](README-v2.md) dan [SETUP.md](SETUP.md).

## License

MIT
