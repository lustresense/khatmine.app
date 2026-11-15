# Data provenance and usage policy

Khatmine keeps **external upstream sources** separate from **research/scraping**. This directory is the target data governance boundary, not a claim that the existing large datasets have already been moved.

- `github/`: vetted Git-linked Quran and Adhan sources. Repository currently holds gitlinks at `khatmine-data/quran-json` and `khatmine-data/adhan-js`. **Do not move them until submodule metadata and build/import paths are repaired.**
- `scraping/`: restricted research from Mushaf Makkah and Azkar. These sources must not be imported into public bundles, served by API, or released without rights review and written permission where needed.
- `source-manifest.json`: explicit provenance, license status, origin, integrity hash, release authorization.

## Migration constraints

The original `khatmine-datascrapping/` remains untouched until every asset is classified and evidence is preserved. Source availability and public endpoint access do not grant redistribution rights. Never mark a dataset cleared by inference.
