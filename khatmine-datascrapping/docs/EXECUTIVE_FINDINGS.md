# Executive Findings & Strategic Synthesis: Mushaf Makkah Reverse Engineering

**Audit Date:** 2 November 2026  
**Auditor:** Ujang (Hermes Agent, VM 111)  
**Subject:** Reverse Engineering `web.mushafmakkah.com` & Data Source Architecture for **Khatmine**

---

## 1. Five Most Significant Technical Discoveries

1. **Rendering is Hybrid Bitmap + Vector Percentage Hotspot (Not Pure Font):**  
   Mushaf Makkah does not render Quranic text from webfonts on its reading canvas. Instead, it serves pre-rendered **1352 × 2170 px PNG images** (`/files/masahef/webNewMadina/png/{page}.png`) and overlays transparent HTML `<a>` tags positioned via CSS `inset: top right bottom left`. The percentages are calculated on-the-fly from server-supplied pixel coordinates `[x1, y1, x2, y2]`. This guarantees calligraphic perfection but incurs 150 MB+ bandwidth for 604 pages and sacrifices mobile reflow and native accessibility.

2. **Precise Millisecond Word-Level Audio Timing Exists:**  
   The private `/track` endpoint delivers an audio CDN stream (`https://cdns1.zekr.online/quran/{mushaf}/{sura}/{aya}.mp3`) paired with a `words_timings` array containing exact millisecond ranges (`start_time`, `end_time`, `duration`) for every individual word in the verse. This enables synchronized karaoke-style highlighting of words during playback.

3. **Index Search is 100% Client-Side In-Memory Filtering:**  
   The Surah, Juz, and Hizb drawer search makes zero backend network queries. Upon initial load, `/masahef/{id}/index` delivers the complete 114-surah index (20.1 KB), and the Vue frontend performs real-time substring filtering and Arabic numeral normalization locally in memory.

4. **Rich Multilingual Catalog (58 Works, Including Indonesian):**  
   The `/books` catalog contains 39 Arabic tafsir works and 19 language translations, notably Book ID 205 (*Terjemahan Indonesia - Kompleks King Fahd / LPMQ*). Footnotes are parsed from tokens like `{[2]}` into reactive popovers.

5. **Strict Legal Boundaries Preclude Direct Scraping:**  
   Mushaf Makkah Terms & Conditions Clause 11 (personal noncommercial use only) and Clause 24 (all trademarks, images, and audio remain property of respective owners) legally disqualify direct mirroring or scraping of Mushaf Makkah assets for Khatmine production.

---

## 2. Three Recommended Architectural Decisions for Khatmine

1. **Adopt Dual Rendering: Reflowable Unicode on Mobile, QCF v4 Glyphs on Desktop:**  
   Do not copy Mushaf Makkah's bitmap PNG approach. Mobile devices suffer under fixed-aspect scans. Khatmine should implement:
   - **Mode 1 (Mobile Default):** Responsive reflowed text using verified Tanzil Uthmani text + King Fahd Complex (KFGQPC) Hafs Unicode Font.
   - **Mode 2 (Tablet / Desktop Mushaf):** High-precision page layout using **Quran Foundation QCF v4 vector page webfonts**, delivering 100% printed Madinah page alignment in 25 MB total vector assets instead of 150 MB bitmaps.

2. **Decouple Core Logic into Crux Core (Rust) with Offline Local Packs:**  
   All reading state, khatam schedule projection, page mapping, and reading event deduplication should run in **Crux Core (Rust)**. Quran text, translations (Kemenag/LPMQ), and word timings should be packaged into versioned, checksummed local SQLite / FlatBuffers databases. Khatmine must function completely offline without runtime API calls.

3. **Use Licensed Upstreams (Tanzil + KFGQPC + EveryAyah + Quran Foundation API):**  
   Build an idempotent data ingestion pipeline sourcing clean, legally vetted datasets:
   - Text: Tanzil (CC BY 3.0)
   - Fonts: KFGQPC Developer Portal (EULA permitted for free distribution)
   - Audio & Word Timings: Quran Foundation Audio API & EveryAyah
   - Indonesian Translation & Tafsir: LPMQ Kemenag / EQuran.id.

---

## 3. Product Feasibility & Value Assessment

Is building Khatmine worth it? **Emphatically YES.**  
Mushaf Makkah is a traditional digital reader with high visual fidelity but significant weaknesses: heavy bandwidth consumption, poor mobile readability, locked proprietary assets, and rudimentary khatam tracking. Khatmine can deliver a superior user experience by focusing on **mobile-first reflow, habit continuity across Ramadan, lightweight offline packs, and seamless cross-device synchronization**.
