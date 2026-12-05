# User Flows & Interaction Walkthrough: Mushaf Makkah Web

**Investigation Date:** 2 November 2026  
**Subject:** `https://web.mushafmakkah.com`  
**Evidence Source:** Live browser scenario (`capture_full.json`), DOM tree (`page_1_dom.html`), and decompiled component AST (`41e5850.js`).

---

## 1. Mushaf Reading & Page Navigation Flow

```mermaid
graph TD
  A[User lands on /en?mushaf=5&sura=1&aya=1] --> B[Fetch Page Metadata /masahef/5/page/1]
  B --> C[Fetch Background Image /files/masahef/webNewMadina/png/1.png]
  C --> D[Render Responsive Container #page-1.quran-page-wrap]
  D --> E[Compute CSS Inset for each Verse Hotspot]
  E --> F[Display Page with 7 Active Click Targets]
  F -->|Click Next Page / Arrow| G[Fetch Page 2 Metadata & Image]
  F -->|Toggle 2-Page Spread| H[Render Dual Container Side-by-Side]
  F -->|Toggle Night Mode| I[Apply Dark CSS Filter & Canvas Inversion]
```

### Step-by-Step Execution:
1. **Initial Hydration:** The browser requests the page document and receives Nuxt SSR markup. Client-side hydration issues parallel requests to `GET /masahef`, `GET /masahef/5/index`, and `GET /masahef/5/page/1`.
2. **Asset Loading:** As soon as metadata arrives, `<img src=".../1.png">` loads the 1352x2170 calligraphic scan.
3. **Hotspot Overlay:** The component loops over `data.verses`, calculating `top`, `bottom`, `left`, `right` percentages and injecting `<span style="inset: ...">` inside `<div class="aya-wrap-{s}-{a}">`.

---

## 2. Ayah Selection & Context Menu Flow

```mermaid
graph TD
  A[User clicks Verse 1:1 on Screen] --> B[Event click intercepted on aya-wrap-1-1 a.z-100]
  B --> C[Set current_mushaf_position to sura:1, aya:1, word:0 in Vuex]
  C --> D[Add .active CSS class to Ayah Overlay]
  D --> E[Amber Highlight Box Renders over Image]
  E --> F[Mount .AyaMenu at calculated top: 27.0507%]
  F --> G{User Selects Action}
  G -->|Play| H[Trigger Audio Flow]
  G -->|Tafsir| I[Open Tafsir Drawer]
  G -->|Copy Link| J[Write URL to Clipboard & Show Toast]
  G -->|Share| K[Open Share Modal with WebP Card]
  G -->|Bookmark| L[Toggle Bookmark & POST /auth/settings]
```

---

## 3. Audio Playback & Word-Level Synchronization Flow

```mermaid
graph TD
  A[User clicks 'Play aya' in AyaMenu] --> B[GET /track with reciter=8, sura=1, aya=1, has_verses_timings=1]
  B --> C[Server returns JSON with MP3 URL and verses_timings array]
  C --> D[HTML5 Audio Player loads https://cdns1.zekr.online/quran/47/1/001.mp3]
  D --> E[Audio plays in browser]
  E --> F[Audio Engine listens to timeupdate event]
  F --> G[Match currentTime against words_timings start_time and end_time]
  G --> H[Update current_word in Vuex]
  H --> I[Highlight active word rectangle on Mushaf Page]
  E -->|Playback ends for Verse 1| J[Auto-advance to Verse 1:2 and trigger next track]
```

---

## 4. Tafsir & Translation Drawer Flow

```mermaid
graph TD
  A[User clicks 'Interpretation / Translation' Icon] --> B[Open BootstrapVue Sidebar Drawer #BookMenu]
  B --> C[Check active tab: 0=Tafsir, 1=Translation]
  C --> D[Display Content from preloaded Page Payload]
  D --> E[Token parser scans for footnotes {[n]}]
  E --> F[Convert tokens to clickable Popovers b-popover]
  F -->|Hover footnote [2]| G[Show tooltip with explanatory footnote text]
  D -->|Click 'Show other books'| H[List 58 available books from /books catalog]
  H -->|Select Indonesian Complex| I[Fetch book-specific text or re-fetch /page/1 with translation_book_id=205]
  D -->|Click Flag Icon| J[Open Error Report Modal with 3-category rating]
```

---

## 5. Navigation & Instant Search Flow

```mermaid
graph TD
  A[User clicks Menu Icon in Header] --> B[Open Navigation Sidebar #SuraMenu]
  B --> C[Displays 3 Tabs: Suras, Parts (Juz), Hizbs]
  C --> D[User types 'baq' or '2' into input]
  D --> E[Event input triggers getSuraRows filter]
  E --> F[Normalize Arabic numerals: modifyQueryString]
  F --> G[Array.filter on pre-loaded chapters array]
  G --> H[Instant DOM re-render showing Al-Baqarah]
  H -->|Click Al-Baqarah item| I[Navigate router.push to /en?mushaf=5&sura=2&aya=1]
```
