# Observed Public Response Schemas (Sanitized Samples)

**Investigation Date:** 2 November 2026  
**Subject:** `https://api2.mushafmakkah.com`  
**Evidence Source:** Live decoded network responses saved in `evidence/sanitized_samples/`.

---

## 1. Page Payload: `GET /masahef/5/page/1`

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "MushafPageResponse",
  "type": "object",
  "properties": {
    "status": { "type": "boolean", "enum": [true] },
    "code": { "type": "integer", "enum": [200] },
    "message": { "type": "string", "enum": ["success"] },
    "data": {
      "type": "object",
      "properties": {
        "id": { "type": "integer", "description": "Page number (1-604)" },
        "qualities": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "url": { "type": "string", "format": "uri" },
              "format": { "type": "string", "enum": ["svg", "png"] }
            }
          }
        },
        "verses": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": { "type": "integer" },
              "page": { "type": "integer" },
              "moshaf_id": { "type": "integer" },
              "narration_id": { "type": "integer" },
              "sura": { "type": "integer", "minimum": 1, "maximum": 114 },
              "aya": { "type": "integer", "minimum": 1 },
              "hafs_aya": { "type": "integer" },
              "part": { "type": "integer", "description": "Juz number (1-30)" },
              "hizb": { "type": "integer", "description": "Hizb number (1-60)" },
              "quarter": { "type": "integer", "description": "Rub el Hizb (1-240)" },
              "text": { "type": "string", "description": "Uthmani Arabic text" },
              "interpretation": {
                "type": "object",
                "properties": {
                  "id": { "type": "integer" },
                  "title": { "type": "string" },
                  "content": { "type": "string" },
                  "footnotes": { "type": "array" },
                  "direction": { "type": "string", "enum": ["rtl", "ltr"] }
                }
              },
              "translation": {
                "type": "object",
                "properties": {
                  "id": { "type": "integer" },
                  "title": { "type": "string" },
                  "content": { "type": "string" },
                  "footnotes": { "type": "object" },
                  "direction": { "type": "string", "enum": ["ltr", "rtl"] }
                }
              },
              "text_highlights": {
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "x1": { "type": "integer" },
                    "y1": { "type": "integer" },
                    "x2": { "type": "integer" },
                    "y2": { "type": "integer" },
                    "sura": { "type": "integer" },
                    "aya": { "type": "integer" },
                    "page_width": { "type": "integer", "enum": [1352] },
                    "page_height": { "type": "integer", "enum": [2170] }
                  },
                  "required": ["x1", "y1", "x2", "y2", "sura", "aya", "page_width", "page_height"]
                }
              },
              "number_highlight": {
                "type": "object",
                "properties": {
                  "x1": { "type": "integer" },
                  "y1": { "type": "integer" },
                  "x2": { "type": "integer" },
                  "y2": { "type": "integer" },
                  "sura": { "type": "integer" },
                  "aya": { "type": "integer" },
                  "page_width": { "type": "integer" },
                  "page_height": { "type": "integer" }
                }
              }
            }
          }
        },
        "chapters": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": { "type": "integer" },
              "name": { "type": "string" },
              "font": { "type": "string" },
              "type": { "type": "string", "enum": ["meccan", "medinan"] },
              "length": { "type": "integer" },
              "border_highlight": {
                "type": "object",
                "properties": {
                  "moshaf_id": { "type": "integer" },
                  "x1": { "type": "integer" },
                  "y1": { "type": "integer" },
                  "x2": { "type": "integer" },
                  "y2": { "type": "integer" },
                  "sura": { "type": "integer" },
                  "page_width": { "type": "integer" },
                  "page_height": { "type": "integer" }
                }
              }
            }
          }
        }
      }
    }
  }
}
```

---

## 2. Audio Track & Word Timing: `GET /track`

```json
{
  "status": true,
  "code": 200,
  "data": {
    "id": 3699,
    "sura": { "id": 1, "name": "Al Fatihah " },
    "aya": 1,
    "word_index": 0,
    "start": 0,
    "end": 5620,
    "mushaf": {
      "id": 47,
      "title": "Khalifa al-Tunaiji - Hafs from 'Aasem - Murattal",
      "narration": { "id": 1, "name": "Hafs from 'Aasem" },
      "type": { "id": 3, "name": "Murattal" },
      "authors": [{ "id": 8, "name": "Khalifa al-Tunaiji" }]
    },
    "has_verses_timings": 1,
    "is_favorited": 0,
    "sounds": [
      {
        "quality": 128,
        "duration": 46,
        "accurate_duration": 46.4195,
        "size": 879149,
        "url": "https://cdns1.zekr.online/quran/47/1/001.mp3"
      }
    ],
    "verses_timings": [
      {
        "id": 12473,
        "aya": 1,
        "start_time": 0,
        "end_time": 5620,
        "words_timings": [
          { "word_index": 0, "word_id": 1, "start_time": 0, "end_time": 780, "duration": 780 },
          { "word_index": 1, "word_id": 2, "start_time": 780, "end_time": 1590, "duration": 810 },
          { "word_index": 2, "word_id": 3, "start_time": 1590, "end_time": 2750, "duration": 1160 },
          { "word_index": 3, "word_id": 4, "start_time": 2750, "end_time": 5475, "duration": 2725 }
        ]
      }
    ]
  }
}
```

---

## 3. Books & Translations Catalog: `GET /books`

```json
{
  "status": true,
  "code": 200,
  "data": [
    {
      "id": 205,
      "slug": "indonesian_complex",
      "title": "Terjemahan Indonesia - Kompleks King Fahd",
      "description": "Terjemahan makna Al-Qur`ān Al-Karīm ke bahasa Indonesia. Terjemahan ini diakui oleh Kementerian Agama Republik Indonesia...",
      "pdf_url": "/pdf/indonesian_complex.pdf",
      "type": 2,
      "languages_id": 10,
      "is_favorited": false,
      "lang": "id",
      "direction": "ltr"
    }
  ]
}
```
*Note: `type: 1` denotes Tafsir (Interpretation), `type: 2` denotes Translation.*

---

## 4. Index Structure: `GET /masahef/5/index`

```json
{
  "status": true,
  "code": 200,
  "data": {
    "chapters": [
      {
        "id": 1,
        "name": "Al-Faatiha",
        "part": 1,
        "page": 1,
        "length": 7,
        "type": "meccan",
        "order": 5,
        "font": "\ufb8d"
      }
    ],
    "parts": [
      { "id": 1, "name": "part 1", "page": 1, "sura": { "id": 1, "name": "Al-Faatiha" }, "aya": 1 }
    ],
    "ahzab": [
      { "id": 1, "name": "hizb 1", "page": 1, "sura": { "id": 1, "name": "Al-Faatiha" }, "aya": 1 }
    ]
  }
}
```
