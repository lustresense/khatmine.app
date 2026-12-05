# Git-linked upstream data

Target locations: `data/github/quran-json`, `data/github/adhan-js`.

Currently these are tracked as gitlinks at `khatmine-data/quran-json` and `khatmine-data/adhan-js`, and their SHA provenance has been verified against upstream GitHub commits. `.gitmodules` has now been restored at the original paths to allow a clean checkout. Runtime Quran loader imports through the existing path.

**Do not move these gitlinks in this architecture bootstrap.** The remote URLs and tracked SHAs are documented in `.gitmodules`; next test a clean checkout, update `packages/domain/src/quran/loader.ts` in the same migration, and verify licensing. Only then change directory paths.
