# khatmine.app

Repository ini berisi dua bagian utama:

- [khatmine/](khatmine/) = aplikasi utama Khatmine, sebuah web app untuk menyusun jadwal khatam Al-Qur'an.
- [khatmine-automation/](khatmine-automation/) = tool/template automation untuk rendering konten visual berbasis HTML dan Puppeteer.

README ini hanya memberi gambaran besar. Masing-masing folder punya README sendiri yang menjelaskan isi, alur kerja, dan detail teknis yang lebih lengkap.

## Struktur Tingkat Atas

```text
.
|-- khatmine/                # Aplikasi utama
`-- khatmine-automation/     # Renderer dan template automation
```

## Ringkasan Tiap Folder

### khatmine/

Aplikasi utama berbasis React + Vite untuk planner khatam. Di dalamnya ada komponen UI, context auth, data profil baca, utilitas kalender Hijriah, service API, dan konfigurasi deploy.

Lihat detail di [khatmine/README.md](khatmine/README.md).

### khatmine-automation/

Tool pendukung untuk membuat rendering template gambar/quote secara otomatis menggunakan HTML/CSS dan Puppeteer. Folder ini juga memuat versi template berbeda, script render, dan output hasil generasi.

Lihat detail di [khatmine-automation/README.md](khatmine-automation/README.md).

## Dokumen Rinci

- [khatmine/DEPLOY-CHECKLIST.md](khatmine/DEPLOY-CHECKLIST.md)
- [khatmine-automation/README-v2.md](khatmine-automation/README-v2.md)
- [khatmine-automation/SETUP.md](khatmine-automation/SETUP.md)

## Catatan

Target repo publik yang dimaksud adalah `khatmine.app`. Setelah README ini beres dan sudah dicek, baru lanjut ke proses push.
