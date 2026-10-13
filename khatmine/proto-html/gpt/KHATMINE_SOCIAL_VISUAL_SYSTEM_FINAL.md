# KHATMINE — Social Media Visual System

**Versi:** 3.0 · **Status:** Working master specification · **Output utama:** satu postingan Instagram feed, bukan carousel · **Bahasa dokumen:** Indonesia

> **Tujuan.** Menjaga supaya postingan Khatmine langsung terasa berasal dari brand yang sama, meskipun objek, tema, dan jenis pesannya berganti. Yang diulang adalah sistem identitasnya, **bukan** satu template ilustrasi.
>
> **Aturan keputusan.** Jangan mengubah aset, copy, atau komposisi yang secara spesifik sudah disetujui owner tanpa instruksi baru. Angka koordinat dalam dokumen ini adalah spesifikasi layout produksi yang dapat diuji, bukan klaim pengukuran sempurna terhadap gambar hasil AI.

## 0. Ruang lingkup dan sumber kebenaran

Dokumen ini mengatur **grafis postingan feed Khatmine/Khatam Planner**. Bukan pedoman UI aplikasi, bukan pedoman video secara keseluruhan, dan bukan ketentuan carousel kecuali kemudian diinstruksikan.

**Urutan otoritas:**

1. Instruksi terakhir owner untuk postingan bersangkutan dan keputusan desain yang eksplisit dikunci.
2. Aset visual final yang owner ACC, untuk kualitas artistik dan karakter yang terlihat pada referensi.
3. Dokumen ini, untuk aturan berulang, sistem warna, tata letak, produksi, dan QC.
4. Kode sumber brand asli dalam `app-dashboard.html` / `app-onboarding.html`, khususnya font, SVG logo, dan akar palet. Jika ada benturan dengan aturan identitas asli, gunakan bentuk/logo/font asli; untuk tema **poster**, gunakan palet khusus sosial di §3.
5. Prompt, usulan AI, atau generasi acak. Semuanya harus tunduk pada poin di atas.

**Istilah produk:** `Khatmine` adalah nama aplikasi/brand yang digunakan dalam HTML. `Khatam Planner` adalah descriptor brand pada lockup footer yang sudah disetujui. Jangan mengganti salah satu tanpa instruksi.

**Referensi yang sudah ACC pada percakapan** (nama file di bawah membantu memilih gambar saat mengirim brief baru):

| Referensi | Dominasi | Hal yang dipertahankan | Bukan kewajiban untuk setiap desain |
|---|---|---|---|
| `satu_halaman_awal_kecil.png` | Cream | Serif tegas, ruang kosong atas, buku organik besar | Buku atau bukit di semua post |
| `hitung_targetmu_di_jalan_berliku.png` | Green | Kontras hijau–cream, alur visual yang mudah dibaca | Jalan dan bendera di semua post |
| `sedikit_tapi_istiqamah_jalan_menuju_tujuan.png` | Green | Fokus headline kuat, visual tidak menutup teks | Bentuk landscape seragam |
| `awal_baru_di_balik_fajar.png` | Cream | Komposisi teks kiri + arsitektur kanan yang tenang | Arch untuk semua event |

Pada screenshot ACC ada **lima thumbnail tetapi post buku tampil dua kali**. Itu berarti empat pendekatan visual unik, bukan lima template wajib. Thumbnail yang berurutan juga **bukan** jadwal upload. Urutan publikasi diputuskan terpisah.

---

## 1. Prinsip visual yang tidak boleh hilang

1. **Editorial terlebih dahulu.** Headline adalah focal point paling cepat dibaca, kemudian subtitle, baru detail ilustrasi.
2. **Whitespace sungguhan.** Ruang kosong tidak otomatis harus diisi simbol, tekstur kuat, gradient, atau ornamen. Pilih satu ide utama.
3. **Konsistensi perangkat brand.** Font Libre Baskerville, warna, logo SVG asli, tiga dot kecil, dan footer berulang dengan posisi serta skala stabil.
4. **Variasi isi visual.** Ilustrasi harus relevan dengan cerita. Jangan menjadikan bukit–matahari–jalan sebagai resep otomatis.
5. **Kalem tapi terbaca.** Nuansa lembut tidak boleh membuat headline redup, body text terlalu kecil, atau kontras lemah.
6. **Tidak ada klaim kosmetik.** Jangan menambah angka statistik, ayat/hadis, benefit produk, atau tanggal event yang tidak disediakan/diverifikasi.
7. **Satu post satu pesan.** Bukan carousel terselubung, bukan poster UI, bukan iklan dengan terlalu banyak CTA.

**Tes pengenalan:** ketika tiga desain memakai ilustrasi yang berbeda total dan dilihat kecil dalam grid Instagram, orang tetap harus mengenali satu keluarga visual dari tipografi, layout, warna, dan footer.

## 2. Format, sistem koordinat, dan layout

### 2.1 Canvas final

- **1080 × 1350 px**, rasio **4:5 portrait**.
- Satu file final = **satu post mandiri**.
- Jangan tambahkan border luar, rounded-corner card, mockup device, drop shadow tebal, watermark atau bingkai presentasi.
- Output AI sering tidak persis 1080 × 1350. **Ukuran final wajib dicek**, lalu crop/resize proporsional atau ekspor ulang dari artboard 1080 × 1350.
- File kerja boleh memakai ukuran lebih besar selama rasio 4:5 dan posisi elemen dikonversi secara proporsional.

### 2.2 Invisible grid

Grid ini **tidak pernah digambar**.

| Elemen | Aturan kerja | Toleransi yang diperbolehkan |
|---|---|---|
| Margin konten kiri | x = **72 px** | Bisa bergeser optis ±8 px karena huruf serif besar |
| Batas kanan umum | x = **1008 px** | Ilustrasi/background boleh bleed |
| Lebar konten | 936 px | Tidak wajib diisi seluruhnya |
| Grid opsional | **12 kolom @ 56 px + 11 gutter @ 24 px = 936 px** | Alat alignment, bukan template wajib |
| Dot pertama | center kira-kira **(80, 72)** | Selalu tempat yang sama lintas post |
| Mulai headline | x ≈ **72**, y ≈ **165–210** | Sesuaikan tinggi headline dan art di kanan |
| Footer divider | x ≈ **72–1008**, y ≈ **1195** | Setel satu posisi baku dalam file master |
| Footer lockup | awal x ≈ **72**, center vertikal y ≈ **1260** | Logo tidak boleh mendominasi |
| Safe bottom | semua elemen footer berada di atas y ≈ **1310** | Sisakan ruang crop UI feed |

Jika menggunakan 12 kolom: headline lazimnya lebar **7–10 kolom**, subtitle lazimnya **5–8 kolom**. Itu **preferensi**, bukan batas absolut; yang menentukan adalah layout aktual dan keterbacaan.

### 2.3 Tiga zona fungsional, bukan tiga kotak kaku

- **A. Signature/top:** tiga dot kecil dan ruang masuk. Tidak menambahkan label seri atau tanggal tanpa alasan.
- **B. Story/main:** headline + subtitle dan ilustrasi yang mengikuti arah komposisi. Teks biasanya mulai di seperempat atas, sedangkan visual menempati sisi bawah atau kanan.
- **C. Identity/footer:** garis tipis, logo SVG, separator, `Khatam Planner`. Zona footer harus konsisten dan tidak diganggu ilustrasi kompleks.

**Jangan mengunci 45% teratas harus steril.** Referensi arch memperbolehkan visual menjulang ke kanan. Atur benturan berdasarkan **zona baca teks**, bukan garis horizontal fiktif.

### 2.4 Zona tabrakan dan clearance

- Sediakan jarak **optis setidaknya sekitar 40 px** dari tepi huruf/subtitle ke objek ilustrasi utama yang paling kontras. Kurva/tekstur atmosferis berkontras rendah boleh lebih dekat selama tidak menurunkan legibilitas.
- Jangan letakkan garis lanskap di belakang huruf sampai huruf seolah terpotong. Hindari objek tepat di belakang tanda baca.
- Bila ilustrasi naik hingga tepi atas, konsentrasikan di **kanan** dan biarkan area teks kiri benar-benar aman; x ≥ 600 hanya **guideline**, bukan batas render wajib.
- Footer memperoleh band visual tersendiri. Jangan biarkan objek paling terang, teks penting, atau aksen oranye jatuh persis di belakang logo.
- Whitespace harus diperiksa **secara optis pada ukuran thumbnail**, bukan sekadar menghitung pixel kosong.

### 2.5 Pola komposisi yang sah

Pilih **satu** per post, tidak harus urut:

| Pola | Cocok untuk | Karakter |
|---|---|---|
| **L1 — Editorial left / artwork below** | Daily habit, refleksi, product promise | Headline kiri atas, visual dominan bawah |
| **L2 — Asymmetric split** | Hari besar, momen spiritual, scene indoor | Copy kiri, ilustrasi arsitektur kanan menjulang |
| **L3 — Type-dominant** | Pesan singkat/statement | Tipografi paling dominan, objek ilustrasi kecil/tidak wajib |
| **L4 — Object-focused** | Fitur mengaji, mushaf, penanda halaman | Satu objek besar sederhana, bukan bukit generik |
| **L5 — Diagram editorial** | Planner/progres | Elemen grafis fungsional sederhana yang tidak menyerupai UI palsu |

Hindari memakai komposisi **dan** motif identik pada lebih dari dua post berturutan. Konsistensi tidak berarti hasil identik.

---

## 3. Warna dan ritme feed

### 3.1 Canonical social palette

**Catatan asal:** angka di bawah adalah **token standar yang diputuskan untuk produksi sosial**, didasarkan pada kesan visual gambar ACC dan diselaraskan dengan warna dari HTML; angka ini **bukan** klaim sampling warna pixel-identik dari gambar generatif.

| Token | HEX | Penggunaan |
|---|---|---|
| `social.cream` | `#F7F8E6` | Background utama light |
| `social.creamAlt` | `#F1F3DC` | Cream dari HTML, layer/alternatif halus |
| `social.forest` | `#3B6A4A` | Background utama green |
| `social.forestDeep` | `#2F5E40` | Variasi kedalaman green, bukan hitam |
| `social.ink` | `#14331F` | Headline di light |
| `social.subtext` | `#4F7457` | Subtitle di light |
| `social.sage` | `#5E8C68` | Layer ilustrasi sage |
| `social.deepLayer` | `#2A4F37` | Layer gelap ilustrasi |
| `social.sand` | `#E5DEC9` | Kertas, tanah, dinding, bayangan hangat |
| `social.accentOrange` | `#E8873A` | Aksen kecil, mengikuti warna `--spark` dari HTML |
| `social.greenText` | `#F7F8E6` | Headline dan subtitle pada green |

**Keterkaitan dengan HTML yang benar-benar terverifikasi:** `--bg-app: #F1F3DC`, `--text: #1E2B22`, `--accent: #3E7A47`, `--accent-2: #5E9A5F`, `--spark: #E8873A`, dan dark UI `--bg-app: #121A15`. **Tema green sosial tidak sama dengan dark mode aplikasi**. Karena itu tidak perlu mengganti background poster hijau menjadi `#121A15`.

**Kontras dasar (perhitungan WCAG terhadap warna solid):** `#14331F` di `#F7F8E6` ≈ **12.8:1**; `#4F7457` di `#F7F8E6` ≈ **4.9:1**; `#F7F8E6` di `#3B6A4A` ≈ **5.8:1**. Kontras aktual **harus diuji ulang** jika ada texture, gradient, atau translucent overlay tepat di bawah teks.

### 3.2 Tema light / cream

- Cream harus terbaca sebagai **warna dominan**, dengan hijau sebagai headline dan komponen visual pendukung.
- Gunakan ink forest untuk headline dan subtitle moss yang sedikit lebih lembut.
- Bayangan lembut dan warm sand boleh dipakai untuk kedalaman kertas/arsitektur; jangan membuat background terlalu kuning.
- Aksen oranye **opsional** dan kecil (matahari, bookmark, bendera, satu titik), bukan sumber saturasi di banyak tempat.

### 3.3 Tema green / forest

- Hijau forest harus terbaca sebagai **warna dominan**, bukan hanya satu kotak hijau di tengah background cream.
- Headline/subtitle cream. Bila subtitle terlihat redup, gunakan cream penuh, jangan opacity terlalu rendah.
- Ilustrasi menggunakan variasi tonal forest/sage/cream dengan titik orange kecil. Jangan menjadikan green post hanya inversi otomatis dari light.
- Tidak ada glow kuat atau efek metallic.

### 3.4 Ritme kronologis posting

**Pola dasar yang dikunci:** `Light → Green → Light → Green → ...` berdasar **urutan upload**, bukan nomor alternatif gambar dan bukan slide carousel.

| Slot terbit | Dominasi | Status |
|---|---|---|
| 1 | Light/cream | Default |
| 2 | Green/forest | Default |
| 3 | Light/cream | Default |
| 4 | Green/forest | Default |
| 5 | Light/cream | Default |
| 6 | Green/forest | Default |
| 7 | Light/cream | Default |
| 8 | Green/forest | Default |
| 9 | Light/cream | Default |

Pola ini berlanjut setelah slot 9. Jika owner mengubah satu slot, **catat perubahan secara eksplisit** sebelum melanjutkan. Jangan tanpa izin mengubah post lama untuk mengejar pola. **Motif tidak menentukan tema**. Buku, arsitektur, atau bentuk abstrak boleh muncul pada light maupun green.

Preview feed Instagram dengan **post terbaru di posisi paling kiri atas**, bukan hanya menjejerkan nomor 1–9 dari kiri ke kanan tanpa memperhitungkan urutan waktu. Bandingkan ritme warna dan repetisi objek pada tampilan grid kecil.

---

## 4. Tipografi dan hierarki

**Satu font utama yang dikunci: `Libre Baskerville`.** HTML memuat varian regular `400`, bold `700`, dan italic `400`. Jangan mengganti ke Fraunces, Playfair, Ogg, Newsreader, Recoleta, Garamond, atau sans dekoratif hanya karena terlihat mirip. Ketika render dilakukan dengan AI image generation, tampilannya mungkin **menyerupai** font tersebut tetapi tidak dapat diklaim **identik**. Untuk akurasi, typeset dengan font sungguhan menggunakan alat layout deterministik.

| Elemen | Font | Weight | Ukuran awal di canvas 1080px | Leading | Arah |
|---|---|---|---|---|---|
| Headline | Libre Baskerville | 700 | ≈ **84–128 px** | **1.00–1.12** | Kiri, dominan |
| Subtitle | Libre Baskerville | 400 | ≈ **31–43 px** | **1.25–1.45** | Kiri, lembut tetapi terbaca |
| Footer descriptor | Libre Baskerville | 400 | ≈ **18–24 px** | 1.2 | Kecil, sekunder |
| Optional micro-label yang disetujui | Libre Baskerville | 400 | ≈ 16–22 px | 1.2 | Jarang digunakan |

**Semua ukuran di atas adalah starting point.** Ukuran final ditetapkan dengan typesetting visual aktual: tidak overflow, tidak menabrak ilustrasi, dan masih terbaca di thumbnail. Jangan mengunci 140px untuk 2 baris atau 105px untuk 3 baris secara mekanis.

**Aturan detail:**

- Default headline **2–4 baris** jika copy membutuhkan. 2–3 baris ideal, tapi jangan mengubah pesan yang sudah ACC untuk memaksa jumlah baris.
- Tracking mulai `-0.01em` sampai `0` untuk headline; jangan negatif berlebihan yang membuat serif saling menempel.
- Subtitle mengikuti ketebalan normal; pertahankan jarak optis sekitar **28–44 px** dari headline, sesuai tinggi huruf dan panjang copy.
- Semua tipografi utama **rata kiri**, kecuali desain alternatif yang disetujui owner secara khusus.
- Gunakan **sentence case**; titik di akhir headline/subtitle adalah preferensi umum dari referensi, **bukan** izin mengubah copy yang dikunci.
- Hindari gimmick satu kata warna oranye, outline font, emboss, shadow teks, fake small caps, atau font tambahan untuk terlihat menarik.
- Jangan mengubah logotype Arabic Khatmine menjadi teks font. Itu aset gambar SVG dengan bentuk path-nya sendiri.

**Fit test:** tampilkan desain pada lebar **320–360 px** (perkiraan kondisi grid) dan pada ukuran penuh. Headline harus dikenali cepat saat kecil. Jika subtitle tidak terbaca sama sekali, periksa dulu ukuran dan panjangnya, bukan langsung menambah stroke/shadow.

## 5. Elemen identitas permanen (fixed brand furniture)

### 5.1 Tiga dot di atas

- **Tiga lingkaran dekoratif**, diameter sekitar **14–16 px**, jarak antar pusat **32 px**.
- Dot pertama adalah yang paling kontras. Dot 2/3 pudar. Ini adalah **motif brand**, **bukan pagination** pada post tunggal.
- Semua post tunggal memakai kondisi dot sama. Jangan ganti dot aktif berdasarkan tanggal, urutan posting, atau angka pilihan.
- Light: dot aktif forest, sisanya hijau pucat. Green: dot aktif cream, sisanya cream tereduksi.
- Tidak menambahkan `1 / 3`, `03 / 09`, ikon swipe, atau UI carousel pada satu post.

### 5.2 Footer yang subordinat

- Hairline setebal kira-kira **1 px**, rendah kontras, pada y ≈ **1195 px**, x ≈ **72–1008 px**.
- Lockup rata kiri pada x ≈ **72 px**, berada di bawah garis: **logo SVG asli** → separator vertikal tipis → **`Khatam Planner`**.
- Logo sekitar **48–56 px tinggi** pada canvas 1080 × 1350 sebagai starting point. Descriptor sekitar 18–24px.
- Footer **tidak** memiliki panel latar lain, hashtag, CTA, nomor post, atau garis tebal.
- Tinggi, baseline, jarak, dan scale logo tidak berubah antar post hanya karena ilustrasi lebih ramai.
- Footer harus masih jelas tetapi tidak lebih menarik perhatian daripada headline. Jika menonjol, koreksi contrast/scale footer, **bukan** mengecilkan headline berlebihan.

### 5.3 Logo asli dan larangan menggambar ulang

Logo dalam HTML asli adalah path SVG tersendiri (`LOGO.letters`, `LOGO.dots`, `LOGO.smile`) yang dirender lewat fungsi `mark()`.

- Pakai bentuk path **persis** dari source atau aset SVG yang diekstrak darinya. **Jangan** hanya mengetik `خاتم` dengan font Arab bebas.
- Aksen oranye adalah **kurva khas logo**, bukan simbol bulan sabit generik. Jangan mengubahnya menjadi dekorasi bulan.
- Varian standar yang disertakan bersama dokumen ini:
  - `khatmine-mark-light.svg` dengan fill utama `#3E7A47`.
  - `khatmine-mark-green.svg` dengan fill utama `#F1F3DC`.
  - Aksen oranye pada keduanya `#E8873A`.
- SVG transparan, proporsi viewBox tetap **216.5 × 94.125**. Warna fill boleh diadaptasi sesuai token tema tanpa memodifikasi geometri.
- Letakkan logo **di proses layout akhir**, bukan minta model gambar menebak tulisan Arabic dan aksen dari prompt verbal.

---

## 6. Ilustrasi: apa yang konsisten, apa yang boleh berubah

### 6.1 Grammar visual permanen

Gunakan ilustrasi **editorial semi-flat** dengan bentuk organik/arsitektural sederhana, layering lembut, bayangan atau gradasi yang tertahan, dan **fine paper grain** yang tidak mencuri fokus. Mood tenang, hangat, kontemplatif, manusiawi, tidak kaku seperti antarmuka dashboard.

- **Satu focal subject**. Background boleh mendukung, tetapi jangan menampilkan tiga metafora besar sekaligus.
- Kedalaman visual dibentuk dari **lapisan** dan overlap, bukan bevel 3D/glossy/cinematic lens.
- Highlight oranye boleh muncul pada **1–2 focal details**, bukan tersebar acak.
- Tidak wajib ada matahari, rumput, bukit, bendera, ketupat, atau bangunan masjid.
- Jaga bentuk utama sederhana dari thumbnail. Detail tekstur boleh muncul saat dibesarkan.
- Boleh ada komposisi yang sangat minim ilustrasi jika pesan lebih kuat dengan tipografi besar.

### 6.2 Motif terverifikasi dari pilihan ACC

- **R1 — Buku terbuka besar.** Bentuk lembaran organik, hubungan visual dengan membaca, cream yang hangat. Tidak wajib ditemani bukit.
- **R2 — Jalur & milestone.** Kurva tunggal yang membawa mata ke tujuan, bendera atau titik oranye. Bisa berupa lanskap atau abstraksi grafis.
- **R3 — Arch/portal Idul Fitri.** Ruang arsitektur terang dan tenang di kanan, suasana momen baru. Boleh tanpa tanaman atau matahari jika komposisi lebih bersih.

Motif ini adalah **contoh yang sudah tervalidasi**, **bukan katalog tertutup**.

### 6.3 Subject baru yang konsisten tetapi tidak repetitif

| Kategori | Ide objek | Kapan dipilih |
|---|---|---|
| Reading ritual | Mushaf dan rehal, bookmark, sudut halaman, lampu lembut tanpa wajah | Kebiasaan membaca |
| Planning | Kalender sederhana, beberapa tanggal, penanda rentang, garis ritme | Fitur perencanaan |
| Progress | Titik milestone, tanda selesai, satu loop garis, bagian halaman berurutan | Konsistensi dan target |
| Reflection | Interior kosong, cahaya jendela, bayangan geometris, rak buku simpel | Refleksi personal |
| Occasion | Ketupat tunggal, arch, alas sajadah, atmosfer Idul Fitri | Ramadan, Idul Fitri, momen khusus |
| Abstract editorial | Lipatan kertas, bidang organik, irama garis, bentuk modular | Headline kuat tanpa objek literal |

Objek baru harus lulus tiga pertanyaan: **relevan dengan pesan?**, **masih terbaca sederhana?**, dan **tidak mengulang desain minggu lalu?** Jika tidak, ubah ide objek dulu, bukan sekadar mengganti warna.

### 6.4 Anti-slop guardrails

**Tidak boleh:**

- Bukit, matahari, jalan, dan bendera yang muncul otomatis pada setiap request.
- Ikon-ikon UI, progress bar palsu, angka persentase fiktif, mockup aplikasi tanpa brief.
- Floral filler, bintang, bulan sabit, sparkles atau elemen islami generik hanya untuk mengisi ruang.
- Glassmorphism, neon gradients, glow berlebihan, glossy 3D, clay-render, photorealistic CGI, random 3D mascot.
- Frame dekoratif bertingkat, banyak badges, sticker, atau panel informasi yang bukan bagian pesan.
- Aset dengan bentuk rumit melintasi tulisan sehingga memerlukan kotak putih darurat untuk menyelamatkan kontras.
- Wajah atau figur manusia **secara default**. Boleh dipertimbangkan jika brief spesifik dan owner menyetujuinya.

**Tes anti-repetition:** cek enam post terbaru. Jika lebih dari dua memakai komposisi bukit/jalan yang terasa identik, **cari metafora dan layout lain** meskipun secara warna konsisten.

---

## 7. Sistem konten dan copy

Setiap post punya **satu komunikasi utama**, bukan beberapa kampanye dalam satu gambar.

**Jenis konten yang dapat divariasikan:**

- **Product explanation.** Jelaskan fitur nyata dari source aplikasi, seperti menentukan halaman awal, target hari, jadwal, atau progres. Jangan mengada-ada kemampuan.
- **Behavior/habit.** Ajak membangun kebiasaan yang mungkin dilakukan, bukan motivasi klise tanpa relevansi.
- **Insight/problem.** Bahas hambatan nyata membaca atau menyusun target, tanpa menyebut angka survei yang tidak ada.
- **Occasion.** Kaitkan Idul Fitri/Ramadan dengan kebiasaan membaca secara tepat, tanpa membuat klaim agama yang tidak diverifikasi.
- **Brand thought.** Posisi produk, semangat melanjutkan, dan pesan reflektif sesekali. Jangan isi seluruh feed dengan quote motivasi.

**Copy rules:**

- Default **satu headline dan satu subtitle**. Jangan menambah caption mikro atau tiga CTA di dalam artwork.
- Bahasa Indonesia hangat, pendek, spesifik, tanpa terdengar menggurui.
- Headline idealnya sekitar **3–9 kata**; subtitle idealnya **maksimum ~20 kata**. Ini target editor, bukan rule auto-reject; copy ACC boleh lebih panjang.
- Tulis dan approve **exact copy** sebelum membuat gambar final. Setelah ACC, jangan parafrase, betulkan makna, atau ganti tanda baca tanpa persetujuan.
- Tanda titik akhir adalah **default gaya**, bukan kewajiban yang mengalahkan brand/owner.
- No ALL CAPS, emoji, atau tanda seru dekoratif sebagai default.
- Untuk ayat, hadis, terjemahan, tanggal Hijriah, atau klaim faktual, verifikasi sumber dan konteks sebelum publikasi. Jika tidak terverifikasi, pakai pesan orisinal tanpa atribusi.

**Catatan temporal:** konten Idul Fitri hanya dijadwalkan dan diberi label event ketika memang relevan dengan kalender publikasi. Visual event tetap boleh dipakai sebagai konsep evergreen, tetapi jangan menyebut perayaan itu sedang berlangsung jika belum benar.

---

## 8. Perencanaan feed, bukan carousel

**Satu brief = satu post mandiri.** `9 opsi` berarti **9 kandidat/post terpisah**, kecuali owner secara eksplisit meminta sembilan slide.

Sebelum menghasilkan sekumpulan post, buat daftar urutan upload. Contoh matrix untuk **9 slot berurutan**:

| Slot | Theme | Tujuan | Arah visual (contoh, boleh berubah) | Cek repetisi |
|---|---|---|---|---|
| 01 | Light | Habit | Close-up bookmark & halaman | Objek nyata |
| 02 | Green | Product/target | Diagram jalur milestone abstrak | Tidak wajib bukit |
| 03 | Light | Brand/reflection | Type-dominant + bentuk kertas | Ruang kosong |
| 04 | Green | Planner feature | Calendar/date markers | Bukan jalan lagi |
| 05 | Light | Occasion (jika waktunya tepat) | Arch/ketupat | Satu simbol inti |
| 06 | Green | Progress | Bentuk ritme berulang minimal | Bukan UI palsu |
| 07 | Light | Habit | Mushaf dan rehal | Bukan buku-landscape identik |
| 08 | Green | Problem/insight | Abstract shadow/shape | Diferensiasi |
| 09 | Light | Reflection | Satu objek + ruang kosong | Tidak bertele-tele |

Ini **contoh editorial**, bukan sembilan postingan yang sudah disetujui. Tema berurutan wajib bila owner mempertahankan pola tersebut; **konsep dan copy selalu harus di-brief/approve**. Tidak ada aturan bahwa tiga tema berturut-turut membentuk carousel.

---

## 9. Workflow produksi yang bisa direplikasi

### Tahap 1 — Brief & lock

- Tentukan tujuan, slot publikasi, tema berdasarkan pola feed, headline/subtitle final, dan satu konsep ilustrasi.
- Pilih **1 referensi ACC yang paling mirip art direction** (tidak harus objek sama). Berikan instruksi eksplisit **apa yang ditiru** dan **apa yang tidak ditiru**.
- Catat apakah ada objek, layout, atau copy yang sudah locked.

### Tahap 2 — Visual exploration

- Gunakan AI untuk **background + ilustrasi tanpa teks, tanpa logo, tanpa dots/footer**. Sisakan negative space di posisi copy.
- Jika hanya ingin memilih konsep, buat 2–3 alternatif **komposisi berbeda**, bukan tiga warna dari bukit yang sama.
- Pilih versi berdasarkan pesan, bukannya gambar yang paling ramai/menarik secara teknis.

### Tahap 3 — Typesetting deterministik

- Susun headline/subtitle **menggunakan font Libre Baskerville asli** di Figma/Canva (jika font benar tersedia), HTML/CSS, atau tool desain deterministik lain.
- Letakkan **SVG brand mark asli**, dots, divider, footer descriptor pada master grid.
- Sesuaikan font size dan line breaks secara manual dan optis. Jangan mengandalkan image model untuk pixel-exact font, glyph Arab atau logo.
- Jangan pakai hasil generasi AI yang mengklaim sudah memakai font exact tanpa mengecek glyph dan render.

### Tahap 4 — Final export & QC

- Ekspor PNG final tepat 1080 × 1350. Simpan source/editable layout terpisah.
- Lakukan QC di ukuran 100% dan thumbnail grid kira-kira 1/3 lebar.
- Bandingkan terhadap referensi yang ACC: identitas brand stabil, komposisi baru tidak copy-paste, footer tidak mencuri perhatian.
- Catat status (`draft`, `needs-fix`, `approved`) dan jangan menganggap file baru approved otomatis.

### Kenapa layout pasca-AI itu penting

Model gambar generatif **tidak menjamin** posisi pixel, copy persis, bentuk SVG, ukuran canvas, atau bentuk karakter/font asli. Menaruh type dan logo secara terpisah **mengurangi risiko** typo, salah font dan drift identitas. Jika owner minta satu gambar langsung jadi dari AI, hasilnya boleh dipakai sebagai **concept preview**, tetapi tetap harus diperiksa dan idealnya dirapikan sebelum posting.

---

## 10. Input brief dan prompt produksi

### 10.1 Template brief per post

```md
POST ID: KP-YYYYMMDD-01
Publishing slot: [urutan nyata / tanggal jika sudah ada]
Purpose: [feature / habit / insight / occasion / brand]
Theme: [auto / light / green]
Copy status: [draft / approved]
Headline exact: "..."
Subtitle exact: "..."
Visual concept: [satu metafora/objek yang relevan]
Composition: [L1 / L2 / L3 / L4 / L5 / explore]
Reference ACC: [filename, alasan dipilih]
Locked constraints: [yang tidak boleh disentuh]
Forbidden/repeated recently: [objek yang sedang terlalu sering muncul]
Deliverable: [1 PNG 1080x1350 + file sumber bila diperlukan]
```

Jika `Theme = auto`, hitung dari urutan upload **yang telah disepakati**; jangan menebak berdasarkan urutan file, nama post, atau dot. Jika belum diketahui, buat draft tema sementara dan tandai asumsi sebelum final.

### 10.2 Prompt dasar AI untuk **ilustrasi saja** (disarankan)

```text
Create ONE independent editorial Instagram feed post BACKGROUND ILLUSTRATION,
portrait 4:5, intended for a final 1080x1350 design. This is not a carousel.

STYLE REFERENCE: use the attached, owner-approved Khatmine artwork for
illustration language, gentle depth, fine paper grain, and restraint.
Do not reuse its subject or composition automatically.

THEME: {LIGHT / GREEN}.
COLOR: {canonical social color tokens, with cream/forest dominance as planned}.
ONE CORE VISUAL IDEA: {describe the subject and relation to headline}.
COMPOSITION: {L1/L2/L3/L4/L5 and clear location of subject}.
RESERVED EMPTY TYPE AREA: {describe copy box, width and height}.
RESERVED FOOTER BAND: bottom ~155px, quiet and low contrast.

Flat editorial forms, elegant organic geometry or calm architectural shapes,
subtle layered shading, soft tactile paper grain, clean silhouettes,
controlled warm orange accent only when meaningful.
Clear, generous negative space, no visual collisions with future type.

IMPORTANT NEGATIVES: NO text, NO Arabic lettering, NO brand logo,
NO dots, NO footer line, NO logo substitute, NO hashtags,
NO post numbers, NO stock watermark, NO device mockup,
NO interface dashboard, NO generic stars/crescent decorations.
Do not default to hills, roads, sunrises, and flags unless explicitly requested.
```

### 10.3 Instruksi layout final setelah ilustrasi dibuat

```text
Use the 1080x1350 master artboard and the approved illustration layer.
Typeset the EXACT owner-approved headline and subtitle using real
Libre Baskerville Bold 700 and Regular 400. Follow the reserved negative
space and optically align text at the x=72px anchor.

Overlay the provided ORIGINAL SVG brand mark (do not recreate Arabic glyphs),
three small decorative dots with dot #1 emphasized, a subtle footer hairline,
a thin vertical separator, and "Khatam Planner" in Libre Baskerville.
Do not introduce slide numbers or CTA labels.

Verify exact words, punctuation, line wraps, canvas size, text contrast,
footer priority, illustration clearance, and small-grid legibility.
Export PNG at exactly 1080x1350.
```

### 10.4 Jika AI hanya bisa menghasilkan gambar utuh

Boleh minta headline dan footer tampil di generate untuk **mock visual cepat**, tetapi perlakukan sebagai **draft konseptual**. Bila copy/font/logo tidak identik, jangan menganggapnya final; hapus dan overlay versi benar pada tahap finishing. **Jangan menjanjikan “pixel perfect” dari prompt teks semata.**

---

## 11. QC yang benar-benar dipakai sebelum APPROVED

Bagi audit menjadi tiga kategori:

### A. Hard fail (wajib perbaiki)

- [ ] PNG final **1080 × 1350 px**; tidak ada distorsi atau crop yang menghilangkan pesan.
- [ ] Post adalah **satu karya mandiri**, bukan slide yang menyertakan counter/swipe affordance.
- [ ] Tema sesuai slot kronologis yang disepakati atau override owner tercatat.
- [ ] Copy headline/subtitle **identik** dengan yang di-ACC, tanpa typo dan tanpa glyph aneh.
- [ ] Font final **Libre Baskerville** 700/400, bukan sekadar serif mirip.
- [ ] Logo footer menggunakan **SVG path asli**, bukan teks Arab hasil gambar ulang.
- [ ] Footer tidak menutupi isi, hilang, atau menggantikan prioritas headline.
- [ ] Tidak ada klaim atau kutipan yang belum diverifikasi.
- [ ] Headline terbaca dan tidak bertabrakan dengan ilustrasi; safe margin terjaga.

### B. Art direction (dinilai secara visual)

- [ ] Desain tetap terasa Khatmine saat berdampingan dengan empat pendekatan ACC.
- [ ] Dominasi light/green jelas dan warna aksen tertahan.
- [ ] Whitespace benar-benar menyediakan jeda; bukan ruang kosong yang dipenuhi ornamen kecil.
- [ ] Texture/grain halus, bukan noise kasar atau ilustrasi glossy.
- [ ] Ilustrasi cukup sederhana pada thumbnail dan **punya alasan terkait pesan**.
- [ ] Tidak memakai motif yang sama terus-menerus tanpa alasan.
- [ ] Ukuran subtitle cukup untuk dibaca, tidak terkubur di bawah ilustrasi.

### C. Feed & publishing QA

- [ ] Diperiksa di preview grid 3 kolom sesuai urutan upload yang nyata.
- [ ] Tidak ada dua/tiga headline berturut-turut dengan panjang dan blok visual yang membuat grid monoton.
- [ ] Variasi tema **tidak** merusak urutan editorial, event/date relevan saat dipublikasi.
- [ ] Versi source/editable disimpan, nama file jelas, dan status approval dicatat.

**Gate akhir:** gagal satu hard fail = **belum siap posting**. Art-direction issues ditangani sebelum meminta ACC baru. Tidak boleh menandai `approved` tanpa persetujuan owner.

---

## 12. Naming, arsip, dan handoff

**Master files yang disarankan:**

```text
khatmine-social/
  VISUAL_SYSTEM.md                     # Dokumen ini
  assets/
    khatmine-mark-light.svg            # SVG asli, forest
    khatmine-mark-green.svg            # SVG asli, cream
  references/
    [owner-approved reference images]
  posts/
    KP-YYYYMMDD-01/
      brief.md
      illustration-draft.png           # optional
      layout-source.[fig|svg|html|...] # editable source
      final-1080x1350.png
```

**Konvensi:** `post` = satu publikasi tunggal. `option` = kandidat desain. `slide` hanya untuk carousel yang **diminta secara eksplisit**. `approved` menunjukkan keputusan owner, bukan penilaian AI.

**Handoff singkat untuk siapa pun/AI yang meneruskan proyek:**

1. Baca dokumen ini sebelum membuat konsep.
2. Pakai **font asli dan SVG logo asli**. Jangan menggambar ulang.
3. Tentukan tema dari **urutan publikasi**, bukan motif.
4. Setiap konsep harus punya pesan dan objek yang relevan; hindari hills/roads otomatis.
5. Generate ilustrasi dulu, pasang tipografi dan footer secara deterministik.
6. QC resolusi, copy, posisi, kontras, variasi, dan thumbnail grid sebelum minta ACC.

---

## 13. Audit keputusan atas dokumen Claude dan Gemini

Tabel ini menjelaskan kenapa aturan yang beredar sebelumnya **diterima, direvisi, atau ditolak**. Ini bukan tugas menggabungkan setiap kalimat mereka.

| Topik | Masukan Claude | Masukan Gemini | Keputusan master ini |
|---|---|---|---|
| Format 4:5 | 1080×1350 | 1080×1350 | **Terima**, dengan verifikasi dimensi akhir |
| Grid | Margin 72, 12 kolom | Margin 10% dan zona steril | **Pilih anchor 72**, fleksibel terhadap art ACC; 10% steril terlalu kaku |
| Struktur teks/art | Teks y180–620; ilustrasi y620+ | Top 45% harus kosong | **Revisi** jadi zona baca dinamis; arch kanan boleh naik |
| Font utama | Fraunces atau serupa | High contrast serif bebas | **Tolak** keduanya; HTML memakai **Libre Baskerville** |
| Warna | Cream/green/orange | Earthy cream/forest/orange | **Terima arahnya**, pilih token sosial dan pisahkan dari dark UI |
| Dominasi warna | Dua tema, motif default | Dua profil tema dengan visual default | **Revisi**, harus sesuai **urutan posting**, independen motif |
| Logo | Gambar tulisan Arab + crescent | Kaligrafi Arab dari prompt | **Tolak**, gunakan SVG path asli dari HTML |
| Dot | Pagination slide-specific | Dot 1 dan 2 pekat | **Tolak interpretasi pagination**, tiga dot dekoratif dengan dot #1 aktif |
| Footer | Posisi kecil konsisten | Hairline + lockup | **Terima**, perjelas secondary visual hierarchy |
| Repetisi motif | Buku / jalan / arch dibatasi | Landscape jadi default | **Revisi**, motif lama adalah referensi, bukan stok terbatas |
| Grain | Halus tanpa skala pasti | 4–7% noise | **Ambil intent**, jangan mengklaim angka noise tanpa pipeline tetap |
| Aturan copy | Maksimal 7 kata | Maksimal 2–3 baris | **Revisi**, copy ACC diutamakan, fit diukur secara nyata |
| Render final | Prompt image lengkap | Prompt image lengkap | **Tambah proses layout deterministik** agar font/logo/copy presisi |
| Feed QA | Belum cukup terikat urutan | Tidak mendefinisikan ritme upload | **Tambah matrix kronologis, thumbnail grid, approval gate** |

**Kesimpulan:** dokumen ini mengunci **identitas + kualitas + proses kerja** dan membebaskan **objek visual yang relevan**. Tidak perlu memaksa visual semua post menjadi bukit, tidak perlu mengorbankan whitespace demi layout seragam, dan tidak perlu memalsukan akurasi font/logo yang tidak dijamin generator.
