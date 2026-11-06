# Tafsir and Translation Books — Upstream Rights Matrix

**Assessment date:** 2026-11-02. Upstream titles, sources, and rights signals collected from published API docs, publisher pages, and government portals. A title's presence in an API does not grant Khatmine rights to redistribute that work.

## Indonesian layer (LPMQ / Kemenag)

| Title / product | Publisher / authority | API / portal evidence | Rights signal |
|---|---|---|---|
| Al-Qur'an dan Terjemahannya (official Indonesian translation) | LPMQ, Kementerian Agama RI | LPMQ product page: https://lajnah.kemenag.go.id/info-lpmq/berita-dan-artikel/berita/produk-lpmq-yang-dipublish-dalam-quran-kemenag-2.html ; EQuran v2 `/api/v2/surat/{id}` includes Indonesian translation | No explicit open license published. Site footer states All Rights Reserved. API access documented but no bulk/offline redistribution grant. Seek written terms from LPMQ. |
| Tafsir Ilmi | LPMQ | LPMQ product page above; study period 2012–2016 | Same as above. |
| Tafsir Tahlili | LPMQ | LPMQ product page above | Same as above. |
| Tafsir Tematik | LPMQ | LPMQ product page above | Same as above. |
| Tafsir Ringkas | LPMQ | LPMQ product page above | Same as above. |
| EQuran v2 tafsir endpoint | Kemenag RI via EQuran | https://equran.id/apidev/v2 — `GET /api/v2/tafsir/{nomor}` returns structured tafsir per surah | Source attributed to Kemenag; no standalone tafsir license surfaced. API access ≠ redistribution license. |

**Action:** Request formal use/redistribution scope from LPMQ (`https://lajnah.kemenag.go.id/detail`) before any copy/bundle. Attribution alone is insufficient.

## Quran Foundation / Quran.com API v4

| Resource type | Edition IDs / access | Attribution requirement | Redistribution gate |
|---|---|---|---|
| Translations | API returns `resource_id` + `author_name` per edition; edition list at `/resources/translations` | Developer terms require crediting the resource/author | End-user app display permitted under current terms. Raw dataset redistribution requires signed commercial license. |
| Tafsir | Edition IDs under `/resources/tafsirs` with authorship metadata | Same | Same |
| Reflections / Articles | Edition IDs under `/resources/reflections` | Same | Same |
| Mushaf images | Font-based rendering or image URLs via CDN; fonts `https://verses.quran.foundation/fonts/` | Active Developer Console account + accessible credit | Cache/bundle as integrated app assets only. No standalone distribution. |

**Source:** QF Developer Terms 2026-10-11 https://api-docs.quran.foundation/legal/developer-terms and Font guide https://api-docs.quran.foundation/docs/tutorials/fonts/font-rendering/.

## AlQuran.cloud / Islamic Network

| Translation / tafsir edition | Identifier | Rights holder / attribution | Redistribution |
|---|---|---|---|
| Translation editions (multiple languages) | Via `GET /v1/edition/format/translation`; examples `en.asad`, `id.indonesian` | Rights-holder contributed or public domain; API preserves edition ID | Terms require translator attribution on republication; commercial reproduction requests colophon acknowledgment. |
| Tafsir editions | Via `GET /v1/edition/format/tafsir` | Rights-holder specific | Same |
| Audio recitation editions | Via `GET /v1/edition/format/audio` | Reciter / estate | Free non-commercial redistribution at served bitrates per terms; copyright retained. |

**Source:** AlQuran.cloud terms https://alquran.cloud/terms-and-conditions.

## Mushaf Makkah (excluded upstream)

- Windows software bundles 45 tafsir books, 21 translations, 200+ reciters, AI translations.
- Terms Clause 11: personal, non-commercial use only. Clause 24: no license granted for trademarks, images, audio, or publication materials.
- **Do not use** as upstream for any tafsir, translation, or audio.

## Other known tafsir/translation collections (surveyed, rights unconfirmed)

| Collection | Known API / distribution | Risk if used without clearance |
|---|---|---|
| Tanzil translations | https://tanzil.net/trans/ | CC BY 3.0 for text; translation rights vary per contributor. Check each edition's license. |
| Quran.com community translations (legacy) | https://github.com/quran/quran.com-translations | Individual repo licenses; many are CC BY or MIT, but confirm per file. |
| Quranic Arabic Corpus / QuranicArabicCorpus | https://corpus.quran.com/ | Research project; data licenses on download pages. Verify. |
| GlobalQuran (historical) | Archived; AlQuran.cloud cites it as source | No current service; rights uncertain. |
| Open Quran Project / QuranDB | Various GitHub repos | Check each repository's LICENSE. |
| Quranize / QuranEngine | Various GitHub repos | Check each repository's LICENSE. |

## Recommended ingestion path for Khatmine

1. **Indonesian official layer**: formal LPMQ permission → EQuran v2 for API display OR direct LPMQ API grant → bundle only with written scope.
2. **Global/major-language translations**: use QF API for in-app display (terms-compliant); request commercial license for dataset export. Or use AlQuran.cloud translations with translator credit, respecting non-commercial terms.
3. **Tafsir**: AlQuran.cloud tafsir editions with attribution for non-commercial; QF API for app display under terms; never scrape Mushaf Makkah or other proprietary bundles.
4. **Font for Indonesian Mushaf**: LPMQ Isep Misbah font download page shows no open license. Seek explicit grant before embedding.
5. **Asset manifest**: record for every edition — title, author, source URL, license URL + date, rights fields (`display`, `cache`, `offline`, `commercial`, `redistribute`, `modify`), checksum, acquisition date.

## Open items to resolve before ship

- [ ] Written LPMQ terms for translation, all tafsir products, and Isep Misbah font — commercial and offline scope.
- [ ] QF commercial license if any offline corpus or data redistribution planned.
- [ ] Per-reciter audio licenses for any offline bundle from Islamic Network/AlQuran.cloud, EveryAyah, EQuran, or mp3quran.
- [ ] Verification that each AlQuran.cloud translation edition's rights holder permits the intended Khatmine use.
- [ ] Confirmation that Tafsir editions on AlQuran.cloud are free for Khatmine's commercial/non-commercial target.

## Source links

- LPMQ products page: https://lajnah.kemenag.go.id/info-lpmq/berita-dan-artikel/berita/produk-lpmq-yang-dipublish-dalam-quran-kemenag-2.html
- LPMQ font page: https://lajnah.kemenag.go.id/info-lpmq/unduhan/quran-kemenag/font-lpmq-isep-misbah.html
- EQuran v2 docs: https://equran.id/apidev/v2
- QF Developer Terms: https://api-docs.quran.foundation/legal/developer-terms
- QF Font guide: https://api-docs.quran.foundation/docs/tutorials/fonts/font-rendering/
- AlQuran.cloud terms: https://alquran.cloud/terms-and-conditions
- Mushaf Makkah terms: https://win.mushafmakkah.com/en/pages/terms-and-conditions
- Tanzil translations: https://tanzil.net/trans/

**Note:** This matrix identifies rights signals, it does not substitute for contractual clearance. Treat "no express license located" as blocked pending written grant.