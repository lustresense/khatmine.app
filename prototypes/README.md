# Khatmine HTML Prototypes

**Latest Version:** [`v0.0.1`](./v0.0.1/index.html) (`prototypes/v0.0.1/`)  
**Full Release History:** [`CHANGELOG.md`](./CHANGELOG.md)

Self-contained, server-free (`file://`-ready) multi-page HTML snapshots of the Khatmine Preact client. Extract or open `index.html` directly in any browser without running Python, Node, or Bun.

## Version Overview

| Version | Folder | Date | Base Commit | Summary | Status |
| --- | --- | --- | --- | --- | --- |
| [`v0.0.1`](./v0.0.1/index.html) | [`v0.0.1/`](./v0.0.1/) | 2026-12-06 | `1c151df` | Initial `file://`-ready Preact MPA snapshot (11 HTML routes, mirror of live `apps/client` `0.0.8-alpha`) | **Latest** |

## Versioning Rules (For Future Agents & Contributors)

Always check the highest existing `vMAJOR.MINOR.PATCH` entry in `prototypes/` and [`CHANGELOG.md`](./CHANGELOG.md) before creating a new prototype folder. Do not overwrite an already-published version folder unless explicitly instructed.

Bump from the latest version according to change scope:

| Segment | Rule | Examples |
| --- | --- | --- |
| **Patch (`v0.0.X`)** | Bugfixes, copy edits, broken link/font fixes, minor token/spacing tweaks inside existing screens | `v0.0.1` -> `v0.0.2` |
| **Minor (`v0.X.0`)** | Visual style migration, redesigned screens, new HTML route/page, new interactive prototype flow | `v0.0.1` -> `v0.1.0` |
| **Major (`vX.0.0`)** | Complete visual system replacement or fundamental navigation/architecture overhaul across all routes | `v0.1.0` -> `v1.0.0` |

## Checklist for Publishing a New Version

1. Build or create the new version directory `prototypes/vX.Y.Z/` (from `apps/client`, run `bun scripts/build-html-mpa.ts --version vX.Y.Z`).
2. Verify `prototypes/vX.Y.Z/index.html` opens directly via `file://` with zero module CORS errors, working cross-page `.html` links, and intact `./assets/` + `./fonts/` relative paths.
3. Update this `README.md`:
   - Update `**Latest Version:**` at the top.
   - Prepend the new row to the **Version Overview** table and mark the prior latest row as `Superseded`.
4. Prepend a detailed entry `## [vX.Y.Z] - YYYY-MM-DD` to [`CHANGELOG.md`](./CHANGELOG.md) recording the base commit, author/agent, changes, and verification evidence.
