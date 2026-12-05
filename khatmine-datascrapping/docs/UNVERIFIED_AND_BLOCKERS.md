# Unverified Features, Technical Blockers & Follow-up Verification

**Investigation Date:** 2 November 2026  
**Subject:** Mushaf Makkah Web & Khatmine Engineering Boundaries

---

## 1. Explicitly Blocked Actions (By Mandate Policy)

| Feature / Action | Status | Blocker Reason | Resolution for Khatmine |
|---|---|---|---|
| **Bulk Download of 604 Page Images** | `RIGHTS_NOT_GRANTED` | Mushaf Makkah Terms Clause 11 & 24 prohibit mass extraction and commercial redistribution. | Use KFGQPC Hafs Fonts & Quran Foundation QCF v4 vector page glyphs. |
| **Bulk Audio MP3 Scraping** | `RIGHTS_NOT_GRANTED` | Audio assets on `cdns1.zekr.online` are proprietary to reciter rights holders. | Use Quran Foundation Audio CDN or EveryAyah under CC attribution. |
| **Authenticated Sync & Khatma Plan** | `AUTH_REQUIRED_NOT_TESTED` | Live testing requires creating or logging into personal accounts, prohibited by safety guidelines. | Contracts were reconstructed from Nuxt Vuex getters and action signatures. |
| **Private Token Extraction** | `POLICY_BLOCKED` | No user cookies, localStorage, or auth tokens were accessed or exfiltrated. | Safe inspection limited to public DOM and unauthenticated API endpoints. |

---

## 2. Web vs. Native Desktop Feature Discrepancies

The official Mushaf Makkah Release 6.0 announcement claims features that were **not found on the web client**:

1. **Word-by-word Grammar, Sarf & I'rab:**
   - *Claim:* Deep grammatical parsing of every word.
   - *Web Reality:* The web client only receives `order_in_aya` and bounding boxes for word audio sync. No morphology tables are returned in `/page/{n}`.
   - *Classification:* `DESKTOP_OR_MOBILE_ONLY`.
2. **Offline Package Downloader:**
   - *Claim:* Download full mushaf packs for offline use.
   - *Web Reality:* Web relies strictly on runtime HTTP network requests for each page image.
   - *Classification:* `NATIVE_CLIENT_ONLY`.
3. **Automated Prayer Times & Qibla:**
   - *Claim:* Integrated prayer times and compass.
   - *Web Reality:* No prayer time endpoints or geolocation triggers observed on web.
   - *Classification:* `NOT_PRESENT_ON_WEB`.

---

## 3. Tool Diagnostic Findings: REA Doctor

Running `rea doctor` on WSL revealed:
- **Node.js:** v22.23.4 (Healthy ✓)
- **Host:** Ubuntu 26.04 (Healthy ✓)
- **Chromium:** v156.0.8078.4 via Playwright (Functional ✓)
- **Binary Engines (Hopper, Ghidra, IDA, Jadx, Kuna):** Reported `missing_analysis_engine` (unconfigured).
  - *Impact:* Zero impact on web analysis. REA's web commands (`capture-browser-scenario`, `export-web-scripts`) execute independently via Node and Playwright without native binary decompilers.
