# Arsitektur & Rencana Migrasi: Crux (Rust) + Capacitor Multiplatform

**Proyek:** Khatmine (Mobile-first Quran & Azkar)  
**Dokumen:** Architecture & Migration Plan  
**Tanggal:** 2026-11-05  
**Penyusun:** Ujang (Orchestrator)  
**Pendekatan:** Parsing Optimize (Target eksplisit, modular, perubahan bertahap, zero breaking change)

---

## 1. Ringkasan Eksekutif & Visi Arsitektur

Target jangka panjang Khatmine adalah aplikasi multiplatform performan, hemat baterai, offline-first, dan konsisten di:
1. **Web** (Desktop & Mobile Browser via Astro.js + React)
2. **Android** (APK / Play Store via Capacitor + Rust Native Core)
3. **iOS** (IPA / App Store via Capacitor + Rust Native Core)

Untuk mewujudkannya tanpa menduplikasi logika bisnis di setiap platform, kita mengadopsi arsitektur **Crux (Red Badger)** yang memisahkan **Crux Core (Domain & State Machine di Rust)** dengan **UI Shell (Capacitor + React)**.

```
+---------------------------------------------------------------+
|                    UI SHELL (Capacitor + React 19)            |
|  - Web UI (Astro SSR/Static + React Islands)                  |
|  - iOS Container (@capacitor/ios)                             |
|  - Android Container (@capacitor/android)                     |
+-------------------------------+-------------------------------+
                                |  Event (Dispatch) / Effect Callback
                                v
+---------------------------------------------------------------+
|                   FFI / WASM BRIDGE LAYER                     |
|  - Web: WebAssembly (wasm-bindgen / wasm-pack)               |
|  - Mobile: Local Capacitor Plugin -> UniFFI (C ABI / JNI)     |
+-------------------------------+-------------------------------+
                                |  Pure Functional Call
                                v
+---------------------------------------------------------------+
|                   CRUX CORE (Rust Crate)                      |
|  - Khatam Calculation Engine                                  |
|  - Prayer Times (`adhan` crate + Kemenag Parameter)           |
|  - Quran Metadata & Search Index                              |
|  - Offline Sync Queue & Conflict Resolution                   |
+---------------------------------------------------------------+
```

---

## 2. Mengapa Crux (Rust) + Capacitor?

### A. Crux (Red Badger)
- **Shared Business Logic:** Ditulis sekali di Rust, dipakai identik di Web, Android, iOS.
- **Arsitektur Elm/MVI Murni:** State transition murni fungsional:
  `update(Event, &mut Model) -> Vec<Effect>`
  Tidak ada I/O tak terduga di dalam core. Semua side-effects (Network, Storage, Hardware Sensor) didelegasikan ke Shell melalui *Capabilities*.
- **Akurasi & Ketepatan Tinggi:** Perhitungan hisab salat (Subuh 20°, Isya 18°, koreksi ketinggian) dan algoritma alokasi khatam dijamin konsisten hingga level mikrodetik tanpa perbedaan runtime JavaScript engine (V8 vs JavaScriptCore vs Hermes).

### B. Capacitor (Ionic)
- **Reuse UI Modular:** Seluruh komponen React/TypeScript yang baru saja dimodularisasi (`FocusOverview`, `QuranPage`, `ReaderPage`, `PrayerPage`, `BottomTabBar`) dapat langsung dibungkus menjadi native app tanpa menulis ulang UI di Swift/Kotlin.
- **Akses Native API:** Plugin resmi Capacitor menyediakan akses langsung ke:
  - `@capacitor/preferences` (Storage offline)
  - `@capacitor/geolocation` (Lokasi akurat untuk salat & kiblat)
  - `@capacitor/local-notifications` (Pengingat waktu salat & sesi tilawah)
  - `@capacitor/motion` (Sensor kompas magnetometer nyata untuk Kiblat)

---

## 3. Desain Komponen Crux Core (`khatmine_core`)

Struktur crate Rust yang akan dibangun:

```
crates/
└── khatmine_core/
    ├── Cargo.toml
    └── src/
        ├── lib.rs                  # Entry point Crux App
        ├── app.rs                  # Model, Event, Effect definition
        ├── domain/
        │   ├── prayer/             # Integrasi crate `adhan` + preset Kemenag
        │   │   ├── mod.rs
        │   │   ├── calculator.rs
        │   │   └── qibla.rs
        │   ├── khatam/             # Algoritma pembagian halaman & profil baca
        │   │   ├── mod.rs
        │   │   └── scheduler.rs
        │   └── reader/             # State bookmark & navigasi 604 halaman
        │       ├── mod.rs
        │       └── bookmarks.rs
        └── capabilities/           # Platform effects (Storage, HTTP, Clock)
```

### Flow Kerja Crux:
1. **User Action di React:** User klik "Simpan penanda halaman 45".
2. **Dispatch Event:** React memanggil `bridge.dispatch({ type: 'BookmarkPage', page: 45 })`.
3. **Core Update (Rust):** `khatmine_core` memperbarui `Model`, menghasilkan `Effect::SaveStorage { key: 'bookmarks', data: '...' }`.
4. **Shell Response (Capacitor):** Capacitor menyimpan ke SQLite/Preferences lokal, lalu mengabari Core bahwa penyimpanan sukses.
5. **View Re-render:** React menerima model terbaru dan merender UI.

---

## 4. Roadmap Migrasi Bertahap (Zero Breaking Change)

### Fase 1: Modularisasi UI Web (STATUS: SELESAI / SEKARANG)
- Mengubah prototype HTML monolitik menjadi komponen React modular di Astro.js.
- Verifikasi build sukses di WSL (`astro build`).
- Routing bersih: `/dashboard`, `/schedule`, `/quran`, `/reader`, `/prayer`, `/account`, `/store`.

### Fase 2: Integrasi Capacitor Shell (Web-first Mobile Container)
1. Pasang `@capacitor/core` dan `@capacitor/cli` ke project Astro.
2. Konfigurasi `capacitor.config.ts`:
   - `appId`: `me.lustresense.khatmine`
   - `appName`: `Khatmine`
   - `webDir`: `dist/client`
3. Tambahkan platform target:
   `npx cap add android`
   `npx cap add ios`
4. Uji coba packaging container di device/emulator dengan UI React yang ada.

### Fase 3: Pembangunan `khatmine_core` (Crux Rust) & WASM
1. Inisialisasi crate Rust `crates/khatmine_core`.
2. Porting kalkulasi doa & jadwal salat menggunakan Rust crate `adhan` (Fajr 20°, Isha 18°).
3. Porting scheduler khatam (`scheduleBuilder.ts` -> `scheduler.rs`).
4. Compile ke WebAssembly (`wasm-pack build --target web`).
5. Pasang hook di React: `useCruxCore()` yang secara transparan menggantikan kalkulasi JS lokal di browser.

### Fase 4: Native FFI Bridge untuk Mobile (UniFFI)
1. Pasang `uniffi` di crate Rust untuk men-generate binding C / Kotlin / Swift.
2. Buat local Capacitor plugin (`packages/capacitor-khatmine-core`).
3. Pada Android/iOS, event diproses langsung di native thread via static library Rust, bypass WebAssembly browser overhead.

---

## 5. Keamanan & Kebersihan Dependensi

- **Isolasi Repository:** Crate Rust disimpan dalam workspace `/home/user_06/projects/khatmine-astrojs/khatmine-astrojs/crates/` agar rapi dan terkelola bersama Git repo utama.
- **Build Reproducible:** Gunakan toolchain Rust stable (`rustup`) dan Node v20 LTS di WSL.
- **Fallback Tolerant:** Jika WebAssembly atau native binary belum ter-load, React UI tetap memiliki fallback kalkulasi ringan sehingga aplikasi tidak pernah blank/crash.
