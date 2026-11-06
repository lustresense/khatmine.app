# Content Catalog

**Scope:** independent inputs suitable for evaluating Khatmine; endpoint schemas and rights are distinct. Verified online 2026-11-02. Not a legal opinion.

## Quran text

| Resource | Coverage / format | Access | Rights summary | Use notes |
|---|---|---|---|---|
| Tanzil Uthmani | Quran Arabic text; downloadable text editions | https://tanzil.net/ ; license https://tanzil.net/docs/text_license | CC BY 3.0 notice; verbatim copying/distribution allowed; changing text prohibited; source notice + link required | Keep text byte-for-byte/orthography intact. Re-check updates; preserve notice in substantial derived files. |
| Quran Foundation Quran.com Content API v4 | Chapter/verse/word data, translations, metadata, audio and tafsir resources | https://apis.quran.foundation/content/api/v4 ; docs https://api-docs.quran.foundation/ | QF developer terms, updated 2026-10-11; in-app display allowed subject to restrictions, data not for unlicensed redistribution | OAuth client credentials for content endpoints; never expose client secret. API access agreement is not an open-data license. |
| KFGQPC developer datasets | Hafs, Warsh, Shubah and other Quran text/layout datasets, including CSV/JSON/XML/TXT, Word/PDF packages | https://qurancomplex.gov.sa/quran-dev | Portal materials identify text/font data; exact license/redistribution scope must be read from the downloaded package's accompanying terms | Hafs Uthman Taha is one rendering/tradition; do not assume every KFGQPC data bundle has the same license. |
| AlQuran.cloud | Multi-edition text and translations via REST | https://api.alquran.cloud/v1 ; API docs https://alquran.cloud/api | Custom terms: text reproduction/storage/display freely for non-commercial use; commercial reproduction requires acknowledgment in colophon as stated by terms; no warranty | Underlying text sourced from Tanzil and Quran Academy; don't conflate service permission with upstream dataset license. |

## Fonts and Mushaf rendering

| Resource | Type | Access / fields | Conditions / caveats |
|---|---|---|---|
| KFGQPC Uthmanic Hafs / Uthman Taha Naskh | Unicode font; Uthmanic Hafs corresponds to Hafs script; Uthman Taha Naskh | Official KFGQPC developer/font portals: https://qurancomplex.gov.sa/quran-dev and http://fonts.qurancomplex.gov.sa/ | EULA surfaced for KFGQPC fonts permits free use/copy/distribution but prohibits sale, modification, reverse engineering/decompilation; retain and verify the exact EULA bundled with target font. Do not treat as open-source. |
| QCF V1/V2 / V4 Tajweed | Glyph-based, page-specific Mushaf fonts; 604 page assets | QF font guide: https://api-docs.quran.foundation/docs/tutorials/fonts/font-rendering/ ; font assets https://verses.quran.foundation/fonts/ | QF terms allow font files to be bundled/cached integrated in an app with active Developer Console account and accessible credit; no separate font download/API redistribution. QCF V4 uses Tajweed-colored glyph/font assets. |
| LPMQ Isep Misbah | Unicode font tailored to Indonesian Standard Mushaf | Official download page: https://lajnah.kemenag.go.id/info-lpmq/unduhan/quran-kemenag/font-lpmq-isep-misbah.html | Official portal marks the site All Rights Reserved; font page names LPMQ as author but does not give a clear reusable license. Obtain permission/terms before bundling/redistributing, especially commercially. |

QF font rendering identifiers: QCF V1 `code_v1` (mushaf ID 2); QCF V2 `code_v2` (ID 1); QCF V4 Tajweed uses `code_v2` (ID 19); Unicode QPC Hafs `text_qpc_hafs` (ID 5); Uthmani text `text_uthmani` (ID 4). These are rendering/data fields, not license declarations.

## Translation and tafsir

| Resource | Contents / source | Access | Rights status |
|---|---|---|---|
| Kemenag Indonesian translation | Official government translation; initially published 1965, revised several times; 2019 version downloadable | LPMQ pages: https://lajnah.kemenag.go.id/info-lpmq/berita-dan-artikel/berita/produk-lpmq-yang-dipublish-dalam-quran-kemenag-2.html ; downloads https://web.lpmqkemenag.id/unduhan.html | No explicit open license surfaced. Attribution alone does not establish permission to redistribute. Request API/data use terms from LPMQ. |
| LPMQ Tafsir | Official tafsir products including tahlili, ilmi, thematic, concise (ringkas); official materials describe Tafsir Tahlili study 2012–2016 | https://lajnah.kemenag.go.id/detail ; Quran Kemenag https://quran.kemenag.go.id/ | Copyright/reuse rights not specified in the inspected pages. Treat as permission-required for copying or bundling. |
| EQuran.id v2 | Surah, Arabic/Latin/Indonesian ayah translations, separate tafsir endpoint; six qari audio mappings | https://equran.id/api/v2/surat/1 ; docs https://equran.id/apidev/v2 ; tafsir `/api/v2/tafsir/{id}` | API documentation attributes source data to Kementerian Agama RI but publishes no clear content license. Treat as API access, not blanket grant to mirror/redistribute. |
| Quran Foundation translations / tafsir | API resource IDs with edition-specific authors/translators | Content API v4 and resource endpoints | QF API terms govern returned content; translation rights may be rights-holder-specific; do not assume public domain. Credit resource attribution; seek separate license for redistributed datasets. |
| AlQuran.cloud translations | Rights-holder contributed or public-domain editions; API preserves edition identifier | https://api.alquran.cloud/v1/edition ; docs https://alquran.cloud/api | Its terms require translator attribution on republication. Translation rights remain with rights holders unless public domain. |

## Audio and timing

| Resource | Format / live locations | Rights summary |
|---|---|---|
| EveryAyah / VerseByVerseQuran | Per-ayah MP3 under https://everyayah.com/data/ ; timing files https://everyayah.com/data/timings_files/ | Audio directory points to VerseByVerseQuran license. Timing disclaimer mandates linkback to VerseByVerseQuran.com and warns timing may be inaccurate. Verify per-reciter scope and commercial terms. |
| Islamic Network / AlQuran.cloud | Per-ayah CDN `https://cdn.islamic.network/quran/audio/{bitrate}/{edition}/{ayah}.mp3`; by-surah CDN `https://cdn.islamic.network/quran/audio-surah/{bitrate}/{edition}/{surah}.mp3`; edition listing via `/v1/edition/format/audio`; manifests at `/quran/info/by-ayah/info.json`, `/quran/info/by-surah/info.json` | Terms say recitations licensed by reciters/estates for free non-commercial redistribution at served bitrates; copyrights retained by reciters/estates. Treat commercial or offline bulk redistribution as requiring written clearance. |
| EQuran.id | Per-ayah and full-surah audio map, qari IDs 01–06 | https://equran.id/api/v2/surat/1 | Docs describe audio functionality, not license/offline rights. Request permission for bundled/offline redistribution. |
| mp3quran.net | Reciter catalog and surah files | https://mp3quran.net/ | Publicly reachable downloads do not establish license. No definitive reuse/offline rights established during this review. Do not bundle or redistribute absent explicit grant. |
| Quran Foundation API audio | Audio resources within QF Content | https://api-docs.quran.foundation/ | QF terms cover audio as QF Content; in-app display permitted under terms; no selling/sublicensing/raw redistribution without signed commercial license. Offline availability only via documented Content Sync when resource supported. |

## Reference records / terms

- Mushaf Makkah Windows terms: https://win.mushafmakkah.com/en/pages/terms-and-conditions. Search-indexed clause text confirms Clause 11 personal, non-commercial restriction and Clause 24 no license to trademarks, images, audio, information/publication materials. Do not use its app/site content as an upstream.
- LPMQ product explanation: https://lajnah.kemenag.go.id/info-lpmq/berita-dan-artikel/berita/produk-lpmq-yang-dipublish-dalam-quran-kemenag-2.html
- Quran Foundation current developer terms: https://api-docs.quran.foundation/legal/developer-terms
- AlQuran.cloud terms: https://alquran.cloud/terms-and-conditions
- Tanzil license: https://tanzil.net/docs/text_license

## Operational recommendation

Prefer Tanzil's unchanged Uthmani corpus with required attribution; QF API for in-app content under current terms; LPMQ products only after confirming grants; selected audio only after item-specific license check. Maintain source, edition, license URL/version, acquisition date, checksum, attribution string, and offline/redistribution flags per asset.