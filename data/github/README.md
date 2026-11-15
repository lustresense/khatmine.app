# Git-linked upstream data

Target locations: `data/github/quran-json`, `data/github/adhan-js`.

Currently these are tracked as gitlinks at `khatmine-data/quran-json` and `khatmine-data/adhan-js`, while `.gitmodules` was not found in the inspected branch. Runtime Quran loader imports through the existing path.

**Do not move these gitlinks in this architecture bootstrap.** First restore/verify their remote URLs and provenance, identify tracked SHAs, test a clean checkout, update `packages/domain/src/quran/loader.ts` in the same migration, and verify licensing. Only then change directory paths.
