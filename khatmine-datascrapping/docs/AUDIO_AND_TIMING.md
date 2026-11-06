# Audio and Timing Upstreams

**Assessment date:** 2026-11-02. Audio recording copyright, API/CDN access, and offline rights are separate questions. No endpoint being live establishes permission to redistribute.

## Provider comparison

| Provider | Live format / endpoint | Documentation / rights signal | Khatmine use assessment |
|---|---|---|---|
| EveryAyah / VerseByVerseQuran | Per-ayah MP3 under `https://everyayah.com/data/{reciter}/{surah}{ayah}.mp3` (directory structure varies) | Example directory `https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/000_license.html` points to `http://www.versebyversequran.com/site/license`. Timing disclaimer `https://everyayah.com/data/timings_files/000_disclaimer.txt` requires link back to VerseByVerseQuran.com. | Do not assume commercial/offline redistribution; obtain the referenced full license, check each reciter/recording scope. Attribution/linkback required for timing assets. |
| Islamic Network / AlQuran.cloud | Ayah MP3 `https://cdn.islamic.network/quran/audio/{bitrate}/{edition}/{number}.mp3`; surah MP3 `https://cdn.islamic.network/quran/audio-surah/{bitrate}/{edition}/{surah}.mp3`; inventory `/quran/info/by-ayah/info.json`, `/quran/info/by-surah/info.json` | Terms: https://alquran.cloud/terms-and-conditions. They state recitations licensed from reciters or estates for free, non-commercial redistribution at served bitrates; audio owners retain copyright. CDN recommends edge caching. | Non-commercial streaming/redistribution expressly contemplated at provided bitrates. Paid features, commercial app, offline bundling, alteration, or republishing outside grant require written rights-holder confirmation. Credit reciter/provider where feasible. |
| Quran Foundation | Audio content via authenticated Content API v4 | QF terms: https://api-docs.quran.foundation/legal/developer-terms. Audio falls within “QF Content”; end-user app display allowed; separate signed commercial license for selling/sublicensing/redistribution as data. Offline via Content Sync only where supported. | In-app playback under terms; no standalone audio package/API redistribution without written commercial license. Do not build offline corpus from ordinary API responses. |
| EQuran.id | v2 surah response includes per-ayah audio map and `audioFull` IDs 01–06; docs https://equran.id/apidev/v2 | Documentation describes six qari and MP3/CDN delivery. Does not itself present a recitation license or offline redistribution grant. Source data says Kemenag RI. | Use API display only pending explicit grant. Seek permission from EQuran and/or recording rights-holders for offline, commercial, or bulk use. |
| mp3quran.net | Catalog/site: https://mp3quran.net/; reciter/complete surah downloads | Public catalog and downloadable files; no authoritative blanket license verified during this review. | Treat as access only; do not scrape, bundle, or redistribute without direct written license specifying reciter/tracks, territory, term, commercial use, and offline copies. |

## EveryAyah timing data

Live disclaimer text:

> (C) VerseByVerseQuran.com. You must link back to our site from your product and web-site to use these timings. These timing files are provided as-is. Many of our mp3s have been fixed manually after splitting these files, so this will not provide 100% accurate results.

Implications:

- Timing files have an explicit linkback requirement; show `VerseByVerseQuran.com` credit and a clickable link in Khatmine, including offline screens where practical.
- Timings are not accuracy-certified. Do not use as sole authority for synchronized highlighting or tajwid feedback; test against corresponding audio and correct manually only if license allows derivatives.
- The audio folder has a separate license pointer. Do not infer timing terms extend to audio or all reciters.
- Full referenced license was not independently extracted; no assumption of commercial authorization.

## Islamic Network / AlQuran.cloud endpoint patterns

- Audio edition catalog: `https://api.alquran.cloud/v1/edition/format/audio`
- API surah example: `https://api.alquran.cloud/v1/surah/1/ar.alafasy`
- Ayah media: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/262.mp3`
- Surah inventory JSON: `https://cdn.islamic.network/quran/info/by-surah/info.json`
- Ayah inventory JSON: `https://cdn.islamic.network/quran/info/by-ayah/info.json`
- Supported bitrate examples: 192, 128, 64, 48, 40, 32 kbps (availability varies by edition).
- Surah audio is separate from the API's ayah-level endpoint; use provided inventory manifests.
- CDN cache request is operational, not a grant for use beyond custom terms. Terms call free/non-commercial redistribution; preserve author/reciter attribution.

## Offline-rights decision tree

1. **Only streaming within app?** Verify provider terms and each reciter asset source; credit and honor bitrate/format restrictions.
2. **Offline cache for user playback?** Confirm explicit offline copying right. QF: only documented Content Sync for supported resources, with sync maintenance; do not use standard response dumps. EQuran/mp3quran: written permission required absent published terms.
3. **Bundle audio or offer downloads?** This is redistribution. Require written license naming reciter, recording, commercial status, format, territory, duration, attribution, and takedown process.
4. **Paid app or subscription?** Islamic Network audio terms specify non-commercial redistribution; seek explicit commercial permission. QF allows monetized apps only while content remains app-end-user experience and non-redistributed, subject to its full terms.
5. **Timing/audio synchronization?** Confirm matching reciter, edition, segmentation, and alignment. EveryAyah explicitly warns timings may be inaccurate.

## Khatmine release checklist

- Maintain per-track manifest: reciter, edition, source URL, checksum, duration, encoding/bitrate, upstream owner, license link/version/date, attribution string, and rights fields (`stream`, `cache`, `offline`, `commercial`, `redistribute`, `modify`).
- Keep audio and timing licenses separate. Preserve any license text with bundled assets.
- Do not bulk-fetch/archive public CDNs until a license explicitly permits it.
- Provide online playback as default; offline toggle only for assets whose terms permit it.
- Provide reciter credit in player and track metadata. Provide provider linkback where required.
- Review removal/expiry mechanism and revalidate rights before major release.

## Sources

- EveryAyah audio license pointer: https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/000_license.html
- EveryAyah timing disclaimer: https://everyayah.com/data/timings_files/000_disclaimer.txt
- VerseByVerseQuran full license (linked by upstream): http://www.versebyversequran.com/site/license
- AlQuran.cloud terms: https://alquran.cloud/terms-and-conditions
- AlQuran.cloud CDN guide: https://alquran.cloud/cdn
- Quran Foundation terms: https://api-docs.quran.foundation/legal/developer-terms
- Quran Foundation font/content guide: https://api-docs.quran.foundation/docs/tutorials/fonts/font-rendering/
- EQuran v2 docs: https://equran.id/apidev/v2
- mp3quran: https://mp3quran.net/
- Islamic Network community clarification (support response, not binding license): https://community.islamic.network/d/231-clarification-on-licensing-and-usage-rights-for-quran-recitation-api

**Unresolved:** no verified blanket commercial/offline license for EveryAyah audio, EQuran audio or mp3quran recordings. Obtain terms from source/rightsholder before release.