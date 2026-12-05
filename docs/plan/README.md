# Tata Kelola & Standar Dokumen Rencana (docs/plan)
**Proyek:** Khatmine  
**Lokasi:** `/home/user_06/projects/khatmine/docs/plan/`  
**Otoritas:** Owner (PO) menentukan visi & instruksi; Ujang (PM/Orchestrator) menyusun rincian teknis, optik, dan eksekusi.

Dokumen ini adalah panduan standar baku untuk setiap perancangan di Khatmine, membedakan secara tegas antara alur **Revisi (Feedback/Polish/Fix)** dan alur **Fitur Baru (New Feature/Architecture)**.

---

## 1. Alur & Standar Dokumen REVISI (UI/UX Feedback, Polish, Fix)

Gunakan format ini saat Owner memberikan koreksi visual, screenshot komparasi, keluhan UX, atau penyesuaian fungsional pada fitur yang sudah ada.

### Konvensi Penamaan Berkas
`YYYY-MM-DD-revisi-<topik-spesifik>.md`  
*Contoh:* `2026-11-10-revisi-ui-mobile.md`

### Siklus Status (Lifecycle)
1. `DITAMPUNG (HOLD)`: Sedang mengumpulkan masukan dari Owner. Tidak ada eksekusi kode liar sebelum daftar revisi ditutup.
2. `DISETUJUI`: Rincian teknis dan optik telah disetujui Owner.
3. `IMPLEMENTASI`: Sedang dikerjakan langsung pada source WSL (atau didelegasikan ke worker bila modular).
4. `DIVERIFIKASI`: Hasil uji lokal / build / runtime tuntas, siap dilaporkan ke `docs/report/`.
5. `DITERIMA`: Disahkan oleh Owner.

### Struktur Wajib Dokumen Revisi
1. **Header & Metadata:** Tanggal, status, lingkup host/path, dan target rilis.
2. **Filosofi & Batasan Desain:** Aturan tegas anti-slop AI, prinsip optical parity, dan batasan ergonomis (misal: touch target minimal 44px, safe area iOS Safari).
3. **Setiap Item Revisi Wajib Memuat:**
   - **Rujukan Bukti:** Path screenshot (`~/.hermes/cache/images/...`), caption, halaman/rute terdampak.
   - **Analisis Masalah Optik & Teknis:** Mengapa tampilan sekarang keliru, kaku, atau terasa slop AI; akar masalah di kode/CSS.
   - **Spesifikasi Teknis:** Selectors spesifik, manipulasi DOM, state management, media queries, dan property CSS presisi.
   - **Rasionalitas Optik:** Keseimbangan bobot visual, bentuk geometri (pill vs rect), ketebalan stroke, hierarki warna, dan transisi.
4. **Quality Gates / Checklist Verifikasi:** Kriteria lulus eksplisit yang harus diuji di browser/device nyata sebelum dianggap tuntas.

---

## 2. Alur & Standar Dokumen FITUR BARU / PLAN BESAR (Feature, Spec, Architecture)

Gunakan format ini saat membangun modul baru dari nol, integrasi API eksternal, perubahan struktur database, atau rekayasa arsitektur besar.

### Konvensi Penamaan Berkas
`YYYY-MM-DD-plan-<nama-fitur>.md`  
*Contoh:* `2026-11-15-plan-audio-murottal-streaming.md`

### Siklus Status (Lifecycle)
1. `DRAFT`: Rancangan awal dari Ujang berdasarkan arahan Owner.
2. `REVIEW OWNER`: Pengujian trade-off, risiko dependensi, dan estimasi beban kerja.
3. `APPROVED`: Disetujui untuk dipecah ke milestone teknis.
4. `IN_PROGRESS`: Milestone pengerjaan aktif.
5. `COMPLETED`: Fitur terpasang, teruji end-to-end, dan terdokumentasi di `CHANGELOG.md`.

### Struktur Wajib Dokumen Fitur Baru
1. **Ringkasan Eksekutif & Latar Belakang:** Apa tujuannya, untuk siapa, dan nilai tambah bagi pengguna akhir Khatmine.
2. **Spesifikasi Fungsional (User Journey):** Langkah demi langkah interaksi pengguna dari titik masuk hingga hasil akhir.
3. **Arsitektur Teknis & Skema Data:**
   - Skema database (PostgreSQL / SQLite / local storage schema).
   - Kontrak API / RPC (endpoint, method, request/response schema, error handling).
   - State management frontend & sinkronisasi offline-first.
4. **Desain Visual & Komponen UI:** Mockup struktural, token warna, typography, dan status komponen (default, hover, active, disabled, empty, error).
5. **Rencana Rollback & Keamanan:** Prosedur darurat bila terjadi kegagalan runtime (zero data loss, backward compatibility).
6. **Milestone & Rencana Eksekusi:** Pembagian domain kerja (backend, frontend, QA) dan acceptance tests.

---

## 3. Hubungan `docs/plan/` dengan Dokumen Lain

- **`docs/plan/` (Rencana & Kontrak):** Snapshot bertanggal dari apa yang *akan* dan *sedang* dikerjakan. Setiap kali ada sesi revisi baru, buat file baru bertanggal; jangan menumpuk riwayat revisi masa lalu dalam satu file tak bertanggal.
- **`docs/report/` (Laporan & Bukti Eksekusi):** Berisi hasil eksekusi setelah pekerjaan tuntas (output build, screenshot verifikasi, diff commit, log pengujian).
- **`~/.hermes/project-notes/NOW/khatmine.md` (Status Operasional):** Snapshot in-place satu berkas yang selalu menunjuk file plan aktif di `docs/plan/`.
- **`CHANGELOG.md` (Riwayat Rilis):** Log kumulatif versioning kode (`0.0.x`) setelah fitur atau revisi resmi dirilis.
