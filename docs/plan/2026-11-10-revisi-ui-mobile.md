# Spesifikasi & Rencana Teknis Revisi UI/UX Mobile Khatmine
**Tanggal:** 2026-11-10
**Status:** IMPLEMENTASI (Owner membuka HOLD; 13 item menjadi mandat).
**Lingkup Host:** WSL user_06@10.252.173.211 (/home/user_06/projects/khatmine)
**Fokus Desain:** Anti-Slop AI, Optical Balance, Immersive Tilawah Dynamics, Responsivitas Mobile Screen (360px–430px), Sensor-Driven Qibla & AR.

---

## 1. Filosofi & Batasan Desain (Anti-Slop AI)
1. **Bukan Generic Tailwind/AI Template:** Menghindari sudut rounded 12px/13px/16px seragam pada tombol dan segmented toggle, border 2px tebal yang kaku, serta lingkaran konsentris bertumpuk (target-like / badge ganda) yang menjadi ciri khas slop AI.
2. **Optical Parity & Hierarchy:** 
   - Tombol utama dan tombol pendamping harus memiliki tinggi, bentuk dasar, dan ritme padding yang seimbang secara visual (optical parity).
   - Perbedaan peran (primer vs sekunder) ditegaskan lewat **surface treatment** (solid fill vs subtle hairline stroke), bukan melalui ketiadaan container yang membuat tombol sekunder tenggelam seperti teks biasa.
3. **Immersive & Sensor-First:** 
   - Saat pengguna berinteraksi dengan mushaf Al-Qur'an, antarmuka sistem harus menyingkir (dissolve) demi fokus mata.
   - Saat mencari Arah Kiblat, aplikasi wajib mengandalkan sensor fisik perangkat (GPS akurat + Magnetometer/Gyroscope), bukan dropdown kota manual statis.

---

## 2. Rincian Teknis & Evaluasi Optik

### Item 1: Floating Navbar Dock & Penghapusan Footer Blocker
- **Rujukan Bukti Visual:** Screenshot `img_39e10002d0be.jpg` (halaman `/prayer`).
- **Masalah Visual & Optik:**
  - Di bawah pill navbar terdapat bidang horizontal hitam/gelap solid yang membentang dari kiri ke kanan (edge-to-edge) hingga dasar layar.
  - Bidang ini menabrak dan memotong separuh card "Pengingat lokal" secara kasar.
  - Akibatnya, tercipta ilusi visual "dua tumpukan bertabrakan" (pil navbar menempel di atas balok footer solid), menghilangkan kesan melayang (*floating*) dan mematikan efek *glassmorphism*.
- **Akar Masalah Teknis:**
  - Adanya kontainer wrapper atau latar background solid yang terpasang di bawah dock atau pada safe-area inset viewport bawah.
  - Opasitas dock pada dark mode (`rgba(29, 44, 35, 0.79)`) terlalu pekat sehingga saat menumpuk di atas elemen lain tampak seperti blok masif.
- **Solusi & Spesifikasi Implementasi:**
  1. **Hapus Footer Blocker:** Bersihkan segala elemen kontainer atau background solid di belakang dock. Area di bawah dock harus sepenuhnya tembus pandang (*transparent passthrough*), memperlihatkan kelanjutan konten halaman yang mengalir di bawahnya.
  2. **Refined Floating Pill (`.bottom-nav`):**
     - Bentuk: Pure pill capsule (`border-radius: 999px`).
     - Posisi: `position: fixed; left: 50%; transform: translateX(-50%); bottom: calc(16px + env(safe-area-inset-bottom, 0px)); width: min(calc(100vw - 32px), 440px);`.
     - Permukaan Glassmorphism: Background diturunkan ke `rgba(20, 31, 24, 0.62)` (Dark Mode) atau `rgba(251, 252, 241, 0.72)` (Light Mode) dengan `-webkit-backdrop-filter: blur(28px) saturate(160%); backdrop-filter: blur(28px) saturate(160%);`.
     - Border & Elevasi: Hairline stroke `1px solid rgba(255, 255, 255, 0.12)`, shadow lembut `0 12px 36px rgba(0, 0, 0, 0.35)`.
     - Safe Area: Konten `.app-shell` diberi `padding-bottom: calc(110px + env(safe-area-inset-bottom, 0px))` sehingga konten terbawah dapat di-scroll tuntas melewati dock tanpa terpotong paksa.

---

### Item 2: Evaluasi Rounded Elemen & Penyelarasan Tombol Hero (Anti-Slop)
- **Rujukan Bukti Visual:** Screenshot `img_cfb0de6278a7.jpg` (halaman `/dashboard`).
- **Masalah Visual & Optik:**
  - Tombol aksi utama "Lanjut membaca" menggunakan rounded-rect 13px kaku.
  - Tombol pendamping "Jadwal" berupa tombol teks polos tanpa kontur/kontainer, sehingga terjadi asimetri visual: tombol kiri terasa sangat berat dan kotak, tombol kanan terasa seperti link mengambang yang terabaikan.
  - Sudut rounded 13px pada kartu hero dan tombol menciptakan estetika generik.
- **Solusi & Spesifikasi Implementasi:**
  1. **Bentuk Pil Utuh (Pill Geometry):**
     - Ubah tombol hero menjadi bentuk kapsul/pil sejati (`border-radius: 999px`).
     - Padding proporsional: `padding: 10px 20px; min-height: 44px;` (standar ergonomis Apple HIG / touch target).
  2. **Harmonisasi Stroke & Hierarki (Filled vs Outline):**
     - **Tombol Primer ("Lanjut membaca"):** 
       - Background solid aksen: `var(--pd-accent)` (sage olive cerah `#B9D98E`).
       - Teks & Ikon: Kontras gelap `#17251B`, tebal (`font-weight: 700`).
       - Border: `none`.
     - **Tombol Sekunder ("Jadwal"):**
       - Background: `transparent`.
       - Kontainer: Bentuk pil identik (`border-radius: 999px`), min-height 44px.
       - Stroke: **Hairline stroke tipis 1px** (`border: 1px solid rgba(255, 255, 255, 0.28)` pada dark mode, tidak tebal/slop 2px).
       - Teks & Ikon: `var(--pd-text)` (`#EEF2DC`), `font-weight: 600`.
     - **Hasil Optik:** Kedua tombol sejajar rapi secara horizontal, memiliki bobot geometris setara, namun hierarki tindakan tetap tegas (primer terisi, sekunder bergaris halus).

---

### Item 3: Responsivitas Navigasi Jadwal Harian (Schedule Pagination)
- **Rujukan Bukti Visual:** Screenshot `img_eb0fdc912f4e.jpg` (halaman `/schedule`).
- **Masalah Visual & Optik:**
  - Pada layar ponsel standar (<390px), baris navigasi hari terbelah (*layout breakage*): tombol `< Sebelumnya` dan `Hari ini` berada di baris atas, sedangkan tombol `Berikutnya >` turun ke baris bawah sendirian.
  - Teks `"Sebelumnya"` dan `"Berikutnya"` terlalu panjang untuk kontrol pagination mobile.
- **Solusi & Spesifikasi Implementasi:**
  1. **Minimalist 3-Segment Control (Zero Wrap Guarantee):**
     - Tata letak inline `display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%;`.
     - **Sisi Kiri:** Tombol panah kiri mandiri (`<`, ikon `chev-left`), square-pill `width: 44px; height: 44px; border-radius: 999px;`.
     - **Sisi Tengah:** Tombol pemilih hari ringkas berbentuk pil / indikator `...` yang membuka kalender jadwal penuh.
     - **Sisi Kanan:** Tombol panah kanan mandiri (`>`, ikon `chev-right`), `width: 44px; height: 44px; border-radius: 999px;`.
  2. **Optik:** Tanpa teks panjang yang memicu pemecahan baris di layar selebar 320px sekalipun. Navigasi tetap kokoh satu baris horizontal.

---

### Item 4: Tipografi Mushaf & Single-Ring Ayah Marker
- **Rujukan Bukti Visual:** Screenshot `img_49136a137767.jpg` (halaman `/reader`).
- **Masalah Visual & Optik:**
  - **Ukuran Ayat:** Teks Arab Utsmani saat ini terasa terlalu kecil (`clamp(24px, 4.5vw, 32px)` tereduksi) pada layar smartphone, mengurangi kenyamanan membaca panjang (tilawah).
  - **Penanda Nomor Ayat:** Terdapat **dua lingkaran konsentris** (lingkaran dalam dan lingkaran luar) yang bertumpuk canggung seperti target panah atau lencana AI slop.
- **Akar Masalah Teknis Double-Ring:**
  - Terjadi tabrakan antara glyph Unicode/font Arab (karakter `\u06DD` *Arabic End of Ayah* yang sudah membawa ornamen lingkaran bawaan font) dengan styling CSS `.ayah-number` yang menambahkan `border: 1px solid ...; border-radius: 50%`.
- **Solusi & Spesifikasi Implementasi:**
  1. **Perbesar Skala Font Ayat Arab:**
     - Skala dasar dinaikkan menjadi `clamp(28px, 6.2vw, 36px)` (skala 100%).
     - Pilihan skala (A-, A, A+) ditingkatkan ke rasio: 95% (26.6px), 105% (29.4px), 120% (33.6px).
     - Pertahankan line-height lega `2.45` dengan `text-align: justify; word-spacing: 2px;`.
  2. **Single Clean Ring (Satu Lingkaran Murni):**
     - Hilangkan lingkaran duplikat: gunakan angka Arab murni (`toArabicNumerals(ayah.verse)`) tanpa menyisipkan glyph ornament `\u06DD`, lalu bungkus dalam badge CSS `.ayah-number` lingkaran tunggal (`border: 1.5px solid var(--accent); border-radius: 50%; width: 28px; height: 28px; display: inline-grid; place-items: center;`).
     - Hasil: Satu lingkaran tegas dan bersih dengan angka Arab tepat di titik tengah optik, bebas dari ornamen ganda.

---

### Item 5: Scroll Dynamics Imersif pada Mushaf Reader (Auto-Hide & Header Dissolve)
- **Rujukan Bukti Visual:** Screenshot `img_49136a137767.jpg`.
- **Kebutuhan Perilaku Pengguna (UX Behavior):**
  - **Scroll ke Bawah (Reading Flow):**
    - Navbar atas dan navbar bawah otomatis bergeser keluar layar / menghilang.
    - Judul "Al-Qur'an" dan status "Juz X" melakukan transisi **dissolve (`opacity: 0, scale: 0.96`)**.
    - Yang **tetap bertahan hanya satu elemen**: tombol Quick Settings di pojok kanan atas layar (floating minimal HUD).
  - **Scroll ke Atas (Reveal Flow):**
    - Seluruh navbar atas (judul, juz, katalog kembali, menu) dan dock navbar bawah muncul kembali secara halus (*smooth slide-in*).
- **Spesifikasi Teknis Implementasi:**
  1. **Scroll Listener Hook (`useScrollDirection`):**
     - Event listener pasif pada container scroll / window dengan debounce RAF (*requestAnimationFrame*), threshold delta `|deltaY| > 8px`.
  2. **Class & State Management:**
     - `.reader-heading.is-hidden .reader-heading-left`: `opacity: 0; pointer-events: none; transform: translateY(-8px); transition: opacity 0.24s ease, transform 0.24s ease;`.
     - `.reader-heading.is-hidden .btn-menu`: `opacity: 0; pointer-events: none;`.
     - `.reader-head-actions .btn-settings`: tetap aktif dan melayang di pojok kanan atas (`position: fixed; top: 16px; right: 16px; z-index: 50;`).
     - `.bottom-nav.is-hidden`: `transform: translate(-50%, calc(100% + 30px)); opacity: 0;`.

---

### Item 6: Arah Kiblat — Penghapusan Toggle Lokasi, Pill Segmented Toggle, Sensor Gate, & Evaluasi Camera AR (Google Qibla Finder)
- **Rujukan Bukti Visual:** Screenshot `img_82deb3a65a67.jpg` (halaman `/prayer` tab Arah Kiblat).
- **Masalah Visual & Fungsional Saat Ini:**
  1. **Toggle Lokasi yang Salah Tempat:** Saat tab `"Arah kiblat"` aktif, header masih menampilkan dropdown kota manual (`"Arah kiblat Surabaya v"`) dan tombol `"Ubah lokasi"` di bawah kompas. Padahal arah kiblat seharusnya berbasis sensor GPS & kompas real-time, bukan pilih kota manual.
  2. **Segmented Toggle Slop (`Jadwal salat` | `Arah kiblat`):** Kontainer `.prayer-toggle` saat ini memakai `border-radius: 16px` dan tombol di dalamnya `border-radius: 12px` (kotak tumpul tanggung ala AI slop).
  3. **Bug Fatal Kompas Mati:** Di kode `PrayerPage.tsx`, fungsi `enableCompass()` dari `useCompass` dideklarasikan tapi **tidak pernah dipanggil sama sekali**, sehingga kompas terjebak permanen di `"Mode simulasi"` (`295°`). Selain itu, di iOS Safari (iPhone), `DeviceOrientationEvent.requestPermission()` wajib dipicu dari *user gesture* (klik tombol).
- **Solusi & Spesifikasi Implementasi:**
  1. **Hapus Toggle Lokasi pada Tab Arah Kiblat:**
     - Saat `qiblaView === "qibla"`, judul header murni menampilkan `<h1>Arah kiblat</h1>` tanpa tombol dropdown kota (`Surabaya v`).
     - Dropdown kota hanya muncul saat `qiblaView === "times"` (`Jadwal salat Surabaya v`).
  2. **Pill Geometry pada `.prayer-toggle`:**
     - Kontainer `.prayer-toggle`: `border-radius: 999px; padding: 4px;`.
     - Tombol di dalam `.prayer-toggle button`: `border-radius: 999px; padding: 10px 18px;`.
  3. **Wajib Sensor Gate (Gyro/Magnetometer + GPS Lokasi):**
     - Begitu membuka tab Arah Kiblat, pengguna harus mengaktifkan sensor kompas (gyro/magnetometer) dan GPS (`navigator.geolocation.getCurrentPosition`) melalui tombol aksi eksplisit `"Aktifkan Kompas & Lokasi"` (agar lolos syarat izin `DeviceOrientationEvent.requestPermission()` di Safari iOS).
     - Koordinat lintang/bujur diambil langsung dari GPS presisi untuk menghitung sudut Ka'bah (`21.4224779° N, 39.8251832° E`) menggunakan rumus *Great-Circle Bearing* (Haversine / Spherical Azimuth).
  4. **Hapus Tombol "Ubah lokasi" di Bawah Kartu Kiblat:**
     - Hapus tombol `<button>Ubah lokasi</button>` dari tampilan tab Kiblat agar seluruh perhitungan murni memakai GPS perangkat.
  5. **Arsitektur Teknologi ala Google Qibla Finder & Fallback Tanpa Gyro:**
     - **Fakta Teknis Sensor:** Baik **Kamera AR** maupun **Kompas 2D Putar** sama-sama membutuhkan sensor orientasi/magnetometer (`DeviceOrientation`). Kamera saja tanpa sensor tidak dapat mendeteksi arah mata angin.
     - **Mode Utama (Perangkat dengan Gyro + GPS):** [Menunggu konfirmasi Owner: Kamera AR sebagai utama + 2D Gyro fallback/opsi, ATAU 2D Gyro sebagai utama + Kamera AR opsi].
       - Menggunakan `Geolocation API` + `DeviceOrientation API` (`webkitCompassHeading` / `deviceorientationabsolute`) + `MediaDevices.getUserMedia({ video: { facingMode: "environment" } })` untuk HUD garis/panah AR menuju Ka'bah dengan lock indicator saat deviasi `<= ±3°`.
     - **Fallback HP Tanpa Gyro (`status === "unavailable"` / `"denied"`):**
       - Gunakan koordinat **GPS lokasi saja** untuk menghitung sudut azimuth Ka'bah yang akurat.
       - Tampilkan piringan arah statis terhadap Utara (`N 0°` -> bearing Ka'bah, misal `295°`) dengan keterangan jelas bahwa perangkat tidak mendukung sensor kompas/gyro aktif (bukan mode simulasi palsu).

---

### Item 7: Perbaikan CSS `/account` (Profil & Pengaturan) + Kelengkapan Pengaturan Global
- **Rujukan Bukti Visual:** Screenshot `img_3bc7bc3a9be6.jpg` (dark mode) & `img_2e0258426471.jpg` (light mode).
- **Akar Masalah Teknis CSS Rusak:**
  1. **Class Mismatch pada `SegmentedControl.tsx`:** Komponen merender `className="seg"`, sedangkan `tokens.css` hanya mendefinisikan `.segmented` (plus aturan media query & dark/light tokens). Akibatnya toggle `Otomatis | Terang | Gelap` dan `ID | EN` jatuh ke default UA stylesheet browser (kotak abu-abu/border hitam kasar + outline kotak tajam pada tombol aktif).
  2. **Class Mismatch pada `Button.tsx`:** `AccountPage.tsx` memanggil `<Button variant="ink">` (`className="btn ink"`), padahal `tokens.css` mendefinisikan `.btn.dark`, ditambah inline `style={{ border: "none" }}` yang membuat tombol `"Mulai ulang rencana"` dan `"Masuk dengan Google"` terlihat patah/tanpa kontainer tombol yang layak.
  3. **Pengabaian Sistem `.profile-*`:** `AccountPage.tsx` memakai inline styles manual ketimbang class `.profile-page`, `.profile-stack`, `.profile-card`, `.profile-setting`, `.profile-link` yang sudah tersedia di `tokens.css`.
- **Solusi Teknis & Optik:**
  1. **Samakan Token & Class CSS:**
     - Ubah `SegmentedControl.tsx` (atau alias di CSS `.seg, .segmented`) memakai class `.segmented` dengan bentuk pil (`border-radius: 999px`) untuk wrapper dan item aktif (`var(--bg-panel)` dengan shadow halus, bebas border UA).
     - Samakan `Button.tsx` (`variant="ink"` -> `.btn.dark`) dan gunakan bentuk pil (`border-radius: 999px`) agar konsisten anti-slop di seluruh app.
     - Migrasikan layout `AccountPage.tsx` ke sistem `.profile-page` / `.profile-stack` / `.profile-card` / `.profile-setting` (responsif penuh tanpa ruang kosong di sisi kanan).
  2. **Perluas Menjadi Halaman Pengaturan Global Lengkap:**
     - **Profil:** Avatar inisial + input Nama Panggilan.
     - **Tampilan & Bahasa:** Tema (`Otomatis / Terang / Gelap` + info jam Duha-Magrib kota aktif) & Bahasa (`ID / EN`).
     - **Preferensi Mushaf (Global Reader Defaults):** Ukuran teks Arab default (`A- / A / A+`), Terjemahan (on/off), Latin (on/off) — terhubung ke `khatmine-reader-display` agar sinkron dengan `ReaderPage.tsx`.
     - **Salat & Pengingat (Global Prayer Defaults):** Kota default untuk jadwal salat, toggle pengingat salat lokal, dan jeda pengingat (`0 / 5 / 10 / 15 mnt`).
     - **Rencana Khatam & Data Lokal:** Ringkasan progres aktif + tombol `Mulai ulang rencana`.
     - **Sinkronisasi Cloud:** Status Guest / Google Sign-In, `Sinkronkan sekarang`, dan `Keluar`.
     - **Dukungan & Info:** Tautan `"Sedekah kolak"` (`https://trakteer.id/khatmine/tip`), TikTok (`@khatmine.app`), Instagram (`@khatmine.app`), dan keterangan versi aplikasi.

---

### Item 8: QuickSettingsDrawer (Sidebar) — Tambah Tombol "Sedekah kolak" (Support)
- **Lokasi:** `apps/client/src/app/QuickSettingsDrawer.tsx` & `apps/client/src/app/quick-settings.css`.
- **Data Sumber Terverifikasi di Repo:** URL Trakteer resmi ditemukan di riwayat repo (`AccountPage.tsx` sebelum migrasi v7.2): `https://trakteer.id/khatmine/tip` (bersama `translations.ts`: `supportBtn`).
- **Solusi Teknis & Optik:**
  - Di dalam `.quick-settings-footer`, tepat **di atas** tombol `"Pengaturan lebih lanjut"`, tambahkan tautan `<a>` bergaya tombol pil/kapsul halus bertuliskan **"Sedekah kolak"** (EN: `"Buy us a kolak"`) dengan ikon `coffee` menuju `https://trakteer.id/khatmine/tip` (`target="_blank" rel="noopener noreferrer"`).
  - **Hierarki Optik:** Tombol `"Sedekah kolak"` memakai gaya sekunder outline hairline (`border: 1px solid var(--border-strong)`, background transparan/soft, `border-radius: 999px`), sedangkan `"Pengaturan lebih lanjut"` tetap menjadi CTA solid gelap (`var(--ink)`, `border-radius: 999px`) di bawahnya.

---

### Item 9: Pengaturan Jadwal Salat (Parity Penuh Azkar REA) & Kalender Hijriah KHGT Muhammadiyah
- **Sumber Acuan:**
  1. REA APK Azkar (`com.oqbaa.azkarapp.apk` -> `settings_prayer_times.xml`, `settings_prayer_times_calc.xml`, `settings_prayers.xml`, `activity_prayer_notification.xml`, `settings_date.xml`).
  2. KHGT Muhammadiyah (`https://khgt.muhammadiyah.or.id`, `hijriyah_khgt` MIT `khgtDateArray`).
- **Keputusan Produk Owner:**
  - **Kalender Hijriah:** Wajib mengikuti **KHGT Muhammadiyah** (satu hari satu tanggal global, metode hisab hakiki kontemporer Majelis Tarjih & Tajdid PP Muhammadiyah). Implementasi disarankan berbasis **offline lookup table (`khgtDateArray` / sync parser dari `khgt.muhammadiyah.or.id/calendar-download`)** + opsi manual day stepper (`-2` s/d `+2` hari) & format tanggal (`settings_date.xml`), karena situs resmi KHGT tidak menyediakan REST API publik (hanya SSR & download halaman).
  - **Seluruh Pengaturan Jadwal Salat Lainnya (Ikuti Azkar Plek):**
    1. **Lokasi Otomatis:** Switch `Automatic Setting by Location` (GPS real-time saat aktif, fallback kota pilihan).
    2. **Calculation Method (`adhan`):** Dropdown 24+ metode kalkulasi (`Kemenag RI`, `Umm Al-Qura`, `MWL`, `ISNA`, `Egyptian`, `Karachi`, `UOIF`, `London Unified`, `Custom Angles 18 - 16.5`, `JAKIM Malaysia`, `MUIS Singapura`, `Qatar`, `Kuwait`, `Diyanet Turkey`, `Jordan`, `Morocco`, `Tunisia`, `Iran`, `Moonsighting`, dll).
    3. **Asr Prayer Calculation (Madhab):** Pilihan `Shafi` (default, setara Maliki/Hanbali) vs `Hanafi`.
    4. **Manual Adjustment Per-Salat:** Stepper koreksi menit manual terpisah untuk 6 waktu (`Fajr`, `Sunrise`, `Dhuhr`, `Asr`, `Maghrib`, `Isha`) + tombol `Reset` kembali ke default lokasi/metode.
    5. **Notifikasi Per-Salat (Independen per waktu):**
       - Mode per waktu salat: `Disable`, `Silent`, `Athan`, `Full Athan`, `Beep`.
       - Pilihan suara azan: hanya rekaman dengan izin terbukti; file Azkar dilarang.
       - Toggle `Before The Athan` + stepper `Minutes` pengingat sebelum azan.
       - Tombol `Send Test Notice` (uji notifikasi dengan jeda 5 detik).
  - **Integrasi Kontrak:** Hubungkan ke `packages/contracts/src/prayer-preferences.ts` (`method`, `madhab`, `adjustments`, `notifications`) dan refactor `packages/domain/src/prayer/calculate.ts` agar tidak lagi hardcode Kemenag RI tunggal, serta tampilkan UI pengaturannya di `/prayer` dan `/account`.

---

---

### Kebijakan Provenance & Sumber Data Halal (Strict Clean Upstream — Zero Scraped Assets)

**KOREKSI:** Klaim lisensi di bawah belum diverifikasi per aset. Semua sumber hanya kandidat, bukan izin penggunaan. Wajib bukti hak dan atribusi tiap teks, terjemahan, font dan rekaman sebelum dipakai. Tidak memakai hasil ekstraksi Azkar atau folder khatmine-datascrapping.
- **Larangan Mutlak:** Dilarang menggunakan file/database/font/audio hasil ekstraksi/decompile APK Azkar (`com.oqbaa.azkarapp.apk`: `muyassar.db`, `quran.realm`, `res/raw/*.json`, `athan0..3.m4a`, `QuranFont.otf`) maupun direktori hasil scraping (`khatmine-data` / `khatmine-datascrapping`).
- **Prinsip Adopsi:** Yang dicontek dari Azkar murni **arsitektur UX, alur fitur, dan komponen UI**. Seluruh data memakai sumber berlisensi terbuka/resmi (Halal & Legal):
  1. **Al-Qur'an, Terjemahan, Footnotes, & Tafsir:** API resmi **Quran.com v4 (`https://api.quran.com/api/v4`)** & **QuranEnc (`https://quranenc.com/api/v1`)** (lisensi terbuka atribusi / CC0 untuk terjemahan & Tafsir Al-Muyassar / Kemenag RI) serta **Tanzil.net (CC BY 3.0)**.
  2. **Tipografi & Font Mushaf:** Font resmi **KFGQPC (`https://fonts.qurancomplex.gov.sa/` — `KFGQPC Uthmanic Script HAFS` / `UthmanTN`)** dan **Amiri Quran (SIL Open Font License 1.1)**.
  3. **Audio Murottal & Azan:** Streaming publik resmi **EveryAyah.com**, **MP3Quran.net API v3**, atau **Islamic Network CDN (`api.alquran.cloud`)**; audio azan & notifikasi dari **Wikimedia Commons / Freesound (CC0 Public Domain)** dan synthesizer **Web Audio API** (untuk mode `Beep`).
  4. **Dzikir Bada Salat, Pagi-Petang, & Doa Ramadan:** Matan **Hisnul Muslim** (Public Domain) melalui dataset open-source berlisensi **MIT** (misal `fitrahive/dua-dhikr` atau kurasi mandiri ber-rujukan hadits Bukhari/Muslim sahih).
  5. **Engine Salat, Qiyamul Lail, & Kalender Hijriah:** Paket npm resmi **`adhan` (MIT License)** (`CalculationMethod`, `SunnahTimes`) dan **`hijriyah-khgt` (MIT License)** / tabel resmi KHGT Majelis Tarjih PP Muhammadiyah.

---

### Item 10: Mushaf Reader & Indeks Al-Qur'an Lanjutan (Parity UX Azkar dengan Data Halal)
- **Akar Celah di Khatmine Saat Ini:**
  - Tap ayat di `/reader` hanya mengubah state `selectedAyah` untuk menampilkan arti di bawah halaman; belum ada action sheet per-ayat.
  - Tambah penanda (bookmark) di `/quran` masih memakai `window.prompt()` bawaan browser.
  - Pindah halaman hanya berupa input angka `1–604` tanpa indeks Surah/Juz/Hizb atau pencarian kata kunci.
  - Kertas mushaf belum memiliki opsi warna latar ramah mata (sepia/krem) dan pilihan font.
- **Spesifikasi Teknis & Optik:**
  1. **Bottom Sheet Interaksi per Ayat (`AyahActionSheet`):**
     - Tap ayat membuka bottom sheet bergaya pill/glassmorphism berisi:
       - **Tafsir & Footnotes:** Menampilkan catatan kaki terjemahan & Tafsir ringkas (sumber resmi API Quran.com v4 / QuranEnc).
       - **Audio Player Ayat/Surah:** Pemutar murottal per-ayat dengan pilihan Qari resmi (EveryAyah / MP3Quran API) + mode *Repeat Ayah* untuk hafalan/murajaah.
       - **Share Ayat as Image:** Render kartu ayat Utsmani + terjemahan di atas kanvas HTML5/SVG bergaya editorial Khatmine (bebas terpotong screenshot) siap unduh/bagikan.
       - **Bookmark Ayat Spesifik:** Simpan penanda tepat di `surah:ayah` terakhir dibaca, bukan sekadar nomor halaman.
  2. **Indeks 3-Segmen & Pencarian Cepat (`/quran` & Modal Navigasi `/reader`):**
     - Ganti `window.prompt()` dengan tombol *1-tap bookmark* di header `/reader`.
     - Modal navigasi 3 tab pill: **Surah (1–114) | Juz & Hizb (1–30) | Penanda**, dilengkapi **Full-Text Search** (pencarian instan nama surah, nomor ayat `2:255`, atau kata kunci terjemahan).
  3. **Preset Warna Kertas Mushaf & Pilihan Font (`ReaderPrefs`):**
     - Tambah 4 pill swatch warna kertas tilawah: **Krem Madinah (`#FBF8EE`)**, **Sepia Hangat (`#F4ECD8`)**, **Hijau Teduh (`#EBF2EA`)**, dan **Dark Olive/AMOLED (`#0E1511`)**.
     - Opsi font Arab resmi berlisensi terbuka: `KFGQPC Uthmanic Hafs`, `UthmanTN`, dan `Amiri Quran` (OFL).

---

### Item 11: Engine Khatam di Dalam Mushaf (Visual Portion Boundary & Daily Reminder)
- **Akar Celah di Khatmine Saat Ini:**
  - Jadwal khatam di `/schedule` menghitung rentang halaman (`ps`–`pe`), tetapi saat pengguna membaca di `/reader`, tidak ada indikator visual batas mulai/selesai porsi bacaan hari itu.
- **Spesifikasi Teknis & Optik:**
  1. **Highlight Batas Khatam Harian di Mushaf:**
     - Tandai ayat/halaman awal dan akhir porsi target sesi aktif langsung di dalam `/reader` dengan badge pill halus (`"Batas Target Hari Ini"`) dan aksen warna lembut.
     - Saat pengguna mencapai halaman akhir porsi hari tersebut, tombol bawah berubah kontekstual menjadi CTA **"Selesaikan Porsi Hari Ini"**.
  2. **Unit Target Fleksibel & Pengingat Harian:**
     - Dukung pembagian porsi berdasarkan **Halaman, Juz, atau Hizb/Rubu'**, dilengkapi pengingat jam baca harian (*Daily Portion Reminder*).

---

### Item 12: Ibadah & Ramadan Tracker (Prayer Tracker, Fasting Tracker, & Tabel Imsakiyah)
- **Akar Celah di Khatmine Saat Ini:**
  - Halaman `/prayer` hanya menampilkan daftar waktu salat pasif hari ini; belum ada pelacak konsistensi ibadah harian maupun kalender puasa.
- **Spesifikasi Teknis & Optik:**
  1. **Prayer Tracker (Ceklis Salat 5 Waktu + Rekap Mingguan/Bulanan):**
     - Tambahkan toggle ceklis pill di samping tiap waktu salat wajib (`Subuh`, `Dzuhur`, `Ashar`, `Maghrib`, `Isya`) yang tersimpan di state lokal & sync cloud Khatmine, lengkap dengan ringkasan bar konsistensi 7 hari terakhir.
  2. **Fasting Tracker (Pelacak Puasa Ramadan, Qadha, & Sunnah):**
     - Kartu ringkas `"Puasa hari ini?"` (`Ya, Berpuasa` / `Tidak / Halangan`) dengan penghitung otomatis total hari puasa Ramadan, hutang puasa (*Qadha*), serta puasa sunnah (Senin-Kamis / Ayyamul Bidh menurut kalender KHGT).
  3. **Tabel Jadwal Salat & Imsakiyah Bulanan:**
     - Mode tampilan tabel 1 bulan penuh (Tanggal Masehi + Hijriah KHGT, Imsak, Subuh, Terbit, Dzuhur, Ashar, Maghrib, Isya) yang bisa diekspor/dibagikan sebagai gambar.

---

### Item 13: Dzikir Bada Salat / Pagi-Petang & Smart Reminders Sunnah
- **Akar Celah di Khatmine Saat Ini:**
  - Jadwal baca Khatmine sudah terikat dengan 5 waktu salat, namun belum menyediakan bacaan dzikir bada salat maupun pengingat waktu sunnah utama.
- **Spesifikasi Teknis & Optik:**
  1. **Modul Ringkas Dzikir Bada Salat, Pagi-Petang, & Doa Ramadan (Sumber Hisnul Muslim MIT/PD):**
     - Kartu dzikir bersih dengan **Tap-Anywhere Counter** (ketuk di mana saja pada kartu untuk menghitung `33x` / `100x` dengan getaran haptik halus `navigator.vibrate(15)`) dan fitur **Auto-Next** (otomatis geser ke dzikir berikutnya saat hitungan tuntas).
     - Pintasan cepat surat pilihan di `/quran`: **Al-Kahfi, Al-Mulk, Yasin, Ayat Kursi**.
  2. **Smart Reminders Sunnah (`adhan` SunnahTimes):**
     - **Sepertiga Malam Terakhir (Qiyamul Lail):** Dihitung presisi otomatis via `new SunnahTimes(prayerTimes).lastThirdOfTheNight` dari paket `adhan` (MIT).
     - **Pengingat Waktu Dhuha** (15 menit setelah Syuruq) & **Pengingat Surah Al-Kahfi** setiap hari Jumat.

---

## 3. Checklist Verifikasi & Kriteria Keberhasilan (Quality Gates)
- [ ] Dock bawah di `/prayer`, `/dashboard`, `/schedule` tidak memiliki blok latar belakang hitam kaku; transparan tembus pandang ke konten di belakangnya.
- [ ] Tombol "Lanjut membaca" dan "Jadwal" di dashboard keduanya berbentuk kapsul pil (`border-radius: 999px`); tombol "Jadwal" memiliki kontur outline 1px yang seimbang.
- [ ] Tombol pagination di `/schedule` tidak pernah memecah baris pada viewport 360px (hanya panah kiri, indikator tengah `...`, panah kanan).
- [ ] Nomor ayat pada `/reader` hanya memiliki 1 lingkaran tunggal yang membungkus angka Arab dengan presisi.
- [ ] Teks ayat Arab terbaca lebih besar dan gagah, proporsional dengan viewport mobile.
- [ ] Saat scroll ke bawah di `/reader`, navbar bawah dan judul "Al-Qur'an" menghilang secara dissolve, hanya menyisakan tombol settings di pojok kanan atas.
- [ ] Saat scroll ke atas di `/reader`, seluruh navigasi pulih seketika tanpa sentakan (*layout shift free*).
- [ ] Tab "Arah kiblat" tidak menampilkan dropdown pilih kota di judul; toggle `Jadwal salat | Arah kiblat` berbentuk pil (`border-radius: 999px`); kompas bekerja real-time dengan izin sensor Gyro + GPS dan mendukung opsi kamera AR.
- [ ] Halaman `/account` rapi di light & dark mode (tanpa default border browser pada segmented control/button), memuat pengaturan global lengkap (Tampilan, Mushaf, Salat, Rencana, Cloud, Support).
- [ ] QuickSettingsDrawer (sidebar kanan) menampilkan tautan `"Sedekah kolak"` ke `https://trakteer.id/khatmine/tip` tepat di atas `"Pengaturan lebih lanjut"`.
- [ ] Kalender Hijriah di `/prayer` & `/account` mengikuti **KHGT Muhammadiyah** (akurat offline-first, cocok dengan `khgt.muhammadiyah.or.id`) + stepper koreksi manual.
- [ ] Pengaturan Jadwal Salat di `/prayer` & `/account` mengikuti struktur Azkar REA secara penuh (Auto Location, 24+ Calculation Method, Madhab Shafi/Hanafi, Manual Stepper 6 waktu + Reset, Notifikasi per-salat & Before-Athan + Test Notice).
- [ ] Seluruh fitur tambahan (Tafsir, Terjemahan, Audio Qari, Audio Azan, Dzikir Hisnul Muslim, Kalkulasi Salat & KHGT) **100% menggunakan sumber data halal/resmi berlisensi terbuka** (tanpa satu pun file hasil decompile APK Azkar atau folder scraping).
- [ ] Tap ayat di `/reader` membuka `AyahActionSheet` (Tafsir/Footnotes resmi, Audio Qari, Share as Image, Bookmark Ayat); bookmark tidak lagi memakai `window.prompt()`.
- [ ] Navigasi `/quran` & `/reader` memiliki indeks 3-segmen (Surah, Juz/Hizb, Penanda) + pencarian cepat dan 4 preset warna kertas mushaf.
- [ ] Batas porsi khatam harian tampil jelas di dalam `/reader` disertai Prayer Tracker, Fasting Tracker (Ramadan/Qadha/Sunnah), Dzikir Tap-Anywhere Counter, dan Smart Reminder Qiyamul Lail (`SunnahTimes`).
