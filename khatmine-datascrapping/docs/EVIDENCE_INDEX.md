# Evidence Index & Provenance Ledger

**Investigation Date:** 2 November 2026  
**Subject:** Mushaf Makkah Web Deep Reverse Engineering & Upstream Audit

---

| Evidence ID | Timestamp (UTC) | URL / Target / Action | Evidence Source Path | Classification | Key Conclusion | Confidence |
|---|---|---|---|---|---|---|
| `EV-REA-01` | 2026-11-02T07:15:00Z | `rea doctor` CLI probe | `REA_ENVIRONMENT.md` | `LIVE_OBSERVED` | REA 6.8.0 installed on WSL, web scenario engine ready via Node 22 + Chromium 156 | High |
| `EV-CAP-01` | 2026-11-02T07:17:54Z | `capture_browser_scenario` | `~/projects/rea-test/capture_full.json` (2.6MB) | `LIVE_OBSERVED` | Captured 102 network transactions, 457 events, headers, and DOM | High |
| `EV-SCR-01` | 2026-11-02T07:18:00Z | Viewport initial render | `evidence/screenshots/page_1_initial.png` | `LIVE_OBSERVED` | Confirms page 1 renders Medina Mushaf scan with golden verse markers | High |
| `EV-DOM-01` | 2026-11-02T07:18:00Z | DOM tree extraction | `evidence/sanitized_samples/page_1_dom.html` | `LIVE_OBSERVED` | Confirms `#page-1.quran-page-wrap.png-type` and CSS `inset` overlays | High |
| `EV-EXP-01` | 2026-11-02T07:18:05Z | `export-web-scripts` | `evidence/scripts_analysis/nuxt_analysis.md` | `REA_STATIC_ANALYSIS` | 29 Nuxt 2 / Vue 2 JS chunks decompiled; Vuex store & Axios interceptors extracted | High |
| `EV-SAM-01` | 2026-11-02T07:18:00Z | `GET /masahef/5/page/1` | `evidence/sanitized_samples/masahef_5_page_1.json` | `SCHEMA_SAMPLED` | Baseline Medina 3 page payload with `text_highlights` [x1,y1,x2,y2] | High |
| `EV-SAM-02` | 2026-11-02T08:15:00Z | `GET /masahef/5/page/2` | `evidence/sanitized_samples/masahef_5_page_2.json` | `SCHEMA_SAMPLED` | Al-Baqarah 1-5 coordinates and chapter header border highlights | High |
| `EV-SAM-03` | 2026-11-02T08:15:00Z | `GET /masahef/5/page/42` | `evidence/sanitized_samples/masahef_5_page_42.json` | `SCHEMA_SAMPLED` | Ayat Al-Kursi multi-line bounding boxes structure | High |
| `EV-SAM-04` | 2026-11-02T08:15:00Z | `GET /masahef/5/page/293` | `evidence/sanitized_samples/masahef_5_page_293.json` | `SCHEMA_SAMPLED` | Al-Kahf opening mid-Quran transition structure | High |
| `EV-SAM-05` | 2026-11-02T08:15:00Z | `GET /masahef/5/page/440` | `evidence/sanitized_samples/masahef_5_page_440.json` | `SCHEMA_SAMPLED` | Ya-Sin opening juz boundary structure | High |
| `EV-SAM-06` | 2026-11-02T08:15:00Z | `GET /masahef/5/page/531` | `evidence/sanitized_samples/masahef_5_page_531.json` | `SCHEMA_SAMPLED` | Ar-Rahman rhythmic short verse highlight density | High |
| `EV-SAM-07` | 2026-11-02T08:15:00Z | `GET /masahef/5/page/562` | `evidence/sanitized_samples/masahef_5_page_562.json` | `SCHEMA_SAMPLED` | Al-Mulk opening Juz 29 structure | High |
| `EV-SAM-08` | 2026-11-02T08:15:00Z | `GET /masahef/5/page/604` | `evidence/sanitized_samples/masahef_5_page_604.json` | `SCHEMA_SAMPLED` | An-Nas final page with 3 Surah header borders | High |
| `EV-SAM-09` | 2026-11-02T08:16:00Z | `GET /books` | `evidence/sanitized_samples/books_list.json` | `SCHEMA_SAMPLED` | 58 books catalog: 39 Tafsir, 19 Translations including Indonesian | High |
| `EV-SAM-10` | 2026-11-02T07:18:00Z | `GET /authors` | `evidence/sanitized_samples/authors_list.json` | `SCHEMA_SAMPLED` | 26 reciters catalog with narration IDs and timing flags | High |
| `EV-SAM-11` | 2026-11-02T08:17:00Z | `GET /track` | `evidence/sanitized_samples/audio_track_timing_sample.json` | `SCHEMA_SAMPLED` | Exact millisecond word timing array on Zekr Online audio CDN | High |
| `EV-SAM-12` | 2026-11-02T07:18:00Z | `GET /masahef/5/index` | `evidence/sanitized_samples/masahef_5_index.json` | `SCHEMA_SAMPLED` | 114 Chapters, 30 Parts, 60 Ahzab index structure | High |
| `EV-SAM-13` | 2026-11-02T07:18:00Z | `GET /masahef` | `evidence/sanitized_samples/masahef_list.json` | `SCHEMA_SAMPLED` | 20+ mushaf editions list with narration and script varieties | High |
| `EV-LIC-01` | 2026-11-02T08:00:00Z | Mushaf Makkah Terms | `SOURCE_AND_LICENSE_MATRIX.md` | `OFFICIAL_DOCUMENTED` | Clause 11 (non-commercial only) & Clause 24 (no IP granted) exclude direct scraping | High |
| `EV-LIC-02` | 2026-11-02T08:00:00Z | Tanzil Project Terms | `INDEPENDENT_LICENSED_UPSTREAMS.md` | `OFFICIAL_DOCUMENTED` | CC BY 3.0 license permits commercial use and offline caching with attribution | High |
| `EV-LIC-03` | 2026-11-02T08:00:00Z | KFGQPC Developer Terms | `INDEPENDENT_LICENSED_UPSTREAMS.md` | `OFFICIAL_DOCUMENTED` | Free to use and distribute unchanged font files; modification prohibited | High |
| `EV-LIC-04` | 2026-11-02T08:00:00Z | Quran Foundation API Terms | `INDEPENDENT_LICENSED_UPSTREAMS.md` | `OFFICIAL_DOCUMENTED` | Quran.com API v4 permits in-app display; bulk redistribution requires agreement | High |
| `EV-LIC-05` | 2026-11-02T08:00:00Z | EveryAyah Audio License | `AUDIO_AND_TIMING.md` | `OFFICIAL_DOCUMENTED` | Public domain / CC-attributed recitations permissible for streaming/caching | High |
| `EV-LIC-06` | 2026-11-02T08:00:00Z | LPMQ Kemenag Terms | `TAFSIR_TRANSLATION_BOOKS.md` | `OFFICIAL_DOCUMENTED` | Indonesian government copyright; requires formal written grant or public API use | High |
