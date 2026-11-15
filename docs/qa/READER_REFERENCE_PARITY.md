# Kitab and Reader HTML-to-TSX parity audit

**Reference:** user-provided `khatmine_mushaf_per_halaman_adaptive_reader (2).html` on 2026-11-15. **Scope:** only `/quran` and `/reader`.

## Intended visual parity

| Reference element | TSX implementation |
| --- | --- |
| Kitab header and search | `QuranPage.tsx` `.kmk-heading` |
| Two Penanda tiles | `.kmk-bookmark-cards` |
| Lanjut sesuai jadwal | `.kmk-resume` |
| Al-Qur'an book card | `.kmk-chooser` |
| Private bookmark items | `.kmk-saved` |
| Contextual top reader navbar | `.kmr-topbar` |
| Book-style Mushaf sheet and crease | `MushafSheet` `.kmr-mushaf-sheet` |
| Continuous RTL Arabic and verse markers | `.kmr-arabic-flow`, `.kmr-ayah-medallion` |
| Responsive optional two-page spread | `.kmr-spread.is-double` |
| Quick controls and RTL arrow pills | `.kmr-bottom-bar` |
| Surah/Juz/Page bottom sheet | `ReferenceNavigator` |
| Booklist management | `ReferenceBooklistSheet` |
| Mushaf paper themes and font scale | `ReaderPage` settings |

Geometry, icons, content order, typography and spacing are based on the HTML. Only color is mapped to Khatmine tokens. The existing GSAP dependency handles scoped 3D page-turn motion. This **has not yet been certified screenshot-for-screenshot**.

## Deliberate non-parity concerning source content

The HTML prototype contains hardcoded preloaded verses and generated fallback verses, and fetches remote `api.alquran.cloud` editions. Those are replaced by the existing project domain data source. Tafsir and audio without verified content provenance remain explicitly unavailable rather than deceptively simulated. Keep this distinction during review.

## Reproducible acceptance checklist

- [x] GitHub Actions `bun install` succeeded on 2026-11-15 (run 43674108559). Lockfile review for Astro addition remains separately pending.
- [x] `bun run typecheck` in GitHub Actions run 43674108559.
- [x] `bun run build:client` in GitHub Actions run 43674108559.
- [x] `bun run test:api` and `bun run test:domain` in GitHub Actions run 43674108559.
- [ ] Chromium 320/360/390/430/768/1024/1280 viewport comparisons against the HTML reference, screenshot differences documented.
- [ ] Reader initial state, Kitab CTA, page next/previous, keyboard, RTL swipe, page indicator, 114 Surah/30 Juz jump.
- [ ] Ayah click details; booklist create/toggle/persist; account switch isolation; bookmark and back navigation.
- [ ] Paper warm/light/dark, Arabic font size, translation and Latin toggles, 1/2-page spread.
- [ ] No overlap with existing navigation or phone safe areas; iOS Safari and Android WebView physical QA.

The above checks passed on the base TSX port commit; the follow-up saved-ayah patch requires its own CI rerun. Unchecked boxes must remain unchecked until evidence is collected. Scope excludes any edits to Beranda, Jadwal, Salat, or their styles.
