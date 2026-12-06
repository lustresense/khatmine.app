# Khatmine Brand Guide v2 — "Soft Glass Green"

Satu dokumen untuk menjaga semua yang dibuat (landing, app, konten sosial) terasa satu keluarga.
Sumber nilai: `tokens/tokens.css`. Kalau dokumen ini dan token beda angka, **token menang**.

## 1. Inti brand

- **Tagline:** Plan Your Khatam, Anytime.
- **Nada:** "Gojek energy but spiritual". Santai, hangat, tidak menggurui. Bahasa sehari-hari ("nggak", "udah", "aja").
- **Pendekatan:** branding dulu, bukan marketing dulu. Yang dijual rasa tenang dan teratur, bukan gimmick.
- **Metafora visual:** jalur titik menuju bendera (jalur khatam). Dipakai di ilustrasi, divider, dan langkah.

## 2. Logo

- Logo "خاتم" + senyum bulan sabit oranye. Varian di `logo/`: color on light, color on dark, hijau, mono terang/gelap, icon gelap/krem/hijau.
- Di atas terang pakai `logo-color-on-light`, di atas gelap pakai `logo-color-on-dark`.
- Ruang bebas minimal setinggi titik huruf di semua sisi. Lebar minimal 96px (logo penuh), 32px (icon).
- Jangan: diputar, diberi stroke/outline, diberi shadow, diganti warna senyum selain oranye, ditaruh di atas ilustrasi yang ramai.
- Wordmark teks "Khatmine." (Libre Baskerville 700): "Khat" ink, "mine" hijau, titik oranye.

## 3. Maskot (dua karakter, tidak diubah)

- **Hijabi** (hijab oranye, baju hijau muda) dan **Cowok** (peci, jenggot tipis, baju krem). Keduanya memegang mushaf berlogo Khatmine yang sama.
- Dipakai berpasangan di footer/banner/sampul sosial, atau sendiri di onboarding dan empty state.
- Selalu dipotong dari bawah (setengah badan), menghadap depan, di atas permukaan gelap atau hijau. Jangan di atas krem polos tanpa shadow bawah.
- Jangan: diganti warna kulit/baju, ditambah stroke, diberi ekspresi lain tanpa membuat dari `parts/` dengan kanvas 300×360 yang sama.
- Bagian-bagian terpisah ada di `mascot-*/parts/` (kanvas sama, bisa ditumpuk ulang untuk ekspresi baru).

## 4. Warna

| Peran | Token | Terang | Gelap |
|---|---|---|---|
| Latar app | `--bg-app` | #F1F3DC | #0F1812 |
| Ink / teks | `--text` / `--ink` | #1E2B22 | #EEF2DC |
| Hijau utama | `--accent` | #3E7A47 | #B5D58A |
| Lime (aktif, selesai, CTA di atas gelap) | `--lime` | #BCE04C | #C6F04E |
| Spark (aksen) | `--spark` | #E8873A | #F2A766 |
| Kartu tint | `--t-cream/sage/mint/lime/moss/forest` | lihat tokens | lihat tokens |

Aturan:
1. **Hijau semua.** Tidak ada biru, ungu, pink, atau gradien pelangi.
2. **Oranye = aksen kecil**: titik, bendera, notif, senyum logo, maksimal 1 CTA penting per layar.
3. Satu layar maksimal 1 kartu lime dan 1 kartu forest. Sisanya sage/mint/cream/glass.
4. Teks di atas lime selalu `--lime-ink` (gelap). Kontras teks body minimal 4.5:1.

## 5. Tipografi

- **Libre Baskerville** (di `fonts/`, self-host): judul, teks editorial, wordmark. 700 untuk judul, 400 italic untuk kutipan.
- **Inter**: semua UI (tombol, chip, nav, label, angka). Angka besar 800, `tabular-nums`.
- **Teks Arab/mushaf**: font Quran khusus app, jangan diganti.
- Skala: h1 28–48, h2 20–52 (clamp), body 15–16, label 12–13, nav 11.

## 6. Aturan visual (inti anti-slop)

1. **Tanpa stroke.** Tidak ada `border`, `outline`, atau `box-shadow 0 0 0 Npx` sebagai garis tepi di kartu, tombol, chip, input, nav, kalender. Tepi dibentuk oleh perbedaan tint dan shadow.
   - Pengecualian sah: `:focus-visible` (aksesibilitas), ring tonal 1.5px di kalender, dan "knockout" warna latar (avatar profil).
   - Kalau stroke terpaksa ada, warnanya sama dengan elemen di dalamnya.
2. **Kedalaman = dua level shadow.** `--sh-1` (kartu), `--sh-2` (melayang: nav, CTA, item aktif). `--sh-in` untuk elemen terbenam (input, track). Shadow tinted hijau, bukan hitam pekat.
   - Kilau atas pakai inset blur besar bersepread negatif. **Dilarang** `inset 0 1px 0 #fff`, itu terbaca sebagai garis.
3. **Glass** (blur + tint) hanya untuk wadah besar: nav, hero frame, menu, kalender, kartu fitur. Elemen kecil di dalamnya solid tint.
4. **Radius besar dan bertingkat:** pill untuk tombol/chip/nav, 28–36 untuk kartu, 20 untuk elemen dalam kartu. Radius dalam = radius luar − padding.
5. **Pemisah** pakai jarak dan tint, bukan garis. Divider dekoratif pakai **jalur titik** (radial-gradient dot), bukan dashed line.
6. **Gerak halus**: hover naik 2px + shadow naik level, active turun 1px. 160–250ms `cubic-bezier(.2,.8,.2,1)`. Hormati `prefers-reduced-motion`.

## 7. Aturan CTA

Warna tombol primer = kebalikan permukaan.
- Di atas terang (krem, glass terang): **ink** (gelap).
- Di atas gelap (forest, mode gelap, banner): **lime**.
- Sekunder: pill tint cream/sage dengan `--sh-1`. Aksi kecil berpanah: lingkaran ink 44px.

## 8. Navbar & kalender (pola app)

- **Navbar:** pill glass melayang di bawah, 4 item (Beranda, Jadwal, Kitab, Salat), ikon outline 1.8px. Item aktif = kapsul lime terangkat 6px dengan `--sh-lime`.
- **Kalender:** kartu glass, header bulan berupa pill terpisah, hari tuntas berurutan menyatu jadi **pita lime kontinu** (putus di batas minggu), hari ini = lingkaran ink, hari penting = ring tonal 1.5px, terlewat = bulatan moss redup (jangan merah).
- Contoh hidup: `ui-kit/ui-kit.html`.

## 9. Ilustrasi

- Sudut pandang atas (top-down), lapangan hijau berlapis, jalur titik putih ke bendera oranye, benda-benda sederhana (cangkir teh, tasbih, buku).
- Palet ilustrasi memakai token `--il-*` supaya otomatis ikut mode gelap.
- Kartu fitur: ilustrasi 360×170, radius 20, di dalam kartu bertint.
- Bentuk datar, tanpa outline, kedalaman dari tumpang-tindih dan shadow lembut.

## 10. Konten sosial (TikTok/IG carousel)

- Latar forest atau krem bermesh, judul Libre Baskerville, angka Inter 800.
- Maskot dari bawah, jalur titik sebagai penghubung antar slide.
- Satu pesan per slide. CTA terakhir: "Plan Your Khatam, Anytime."

## 11. Untuk implementasi app (Antigravity)

- Pakai `tokens/tokens.css` apa adanya. Nama alias `--g-*` disediakan supaya spec `02-VISUAL-STYLE.md` langsung terhubung. Kalau angka di spec itu beda, tokens.css yang benar.
- Komponen acuan: `ui-kit/ui-kit.html` (navbar, kalender, kartu, tombol, input, toggle, segmented).
- Acuan layout editorial: `khatmine-landing.html`.

## 12. Checklist anti-slop (sebelum rilis apa pun)

- [ ] Cari `border` dan `outline` di CSS: hanya focus-visible dan pengecualian di §6 yang boleh.
- [ ] Tidak ada `dashed`/`dotted` border. Dekorasi titik pakai gradient.
- [ ] Tidak ada warna di luar hijau + 1 aksen oranye.
- [ ] Shadow hanya `--sh-1`, `--sh-2`, `--sh-in`, `--sh-lime`, `--sh-spark`, `--sh-ink-btn`.
- [ ] Kartu tidak menumpuk glass di atas glass lebih dari 1 lapis.
- [ ] CTA mengikuti aturan §7, maksimal 1 spark per layar.
- [ ] Logo dan maskot tidak diubah.
- [ ] Terang dan gelap sama-sama dicek.
