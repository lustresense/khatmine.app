# Brand Kit Changelog

All notable releases of the Khatmine Brand Kit under `brand-kit/` are documented in newest-first chronological order, starting at `v0.0.1`.

See [`README.md`](./README.md) for the latest version pointer, token reference, version overview table, and bumping rules.

## [v0.1.0] - 2026-12-06

**Type:** Minor Release (Soft Glass Green Visual System v2)  
**Author / Agent:** Ujang (`refactor/v3-clean-arch`)  
**Source Archive:** `khatmine-brand-kit_2.zip` (`74` entries, `2,840,319` bytes)

### Added
- `v0.1.0/BRAND-GUIDE.md`: Comprehensive brand guide covering "Soft Glass Green" visual law, anti-stroke rules, two-level green-tinted shadow depth, CTA rules, logo clearspace, and mascot usage.
- `v0.1.0/tokens/tokens.css`: Single source of truth for light and dark (`:root[data-theme="dark"]` & `prefers-color-scheme: dark`) colors, tinted surfaces (`--t-cream`, `--t-sage`, `--t-mint`, `--t-lime`, `--t-moss`, `--t-forest`), glass surfaces, shadows (`--sh-1`, `--sh-2`, `--sh-in`, `--sh-lime`, `--sh-spark`, `--sh-ink-btn`), radii, and `--g-*` migration aliases.
- `v0.1.0/fonts/`: Self-hosted `Inter` (500, 600, 700, 800) and `Libre Baskerville` (400 normal/italic, 700 normal/italic) `.woff2` files plus `fonts.css`.
- `v0.1.0/ui-kit/ui-kit.html`: Interactive component reference (floating glass navbar, calendar ribbon, cards, buttons, inputs, toggles, light/dark theme toggle).
- `v0.1.0/png/preview-ui-kit.png` and `v0.1.0/png/preview-landing.png` visual previews.

### Changed
- `v0.1.0/khatmine-landing.html` and `v0.1.0/BACA-DULU.txt`: Updated landing reference to use relative `./fonts/fonts.css` and `./tokens/tokens.css` under the Soft Glass Green visual system while preserving existing `logo/`, `mascot-hijabi/`, `mascot-male/`, and `preview-sheet.svg` brand assets.
- Reorganized `brand-kit/` root to follow the same versioned structure as `prototypes/`, moving initial brand kit files into `brand-kit/v0.0.1/`.

### Verification
- Verified `khatmine-landing.html` (`./fonts/fonts.css`, `./tokens/tokens.css`) and `ui-kit/ui-kit.html` (`../fonts/fonts.css`, `../tokens/tokens.css`, `../png/*.png`) relative asset references resolve intact inside `brand-kit/v0.1.0/`.
- Verified light and `:root[data-theme="dark"]` token blocks and `--g-*` aliases in `brand-kit/v0.1.0/tokens/tokens.css`.

## [v0.0.1] - 2026-12-06

**Type:** Initial Release (Brand Kit v1)  
**Author / Agent:** Farchan Deano Muhammad / Ujang (`c19bb71` -> `418ab30`)  
**Source:** `khatmine-brand-kit _1_.zip`

### Added
- Initial SVG & PNG logo suite (`logo/icon-{cream,green,dark}.svg`, `logo/logo-{green,mono-light,mono-dark,color-on-dark,color-on-light}.svg`, and `png/` exports).
- Mascot SVG illustrations and modular canvas parts (`mascot-hijabi/` + 12 parts, `mascot-male/` + 17 parts, plus `png/maskot-{hijabi,cowok}.png`).
- `preview-sheet.svg`, `png/preview-sheet.png`, `BACA-DULU.txt`, and initial `khatmine-landing.html`.
