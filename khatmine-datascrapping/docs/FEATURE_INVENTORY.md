# Comprehensive Feature Inventory: Mushaf Makkah Web & Khatmine Gap

**Investigation Date:** 2 November 2026  
**Subject:** `https://web.mushafmakkah.com` (Edition 5: Hafs - Madinah 3)  
**Methodology:** Live browser scenario capture, runtime DOM & network audit, decompiled AST bundle analysis.

---

## Track A: Mushaf Reader & Page Mapping
- **Observed Edition:** `mushaf=5` corresponds to **Hafs / Madinah (3)** based on King Fahd Complex 1435H print.
- **Total Pages:** 604 canonical pages.
- **Rendering Technology:** Dual PNG/SVG pre-rendered bitmaps served via CDN (`https://api2.mushafmakkah.com/files/masahef/webNewMadina/png/{page}.png`), resolution 1352 × 2170 px.
- **Overlay Layer:** Transparent absolute-positioned HTML `<a>` tags with CSS `inset` percentages calculated on-the-fly from server-supplied `text_highlights` (`x1, y1, x2, y2`).
- **Interactive States:** 
  - Hover: subtle outline change.
  - Active (click): Amber semi-transparent fill (`rgba(245, 166, 35, 0.25)`), verse number circular highlight, and top-positioned floating action menu (`AyaMenu`).
- **Reading Modes:**
  - Single page view (default on mobile and standard desktop).
  - Two-page spread view (active on wide viewports > 1200px via footer switch).
  - Dark Mode: Inverts container background and renders high-contrast text.

---

## Track B: Text, Word-Level & Quran Structure
- **Text Layer:** The page payload (`/masahef/5/page/{n}`) delivers clean Uthmani Arabic text for every verse on the page in the `text` field.
- **Verse Coordinates:** Delivered as an array of line bounding boxes (`text_highlights`), supporting verses spanning multiple lines.
- **Verse Number Coordinates:** Explicitly segmented under `number_highlight` for precise placement of the verse marker icon.
- **Word-Level Highlighting:** The payload includes `word_highlight` entries with `order_in_aya`, allowing the reader to illuminate individual words during audio playback.
- **Morphology / Grammar:** No grammar, root, or Sarf/I'rab tables are exposed on the web interface (classified as `DESKTOP_OR_MOBILE_ONLY`).

---

## Track C: Audio, Murottal & Timing Engine
- **Catalog:** 26 official Qari/reciters available in `/authors` catalog.
- **Narrations (Riwayah):** Hafs from 'Aasim (Narration 1), Warsh from Naafi' (Narration 6), Qalun, الدوري, etc.
- **Audio CDN Host:** `https://cdns1.zekr.online/quran/{mushaf_id}/{sura}/{aya:03d}.mp3` at 128 kbps.
- **Timing Synchronization:** Endpoint `/track` delivers exact millisecond timestamps:
  - Verse-level: `start_time` and `end_time` (e.g. 0 to 5620 ms for 1:1).
  - Word-level: `words_timings` array with `word_index`, `start_time`, `end_time`, `duration` (e.g. word 1: 0–780ms, word 2: 780–1590ms, word 3: 1590–2750ms, word 4: 2750–5475ms).
- **Controls:** Play/pause, track repeat, continuous page playback, audio tray with seeker bar.

---

## Track D: Tafsir, Translation & Books
- **Catalog Size:** 58 books loaded via `GET /books`.
  - **Tafsir (Type 1):** 39 works, primarily classical Arabic (Al-Muyassar, Al-Sa'di, Ibn Kathir, Al-Baghawy, Al-Qurtubi, Al-Tabari, etc.).
  - **Translation (Type 2):** 19 language works, including Indonesian (Book ID 205: *Terjemahan Indonesia - Kompleks King Fahd / LPMQ*), English (Book ID 201: *Sahih International*), French, Urdu, German, Chinese, etc.
- **Footnotes Engine:** Footnotes are embedded in text via tokens like `{[2]}` and expanded dynamically into interactive BootstrapVue popovers (`<b-popover>`).
- **Reporting Mechanism:** Users can flag typos or translation errors via `POST /book-contents/.../report`, providing star ratings for linguistic quality, legal accuracy, and wording clarity.

---

## Track E: Navigation & Search Reality
- **Index Drawer:** Quick-access modal listing 114 Surahs, 30 Juz, and 60 Ahzab, with direct deep linking to the exact target page.
- **Search Behavior:** 
  - The index search box performs **100% client-side JavaScript filtering** over the pre-loaded `sura_rows` array. It does not issue network requests.
  - Arabic numerals and Eastern Arabic numerals (`٠-٩`) are normalized automatically by `modifyQueryString()`.

---

## Track F: Khatam Plan, Reading Habits & Cloud Sync
- **Feature Status:** Classified as `AUTH_REQUIRED_NOT_TESTED` for live writes.
- **Observed Behavior:** 
  - Without authentication, bookmarking triggers a local Vuex commit (`BOOKMARKED_PAGE`), showing a transient toast notification.
  - With authentication, it invokes `POST /auth/settings` to store the active page on the remote database.
  - Khatam plan tracking (target days, daily page quota, completion percentage) is managed via the user account API.

---

## Track G: Social Sharing & Community Features
- **Deep Linking:** Every page, surah, and ayah has a deterministic URL: `https://web.mushafmakkah.com/{locale}?mushaf={id}&sura={s}&aya={a}`.
- **Dynamic Image Generator:** Generates custom social cards for sharing: `https://sync.mushafmakkah.com/sharer/{narration}/{sura}-{aya}.webp`.
- **Copy Actions:** Copies either the direct link or the unvocalized / vocalized verse text to the system clipboard.
