# Page Rendering and Coordinate Mapping Analysis

**Subject:** Mushaf Makkah Web (`mushaf=5`, Hafs Madinah 3)  
**Investigation Date:** 2 November 2026  
**Evidence Source:** Live network trace (`capture_full.json`), DOM inspection (`page_1_dom.html`), and AST extraction of chunk `41e5850.js`.

---

## 1. Actual Rendering Medium

Contrary to pure font-based renderers like Quran.com (which uses QCF glyph webfonts), Mushaf Makkah Web relies on a **hybrid pre-rendered bitmap image + absolute DOM vector hotspot overlay**:

1. **Background Layer:** Pre-rendered image requested from:
   - PNG: `https://api2.mushafmakkah.com/files/masahef/webNewMadina/png/{page}.png`
   - SVG: `https://api2.mushafmakkah.com/files/masahef/webNewMadina/svg/{page}.svg` (declared in `qualities` array)
2. **Native Resolution:** Baseline coordinate space is exactly **1352 px (width) × 2170 px (height)**.
3. **Interactive Hotspot Layer:** An SVG/HTML layer superimposed on top of the image container with matching aspect ratio.

---

## 2. API Response Schema for Page Payload

Endpoint: `GET https://api2.mushafmakkah.com/masahef/5/page/{page}?interpretation_book_id=121&translation_book_id=201`

### Key Entities in Observed JSON Payload:
```json
{
  "status": true,
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "qualities": [
      { "url": "https://api2.mushafmakkah.com/files/masahef/webNewMadina/svg/1.svg", "format": "svg" },
      { "url": "https://api2.mushafmakkah.com/files/masahef/webNewMadina/png/1.png", "format": "png" }
    ],
    "verses": [
      {
        "id": 1,
        "page": 1,
        "moshaf_id": 5,
        "narration_id": 1,
        "sura": 1,
        "aya": 1,
        "hafs_aya": 1,
        "part": 1,
        "hizb": 1,
        "quarter": 1,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
        "interpretation": {
          "id": 121,
          "title": "الميسر",
          "content": "...",
          "footnotes": [],
          "direction": "rtl"
        },
        "translation": {
          "id": 201,
          "title": "English- Sahih International",
          "content": "In the name of Allah, the Entirely Merciful, the Especially Merciful.",
          "footnotes": {},
          "direction": "ltr"
        },
        "text_highlights": [
          {
            "x1": 377,
            "y1": 601,
            "x2": 978,
            "y2": 747,
            "sura": 1,
            "aya": 1,
            "page_width": 1352,
            "page_height": 2170
          }
        ],
        "number_highlight": {
          "x1": 382,
          "y1": 601,
          "x2": 452,
          "y2": 749,
          "sura": 1,
          "aya": 1,
          "page_width": 1352,
          "page_height": 2170
        }
      }
    ],
    "chapters": [
      {
        "id": 1,
        "name": "Al-Faatiha",
        "font": "\ufb8d",
        "type": "meccan",
        "length": 7,
        "border_highlight": {
          "moshaf_id": 5,
          "x1": 12,
          "y1": 190,
          "x2": 1338,
          "y2": 335,
          "sura": 1,
          "page_width": 1352,
          "page_height": 2170
        }
      }
    ],
    "parts": [{ "id": 1, "name": "part 1" }],
    "ahzab": [{ "id": 1, "name": "hizb 1" }]
  }
}
```

---

## 3. Mathematical Coordinate Conversion Engine

The frontend converts raw pixel bounding boxes `[x1, y1, x2, y2]` into responsive percentage coordinates via CSS `inset: top right bottom left`:

$$\text{top} = \frac{y_1}{\text{page\_height}} \times 100\%$$
$$\text{right} = \frac{\text{page\_width} - x_2}{\text{page\_width}} \times 100\%$$
$$\text{bottom} = \frac{\text{page\_height} - y_2}{\text{page\_height}} \times 100\%$$
$$\text{left} = \frac{x_1}{\text{page\_width}} \times 100\%$$

### Concrete Example (Surah Al-Fatihah, Ayah 1):
- Given: $x_1 = 377, y_1 = 601, x_2 = 978, y_2 = 747, W = 1352, H = 2170$
- Calculation:
  - $\text{top} = 601 / 2170 = 27.6959\%$
  - $\text{right} = (1352 - 978) / 1352 = 374 / 1352 = 27.6627\%$
  - $\text{bottom} = (2170 - 747) / 2170 = 1423 / 2170 = 65.5760\%$
  - $\text{left} = 377 / 1352 = 27.8846\%$
- Resulting DOM node in `page_1_dom.html`:
  ```html
  <div class="aya-wrap-1-1">
    <a title="بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ" href="#" target="_self" class="z-100 active">
      <span style="inset: 27.6959% 27.6627% 65.576% 27.8846%;"></span>
    </a>
  </div>
  ```

### Multi-line Verses:
For longer verses that wrap across multiple lines (e.g., Ayat Al-Kursi, page 42), the `text_highlights` array contains **multiple bounding boxes**—one for each horizontal line slice occupied by that verse. When activated, all bounding boxes for that verse receive the amber highlight styling simultaneously.

---

## 4. Engineering Trade-off Analysis: Bitmap Hotspots vs. Vector Fonts

| Dimension | Mushaf Makkah (Bitmap + Hotspots) | Khatmine Target (QCF Fonts / Reflow) |
|---|---|---|
| **Calligraphic Fidelity** | 100% exact match to physical printed Madinah mushaf | High (QCF v2/v4 matches printed pages closely) |
| **Bandwidth per Page** | 200 KB – 400 KB per PNG image | 15 KB – 40 KB (glyph webfont or Unicode text) |
| **Responsive Mobile Layout** | Poor (requires pinch-to-zoom or fixed aspect viewport) | Excellent (text reflows naturally to any screen width) |
| **Accessibility (Screen Readers)** | Requires manual ARIA attributes over DOM spans | Native text elements readable by all accessibility tools |
| **Text Selection & Search** | Cannot select text directly from image | Native browser text selection, copy-paste, inline search |
| **Night Mode / Dark Theme** | Requires CSS `filter: invert()` or duplicate asset pack | Native CSS color swap (`color: #e0e0e0; background: #121212`) |
| **Offline Storage Impact** | 604 pages × 250 KB ≈ **150 MB** storage | Fonts + complete Uthmani text ≈ **15 MB – 25 MB** |
| **Legal Feasibility** | **RIGHTS_NOT_GRANTED** (Clause 24 prohibits extraction) | **PERMITTED** (KFGQPC EULA + Tanzil CC-BY 3.0) |

---

## 5. Architectural Recommendation for Khatmine

1. **Dual Reading Mode:**
   - **Mode A (Default Mobile):** Responsive Reflowed Reader using Tanzil Uthmani text + KFGQPC Hafs Unicode Font. Optimized for small screens, offline caching, and accessibility.
   - **Mode B (Tablet / Desktop Mushaf Page):** Page-by-page layout using **Quran Foundation QCF v4 Page Fonts** (where each page 1..604 is rendered using its exact page font containing ligatures and verse boundary marks). This achieves 100% printed mushaf alignment without illegal image scraping.
2. **Hotspot Layer Engine:**
   - If Khatmine later implements interactive page overlays, adopt the percentage-based CSS `inset: top right bottom left` model discovered in Mushaf Makkah, as it is computationally lightweight and resolution-independent.
