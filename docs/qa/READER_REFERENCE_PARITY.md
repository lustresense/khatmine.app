# Kitab and Reader HTML-to-TSX parity audit

**Reference:** user-provided `khatmine_mushaf_per_halaman_adaptive_reader (2).html` on 2026-11-15. **Scope:** only `/quran` and `/reader`.

## Intended visual parity

| Reference element | TSX implementation |
| --- | --- |
| Kitab header and search | `KitabPage.tsx` `.kmk-heading` |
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

## Immersive reader controls regression (2026-11-15)

**Reported device screenshot:** `IMG_7113.jpeg`. The four-tab application navigation was visible directly below the reader controls.

**Source fix:** `apps/client/src/app/AstroApp.tsx` skips `BottomTabBar` in `/reader`. `MushafPage.tsx` observes reader/document scrolling and conditionally hides the header and reader dock. Feature-local `reference.css` supplies a safe-area-aware glass dock, restrained controls, and distinct narrow-screen reflow. Other feature routes are intentionally unchanged.

- [ ] App tabs absent from Reader DOM but still visible on Kitab, Beranda, Jadwal and Salat.
- [ ] Reader header and floating dock visible on first entry.
- [ ] Downward scroll (past threshold) hides both, upward scroll restores both, scroll to top restores both.
- [ ] Tapping blank mushaf area toggles controls without intercepting verse tap, page-turn or dialog.
- [ ] 320, 360, 390, 430 px layouts show all actions without clipped labels; medium/desktop layout remains usable.
- [ ] Safe-area inset tested on a physical iPhone; reader's last ayah remains reachable at page bottom.
- [ ] Visible keyboard focus and reduced-motion preference remain supported.
- [ ] Repeat in light/dark and warm/light/dark paper styles with navigator, bookmark, tafsir and settings sheets.

Source reviewed: https://github.com/miqdadbadjuber/anti-slop/tree/main/skills/antislop-layoutmobile and its required `antislop.md` core. Automated verification on commit `cfb5709` [Actions run 43693933289](https://github.com/lustresense/khatmine.app/actions/runs/43693933289) passed typecheck, tests, and builds. These controls remain visually unverified until screenshot and interaction evidence exists.

## 0.0.6-alpha immersive full-screen acceptance

Source: /mnt/data/khatmine_mushaf_per_halaman_adaptive_reader (2).html and the iPhone screenshot `IMG_7114.png`. The Android/desktop browser reference remains the accepted geometry, except user-approved Light/Dark-only theme and floating full-screen chrome.

- [ ] The document root and body fill the physical viewport with a matching theme on iOS overscroll; no white band or rubber-band blank gap.
- [ ] Both independent nav pills stay fixed to viewport, and hide upward/downward on scrolling in the requested directions.
- [ ] Navigation tabs only on `/kitab`, never on `/quran` or legacy `/reader` redirect.
- [ ] Light reader uses light paper and light controls; Dark reader uses dark paper and dark controls, no warm option.
- [ ] SVG verse medallions frame Arabic numerals for 1, 22, 23 and three-digit verses with correct RTL behavior.
- [ ] No Unicode emoji icons in the shipped reader controls; all icons are SVG and have descriptive labels.
- [ ] Readers on iPhone Safari, Android Chrome, tablet and desktop show no clipping, overlapping icons or unreadable text.

## 0.0.7-alpha color integration additions

- [ ] Entering /quran avoids one-frame app-shell flash and keeps both floating bars attached to the viewport.
- [ ] Safari address/navigation chrome uses light or dark `theme-color` while in Mushaf and restores previous value on exit.
- [ ] Reader settings, Surah/Juz navigator, verse sheet and Booklist sheet all inherit the active Light/Dark paper palette.
- [ ] Return to /kitab restores normal app appearance and four-tab dock without stale Mushaf CSS variables.


## 0.0.8-alpha Back, floating slide and general Safari overscroll

Source: user-supplied iPhone Safari screenshot `IMG_7115.png`, November 15, 2026. Scope: Mushaf navigation / scroll controls and root background for other routes. The previous accepted layout is unchanged.

### Static and automated gates

- [x] `bun run check:mushaf-ui` confirms Back destination `/kitab`, up/down slide transforms and non-Mushaf root canvas.
- [x] `bun run version:check`, `bun run typecheck`, `bun run test:domain`, `bun run test:api`, `bun run check:data-boundary`, `bun run build:site`, `bun run build:client` pass on the final commit.

Automated evidence: [GitHub Actions run 43701202936](https://github.com/lustresense/khatmine.app/actions/runs/43701202936), code commit `0118d03`. Both checkboxes above refer to executed CI gates, not physical browser verification.

### Manual browser/device gates

- [ ] On physical iPhone Safari, tap Mushaf Back and verify `/kitab` appears with the 4-tab dock.
- [ ] On Mushaf, scroll down and verify header exits *upwards* and dock exits *downwards* with visible motion. Scroll upward to verify the reverse; controls must not intercept touches while hidden.
- [ ] On Beranda, Jadwal, Kitab, Salat and Profil, confirm the top and bottom overscroll region follows the active Light/Dark page canvas without a contrasting white slab.
- [ ] Native Safari pull-to-refresh spinner may remain browser-controlled; ensure application content doesn't reveal a white root canvas when rubber-banding.
- [ ] In Light/Dark and language ID/EN, check 320/360/390/430/768/1024/1280px, modal scroll, standard vertical scroll, keyboard focus and reduced-motion behavior.
- [ ] Confirm no regression to user data, bookmarks, offline progress or the Kitab design.

Security review follows `AGENTS.md` and `docs/security/SECURITY_REVIEW_WORKFLOW.md`. No real-user identity or authorization claim is inferred from UI smoke tests.
