# Khatmine Research: Mushaf Makkah Deep Reverse Engineering & Data Blueprint

**Audit Date:** 2 November 2026  
**Auditor:** Ujang (Hermes Orchestrator, VM 111)  
**Subject:** `https://web.mushafmakkah.com/en?mushaf=5&sura=1&aya=1`  
**Target Application:** **Khatmine** (Cross-platform Quran reader, reading habits, khatam planning, and Ramadan continuity)

---

## 1. Executive Deliverables Directory

All artifacts are generated in `/home/agentops/research/mushaf-makkah-ujang-2026-11-02/` and verified on disk:

| File | Type | Description |
|---|---|---|
| [`README.md`](./README.md) | Doc | Master index, execution summary, review guide, and legal boundaries |
| [`EXECUTIVE_FINDINGS.md`](./EXECUTIVE_FINDINGS.md) | Doc | Top 5 technical discoveries, 3 core architecture decisions, and ROI assessment |
| [`REA_ENVIRONMENT.md`](./REA_ENVIRONMENT.md) | Doc | REA 6.8.0 installation state, `rea doctor` output, and tool readiness verification |
| [`BROWSER_SESSION.md`](./BROWSER_SESSION.md) | Doc | Ephemeral browser isolation log, execution timeline, and artifact provenance |
| [`FEATURE_INVENTORY.md`](./FEATURE_INVENTORY.md) | Doc | Comprehensive narrative across all 8 investigative tracks (A through H) |
| [`FEATURE_MATRIX.csv`](./FEATURE_MATRIX.csv) | CSV | 20 features categorized with verification status, route, and Khatmine priority |
| [`USER_FLOWS.md`](./USER_FLOWS.md) | Doc | Step-by-step Mermaid diagrams and walkthroughs of Reader, Audio, Tafsir, and Search |
| [`PAGE_RENDERING_AND_MAPPING.md`](./PAGE_RENDERING_AND_MAPPING.md) | Doc | Mathematical proof of the CSS `inset` bounding box hotspot engine |
| [`PAGE_CASES.csv`](./PAGE_CASES.csv) | CSV | Verification table for 8 sample pages (1:1, 2:1, 2:255, 18:1, 36:1, 55:1, 67:1, 114:6) |
| [`API_AND_NETWORK_AUDIT.md`](./API_AND_NETWORK_AUDIT.md) | Doc | Network topology, Cloudflare edge caching, request waterfalls, and custom headers |
| [`NETWORK_ENDPOINTS.csv`](./NETWORK_ENDPOINTS.csv) | CSV | Detailed schema and trace ledger of all 15 observed API and CDN endpoints |
| [`RESPONSE_SCHEMAS.md`](./RESPONSE_SCHEMAS.md) | Doc | Sanitized JSON schemas for page, book, author, audio timing, and index payloads |
| [`SOURCE_AND_LICENSE_MATRIX.md`](./SOURCE_AND_LICENSE_MATRIX.md) | Doc | Complete legal audit of 9 potential upstreams and copyright risk analysis |
| [`CONTENT_CATALOG.md`](./CONTENT_CATALOG.md) | Doc | Catalog of text editions, reciters, tafsir works, and translations |
| [`AUDIO_AND_TIMING.md`](./AUDIO_AND_TIMING.md) | Doc | Murottal streaming architecture, timing precision, and offline playback rights |
| [`TAFSIR_TRANSLATION_BOOKS.md`](./TAFSIR_TRANSLATION_BOOKS.md) | Doc | Indonesian Kemenag/LPMQ, Sahih International, and Arabic tafsir evaluation |
| [`INDEPENDENT_LICENSED_UPSTREAMS.md`](./INDEPENDENT_LICENSED_UPSTREAMS.md) | Doc | Recommended hierarchy of verified legal data providers for Khatmine |
| [`KHATMINE_FEATURE_GAP.md`](./KHATMINE_FEATURE_GAP.md) | Doc | Functional gap analysis between Mushaf Makkah web and Khatmine requirements |
| [`KHATMINE_TECHNICAL_BLUEPRINT.md`](./KHATMINE_TECHNICAL_BLUEPRINT.md) | Doc | Complete Rust/TypeScript data contracts, Crux Core architecture, and sync engine |
| [`IMPLEMENTATION_BACKLOG.md`](./IMPLEMENTATION_BACKLOG.md) | Doc | Actionable, phased sprint backlog with acceptance criteria and dependencies |
| [`UNVERIFIED_AND_BLOCKERS.md`](./UNVERIFIED_AND_BLOCKERS.md) | Doc | Explicit record of blocked actions (auth-gated, native-only, legal prohibitions) |
| [`EVIDENCE_INDEX.md`](./EVIDENCE_INDEX.md) | Doc | Cryptographic and path index of all 24 primary pieces of evidence |

### Evidence Folder Structure:
- `evidence/screenshots/page_1_initial.png` — Verified viewport screenshot of initial load (248.9 KB).
- `evidence/sanitized_samples/` — 65 JSON/HTML evidence files including `page_1_dom.html`, `masahef_5_page_1.json` through `604.json`, `books_list.json`, `authors_list.json`, `audio_track_timing_sample.json`, and `manifest.json`.
- `evidence/scripts_analysis/nuxt_analysis.md` — AST and component extraction of 29 Nuxt production chunks.

---

## 2. Review Guide: Where to Start

- **For Technical Leadership / Product Owner:** Read [`EXECUTIVE_FINDINGS.md`](./EXECUTIVE_FINDINGS.md) followed by [`KHATMINE_FEATURE_GAP.md`](./KHATMINE_FEATURE_GAP.md).
- **For Frontend / Mobile Engineers:** Read [`PAGE_RENDERING_AND_MAPPING.md`](./PAGE_RENDERING_AND_MAPPING.md), [`USER_FLOWS.md`](./USER_FLOWS.md), and [`KHATMINE_TECHNICAL_BLUEPRINT.md`](./KHATMINE_TECHNICAL_BLUEPRINT.md).
- **For Backend & DevOps Engineers:** Read [`API_AND_NETWORK_AUDIT.md`](./API_AND_NETWORK_AUDIT.md), [`RESPONSE_SCHEMAS.md`](./RESPONSE_SCHEMAS.md), and [`INDEPENDENT_LICENSED_UPSTREAMS.md`](./INDEPENDENT_LICENSED_UPSTREAMS.md).
- **For Sprint Planning:** Jump directly into [`IMPLEMENTATION_BACKLOG.md`](./IMPLEMENTATION_BACKLOG.md).

---

## 3. Legal and Content Boundary

This research complies strictly with fair-use reverse engineering and ethical safety bounds:
1. No user accounts, credentials, private tokens, or session storage were accessed or modified.
2. No bulk scraping or mirroring of the 604 page scans or audio albums was performed.
3. Mushaf Makkah assets are classified as **PROPRIETARY (Clause 11 & 24)**. Khatmine production must source data exclusively from **Tanzil (CC BY 3.0)**, **King Fahd Complex (KFGQPC EULA)**, **Quran Foundation API**, and **EveryAyah**.
