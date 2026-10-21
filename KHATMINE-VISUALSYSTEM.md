# Khatmine Design System (hasil bedah `khatmine-landing.html`)

Sumber: satu file HTML (vanilla HTML/CSS/JS, tanpa framework).
Tujuan dokumen: acuan konsistensi visual untuk halaman lain dan app (`app.khatmine.com`).

---

## 0. Aturan Emas (baca ini dulu)

1. **Semua warna lewat CSS variable.** Jangan hard-code hex di komponen baru. Hex hard-coded hanya ada di beberapa ilustrasi (lihat 2.6) dan itu dicatat sebagai utang konsistensi.
2. **Satu font: Libre Baskerville** (hanya 400, 700, italic 400). Tidak ada sans-serif. Jangan pakai bold-italic (tidak dimuat, browser akan memalsukan).
3. **Hierarki lewat weight, bukan ukuran saja:** h2 = 700, h3 section = 400, h3 kartu = 700.
4. **Permukaan ada 4 jenis:** (a) halaman `--bg-app` + mesh, (b) glass (`--glass*`), (c) solid `--bg-panel`, (d) panel gelap `--panel-dark`. Pilih salah satu, jangan bikin jenis kelima.
5. **Oranye (`--spark`) hanya untuk titik fokus kecil:** titik di wordmark, senyum logo, bendera/pin/figur, cincin finish, progress fill, dot ujung strip. Bukan untuk paragraf, tombol utama, atau latar besar.
6. **Radius makin besar mengikuti ukuran wadah** (lihat 4.2).
7. **Setiap warna wajib punya pasangan dark.** Ilustrasi pakai token `--il-*`.
8. **Copy:** Bahasa Indonesia informal ("kamu", "nggak", "udah"), kalimat pendek, judul berupa kalimat utuh berakhir titik. Semua teks lewat `data-i18n` (id + en).
9. **Motion minimal:** `rise`, `drop`, hover .15s. Semua mati di `prefers-reduced-motion`.

---

## 1. Konsep

- **Nama tema:** Cream Meadow (terang), Moss Night (gelap, tetap pastel).
- **Metafora:** padang golf dilihat dari atas. Rumput bergaris diagonal, gundukan, bunker krem, jalur titik-titik (progres baca), bendera di ujung (khatam).
- **Jalur titik-titik:** bagian **sudah dibaca** gelap (`--il-done`), bagian **akan datang** krem (`--il-cream`).
- **Karakter:** editorial serif, glassmorphism lembut, outline tebal 1.5px di kartu profil (gaya kartu profil sosmed).

---

## 2. Design Tokens

### 2.1 Warna

| Token | Light | Dark | Dipakai untuk |
|---|---|---|---|
| `--bg-app` | `#F1F3DC` | `#121A15` | Latar halaman |
| `--bg-panel` | `#FBFCF1` | `#1B261F` | Permukaan solid (stone, ikon profil, pcard, avatar) |
| `--bg-soft` | `#E9EED0` | `#222F27` | (tidak terpakai di halaman ini) |
| `--bg-hover` | `#E3EACB` | `#2B3A31` | (tidak terpakai) |
| `--bg-selected` | `#DCE6C2` | `#2F4235` | (tidak terpakai) |
| `--border` | `#D3DDB8` | `#35463B` | (tidak terpakai) |
| `--border-strong` | `#B3C497` | `#4B6154` | Border tombol, link, finale, scrollbar |
| `--text` | `#1E2B22` | `#EEF2DC` | Teks utama |
| `--text-2` | `#3D5043` | `#C3CDB4` | Teks sekunder (paragraf, deskripsi) |
| `--text-3` | `#506453` | `#A9B59D` | Teks tersier (handle, legal, figcaption penutup) |
| `--accent` | `#3E7A47` | `#B5D58A` | Hijau utama (fokus ring, "mine" wordmark) |
| `--accent-2` | `#5E9A5F` | `#8FBF7E` | Border aksen, hover, kutip besar penutup |
| `--accent-soft` | `#DDE8C4` | `#2E4333` | Latar state aktif, finale, hover `.out`, selection |
| `--accent-ink` | `#FFFFFF` | `#14200F` | (tidak terpakai) |
| `--accent-text` | `#2B6436` | `#B5D58A` | Teks berwarna hijau ukuran kecil/sedang |
| `--spark` | `#E8873A` | `#F2A766` | Oranye (lihat aturan 0.5) |
| `--ink` | `#1E2B22` | `#EEF2DC` | Tombol solid, brand pill (inversi tema) |
| `--ink-on` | `#F1F3DC` | `#16211A` | Teks di atas `--ink` |
| `--frame` | `#F6F8E7` | `#18231C` | Bingkai hero |
| `--panel-dark` | `#24402D` | `#223329` | Verse panel |
| `--pd-text` | `#F1F3DC` | `#EEF2DC` | Teks di panel gelap |
| `--pd-t2` | `#C9D6B3` | `#C3CDB4` | Teks sekunder di panel gelap |
| `--pd-accent` | `#B9D98E` | `#B9D98E` | Aksen di panel gelap (sama di kedua tema) |
| `--banner` | `#1E2B22` | `#0E1510` | Latar banner footer |
| `--banner-text` | `#F1F3DC` | `#EEF2DC` | Wordmark banner |
| `--pill-mark-a` | `#BFDD96` | `#3E7A47` | Warna logo di brand pill |
| `--pill-mark-b` | `#8FBF7E` | `#5E9A5F` | (tidak terpakai) |
| `--mark-a` | `var(--accent)` | idem | Warna logo default (di-override per konteks) |
| `--mark-b` | `var(--accent-2)` | idem | (tidak terpakai) |

Konteks override `--mark-a`: `.brand` memakai `--pill-mark-a`, `.avatar` memakai `--text`. Senyum logo selalu `--spark`.

### 2.2 Glass, garis, bayangan

| Token | Light | Dark |
|---|---|---|
| `--glass` | `rgba(251,252,241,.66)` | `rgba(27,38,31,.62)` |
| `--glass-2` | `rgba(247,250,234,.72)` | `rgba(34,47,39,.58)` |
| `--glass-3` | `rgba(226,236,200,.62)` | `rgba(47,66,53,.50)` |
| `--glass-line` | `rgba(30,43,34,.12)` | `rgba(238,242,220,.10)` |
| `--glass-hi` | `rgba(255,255,255,.75)` | `rgba(238,242,220,.07)` |
| `--blur` | `blur(18px) saturate(140%)` | sama |
| `--blur-lg` | `blur(26px) saturate(150%)` | sama |
| `--shadow` | `0 18px 50px rgba(30,50,30,.16)` | `0 18px 50px rgba(0,0,0,.45)` |
| `--line` | `rgba(61,80,67,.38)` | `rgba(195,205,180,.34)` |
| `--scrim` | `rgba(30,43,34,.38)` | `rgba(6,10,8,.62)` (tidak terpakai) |
| `--track` | `rgba(30,43,34,.13)` | `rgba(238,242,220,.14)` (tidak terpakai) |

**Peran glass:**
- `--glass`: nav, menu dropdown (menu pakai `--blur-lg`).
- `--glass-2`: tombol default, kartu, callout, item profil, segmented control.
- `--glass-3`: state hover.
- `--glass-line`: border 1px semua permukaan glass.
- `--glass-hi`: highlight inset atas (`inset 0 1px 0 var(--glass-hi)`).
- `--line`: garis putus-putus path "Cara Kerja".

**Elevasi:** `--shadow` hanya dipakai di **hero frame** dan **menu dropdown**. Kartu lain tidak punya drop shadow, hanya border + highlight inset.

### 2.3 Token ilustrasi (`--il-*`)

| Token | Light | Dark | Peran |
|---|---|---|---|
| `--il-base` | `#4B8A50` | `#2F4A38` | Rumput dasar, latar semua art |
| `--il-base2` | `#54925A` | `#355340` | Garis rumput (stripe) |
| `--il-mid` | `#8BAE5F` | `#587B4B` | Gundukan, outline bunker |
| `--il-sand` | `#E2E4C3` | `#C9CDA5` | Bunker (tepi gradient) |
| `--il-sand-in` | `#D0D3AB` | `#B3B88E` | Bunker (tengah gradient), garis tipis |
| `--il-dark` | `#25331F` | `#0F1712` | Kepala, dasar bendera, header kalender |
| `--il-cream` | `#F3F5DF` | `#E3E8C8` | Objek utama, jalur "akan datang" |
| `--il-tea` | `#7A5230` | `#6B4A2C` | Isi cangkir teh |
| `--il-fig` | `#E8873A` | `#F2A766` | Oranye figur/bendera (setara `--spark`) |
| `--il-done` | `rgba(30,43,34,.36)` | `rgba(0,0,0,.34)` | Jalur sudah dibaca |

Class helper: `.il-base .il-base2 .il-mid .il-sand .il-s0 .il-s1 .il-dark .il-cream .il-fig .il-done .il-ahead`.
`.il-done` dan `.il-ahead` mengatur **stroke**, sisanya **fill** (kecuali `.il-sand` yang punya gradient fill + stroke `--il-mid` lebar 24).

### 2.4 Latar mesh (`--mesh`)

Lima `radial-gradient` bertumpuk di `body` (`no-repeat`):

| # | Posisi | Ukuran | Warna light | Warna dark |
|---|---|---|---|---|
| 1 | 8% -120px | 1000×620 | `rgba(86,128,78,.55)` | `rgba(88,123,75,.42)` |
| 2 | 100% -60px | 900×560 | `rgba(139,174,95,.55)` | `rgba(181,213,138,.12)` |
| 3 | 70% 640px | 900×520 | `rgba(139,174,95,.20)` | `rgba(88,123,75,.20)` |
| 4 | 0% 62% | 800×600 | `rgba(172,196,128,.28)` | `rgba(47,66,53,.55)` |
| 5 | 100% 100% | 900×600 | `rgba(120,160,100,.25)` | `rgba(88,123,75,.20)` |

Semua `transparent` di 60-66%. Latar ini hanya efek warna, tanpa gambar.

### 2.5 Mekanisme tema (CSS)

Urutan: `:root` (light) → `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }` → `:root[data-theme="dark"]`.

> Catatan: karena `<html data-theme="light">` sudah hard-coded dan script `<head>` selalu menyetel atribut ini, blok `@media` **tidak pernah aktif** (dead code). Tema sebenarnya ditentukan 100% oleh `data-theme`.

### 2.6 Warna hard-coded (tidak ikut ganti tema)

Ini penting kalau mau bikin ilustrasi baru atau mengubah palet.

| Lokasi | Hex | Catatan |
|---|---|---|
| Mushaf di hero & kartu 01 | `#F6F8E6`, `#E7EBCB`, garis `#A5B67E` | Halaman buku krem |
| Kartu 02 | `#fff` (garis & segitiga bendera) | |
| Kartu 04 | stroke `#F3F5DF` (centang), `#25331F` (checkbox kosong) | Setara `--il-cream`/`--il-dark` light |
| Bayangan SVG | `#000` opacity .16-.26 | Aman di kedua tema |
| Banner footer (pattern, trail, bendera) | `#B9D98E`, `#0E1510`, `#F1F3DC`, `#E8873A` | Banner selalu gelap |
| Karakter footer | `#9CC36F`, `#E6ECD0`, `#E0782F`, `#9B6440`, `#B07448`, `#25282B`, `#3A2318`, `#2F5A3B`, `#244A30`, `#F2C14E`, `#F4F6E2`, dll. | Ilustrasi tetap, tidak berubah di dark |
| Logo di dalam mushaf karakter | `#F1F3DC`, `#E8873A` | |

---

## 3. Tipografi

**Family:** `'Libre Baskerville', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif` (token `--font`).
**Dimuat:** 400, 700, italic 400 (`display=swap`).
**Base:** `16px / 1.7`, `-webkit-font-smoothing: antialiased`, `text-rendering: optimizeLegibility`.
**Semua heading/p/blockquote:** `overflow-wrap: anywhere`.

| Peran | Ukuran | Weight | Line-height | Letter-spacing | Warna |
|---|---|---|---|---|---|
| Wordmark `.wm` | `clamp(84px, 11.6vw, 160px)`; ≤960: `clamp(72px, 24vw, 150px)` | 700 | .9 | -.035em | "Khat" `--text`, "mine" `--accent`, titik `--spark` |
| `.kp` (Khatam Planner) | `clamp(17px, 1.6vw, 20px)` | 400 italic | 1.3 | 0 | `--text-2` |
| `.hero-sub` | `clamp(17px, 1.6vw, 20px)` | 400 | 1.65 | | `--text` |
| h2 | `clamp(30px, 4.4vw, 52px)` | 700 | 1.12 | -.02em | `--text` |
| h3 (section) | `clamp(23px, 2.8vw, 32px)` | **400** | 1.28 | -.01em | `--text` |
| `.lede` | `clamp(16px, 1.5vw, 19px)` | 400 | 1.7 | | `--text-2` |
| Paragraf `.bg1-body` | 16px | 400 | 1.7 | | `--text-2` |
| `.pull` | `clamp(20px, 2.4vw, 28px)` | italic | 1.4 | | `--accent-text` |
| Card h3 | 18px | 700 | 1.35 | -.005em | `--text` |
| Card `.num` | 14px | italic 400 | | | `--accent-text` |
| Card p | 14.5px | 400 | 1.7 | | `--text-2` |
| `.p-txt` | 14.5px / 1.5 | | | | b: 700 `--text`; span: 13.5px / 1.55 `--text-2` |
| Step `b` | 20px | 700 | 1.3 | | |
| Step `.d` | 15px | 400 | 1.7 | | `--text-2` |
| Verse panel quote | `clamp(20px, 2.3vw, 27px)` | italic | 1.5 | | `--pd-text` |
| Closing quote | `clamp(24px, 3.6vw, 40px)` | italic | 1.38 | -.01em | `--text` |
| Closing `.c-lines p` | `clamp(17px, 1.8vw, 21px)` | 400 | 1.6 | | |
| `.finale` | `clamp(18px, 2.2vw, 24px)` | 700 | 1.55 | | |
| Figcaption | 14px | 400 | | | verse panel `--pd-t2`; penutup `--text-3` |
| Footer h2 | `clamp(28px, 3.2vw, 38px)` | 700 | | | |
| `.p-name` | 26px | 700 | 1.2 | -.02em | |
| `.p-handle` | 15px | 400 | 1.4 | | `--text-3` |
| `.p-bio` | 16px | | | | |
| `.p-tags` | 15px | | | | `--accent-text` |
| `.btn` | 14px (lg 15px) | 700 | 1.2 | | |
| `.seg button` | 12.5px | 700 | 1 | | |
| `.links a` | 13.5px | 400 | 1.2 | | |
| `.menu a` | 16px | 400 | | | |
| `.legal` | 13.5px | 400 | | | `--text-3` |

**Kutipan besar (tanda " dekoratif)** lewat `::before` content `"\201C"`, `font-style: normal`:
- Verse panel: 84px, line-height .7, `--pd-accent`, margin-bottom 6px.
- Penutup: 96px, line-height .6, `--accent-2`, margin-bottom 8px.

**Lebar baca maksimum:** paragraf `34em`, `.hero-sub` `19em`, `.vp-copy p` `30em`, `.foot-copy p` `22em`, `.p-bio` `24em`, `.step .d` `20em`, `.pull` `20em`, `.lede` `34em`.

---

## 4. Spacing, Radius, Border, Elevasi, Z-index

### 4.1 Spacing yang dipakai

Nilai tunggal: 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28px.

| Konteks | Nilai |
|---|---|
| Padding horizontal halaman | 22px (≤960px: 14px) |
| Padding atas section `.sec` | `clamp(60px, 9vw, 112px)` |
| Footer padding | `clamp(64px, 9vw, 112px) 22px 28px` |
| Jarak heading ke konten (bento/path/bg1) | `clamp(28px, 4vw, 48px)` |
| Gap grid kartu/profil | 14px |
| Gap `.bg1` | `clamp(24px, 5vw, 72px)` |
| Gap `.verse-panel` | `clamp(24px, 4vw, 56px)` |
| Gap `.path` | `clamp(16px, 3vw, 40px)` |
| Gap `.foot-grid` | `clamp(24px, 5vw, 64px)` |
| Container | `.wrap` max 1180px, `margin-inline: auto`; penutup 780px |

### 4.2 Skala radius

| Radius | Dipakai di |
|---|---|
| 10px | Skip link; (di SVG: baris checklist) |
| 12px | `.ibtn`, brand pill, `.links a`, item menu |
| 14px | `.btn`, `.card-art` |
| 18px | `.nav`, `.menu`, `.callout`, `.pf-list li`, `.hero-art` |
| 22px | `.card`, `.finale` |
| 24px | `.banner`, (mobile) `.frame`, `.verse-panel` |
| 28px | `.frame`, `.verse-panel`, (mobile) `.pcard` |
| 36px | `.pcard` |
| 999px | `.seg`, `.out` |
| 50% | `.stone`, `.finish`, `.p-ic`, `.avatar` |

### 4.3 Border

| Jenis | Nilai |
|---|---|
| Glass surface | `1px solid var(--glass-line)` |
| Tombol/link/ibtn | `1px solid var(--border-strong)`; hover `--accent-2` |
| Stone / ikon profil | `2px` / `1.5px solid var(--accent-2)` |
| Finish | `2px solid var(--spark)` |
| Finale | `1px solid var(--border-strong)` |
| **Gaya "profil"** (pcard, avatar, `.out`) | `1.5px solid var(--text)` |
| Path | `2px dashed var(--line)` |
| Legal | `border-top: 1px solid var(--glass-line)` |

### 4.4 Z-index

`.skip` 100, `.nav-wrap` 60, `.avatar` 2, `.stone` / `.path > li` / `.finish` 1.

### 4.5 Ikon

Gaya Lucide, inline SVG 24×24 viewBox, `stroke="currentColor"`, `stroke-width 2`, round cap/join. Ukuran: 16 (CTA), 17 (ikon profil), 18 (tema, sosmed, CTA lg), 20 (menu), 22 (finish flag). Daftar: sun, moon, menu, x, arrow-right, arrow-down, arrow-up-right, check, minus, plus, grad, brief, scale, cog, video, insta, flag.

---

## 5. Layout & Breakpoint

### 5.1 Peta halaman

```
Nav (sticky, glass pill)
Hero .frame (grid 1fr 1fr)
#background   h2 → .bg1 (5fr/7fr) → .verse-panel
#features     h2 + lede → .bento (4 kolom) → .pf-list (5 kolom)
#how          h2 + lede → .path (3 langkah + finish)
#closing      kutipan → 2 baris → .finale → CTA
Footer #contact   .foot-grid (4fr/8fr): copy | .pcard → .legal
```

### 5.2 Breakpoint (max-width)

| BP | Perubahan |
|---|---|
| **1099px** | `.bento` 4→2 kolom; `.card h3 .tt` min-height dilepas; `.pf-list` 5→2 kolom, item terakhir span penuh |
| **960px** | Padding halaman 14px; nav-wrap margin-inline 14px; `.frame` jadi 1 kolom (`min-height:0`, padding 10, radius 24); `.hero-left` padding `16px 10px 12px`, gap 22; `.hero-bottom` `display: contents` dengan urutan **wordmark → sub → CTA**; `.hero-sub` rata kiri, margin 0; `.cta-row` jadi baris (btn `flex: 1 1 180px`); `.hero-art` aspect-ratio 10/11; `.bg1` 1 kolom & heading tidak sticky; `.verse-panel` 1 kolom radius 24; `.foot-grid` 1 kolom |
| **700px** | `.path` 1 kolom vertikal, garis putus-putus pindah ke kiri (left 27px), `.step` jadi grid `56px 1fr` |
| **600px** | `.bento` & `.pf-list` 1 kolom (item profil horizontal); `.card` padding `10 10 20`; `.pcard` padding 10 radius 28; `.banner` radius 20 aspect 4/2.3; `.trail` disembunyikan; `.avatar` 84px margin `-42px 0 0 12px`; `.p-row` padding `12 8 6`; `.out` `flex: 1 1 140px`; `.p-actions` lebar penuh |
| **420px** | Teks brand disembunyikan, brand padding `8px 10px` |

Catatan: antara 961-1099px hero masih 2 kolom sementara bento sudah 2 kolom.

### 5.3 Safe area & scroll

- `html { scroll-padding-top: calc(env(safe-area-inset-top) + 92px) }`.
- `.nav-wrap { top: calc(safe-area-top + 10px) }`.
- `.bg1-head` sticky di `safe-area-top + 100px` (desktop saja).
- `scroll-behavior: smooth` (dimatikan di reduced-motion).

---

## 6. Spesifikasi Komponen

### 6.1 Tombol

| Varian | Spesifikasi |
|---|---|
| `.btn` | inline-flex, gap 10, padding `13px 20px`, radius 14, 14px/700, border strong, bg `--glass-2`, nowrap. Hover: border `--accent-2`, bg `--glass-3`. Active: `translateY(1px)`. Transisi .15s (background, border-color, transform, filter) |
| `.btn.ink` | bg/border `--ink`, teks `--ink-on`. Hover: `filter: brightness(1.14)` |
| `.btn.lg` | padding `16px 28px`, 15px |
| `.ibtn` | 38×38, radius 12, border strong, transparan, ikon `--text-2`. Hover: bg `--glass-3`, border `--accent-2`, ikon `--text` |
| `.seg` | inline-flex, padding 2, radius 999, bg `--glass-2`, border `--glass-line`. Tombol: min-height 30, padding `6px 12px`, 12.5px/700. `aria-pressed="true"`: bg `--accent-soft`, teks `--accent-text`. Disabled: opacity .45 |
| `.out` | pill, padding `12px 22px`, gap 9, 15px/700, border `1.5px solid --text`, transparan. Hover: bg `--accent-soft` |

CTA utama hero: `.btn.ink` + ikon `arrow-right`, kedua tombol ditumpuk vertikal di desktop. Tombol sekunder: `.btn` + `arrow-down`.

### 6.2 Navigasi

- `.nav-wrap`: sticky, margin `10px 22px 0`, z 60.
- `.nav`: flex, gap 8, padding 8, radius 18, bg `--glass`, `--blur`, border `--glass-line`, inset highlight.
- `.brand`: pill `--ink`, padding `8px 15px 8px 11px`, radius 12, 15px/700, letter-spacing -.02em, gap 9. Isi: logo 20px + teks.
- `.tools`: `margin-left: auto`, gap 6. Isi: `.seg` bahasa, tombol tema, tombol menu.
- `.menu`: absolute `right:0; top: calc(100% + 8px)`, lebar `min(320px, 100%)`, padding 8, radius 18, bg `--glass`, `--blur-lg`, `--shadow`, animasi `drop .24s`. Item: padding `15px 16px`, radius 12, 16px. Hover `--glass-3`. Aktif: `--accent-soft` + `--accent-text` + bold.
- Atribut: `aria-expanded`, `aria-controls="menu"`, `hidden`, `aria-current="true"`.
- **Status:** `.links` (nav horizontal) punya CSS lengkap tapi **tidak ada di markup**. Tombol menu tampil di semua ukuran.

### 6.3 Hero

- `.hero` padding `14px 22px 0`.
- `.frame`: max 1180, padding 14, radius 28, grid 2 kolom gap 14, `min-height: clamp(600px, 80svh, 780px)` (fallback 640), bg `--frame`, border `--glass-line`, `--shadow` + inset highlight.
- `.hero-left`: flex column, padding `24px 18px 14px 22px`.
- `.hero-sub`: `margin: auto 0`, `align-self: flex-end`, rata kanan.
- `.hero-bottom`: flex space-between, align flex-end, gap 20, wrap. Berisi wordmark (kiri) + `.cta-row` (kanan).
- `.kp`: block, margin-top 16.
- `.hero-art`: radius 18, overflow hidden, bg `--il-base`, SVG `absolute inset:0` dengan `preserveAspectRatio="xMidYMid slice"`.
- Animasi masuk: `.rise` dengan `--i` (sub 1, "Khat" 2, "mine" 3, kp 4, CTA 5, art 2), delay `i × 90ms`.

### 6.4 Section "Latar Belakang"

- `.bg1`: grid `5fr 7fr`, align start. Kiri `h3` sticky. Kanan: 2 paragraf, `.callout`, `.pull`.
- `.callout`: margin `1.6em 0`, padding `20px 22px`, radius 18, bg `--glass-2`, border `--glass-line`, inset highlight, teks `--text`.
- `.verse-panel`: margin-top `clamp(40px, 6vw, 80px)`, padding `clamp(26px, 5vw, 60px)`, radius 28, bg `--panel-dark`, teks `--pd-text`, grid 2 kolom.
  - Kiri: h3 + p (`--pd-t2`, margin-top 18).
  - Kanan: `figure.vp-quote` (blockquote italic + figcaption dengan garis 28×1px di depannya).
  - `.strip` (span penuh): flex gap 14, 14px italic `--pd-t2`. Isi: bulatan hijau `--pd-accent` 12px → label "Ramadan" → deretan titik (`radial-gradient` r=2.6px, periode 20px, tinggi 12px, opacity .85) → label "Ramadan" → bulatan `--spark` 12px. `aria-hidden`.

### 6.4a Fitur: kartu (`.card`)

- Grid `.bento`: 4 kolom, gap 14.
- `.card`: flex column gap 10, padding `10px 10px 22px`, radius 22, bg `--glass-2`, border `--glass-line`, inset highlight.
- `h3` dan `p` punya `margin-inline: 10px`.
- `.card-art`: aspect-ratio 360/170, radius 14, bg `--il-base`, margin-bottom 6, SVG viewBox `0 0 360 170` `slice`, `aria-hidden`.
- `h3`: `.num` (block, italic, 14px, `--accent-text`, margin `0 0 2px`) + `.tt` (block, `min-height: 2.7em` supaya deskripsi sejajar, dilepas ≤1099px).

### 6.4b Profil membaca (`.pf-list`)

- `ul` tanpa bullet, margin-top 14, grid 5 kolom gap 14.
- `li`: flex column, gap 12, padding 16, radius 18, bg `--glass-2`, border `--glass-line`.
- `.p-ic`: 36×36 bulat, border `1.5px --accent-2`, ikon `--accent-text`, bg `--bg-panel`.
- Urutan & ikon: Santri/Mahasiswa `grad`, Pekerja `brief`, Night Reader `moon`, Merata `scale`, Custom `cog`.

### 6.5 Cara Kerja (`.path`)

- `ol` grid `repeat(3, 1fr) 56px`, gap `clamp(16px, 3vw, 40px)`.
- `::before`: garis absolute `left:28; right:28; top:28; border-top: 2px dashed var(--line)`.
- `.step`: flex column gap 8. `.stone`: 56×56 bulat, bg `--bg-panel`, border `2px --accent-2`, angka 22px/700 `--accent-text`, margin-bottom 8, z 1.
- Item ke-4 (`aria-hidden`): `.finish` 56×56, border `2px --spark`, ikon `flag` 22px `--spark`.

### 6.6 Penutup

- Section `.closing`, `.wrap` 780px, center.
- Urutan: `figure.verse` → `.c-lines` (2 `p`) → `.finale` → `.btn.ink.lg`.
- `.finale`: margin `clamp(24px, 3vw, 36px) 0`, padding `clamp(22px, 3vw, 34px)`, radius 22, bg `--accent-soft`, border `1px --border-strong`, 700.

### 6.7 Footer & kartu profil (`.pcard`)

- `.foot-grid`: `4fr 8fr`. Kiri: h2 + p. Kanan: `.pcard`.
- `.pcard`: padding 16, radius 36, bg `--bg-panel`, border `1.5px solid --text`.
- `.banner`: relative, overflow hidden, **`container-type: inline-size`**, radius 24, aspect-ratio 10/3.6, bg `--banner`.
  - `.banner-bg` SVG viewBox `0 0 1000 360`: pattern hizb 72×72 (kotak 40 di (16,16) + kotak yang sama diputar 45° di (36,36), stroke `#B9D98E` opacity .11, 1.6px) + grup `.trail` (path putus-putus `#B9D98E` opacity .6, bendera oranye).
  - `.banner-wm`: absolute `left:5%; top:50%; translateY(-54%)`, 700, -.045em, line-height 1, font-size `11.8cqw` (fallback `clamp(42px, 10.8vw, 130px)`). "Khat" `--banner-text`, "mine" `--pd-accent`, titik `--spark`.
  - `.char`: absolute, `bottom:-4%`, `height:76%`, aspect 300/360, `translateX(-50%)`. `.char-f` `left:77%`, `.char-m` `left:90%`. Keduanya memegang mushaf hijau tua (`#2F5A3B`, bingkai emas `#F2C14E`) berlogo Khatmine di tengah.
- `.avatar`: 104×104 bulat, margin `-52px 0 0 22px`, z 2, bg `--bg-panel`, border `1.5px --text`, logo 28px (`--mark-a: --text`), lebar svg 62%.
- `.p-row`: flex wrap space-between, gap 18, padding `14px 14px 8px`. Kiri: nama, handle, bio, hashtag. Kanan: `.p-actions` (TikTok `video`, Instagram `insta`).
- `.legal`: max 1180, margin `clamp(28px, 4vw, 44px) auto 0`, padding-top 18, border-top, flex space-between wrap, gap `6px 18px`, 13.5px `--text-3`. Isi: © tahun (JS) + tagline italic.

---

## 7. Sistem Ilustrasi SVG

### 7.1 Ketergantungan global (PENTING)

Tiga definisi hanya ditulis **sekali** di `<defs>` SVG hero tapi dipakai SVG lain lewat `url(#id)`:

| ID | Isi |
|---|---|
| `#mow` | pattern 110×110, `rotate(-24)`: rect penuh `.il-base` + rect 55×110 `.il-base2` |
| `#sand` | radialGradient `cx 50% cy 48% r 62%`, stop 0 `.il-s0`, stop 1 `.il-s1` |
| `#grain` | filter `feTurbulence fractalNoise baseFrequency .9 numOctaves 2 seed 4` + `feColorMatrix saturate 0`, region 0,0,100%,100% |

Kalau SVG hero dihapus/dipindah, kartu fitur ikut rusak. Di halaman baru, salin `<defs>` ini ke satu SVG tersembunyi global atau ke tiap SVG.

### 7.2 Resep wajib (urutan layer)

1. `<rect fill="url(#mow)">` (rumput).
2. Ellipse/circle besar `.il-mid` (gundukan).
3. (Opsional) bunker `.il-sand`.
4. Jalur titik-titik: `stroke-dasharray=".1 N"` + `stroke-linecap="round"` (N = 24 hero, 20 kartu, 15 busur kartu 03). Lebar stroke 9 hero, 8 kartu, 5 busur.
5. Bayangan: bentuk `#000` opacity .16-.26, digeser sedikit ke kanan-bawah (+3, +5).
6. Objek: `.il-cream` (benda), `.il-fig` (titik fokus), `.il-dark` (kepala/dasar).
7. Grain terakhir: `<rect filter="url(#grain)" style="mix-blend-mode:soft-light" opacity=".5">`.

### 7.3 Hero (viewBox `0 0 520 640`, slice)

| Elemen | Posisi / ukuran |
|---|---|
| Rumput | rect penuh `url(#mow)` |
| Gundukan | circle `cx322 cy376 r262` `.il-mid` |
| Bunker atas-kiri | `M-30 -20 H160 C196 58 150 150 66 168 C14 178 -30 152 -30 152 Z` |
| Bunker bawah-kiri | `M-30 520 C30 470 110 480 130 540 C146 590 100 660 40 668 H-30 Z` |
| Jalur sudah dibaca | `M110 570 C130 520 150 470 205 420`, `.il-done`, 9px, dash `.1 24` |
| Jalur akan datang | `M205 420 C260 372 330 395 345 330 C360 262 290 240 345 190 C372 165 395 150 408 138`, `.il-ahead` |
| Cangkir teh | `translate(172 296)`: bayangan r21, badan cream r19, teh `--il-tea` r13.5, gagang stroke 5 |
| Tasbih | `translate(432 486)`: cincin r27, stroke 9, dash `.1 10.5`, umbai `.il-fig` |
| Bendera | dasar ellipse `(408,138) rx12 ry7.5` `.il-dark`; tiang ke y=56 stroke 4; kain segitiga `409,56 → 448,71 → 409,86` `.il-fig` |
| Pembaca | `translate(205 420)`: badan ellipse `rx29 ry15 rotate(-22)` `.il-fig`, lengan stroke cream 8, mushaf (2 halaman 24×30 rx3 + penanda `.il-fig`) `rotate(-24)`, kepala circle r12.5 `.il-dark` |

### 7.4 Kartu (viewBox `0 0 360 170`)

| Kartu | Makna | Isi utama |
|---|---|---|
| 01 | Posisi baca | Gundukan ellipse `(190,128) rx200 ry110`; jalur done dari `(26,144)` ke `(160,90)`, ahead ke `(336,46)`; pin lokasi `.il-fig` di `(160,90)` dengan lubang cream r7; mushaf kecil |
| 02 | Target | Kalender cream `100,20 160×130 rx16`, header `.il-dark`, 2 cincin cream, titik oranye + bulan sabit di header, grid titik `--il-mid` (5×3), hari target = circle `.il-fig` r12 dengan bendera putih |
| 03 | Profil | 5 pilar cream lebar 34 rx10 (tinggi 46/68/54/38/76, x = 74/124/174/224/274), titik `--il-mid` di tiap pilar, busur putus-putus dari matahari `.il-fig` (46,72) ke bulan cream (326,~70) |
| 04 | Jadwal | 3 baris cream `220×30 rx10` (y 18/56/94), 2 checkbox terisi `.il-dark` + centang, 1 kosong; bar placeholder `--il-mid`; progress bar `220×10` track hitam .2 + fill `.il-fig` lebar 132 (60%) |

### 7.5 Checklist bikin ilustrasi baru

- [ ] Latar `#mow` + gundukan `.il-mid`
- [ ] Hanya `.il-*` atau `var(--il-*)` untuk warna (hindari hex)
- [ ] Satu titik fokus oranye
- [ ] Bayangan `#000` opacity .16-.26
- [ ] Grain `soft-light` .5 di paling atas
- [ ] `aria-hidden="true"` (dekoratif) atau `role="img"` + label
- [ ] `preserveAspectRatio="xMidYMid slice"`, wadah punya `overflow:hidden` + bg `--il-base`
- [ ] Cek di dark mode

---

## 8. Logo & Wordmark

- **Logo (vektor):** `LOGO = {w: 216.5, h: 94.125}`, 3 path: `letters` (fill-rule evenodd), `dots` (3 berlian), `smile` (oranye). Dirender `mark(h)` → lebar = `h × 216.5 / 94.125`. Warna: letters + dots `var(--mark-a)`, smile `var(--spark)`.
- **Ukuran:** 20px (brand pill), 28px (avatar), skala 0.3695 di mushaf karakter.
- **Wordmark teks:** "Khat" `--text` + "mine" `--accent` + "." `--spark`, selalu dua baris di hero (`display:block` per baris), satu baris di banner. Subjudul "Khatam Planner" italic.
- **Tagline:** "Plan Your Khatam, Anytime." (tetap bahasa Inggris di kedua bahasa).
- **Handle/sosmed:** `@khatmine.app`, hashtag `#khatam #mengaji`.

---

## 9. Motion

| Nama | Keyframe | Durasi / easing | Dipakai |
|---|---|---|---|
| `rise` | opacity 0 + translateY(16px) → normal | .5s `cubic-bezier(.215,.61,.355,1)` both, delay `var(--i) × 90ms` | Hero |
| `drop` | opacity 0 + translateY(-8px) → normal | .24s, easing sama | Menu |
| `slidein` | translateX(24px) → normal | (tidak terpakai) | |
| Hover/transisi | | .15s | Tombol, link, stone, ikon |

`prefers-reduced-motion: reduce`: semua animasi & transisi `none !important`, `scroll-behavior: auto`.
Tidak ada animasi scroll-trigger, parallax, atau loop.

---

## 10. Tema, Bahasa, Copy

### 10.1 Tema

- Script inline di `<head>` (sebelum render): ambil `prefers-color-scheme`, lalu override dengan `localStorage['khatmine-theme']` (`light`/`dark`); setel `data-theme` dan `lang`.
- Toggle: `setTheme()` menyimpan ke localStorage, mengganti ikon (`sun`/`moon`) + `aria-label` + `title`.
- `<meta name="color-scheme" content="light dark">` dan `color-scheme` per tema di CSS.
- Tema tidak mengikuti perubahan OS secara live setelah halaman dimuat.

### 10.2 Bahasa (i18n)

- Kunci: `localStorage['khatmine-lang']` (`id`/`en`), default `id`.
- 63 key per bahasa. `data-i18n="key"` → `innerHTML` (boleh `<i>`), `data-i18n-attr="aria-label:key;title:key"` untuk atribut.
- `document.title` selalu "Khatmine - Khatam Planner".
- `SESS` (nama waktu sholat) disiapkan tapi belum dipakai.

### 10.3 Gaya penulisan (ID)

- Sapaan "kamu", gaya santai: "nggak", "udah", "pengin", "gampang".
- Judul = kalimat lengkap + titik: "Niatnya udah ada, waktunya yang sering nggak cukup."
- Label nav & judul section: Title Case pendek ("Kenapa Khatmine", "Fitur", "Cara Kerja", "Ikuti Kami").
- Sitasi hadis: `HR. Bukhari no. 5027` (ID dan EN sama).
- CTA: "Mulai sekarang" / "Lihat caranya" (EN: "Start now" / "See how it works").
- Nama profil: Santri / Mahasiswa, Pekerja / Profesional, Night Reader, Merata Semua Waktu, Custom.
- Nama waktu sholat: Subuh, Dzuhur, Ashar, Maghrib, Isya (EN: Fajr, Dhuhr, Asr, Maghrib, Isha).

---

## 11. Aksesibilitas

- Skip link ke `#main` (muncul saat fokus).
- Landmark: `header`, `nav`, `main`, `footer`; tiap section `aria-labelledby`.
- `<h1>` punya `aria-label` penuh; potongan visual `aria-hidden`.
- SVG dekoratif `aria-hidden`; ilustrasi hero `role="img"` + label.
- Fokus: `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }`.
- Menu: `aria-expanded`, Escape menutup (fokus kembali ke tombol), klik di luar menutup.
- Toggle: `aria-pressed`. Nav aktif: `aria-current="true"`.
- Selection: bg `--accent-soft`, teks `--text`.
- Scrollbar: `scrollbar-width: thin`, thumb `--border-strong`.
- Token `--accent-text` dan `--text-3` sengaja dipisah dari `--accent` untuk kontras teks kecil. **Verifikasi rasio kontras** (terutama `--text-3`, `.kp`, dan figcaption di dark mode) pakai tool kontras sebelum menambah teks kecil baru.

---

## 12. Arsitektur JS

IIFE tunggal tanpa dependensi.

```
util: $, $$, store (try/catch localStorage)
ICON + ic(name, size)            → SVG inline
LOGO + mark(h)                   → logo vektor
hydrateIcons(root)               → [data-icon] (+ data-size), [data-mark]
I18N + t(k) + applyI18n() + setLang()
setTheme() + updateThemeBtn()
menu: setMenu() + updateMenuBtn()
scroll-spy: setActive() + initSpy()  (IntersectionObserver, rootMargin '-35% 0px -60% 0px',
           observe: top, background, features, how, closing, contact;
           hanya 4 id yang menyalakan nav, sisanya mematikan semua)
init()
```

Atribut hook: `data-i18n`, `data-i18n-attr`, `data-icon`, `data-size`, `data-mark`, `data-lang`, `data-nav`, `data-theme` (di `<html>`).

---

## 13. Temuan & Utang Konsistensi (rapikan sebelum dipakai ulang)

| # | Temuan | Dampak |
|---|---|---|
| 1 | Blok `@media (prefers-color-scheme: dark)` tidak pernah aktif karena `data-theme="light"` hard-coded | Dead code; blok token dark duplikat penuh (bisa digabung jadi satu selector) |
| 2 | Teks HTML default ≠ i18n: `hero_sub`, `bg_title` ("Latar Belakang" vs "Kenapa Khatmine"), label nav ("Latar Belakang/Fitur Unggulan/Get in Touch" vs "Kenapa Khatmine/Fitur/Ikuti Kami"), `contact_title` | Yang tampil selalu versi i18n; HTML fallback membingungkan & menyesatkan untuk SEO/no-JS |
| 3 | `.links` tidak ada di markup, menu hamburger tampil di desktop | CSS nav horizontal sia-sia |
| 4 | Tak terpakai: keyframe `slidein`, class `.sr`, `SESS`, ikon `check/minus/plus/arrow-up-right`, token `--border`, `--bg-soft`, `--bg-hover`, `--bg-selected`, `--accent-ink`, `--scrim`, `--track`, `--mark-b`, `--pill-mark-b` | Noise; sebagian mungkin disiapkan untuk app |
| 5 | Warna hard-coded di ilustrasi (lihat 2.6) | Mushaf/ikon krem tidak menyesuaikan dark mode |
| 6 | `#mow`, `#sand`, `#grain` hanya di `<defs>` hero | Kartu bergantung pada SVG hero |
| 7 | `:root` diberi `padding-top/bottom: env(safe-area-*)` dan `box-sizing` | Tidak lazim; bisa menambah ruang ganda di perangkat berponi karena `.nav-wrap` juga memakai safe-area |
| 8 | Strip "Ramadan" di verse panel tidak lewat i18n | Hard-coded (aman karena `aria-hidden`, tapi tidak konsisten) |
| 9 | Hanya 400/700/italic 400 dimuat | Bold-italic akan di-fake |
| 10 | `.card h3 .tt` `min-height: 2.7em` mengasumsikan judul maks 2 baris | Rapuh untuk terjemahan/judul baru |
| 11 | `setActive(null)` untuk `top` dan `closing` | Highlight nav hilang di area itu (kemungkinan disengaja) |
| 12 | Komentar sisa "struktur profil Mayshop, isi Khatmine" | Bersihkan |
| 13 | Antara 961-1099px hero 2 kolom tapi bento 2 kolom | Cek tampilan tablet landscape |

---

## 14. Checklist Halaman/Komponen Baru

- [ ] Pakai token (bukan hex); cek light + dark
- [ ] Permukaan: salah satu dari bg-app / glass / bg-panel / panel-dark
- [ ] Radius sesuai skala 4.2
- [ ] Heading: h2 700, h3 400 (section) atau 700 (kartu)
- [ ] Teks kecil berwarna hijau → `--accent-text`, bukan `--accent`
- [ ] Oranye hanya titik fokus
- [ ] Padding halaman 22 / 14 (≤960), jarak section `clamp(60px, 9vw, 112px)`
- [ ] Border glass `1px --glass-line`; gaya profil `1.5px --text`
- [ ] Hover .15s, active `translateY(1px)`, fokus ring 2px `--accent`
- [ ] Semua teks via `data-i18n` (id + en), nada informal
- [ ] Ikon Lucide stroke 2, ukuran 16-22
- [ ] SVG baru ikuti resep 7.2, `aria-hidden`/`role="img"`
- [ ] Hormati `prefers-reduced-motion`
- [ ] Uji di 1180, 1099, 960, 700, 600, 420px

---

## 15. Starter Snippet

```css
/* Permukaan glass */
.surface-glass {
  background: var(--glass-2);
  border: 1px solid var(--glass-line);
  border-radius: 22px;
  box-shadow: inset 0 1px 0 var(--glass-hi);
}

/* Tombol utama */
.btn.ink {
  display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  padding: 13px 20px; border-radius: 14px;
  font: 700 14px/1.2 var(--font);
  background: var(--ink); color: var(--ink-on); border: 1px solid var(--ink);
  transition: background .15s, border-color .15s, transform .15s, filter .15s;
}
.btn.ink:hover { filter: brightness(1.14); }
.btn.ink:active { transform: translateY(1px); }

/* Kartu profil gaya outline */
.pcard {
  padding: 16px; border-radius: 36px;
  background: var(--bg-panel); border: 1.5px solid var(--text);
}

/* Jalur titik-titik di SVG */
/* <path stroke-width="8" stroke-linecap="round" stroke-dasharray=".1 20" class="il-ahead" fill="none"/> */
```