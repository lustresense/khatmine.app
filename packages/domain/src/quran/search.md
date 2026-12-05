# Quran search domain API

Pure search/index helpers. This module accepts caller-supplied source data; it does not load Quran datasets or depend on scraped assets. No shared package exports are changed.

## `normalizeArabic(input: string): string`

Removes Quranic diacritics, tatweel, and annotation marks; folds common alef/hamza forms and ta marbuta; converts Arabic-Indic digits to ASCII. It preserves word spacing and does not transliterate Arabic.

## `parseQuranReference(input: string)`

Parses `surah:ayah` (also `surah ayah`) or a surah number, accepting Arabic-Indic digits. Returns `{ chapter, verse? }`, or `null` for malformed/out-of-range references. Surah range is 1-114; verse is bounded by Quran-wide maximum (7624). Validate verse against supplied chapter metadata when resolving.

## `createQuranIndex(chapters, verses)`

Builds an in-memory index from caller-provided chapter metadata and verse records.

- `findSurahs(query)` matches normalized Arabic name, transliteration, or translation; empty query returns `[]`.
- `search(query)` performs normalized substring matching against supplied Uthmani text and optional `translationId`; returns `{ reference, chapter, verse, snippet }[]`. Empty query returns `[]`.
- `lookupReference(reference)` resolves an exact supplied verse from a `surah:ayah` string; absent/malformed/unsupplied references return `undefined`.

No external data is bundled. Search results retain input ordering and use canonical ASCII `chapter:verse` strings.
