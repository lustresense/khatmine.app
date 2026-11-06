# API and Network Architecture Audit: Mushaf Makkah

**Investigation Date:** 2 November 2026  
**Subject:** `web.mushafmakkah.com` and upstream service infrastructure  
**Evidence Source:** REA scenario capture (`capture_full.json`, 102 transactions, 457 events), curl probes, AST static code analysis.

---

## 1. Domain Map & Network Topology

The Mushaf Makkah platform is split into four distinct network domains:

```text
[ Client Browser / Native App ]
          │
          ├─── (1) https://web.mushafmakkah.com (Cloudflare CDN / Nuxt SSR Frontend)
          │
          ├─── (2) https://api2.mushafmakkah.com (REST API & Mushaf Page Scans)
          │
          ├─── (3) https://cdns1.zekr.online (Audio Recitation MP3 CDN)
          │
          └─── (4) https://sync.mushafmakkah.com (Social Card WebP Generator)
```

1. **Frontend (`web.mushafmakkah.com`):** Hosted behind Cloudflare with Cloudflare Insights RUM tracking enabled (`/cdn-cgi/rum`). Serves Nuxt production bundles from `/_nuxt/`.
2. **Core API (`api2.mushafmakkah.com`):** REST API powered by Laravel (indicated by JSON error envelope `{"status": false, "code": 400, "message": "..."}` and timestamps `"created_at": "2024-01-08T08:09:30.000000Z"`). Also serves high-resolution page scans from `/files/masahef/...`.
3. **Audio Streaming CDN (`cdns1.zekr.online`):** High-bandwidth audio delivery network hosting 128 kbps MP3 murottal files organized by `{mushaf_id}/{sura}/{aya:03d}.mp3`.
4. **Sharer Service (`sync.mushafmakkah.com`):** Dynamic image rendering service that outputs `.webp` quote cards for social media sharing.

---

## 2. Request Lifecycle & Initial Waterfall

When opening `https://web.mushafmakkah.com/en?mushaf=5&sura=1&aya=1`, the client executes the following network sequence:

1. **Transaction 1:** `GET /en?mushaf=5&sura=1&aya=1` (HTML Document, 200 OK, Cloudflare).
2. **Transactions 2–59:** Parallel download of 29 JS chunks, 9 CSS stylesheets, fonts (`Noto Naskh Arabic`), and web icons.
3. **Transactions 64–73 (Hydration & Data Fetch):**
   - `GET /masahef` (6.6 KB) — retrieves available editions.
   - `GET /authors?...` (42.3 KB) — retrieves active reciters.
   - `GET /apps` (930 B) — mobile app links.
   - `GET /statistics` (314 B) — counter data.
   - `GET /books` (128.6 KB) — tafsir and translation catalog.
   - `GET /masahef/5/index` (20.1 KB) — Surah, Juz, Hizb index for edition 5.
   - `GET /masahef/5/page/1?...` (22.9 KB) — page 1 metadata, coordinates, and default tafsir.
4. **Transaction 82:** `GET /files/masahef/webNewMadina/png/1.png` (248.9 KB) — renders the page background scan.

---

## 3. Security, Headers & Protocol Enforcement

### Mandatory Custom Headers:
The API rejects any request lacking the `platform` header with `400 Bad Request`. The frontend injects the following standard header envelope:

```http
platform: browser
device-id: browser
app-version: 0.0.0
api-lang: en
origin: https://web.mushafmakkah.com
referer: https://web.mushafmakkah.com/
accept: application/json, text/plain, */*
```

### CORS & WAF Protection:
- CORS preflight `OPTIONS` is handled by Cloudflare.
- Direct non-browser user agents or scrapers making requests without valid headers or session tokens are subject to IP throttling and Cloudflare challenge gates.

---

## 4. Cache-Control & Edge Invalidation

| Resource Class | Cache-Control Header | Edge TTL | Browser Behavior |
|---|---|---|---|
| **API Endpoints** (`/page`, `/track`, `/books`) | `no-cache, private` | 0 seconds | Always revalidates via Axios |
| **Page Scans** (`/files/.../png/*.png`) | `public, max-age=31536000` | 1 Year | Cached permanently in HTTP disk cache |
| **Audio Files** (`cdns1.zekr.online/.../*.mp3`) | `public, max-age=2592000` | 30 Days | Byte-range streaming cached by browser |
| **Frontend Chunks** (`/_nuxt/*.js`) | `public, max-age=31536000, immutable` | 1 Year | Content-hashed filenames |

---

## 5. Architectural Risks of Direct Upstream Coupling for Khatmine

1. **Legal Breach:** Mushaf Makkah Terms Clause 11 and 24 explicitly prohibit unauthorized scraping, reproduction, or redistribution of images and audio.
2. **Protocol Fragility:** Because this is an undocumented private API, endpoint paths, parameter names, or required headers can change at any deployment without notice.
3. **Availability Risk:** Reliance on `api2.mushafmakkah.com` makes Khatmine vulnerable to outages or IP blocking by Cloudflare.
4. **Recommendation:** Khatmine must decouple entirely from Mushaf Makkah's private backend, adopting Tanzil, KFGQPC, Quran Foundation, and EveryAyah as legal, documented, independent upstreams.
