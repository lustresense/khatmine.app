# Khatmine Implementation Backlog

**Planning basis:** incremental delivery, one licensed edition initially; Web/Android/iOS; Crux Rust core + TypeScript shell. Estimates are relative effort (S=1–3 engineer-days, M=4–8, L=9–15, XL=16+), exclude external rights/approval delays. Priority: P0 release-critical, P1 retention/depth, P2 expansion. Dependencies listed by ID. Each item is independently verifiable; roadmap order respects dependencies.

## Phase 0 — discovery, rights, and correctness definition

| ID | Priority | Work item / acceptance criteria | Dependencies | Risk | Complexity |
|---|---|---|---|---|---|
| D0.1 | P0 | Product decisions record: launch edition/script/narration, canonical reading unit, offline scope, guest-to-account merge, plan carry-over, date/timezone semantics, supported platforms/locales. AC: each decision has owner, rationale, and testable rule; unresolved items explicitly block dependent work. | — | High: ambiguity creates data migrations | S |
| D0.2 | P0 | Rights register and content sourcing. AC: every launch text/font/image/translation/audio asset has source, version, named license/permission evidence, attribution, display/download/redistribution grants and reviewer; restricted/pending assets cannot publish. | D0.1 | Critical legal | M, external lead time |
| D0.3 | P0 | Canonical Quran/content integrity specification. AC: canonical identifiers and edition-specific mappings defined; independent validation fixture detects missing/duplicate ayah and invalid metadata; two-person review for text publication; checksums recorded. | D0.2 | Critical correctness | M |
| D0.4 | P0 | User research + Mushaf Makkah web feature verification. AC: manual test matrix documents observable reader flows, web-only features and platform differences; no feature inference from app store claims; gaps/unknowns updated in feature-gap doc. | — | Medium | M |
| D0.5 | P0 | Privacy threat model and data lifecycle. AC: data inventory, lawful basis/consent, retention, export/delete, token/device, telemetry and breach scenarios reviewed; reading activity excluded from raw analytics. | D0.1 | High regulatory/reputation | M |

## Phase 1 — contracts, shared Core, CI foundations

| ID | Priority | Work item / acceptance criteria | Dependencies | Risk | Complexity |
|---|---|---|---|---|---|
| F1.1 | P0 | Shared versioned JSON Schema/OpenAPI contracts for all specified entities. AC: includes ContentSource, ContentLicense, MushafEdition, Surah, Ayah, Word, PageVerseMapping, WordBoundingBox, TranslationEdition, TafsirWork, TafsirPassage, Reciter, RecitationEdition, AudioTrack, AudioTimingSegment, UserReadingProfile, ReadingPlan, ReadingEvent, ReadingProgressSnapshot, ReminderPreference, DeviceSubscription; constraints and examples validate in CI. | D0.1,D0.2,D0.3 | High if manual drift | L |
| F1.2 | P0 | Generated TypeScript and Rust contract bindings. AC: schema changes regenerate; cross-language round-trip fixtures pass; unknown schema version fails closed; additive optional fields compatible; CI blocks drift. | F1.1 | Medium | M |
| F1.3 | P0 | Crux Core skeleton: model/events/effects/view model; platform bridges. AC: Rust crate builds native + WASM targets; TypeScript bridge generated; no side effects inside core; event/effect contract tests run on same vectors. | F1.2 | Medium toolchain | L |
| F1.4 | P0 | CI quality gates: Rust fmt/clippy/tests, TS lint/typecheck/tests, contract validation, dependency/SBOM scan, build artifacts. AC: pull request cannot merge on failing checks; secret scanning enabled; reproducible versioned content manifest test. | F1.2,F1.3 | Medium | M |
| F1.5 | P0 | Content ingestion/catalog validator. AC: import is repeatable and atomic; validates schema, license status, asset references, checksums, ayah counts/order, page mappings; bad imports fail without partial publication; reviewer approval required. | D0.2,D0.3,F1.1 | Critical content integrity | L |

## Phase 2 — reader MVP and local-first plan

| ID | Priority | Work item / acceptance criteria | Dependencies | Risk | Complexity |
|---|---|---|---|---|---|
| R2.1 | P0 | Renderer interface + Unicode accessible baseline. AC: exact edition identity visible; verified Arabic text, RTL/bidi and harakat test fixtures pass on target browsers/devices; semantic ayah labels, keyboard/screen-reader navigation and text scaling verified; no silent edition fallback. | F1.5,F1.3,D0.3 | High content rendering | L |
| R2.2 | P0 | Page-faithful mode selection and prototype benchmark (PNG+hotspots vs QCF). AC: rights, storage/network, startup, 604-page rendering QA, highlight/accessibility and offline performance compared; signed decision record; fallback behavior tested. | D0.2,D0.3,F1.5 | Critical accuracy and licensing | M |
| R2.3 | P0 | Implement approved page mode + page/ayah mapping. AC: every supported page loads correct asset/font and mapping; golden visual checks cover all pages (automated dimensions/checksums plus human visual sample); missing asset/font yields explicit error/fallback; normalized hotspots stay aligned at zoom/resize. | R2.2 | High | XL |
| R2.4 | P0 | Reader navigation/search. AC: navigate by surah, ayah, page, juz; search returns canonical results within agreed latency; selects correct edition/text; works for Arabic query normalization and documented offline scope; tests cover first/last verse and cross-page ranges. | R2.1,R2.3,F1.5 | Medium | L |
| R2.5 | P0 | Profile, preferences, local resume location. AC: user can set edition, locale, theme, font and translation preference; last location persists through restart and remains edition-scoped; invalid/cross-edition page cannot silently map. | F1.3,R2.1 | Medium | M |
| P2.6 | P0 | Plan creation and deterministic schedule/progress in Rust core. AC: plan supports goal, start/due date, IANA timezone, pause/revise/complete; missed days follow approved carry-over rule; schedule handles DST and Ramadan boundary; duplicate reads do not inflate units; replaying same events produces identical progress. | D0.1,D0.3,F1.2,F1.3 | High semantic | L |
| P2.7 | P0 | Local transactional persistence/outbox. AC: event plus outbox commit atomically before UI confirms durable; process death at each write boundary recovers; local DB encrypted on mobile and browser persistence failure is surfaced; pending/synced states visible. | F1.3,P2.6 | High data loss | L |

## Phase 3 — identity, backend, idempotent sync

| ID | Priority | Work item / acceptance criteria | Dependencies | Risk | Complexity |
|---|---|---|---|---|---|
| S3.1 | P0 | Authentication and device lifecycle. AC: OIDC Authorization Code + PKCE; refresh tokens stored in platform secure storage; web cookie has HttpOnly/Secure/SameSite + CSRF protection; device revoke/logout clears credentials; API derives user from token. | D0.5,F1.4 | High security | L |
| S3.2 | P0 | Postgres schema and migrations. AC: event log, profiles, devices, plans/version rows, projections, cursors, content catalog and audit constraints; unique `(user,event_id)` / `(user,device_id,sequence)`; migrations up/down or documented forward-only plan; ownership isolation tests. | F1.1,S3.1 | High correctness | L |
| S3.3 | P0 | Sync endpoint with idempotency and partial batch receipts. AC: same ID/same body returns prior accepted result without duplicate effects; same ID/different body yields `EVENT_ID_REUSE`; auth user/device ownership checked; batch limits; explicit per-event result; cursor returned; transient/permanent errors distinguished. | S3.2,F1.2,P2.7 | Critical data correctness | XL |
| S3.4 | P0 | Conflict policies for progress, navigation, profile, plans. AC: completed units union deterministically; location tie-breaker stable; stale plan mutation returns version conflict and preserves old data; disjoint profile fields merge only under defined policy; tombstones replicate; race tests run with random event order. | S3.3,P2.6 | High user trust | L |
| S3.5 | P0 | Client sync orchestration / retry / pull cursor. AC: offline queue drains with bounded exponential backoff+jitter, respects 429 Retry-After, retries identical IDs, does not discard permanent failures, atomically persists applied changes + cursor; duplicate and partial-response test cases pass. | S3.3,S3.4,P2.7 | High resilience | L |
| S3.6 | P0 | Sync integration for web, Android, iOS. AC: same profile/plan/location visible on all platforms after sync; offline reading then reconnect converges; logout and device revocation behave consistently; cross-platform contract tests pass. | S3.5,F1.3 | High | XL |
| S3.7 | P0 | Export/deletion and audit controls. AC: user can request data export and account deletion; job covers profile, event projections, devices and notification tokens, documents retention exceptions; deletion is idempotent/audited; no sensitive text in logs. | S3.2,S3.3,D0.5 | High privacy | L |

## Phase 4 — offline, reminders, habit tracking, content breadth

| ID | Priority | Work item / acceptance criteria | Dependencies | Risk | Complexity |
|---|---|---|---|---|---|
| O4.1 | P0 mobile / P1 web | Offline content download/cache manager. AC: validates manifest/checksum/license offline grant; download/resume/cancel/delete; quota and LRU; airplane-mode navigation works for downloaded content; partial downloads not presented as complete; web PWA scope disclosed. | D0.2,R2.3,P2.7 | High storage/rights | L |
| H4.2 | P1 | Habit tracker projection/view. AC: daily totals and streak follow versioned timezone/day-boundary rules; timezone changes do not rewrite historical days; duplicate events idempotent; session duration capped/advisory; user can disable/delete history. | S3.4,P2.6 | Medium behavioral sensitivity | M |
| N4.3 | P1 | Reminder preferences and local scheduling. AC: weekdays, local time, timezone, quiet hours and opt-out respected across DST/reboot; reminder keyed by plan/local date/slot deduped; user can cancel; no reminder if plan complete/paused. | D0.5,S3.1,P2.6 | Medium notification fatigue | M |
| N4.4 | P1 | Push subscription and server dispatch. AC: APNs/FCM/Web Push tokens encrypted, revocable and rotated; delivery uses transactional outbox, retry/DLQ and dedupe key; user preferences and quiet hours validated server-side; no sensitive reading text in lockscreen payload by default. | N4.3,S3.2 | High platform integration | L |
| C4.5 | P1 | Translation catalogue and viewer. AC: text provenance/version/license/attribution available; translation tied to canonical ayah; no auto-translation; offline download respects license; edition switching does not change Quran text. | D0.2,F1.5,R2.1 | High rights/quality | L |
| C4.6 | P1 | Tafsir catalogue and viewer. AC: work metadata/author/source/license/version visible; passage linking supports ranges; unlicensed works blocked; safe text rendering and offline policy enforced. | D0.2,F1.5 | High rights | L |
| C4.7 | P1 | Recitation player + timing. AC: audio metadata/licensing/checksum validated; streaming/download; background controls where platform permits; timing segments monotonic and sync correct ayah/word highlight; missing timing disables highlight, not playback. | D0.2,F1.5,R2.1 | High media/rights | XL |
| M4.8 | P1 | Bookmarks (and P2 private notes). AC: bookmarks sync as separate versioned records, tombstones replicate and cross-device tests pass. For notes: encrypted/local-private default, explicit sync setting and conflict/privacy tests. | S3.4,S3.6 | Medium privacy | M/L |

## Phase 5 — scaling, launch hardening, release

| ID | Priority | Work item / acceptance criteria | Dependencies | Risk | Complexity |
|---|---|---|---|---|---|
| L5.1 | P0 | CDN and immutable content publishing. AC: version/hash URLs, long-lived immutable cache headers, short-lived manifest with ETag, private user data no-store, font CORS/range audio behavior correct; cache invalidation test and license gating pass. | D0.2,F1.5,R2.3 | Medium cache/licensing | M |
| L5.2 | P0 | Security testing and abuse limits. AC: threat-model cases tested: IDOR, token replay/refresh, event tampering, oversized batch, XSS, CSRF, rate abuse, device revoke, data deletion; critical/high findings fixed or formally accepted; SBOM and dependency scan retained. | S3.1,S3.3,S3.7 | High | L |
| L5.3 | P0 | Load/replay/backup tests. AC: projected launch load and 3x headroom pass agreed sync/content SLO; projection rebuild matches production snapshot; backups restore to isolated environment with measured RPO/RTO; DLQ replay is safe/idempotent. | S3.3,S3.4,S3.5 | High operational | L |
| L5.4 | P0 | Observability/incident operations. AC: dashboards/alerts for API latency/error, outbox age, projection lag, duplicate/reject rates, asset failures, CDN hit ratio; PII redaction verified; runbooks for content rollback, key rotation, queue replay, restore, incident response. | S3.3,L5.1 | Medium | M |
| L5.5 | P0 | Accessibility, localization, device QA. AC: supported OS/browser matrix tested; Arabic RTL/keyboard/screen-reader/font-size/contrast pass; sleep/resume, low storage, clock skew, network loss, DST and locale changes covered; no platform falsely reports sync success. | R2.1,R2.3,S3.6,O4.1 | High quality | L |
| L5.6 | P0 | Staged rollout + content verification. AC: internal, 1%, 10%, full rollout gates; can disable sync/content version independently; migration and rollback rehearsed; publish manifest signed; no release until rights and independent text/render QA signoff. | L5.2,L5.3,L5.4,L5.5,D0.2,D0.3 | Critical release | M |

## Phase 6 — P2 differentiated capabilities

| ID | Priority | Work item / acceptance criteria | Dependencies | Risk | Complexity |
|---|---|---|---|---|---|
| X6.1 | P2 | Word-level playback/highlights and tap hotspots. AC: per-edition word mapping validated, audio timing aligns within agreed tolerance on sampled/full data; tap selects correct canonical word; keyboard/screen-reader equivalent exists; no unsupported edition claims. | C4.7,R2.3,F1.5 | High mapping | XL |
| X6.2 | P2 | Memorization/repetition/testing. AC: user-selectable ranges/repeats, progress events share canonical IDs; no effect on khatam count unless user confirms reading; recovery/offline tests pass. | P2.6,S3.6 | Medium semantics | L |
| X6.3 | P2 | Sharing/reflections/topic browse. AC: explicit private/public state, consent, moderation/reporting and content rights; shared links reveal no profile/progress by default; deletion and abuse controls pass. | D0.5,S3.7,C4.5,C4.6 | High privacy/content | XL |

## Cross-cutting acceptance gates

1. Quran correctness gate: authoritative source/version, content hash, independent review, complete IDs, glyph/page QA, licensed source; any mismatch blocks publication.
2. Determinism gate: Rust core fixtures cover duplicate events, random merge order, DST changes, timezone changes, plan revisions, boundaries and cross-edition transfer; replay snapshots match byte-for-byte except documented derived timestamps.
3. Offline gate: kill app at every persistence/sync phase; no lost acknowledged local event; no duplicate completion; clear pending/error states.
4. Accessibility gate: all Quran content represented semantically; images have accessible text; keyboard/screen-reader and larger text tested; no color-only progress signal.
5. Security/privacy gate: server owner checks; secrets absent from bundles/logs; sensitive local state encrypted; deletion/export tested; telemetry reviewed.
6. Rights gate: no asset reaches production CDN until grants for display/cache/download/redistribution are recorded and verified.

## Critical dependency path

`D0.1 + D0.2 + D0.3 -> F1.1/F1.5 -> F1.3 -> R2.1/R2.2 -> P2.6/P2.7 -> S3.1-S3.6 -> O4.1 -> L5.1-L5.6`.

Rights are the highest schedule risk; Crux contract generation and exact Quran rendering are the highest technical risk. Start rights requests and renderer prototype in parallel, but do not publish unapproved content. Avoid scope expansion into audio/word-level services until P0 reading/progress/sync gates pass.

## Release definition (P0)

Ship only when one verified, rights-cleared edition renders accessibly on web/Android/iOS; users can create and resume a plan offline; progress synchronizes idempotently across devices with tested concurrent edits; export/deletion work; all Quran, security, recovery, accessibility, and operational gates pass. Document offline limitations and unsupported content clearly.

## Research source notes

Mushaf Makkah public descriptions: https://mushafmakkah.com/ and https://web.mushafmakkah.com/ . Store listing is app-level evidence, not web feature confirmation: https://play.google.com/store/apps/details?id=com.quran.mushaf.mecca . Crux model of pure Rust behavior with shell-run effects: https://redbadger.github.io/crux/ .

No repository implementation was supplied; items are proposed backlog, not claims about existing code or committed delivery dates.