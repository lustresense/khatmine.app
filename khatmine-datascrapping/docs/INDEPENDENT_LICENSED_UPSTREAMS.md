# Independent Licensed Upstreams

**Assessment date:** 2026-11-02. Endpoints/docs checked live where available. Rights differ by content layer; an API's availability is not itself a license to copy or redistribute data.

## Recommended source hierarchy

1. **Arabic text — Tanzil**, unchanged Uthmani text under stated CC BY 3.0 terms. Include source notice and link; never modify.
2. **QPC Hafs rendering — KFGQPC Unicode Hafs font**, only with the font's own accompanying EULA retained; free-to-use is not open-source. Consider its specific no-sale/no-modification restrictions for font files.
3. **App-delivered translation/audio/tafsir — Quran Foundation API v4**, obey current Developer Terms and Content Sync rules. Do not cache regular API responses beyond one week or create an offline bundle from those responses.
4. **Indonesian layer — LPMQ/Kemenag via EQuran.id or official API request**, after securing a written rights/usage scope. The API docs identify Kemenag as source but do not present a clear license granting bulk/offline redistribution.
5. **Audio — item-by-item licensing**. Use only recordings whose provider/reciter terms permit the intended Khatmine use; distinguish streaming from offline distribution.

## Findings

### Tanzil — Uthmani text

- License page: https://tanzil.net/docs/text_license
- Project text: https://tanzil.net/
- The notice claims **Creative Commons Attribution 3.0** and separately says verbatim copies may be copied/distributed, but changing text is not allowed.
- A website/application may use it if the source is clearly identified and a link to tanzil.net is provided. Include the notice in verbatim copies and reproduce it appropriately in files derived from or containing substantial text.
- Updates: https://tanzil.net/updates/
- Practical rule: treat this as immutable source text; do not normalize, silently substitute orthography, or merge text edits. Keep version/hash/source notice.

### KFGQPC — fonts, Mushaf assets, developer data

- Official developer portal: https://qurancomplex.gov.sa/quran-dev
- Official font portal: http://fonts.qurancomplex.gov.sa/
- The developer portal documents several Riwayat/data packs and font-specific Unicode fields (e.g., `aya_text_unicode` rendered in `kfgqpc_hafs_v3`, Warsh, Shubah). Bundles include fonts and Quran data in document and developer formats (CSV/JSON/XML/HTML5/SQL/TXT etc.).
- Search-indexed EULA text for KFGQPC fonts: copyright/ownership retained by the Complex; free-of-cost permission to use, copy, distribute; font software may not be sold, modified, altered, translated, reverse-engineered, decompiled, disassembled. No warranties. **Confirm the exact official package's accompanying EULA before deployment**; third-party font mirrors are not authoritative.
- Hafs Uthman Taha: relevant options include Unicode KFGQPC Uthmanic Hafs script and Uthman Taha Naskh fonts. They are not interchangeable with glyph-per-page fonts.
- QCF page fonts use a character/glyph for words and 604 page-specific assets. Useful for fixed page layout; considerable data/render complexity.
- Unknown: the portal and public snippets retrieved do not establish blanket rights to redistribute all text datasets, images, or packaged publications. Seek written clarification for commercial/offline product distribution.

### Quran Foundation / Quran.com API v4

- Production API base: `https://apis.quran.foundation/content/api/v4`
- Production OAuth base: `https://oauth2.quran.foundation`; current developer docs: https://api-docs.quran.foundation/
- Current Developer Terms last updated 2026-10-11: https://api-docs.quran.foundation/legal/developer-terms
- API license: non-exclusive, revocable, non-transferable, non-sublicensable access to build Quranic end-user applications. Must keep Quran text unmodified and excerpts contextual/non-misrepresentative.
- Monetization: ads, paid app, subscription, donation, freemium **allowed** when QF content is only within end-user experience and not sold/sublicensed/redistributed as data.
- Separate signed commercial license required before selling/sublicensing/redistributing QF Content/raw data as datasets, API/feed, package, download, or similar.
- Regular API content may not be cached/stored longer than one week. For offline resources supported by Content Sync, Content Sync is the only authorized way to obtain/maintain offline copies; sync at least every 7 days when connected, apply changes. Prepackaged build-time content not authorized by that exception.
- Fonts/Mushaf images: may cache/bundle from QF API or documented CDN URLs as integrated app assets if account remains active in Developer Console and Quran Foundation credit is accessible. No standalone font/image distribution.
- Credit Quran Foundation. QF content includes text, translations, metadata, audio, reflections, etc. Derived data allowing reconstruction remains restricted. No ML-model training without written consent; in-app RAG is allowed only subject to storage/use terms.
- Font guide: https://api-docs.quran.foundation/docs/tutorials/fonts/font-rendering/
  - QCF V1: `code_v1`, mushaf ID 2.
  - QCF V2: `code_v2`, mushaf ID 1.
  - QCF V4 Tajweed: `code_v2`, mushaf ID 19.
  - QPC Hafs Unicode: `text_qpc_hafs`, compatible `UthmanicHafs` font.
  - Uthmani Unicode: `text_uthmani`.
  - Example verses endpoint: `/verses/by_chapter/1?words=true&word_fields=code_v2,text_qpc_hafs&mushaf=1`.

### EQuran.id / LPMQ Kemenag

- Current v2 docs: https://equran.id/apidev/v2
- Live example documented: `https://equran.id/api/v2/surat/1`; v2 base `https://equran.id/api/v2`; tafsir route `GET /api/v2/tafsir/{nomor}`.
- Response structure includes Arabic, transliteration, Indonesian translation, per-ayah audio map, full-surah audio map; docs list six reciters.
- Source attribution says Kementerian Agama Republik Indonesia (`quran.kemenag.go.id`). API is public/keyless per docs; docs describe API caching, but no independent content license or explicit offline redistribution grant was located.
- Recommendation: API access for app display does not automatically authorize local full-corpus mirroring, audio bundling, or commercial redistribution. Request formal terms from EQuran/LPMQ and preserve attribution.

### LPMQ Kemenag direct

- Official web/app portal: https://quran.kemenag.go.id/
- LPMQ product page describes national standard Mushaf (KMA 25/1984), Font LPMQ Isep Misbah, official translation and tafsir works: https://lajnah.kemenag.go.id/info-lpmq/berita-dan-artikel/berita/produk-lpmq-yang-dipublish-dalam-quran-kemenag-2.html
- Font download page: https://lajnah.kemenag.go.id/info-lpmq/unduhan/quran-kemenag/font-lpmq-isep-misbah.html (author LPMQ, 95.27 kB, version 1, dated 2019-09-16). Official site footer says All Rights Reserved; page found no explicit reuse license.
- LPMQ states the font derives from calligrapher H. Isep Misbah's handwriting and was developed by LPMQ IT team for Indonesian Standard Mushaf. Translation authored by a Kemenag committee, first published 1965, revised over time.
- LPMQ's official site offers a service to request Quran API access, indicating formal access request route: https://lajnah.kemenag.go.id/detail
- Safest path: ask permission/terms before embedding font, translations, tafsir or official content in redistributable product. “Government-produced” does not equal public domain.

### AlQuran.cloud / Islamic Network

- API docs: https://alquran.cloud/api ; API base `https://api.alquran.cloud/v1`
- Terms: https://alquran.cloud/terms-and-conditions (last updated 2026-06-14 in retrieved text)
- REST service is keyless/free with soft per-IP rate limit. Content text originally retrieved from GlobalQuran; current terms cite sources including Tanzil and Quran Academy. Honor underlying upstream licenses as well as service terms.
- Text may be reproduced/stored/displayed freely for non-commercial use; commercial reproduction terms request respectful source acknowledgment in colophon as a minimum courtesy. Preserve Uthmani orthography/diacritics.
- Translations are rights-holder contributed or public-domain; translator attribution required on republication; edition identifiers preserved.
- Recitations licensed from reciters/estates for free **non-commercial redistribution** at served bitrates. Copyright remains with audio owners; no clear paid/offline-commercial grant.
- CDN patterns: `https://cdn.islamic.network/quran/audio/{bitrate}/{edition}/{number}.mp3` and `https://cdn.islamic.network/quran/audio-surah/{bitrate}/{edition}/{number}.mp3`; API returns edition/ayah audio URLs. CDN asks for aggressive caching, but that is an infrastructure request, not a broader rights grant.

### EveryAyah / VerseByVerseQuran

- Audio paths: https://everyayah.com/data/
- Timing paths: https://everyayah.com/data/timings_files/
- Example audio directory license pointer: `000_license.html` links to http://www.versebyversequran.com/site/license
- Timing disclaimer says (C) VerseByVerseQuran.com, product/site must link back, files provided as-is and many audio splits manually adjusted, so timing data is not guaranteed 100% accurate.
- No full license text or blanket commercial grant confirmed in extracted sources. Obtain license and reciter-specific rights before offline bundling or commercial deployment.

### mp3quran.net

- Website/catalog: https://mp3quran.net/
- Search did not establish an authoritative broad license that grants Khatmine rights to redistribute recordings or bundle them offline. Treat direct download availability as access only, not permission. Secure license from site and recording rights-holder; record scope/reciter/tracks.

## Mushaf Makkah boundary

- Terms: https://win.mushafmakkah.com/en/pages/terms-and-conditions
- Clause 11: no material from site/software may be taken for reproduction, publication or broadcast except for personal, non-commercial use.
- Clause 24: trademarks, images and audio remain respective owners' property; site/third party grants no license/right regarding trademark, copyright or sale of site/software information/publication material.
- These clauses make the product an unsuitable upstream for Khatmine. Do not scrape/copy/repackage its Quran layouts, images, audio, tafsir, translations, or other publication materials. Build only from separately licensed independent sources.

## Khatmine implementation gates

- Keep an asset-level rights manifest: provider, source URL, exact version/edition/reciter, license URL + date, checksum, attribution text, permitted display/caching/offline/commercial/redistribution uses.
- Separate API display from data distribution; never expose QF credentials, and route OAuth through secure backend.
- Request license clarifications in writing for KFGQPC text bundles, LPMQ, EQuran audio, mp3quran, and every planned offline audio pack.
- “No express license located” means **blocked pending permission**, not implicitly open.
- QA Quran text/rendering against a trusted Mushaf after updates. License permission does not substitute for editorial/content verification.

## Source links

- Tanzil license: https://tanzil.net/docs/text_license
- KFGQPC dev portal: https://qurancomplex.gov.sa/quran-dev
- QF terms: https://api-docs.quran.foundation/legal/developer-terms
- QF fonts: https://api-docs.quran.foundation/docs/tutorials/fonts/font-rendering/
- EQuran v2: https://equran.id/apidev/v2
- LPMQ products: https://lajnah.kemenag.go.id/info-lpmq/berita-dan-artikel/berita/produk-lpmq-yang-dipublish-dalam-quran-kemenag-2.html
- AlQuran.cloud terms: https://alquran.cloud/terms-and-conditions
- EveryAyah timing disclaimer: https://everyayah.com/data/timings_files/000_disclaimer.txt
- Mushaf Makkah terms: https://win.mushafmakkah.com/en/pages/terms-and-conditions
- Islamic Network recitation clarification (community, secondary support response): https://community.islamic.network/d/231-clarification-on-licensing-and-usage-rights-for-quran-recitation-api
- mp3quran: https://mp3quran.net/

**Caution:** This matrix is technical due diligence, not legal advice. Confirm current terms directly with each rights-holder before shipping.