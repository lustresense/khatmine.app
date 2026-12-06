# Khatmine Brand Kit

**Latest Version:** [`v0.1.0`](./v0.1.0/khatmine-landing.html) (`brand-kit/v0.1.0/` - "Soft Glass Green")  
**UI Kit:** [`v0.1.0/ui-kit/ui-kit.html`](./v0.1.0/ui-kit/ui-kit.html)  
**Brand Guide:** [`v0.1.0/BRAND-GUIDE.md`](./v0.1.0/BRAND-GUIDE.md)  
**Tokens (Single Source of Truth):** [`v0.1.0/tokens/tokens.css`](./v0.1.0/tokens/tokens.css)  
**Full Release History:** [`CHANGELOG.md`](./CHANGELOG.md)

Versioned brand identity, design tokens, self-hosted fonts, UI component kit, mascots, SVG/PNG logos, and landing reference snapshots for Khatmine.

## Version Overview

| Version | Folder | Date | Base Commit / Source | Summary | Status |
| --- | --- | --- | --- | --- | --- |
| [`v0.1.0`](./v0.1.0/khatmine-landing.html) | [`v0.1.0/`](./v0.1.0/) | 2026-12-06 | `khatmine-brand-kit_2.zip` | Soft Glass Green system: `BRAND-GUIDE.md`, `tokens/tokens.css` (light + dark + `--g-*` aliases), self-hosted `fonts/`, live `ui-kit/ui-kit.html`, redesigned `khatmine-landing.html`, PNG previews | **Latest** |
| [`v0.0.1`](./v0.0.1/khatmine-landing.html) | [`v0.0.1/`](./v0.0.1/) | 2026-12-06 | `418ab30` (`c19bb71`) | Initial brand kit: logo SVG/PNGs, Hijabi & Male mascots + parts layers, `preview-sheet.svg`, initial `khatmine-landing.html` | Superseded |

## Quick Token Reference (`v0.1.0/tokens/tokens.css`)

If any spec document disagrees with `v0.1.0/tokens/tokens.css`, **`tokens.css` wins**.

| Token | Alias | Light | Dark | Role |
| --- | --- | --- | --- | --- |
| `--bg-app` | `--g-bg` | `#F1F3DC` | `#0F1812` | App canvas background |
| `--text` / `--ink` | `--g-ink` | `#1E2B22` | `#EEF2DC` | Primary ink & body text |
| `--accent` | `--g-accent` | `#3E7A47` | `#B5D58A` | Primary forest/sage green accent |
| `--lime` | `--g-accent-hi` | `#BCE04C` | `#C6F04E` | Active / completed / CTA on dark surfaces |
| `--spark` | `--g-spark` | `#E8873A` | `#F2A766` | Notification dot, logo smile, max 1 key CTA/screen |

- **Typography (`v0.1.0/fonts/`):** `Libre Baskerville` (400 normal/italic, 700 normal/italic) for display/editorial + `Inter` (500-800) for UI controls, self-hosted via `fonts/fonts.css`. Arabic/Mushaf fonts remain owned by `apps/client`.
- **Visual Law:** No decorative `border`/`outline`/`0 0 0 Npx` strokes; depth comes strictly from tinted layered shadows (`--sh-1`, `--sh-2`, `--sh-in`).

## Versioning Rules (For Future Agents & Contributors)

Always check the highest existing `vMAJOR.MINOR.PATCH` folder in `brand-kit/` and [`CHANGELOG.md`](./CHANGELOG.md) before adding an update. Never overwrite a previously published version folder unless explicitly instructed.

Bump from the latest version according to change scope:

| Segment | Rule | Examples |
| --- | --- | --- |
| **Patch (`v0.0.X`)** | Asset export fixes, broken relative paths, token typo/contrast patches, copy clarifications in docs | `v0.1.0` -> `v0.1.1` |
| **Minor (`v0.X.0`)** | Visual style evolution, new token categories/aliases, new UI kit components, mascot variants, landing refresh | `v0.0.1` -> `v0.1.0` |
| **Major (`vX.0.0`)** | Full rebrand, logo/mascot replacement, or breaking token/CSS architecture overhaul | `v0.1.0` -> `v1.0.0` |

## Checklist for Publishing a New Version

1. Place the new release in `brand-kit/vX.Y.Z/` without modifying older version folders.
2. Verify all relative links inside `vX.Y.Z/` (`./fonts/fonts.css`, `./tokens/tokens.css`, `../png/*.png` in `ui-kit/ui-kit.html`) resolve locally via `file://` or static HTTP server without missing assets.
3. Update this `README.md`:
   - Update `**Latest Version:**` and helper links at the top.
   - Prepend the new row to **Version Overview** and mark the previous latest row as `Superseded`.
4. Prepend `## [vX.Y.Z] - YYYY-MM-DD` to [`CHANGELOG.md`](./CHANGELOG.md) documenting added/changed assets, source archive/commit, and verification checks.
