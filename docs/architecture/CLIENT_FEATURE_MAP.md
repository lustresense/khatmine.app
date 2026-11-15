# Client feature map

**Source of truth:** `apps/client/src/app/AstroApp.tsx` route declarations.

| Route | Component | Ownership |
| --- | --- | --- |
| `/dashboard` | `DashboardPage` | Beranda, unchanged in reader migration |
| `/schedule` | `SchedulePage` | Reading plan, unchanged |
| `/quran` | `QuranPage` | Kitab tab, HTML reference port |
| `/reader` | `ReaderPage` | Contextual per-page Mushaf reader, HTML reference port |
| `/prayer` | `PrayerPage` | Salat/Kiblat, unchanged |
| `/account` | `AccountPage` | Account/preferences, unchanged |
| `/posisi`, `/target`, `/jadwal` | Onboarding steps | Unchanged |

## Kitab/Reader component ownership

- `QuranPage.tsx` contains the Kitab surface and its saved-bookmark list.
- `ReaderPage.tsx` contains contextual header, paper, RTL navigation and study controls.
- `ReferenceSheets.tsx` renders navigation, booklist and bottom sheets used only in these routes.
- `reference-ui.tsx` ports exact SVG paths from the supplied HTML for these routes only.
- `reference-booklists.ts` stores local booklist labels/verse keys under an account-scoped key. Existing `KhatmineState.bookmarkedPages` remains the page bookmark source.
- `reference.css` contains only `.kmk`, `.kmr` selectors and their descendants. Color palette is connected to existing design tokens, preserving geometry of the supplied source.

No changes to the global BottomTabBar or other application pages are required.

## Data and licensing

User HTML includes a direct `api.alquran.cloud` fetch and hand-authored offline fallbacks. Those fetch calls and fallback ayat were intentionally **not** ported. The client uses the existing local `@khatmine/domain` loader while data provenance, translation licenses and third-party API policy are reviewed separately. Empty/absent data must show an explicit unavailable state, never fabricated Quran text.
