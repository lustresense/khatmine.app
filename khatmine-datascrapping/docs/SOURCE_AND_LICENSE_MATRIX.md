# Source and License Matrix

## Independent Quran Content Upstreams — Verified Licensing Terms (as of 2026-11-02)

| Source | Content Type | Live Endpoint / Access Point | License | Attribution Required | Commercial Use | Redistribution | Offline Rights | Notes / Clauses |
|--------|--------------|------------------------------|---------|---------------------|----------------|----------------|----------------|-----------------|
| **Tanzil** | Uthmani Quran text (6236 ayahs) | https://tanzil.net/docs/text_license<br>Download: https://tanzil.net/ | **CC BY 3.0** | Yes — "Tanzil Project" + link to tanzil.net | Allowed | Allowed (verbatim only) | Allowed (verbatim copies) | No modification permitted. Must preserve diacritics/orthography. Updates at tanzil.net/updates/ |
| **KFGQPC** (King Fahd Glorious Quran Printing Complex) | Mushaf fonts: QCF V1/V2/V4 (glyph-based), Uthmanic Hafs (Unicode), Uthman Taha Naskh, IndoPak Nastaleeq | Developer portal: https://qurancomplex.gov.sa/quran-dev<br>Font CDN: http://fonts.qurancomplex.gov.sa/<br>TTF: http://qurancomplex.gov.sa/TTF/ | **KFGQPC EULA** (proprietary freeware) | Yes — credit KFGQPC | **Not explicitly allowed** — "Free of Cost" license for Use, Copy, Distribute only; **no Sale, Modification, Reverse Engineering** | Distribution of font files allowed **only unmodified** and **free of cost** | Font files may be cached/bundled in apps | Each font has identical EULA: no sale, no modification, no reverse engineering, no decompilation. Mushaf fonts (QCF V1/V2/V4) are page-specific (604 fonts). Unicode fonts (UthmanicHafs, Uthman Taha Naskh) simpler to deploy. |
| **Quran Foundation** (Quran.com) | API v4 (verses, chapters, words, translations, audio, tafsir), QCF V1/V2/V4 fonts, Mushaf images | API: https://apis.quran.foundation/content/api/v4<br>Docs: https://api-docs.quran.foundation/<br>Font CDN: https://verses.quran.foundation/fonts/ | **QF Developer Terms of Service** (2026-10-11) | Yes — credit "Quran Foundation" in app/credits | **Allowed** for end-user apps (subscriptions, ads, freemium) **without separate license** | **Prohibited** without **signed commercial license** (dataset, data feed, API, content package) | **Content Sync only** — 1-week cache limit otherwise; Content Sync required for offline (must sync every 7 days) | Key restrictions: No text modification, no hate/extremism, snippets must preserve context. Font files & Mushaf images: cache/bundle allowed with active dev account + credit. Derived materials (embeddings, RAG) subject to same restrictions. Governing law: New York. |
| **EQuran.id** (LPMQ / Kemenag) | Indonesian API v1/v2: Surah data, ayat (Arabic, Latin, Indonesian translation), tafsir, audio (6 qari) | Base: https://equran.id/api/v2<br>Docs: https://equran.id/apidev/v2<br>Source: Kementerian Agama RI (quran.kemenag.go.id) | **Not explicitly stated on API pages** — implied public/government license | Source attribution to **Kementerian Agama RI / LPMQ** | Likely permitted (government public service) | Likely permitted (public data) | Audio & data accessible offline via API | No formal license page found. Audio: 6 qari (Al-Juhany, Al-Qasim, As-Sudais, Al-Dossari, Al-Afasy, Yasser Al-Dosari). Cache: 24h per docs. |
| **AlQuran.cloud** (Islamic Network) | REST API (text, translations, audio editions), Audio CDN (6,236 ayahs × multiple reciters × bitrates), Image CDN (ayah images) | API: https://api.alquran.cloud/v1<br>CDN: https://cdn.islamic.network/quran/audio/<br>Docs: https://alquran.cloud/api<br>Terms: https://alquran.cloud/terms-and-conditions | **Custom Terms** (Islamic Network) | Yes — attribute translator by name for translations; credit Islamic Network | **Non-commercial** for text reproduction; commercial apps: "respectful acknowledgement in colophon minimum courtesy" | Audio: **Free, non-commercial redistribution** licensed from reciters/estates | **Aggressive caching encouraged** — CDN has no per-client throttle | Text sourced from Tanzil.net + Quran Academy. Audio editions: 50+ reciters. Recitations licensed for **free, non-commercial redistribution** at served bitrates. Translations: public domain or rights-holder contributed. |
| **EveryAyah / VerseByVerseQuran** | Audio murottal (per-ayah MP3), Timing files (word-level) | Audio: https://everyayah.com/data/<br>License: http://www.versebyversequran.com/site/license<br>Timings: https://everyayah.com/data/timings_files/ | **VerseByVerseQuran license** (referenced) | **Mandatory** — "You must link back to our site from your product and website" | Not explicitly addressed; moral caution against paywalling free content | Allowed with attribution + linkback | Timing files provided as-is; audio split manually — not 100% accurate | Copyright remains with reciters. "Implied" public domain rights exercised. No explicit commercial license grant. |
| **Islamic Network** (CDN + AlQuran.cloud) | Audio CDN (same as AlQuran.cloud), Prayer times (AlAdhan), other services | CDN: https://cdn.islamic.network/<br>Services: https://islamic.network/services.html | Same as AlQuran.cloud | Same as AlQuran.cloud | Same as AlQuran.cloud | Same as AlQuran.cloud | Same as AlQuran.cloud | Operated by Mamluk, hosted on Bahriya. Source code at 1x.ax. |
| **LPMQ Kemenag** (Indonesian Ministry of Religious Affairs) | Font LPMQ Isep Misbah (Indonesian standard Mushaf font), Indonesian translation (1965, revised), Tafsir (Ilmi, Tahlili, Tematik, Ringkas) | Font download: https://lajnah.kemenag.go.id/info-lpmq/unduhan/quran-kemenag/font-lpmq-isep-misbah.html<br>Portal: https://quran.kemenag.go.id/<br>API request: https://lajnah.kemenag.go.id/detail (Permohonan API) | **All Rights Reserved** (LPMQ) — no explicit open license published | Credit LPMQ / Kementerian Agama | **Unclear** — government publication, likely free for Indonesian public use | Font: downloadable but "All Rights Reserved" | Font installable on PC for web use | Font developed by LPMQ IT team from calligrapher Isep Misbah handwriting. Standard per KMA No. 25/1984 (Rasm Usmani). Translation & tafsir are official Indonesian government products. |
| **Mushaf Makkah** | Windows software, 10+ Quran publications, 45 tafsir books, 21 translations, 200+ reciters, AI translations (50+ langs) | Website: https://win.mushafmakkah.com/en<br>Terms: https://win.mushafmakkah.com/en/pages/terms-and-conditions | **Proprietary** — Custom Terms & Conditions | Implied (no explicit attribution clause) | **Clause 11**: **Personal, non-commercial use only** — "No material from this site and software may be taken for the purpose of reproduction, publication, or broadcast, in any way, except for personal, non-commercial use." | **Clause 24**: **No license granted** — "All trademarks, images and audio are the property of their respective owners and neither the site nor any third party has granted you in any way any license, right to any trademark, copyright or sale of any of the information and publication materials provided on this website and the software." | Offline access built into Windows software | **Critical for Khatmine**: Clause 11 + 24 effectively **prohibit any reuse, redistribution, or commercial use** of Mushaf Makkah content (text, audio, images, tafsir, translations). Content is for end-user consumption via their software only. |

---

## Summary: Legal Boundaries for Khatmine

| Upstream | Can Khatmine Use? | Under What Conditions? |
|----------|-------------------|------------------------|
| Tanzil Uthmani text | **YES** | CC BY 3.0 — attribute Tanzil, link to tanzil.net, no modifications |
| KFGQPC fonts (Unicode: UthmanicHafs, Uthman Taha Naskh) | **YES** | Free use/copy/distribute **unmodified**, no sale, credit KFGQPC |
| KFGQPC Mushaf fonts (QCF V1/V2/V4) | **YES (technical)** | Same EULA but 604 page-specific fonts — impractical for dynamic rendering |
| Quran Foundation API v4 + QCF fonts | **YES (with constraints)** | End-user app OK (commercial via subscriptions/ads); **no redistribution of raw data/audio**; offline via Content Sync only (7-day sync); credit QF |
| Quran Foundation audio | **NO for redistribution** | Audio is QF Content — same restrictions. Cannot bundle/distribute audio files separately. |
| AlQuran.cloud text (Tanzil-sourced) | **YES** | Non-commercial reproduction free; commercial: acknowledge source |
| AlQuran.cloud audio | **YES (non-commercial only)** | Free non-commercial redistribution licensed from reciters |
| AlQuran.cloud translations | **YES** | Attribute translator by name |
| EQuran.id (Indonesian translation, tafsir, audio) | **LIKELY YES** | Government public data — attribute LPMQ/Kemenag |
| LPMQ Kemenag font (Isep Misbah) | **UNCLEAR** | "All Rights Reserved" — no explicit license; likely free for Indonesian use |
| EveryAyah audio + timings | **YES (with attribution)** | Must link back to versebyversequran.com; not 100% accurate timings |
| Mushaf Makkah | **NO** | Clause 11 (personal non-commercial only) + Clause 24 (no license granted for any content) — **complete exclusion** |

---

## Recommendation for Khatmine

**Use these independent licensed upstreams:**
1. **Tanzil** — Uthmani text (primary text source)
2. **KFGQPC Unicode fonts** (UthmanicHafs1Ver18, Uthman Taha Naskh) — for Mushaf rendering
3. **Quran Foundation API v4** — for translations, tafsir, word-by-word audio (via API, not redistribution)
4. **AlQuran.cloud** — for additional translations & non-commercial audio streaming
5. **EQuran.id** — for Indonesian translation & tafsir (LPMQ official)
6. **EveryAyah** — for word-level timing files (with linkback attribution)

**Do NOT use:**
- Mushaf Makkah content (any layer — text, audio, tafsir, translations, images)
- Quran Foundation raw audio/data redistribution (requires commercial license)
- KFGQPC Mushaf glyph fonts (QCF V1/V2/V4) — technically allowed but architecturally impractical