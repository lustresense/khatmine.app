# Khatmine Technical Blueprint

**Status:** proposal for implementation; validate source-content rights and product decisions before release. **Scope:** Quran reader, profile, khatam plan, continuity, habit tracker; web/Android/iOS; Rust Crux Core and TypeScript shell. **Date:** 2026-11-02.

## 1. Architecture and invariants

```text
Web (TypeScript/React) / Android (Kotlin) / iOS (Swift)
  UI + Shell adapters: local DB, network, clock, notifications, media, secure storage
                         | generated typed Crux bridge (JSON/FFI/WASM)
Crux Core (Rust): deterministic state machine, validation, plan math, progress projection
                         | effect requests
Sync API (stateless) -> PostgreSQL (transactional event log + projections)
Content ingest/admin -> object storage (immutable versions) -> CDN
Workers: event projection, reminders, exports, retention/deletion
```

Core is pure: no filesystem, network, clock, OS notifications, or secrets. Shell provides observed UTC time and effect outputs. Crux owns product orchestration and deterministic business logic; shell renders its view model and performs effects. Keep content delivery independently cacheable. Generated contract bindings, OpenAPI, JSON Schema, DB migrations, and test vectors derive from versioned source schemas.

Invariants: canonical ayah key is `(surah_number, ayah_number)`; edition/narration/script remain explicit; never infer text edition from a page number. Events are immutable and uniquely identified; derived progress is reproducible. A reading interval is a user assertion, not proof of exact attention. Data provenance/license travels with every content edition. Displayed Quran text is never machine-translated or silently normalized.

## 2. Contracts and validation

Use UUIDv7 for sortable client/server IDs, UTC RFC3339 timestamps, ISO 639-1/BCP-47 locales, ISO 8601 durations, SHA-256 lowercase hex. Public API JSON is camelCase; Rust internal fields may snake_case with generated serde rename. All IDs are opaque strings; avoid floating point for canonical positions and seconds. Unknown enum values must fail closed for content identity, but clients should tolerate additive optional fields. `schemaVersion` is mandatory on sync envelopes. JSON Schema draft 2020-12; generate TS (Zod or equivalent) and Rust serde types from shared OpenAPI/JSON Schema and enforce parity in CI.

### 2.1 TypeScript v1 contract sketch

```ts
type UUID = string; type ISODateTime = string; type LocaleTag = string;
type ContentKind = 'quran'|'translation'|'tafsir'|'recitation'|'audio'|'image'|'font';
type LicenseGrant = 'display'|'download'|'redistribute'|'commercial'|'derivative';
type ReadingMode = 'page'|'ayah'|'word';
type EventKind = 'reading.started'|'reading.progressed'|'reading.completed'|'bookmark.set'|'bookmark.deleted'|'plan.created'|'plan.updated'|'plan.archived'|'profile.updated';

interface ContentSource { id: UUID; name: string; publisher?: string; homepageUrl?: string; contact?: string; createdAt: ISODateTime; }
interface ContentLicense { id: UUID; sourceId: UUID; spdxId?: string; name: string; url?: string; grants: LicenseGrant[]; attribution: string; territory?: string[]; validFrom: ISODateTime; validUntil?: ISODateTime; offlineAllowed: boolean; redistributionAllowed: boolean; evidenceUrl?: string; }
interface MushafEdition { id: UUID; sourceId: UUID; licenseId: UUID; name: string; script: string; riwaya: string; pageCount: number; layout: '15-line'|'13-line'|'other'; contentVersion: string; checksum: string; rightsStatus: 'verified'|'pending'|'restricted'; }
interface Surah { editionId: UUID; number: number; nameArabic: string; nameTransliteration?: string; nameTranslation?: string; ayahCount: number; revelationType?: 'meccan'|'medinan'|'unknown'; startPage?: number; }
interface Ayah { editionId: UUID; surah: number; number: number; textUthmani?: string; textPlain?: string; juz?: number; hizbQuarter?: number; page?: number; sajdah?: boolean; checksum: string; }
interface Word { editionId: UUID; surah: number; ayah: number; position: number; text: string; glyphCode?: string; script: string; page?: number; line?: number; charType?: 'word'|'end'|'header'|'bismillah'|'ornament'; checksum: string; }
interface PageVerseMapping { editionId: UUID; page: number; surah: number; ayahStart: number; ayahEnd: number; startWord?: number; endWord?: number; lineStart?: number; lineEnd?: number; }
interface WordBoundingBox { editionId: UUID; page: number; surah: number; ayah: number; wordPosition: number; x: number; y: number; width: number; height: number; coordinateSpace: 'normalized-0-1'|'pixel'; imageWidth?: number; imageHeight?: number; assetChecksum: string; }
interface TranslationEdition { id: UUID; sourceId: UUID; licenseId: UUID; language: LocaleTag; translator: string; title: string; version: string; rightsStatus: 'verified'|'pending'|'restricted'; }
interface TafsirWork { id: UUID; sourceId: UUID; licenseId: UUID; language: LocaleTag; author?: string; title: string; version: string; rightsStatus: 'verified'|'pending'|'restricted'; }
interface TafsirPassage { workId: UUID; surah: number; ayahStart: number; ayahEnd: number; text: string; section?: string; checksum: string; }
interface Reciter { id: UUID; name: string; nameArabic?: string; locale?: LocaleTag; biography?: string; }
interface RecitationEdition { id: UUID; reciterId: UUID; sourceId: UUID; licenseId: UUID; riwaya: string; style?: string; version: string; rightsStatus: 'verified'|'pending'|'restricted'; }
interface AudioTrack { id: UUID; recitationEditionId: UUID; scope: 'ayah'|'surah'|'full'; surah: number; ayahStart?: number; ayahEnd?: number; codec: string; bitrateKbps?: number; durationMs: number; url: string; checksum: string; sizeBytes?: number; }
interface AudioTimingSegment { trackId: UUID; surah: number; ayah: number; wordPosition?: number; startMs: number; endMs: number; }
interface UserReadingProfile { userId: UUID; preferredEditionId: UUID; translationIds: UUID[]; tafsirWorkIds: UUID[]; reciterId?: UUID; locale: LocaleTag; timezone: string; readingMode: ReadingMode; theme: 'light'|'dark'|'system'; updatedAt: ISODateTime; version: number; }
interface ReadingPlan { id: UUID; userId: UUID; title: string; kind: 'khatam'|'custom'|'ramadan'|'review'; startDate: string; dueDate?: string; timezone: string; editionId: UUID; target: { unit: 'ayah'|'page'|'juz'; amount: number }; schedule: Array<{ localDate: string; fromSurah: number; fromAyah: number; toSurah: number; toAyah: number; targetUnits: number }>; status: 'active'|'paused'|'completed'|'archived'; createdAt: ISODateTime; updatedAt: ISODateTime; version: number; }
interface ReadingEvent { eventId: UUID; userId: UUID; deviceId: UUID; sequence: number; kind: EventKind; occurredAt: ISODateTime; receivedAt?: ISODateTime; editionId: UUID; location?: { surah: number; ayah: number; wordPosition?: number; page?: number }; units?: { ayahs?: number; pages?: number; durationMs?: number }; planId?: UUID; payload: Record<string, unknown>; schemaVersion: number; }
interface ReadingProgressSnapshot { userId: UUID; planId?: UUID; editionId: UUID; asOf: ISODateTime; completedAyahKeys: string[]; lastLocation?: { surah: number; ayah: number; page?: number; wordPosition?: number }; completedUnits: number; targetUnits: number; percent: number; activeDays: number; currentStreak: number; timezone: string; revision: number; }
interface ReminderPreference { userId: UUID; enabled: boolean; localTimes: string[]; weekdays: number[]; timezone: string; quietHours?: { start: string; end: string }; planId?: UUID; updatedAt: ISODateTime; }
interface DeviceSubscription { id: UUID; userId: UUID; deviceId: UUID; platform: 'web'|'android'|'ios'; endpointToken: string; locale: LocaleTag; timezone: string; enabled: boolean; createdAt: ISODateTime; updatedAt: ISODateTime; }
```

### 2.2 Schema constraints (apply in TS runtime validator and Rust)

- UUID fields: `format: uuid`; times `format: date-time`; dates `format: date`; `additionalProperties: false` except explicitly versioned extension maps.
- Surah 1..114; Ayah positive and bounded by edition catalog; page 1..edition.pageCount; word position >=1; bounding boxes finite and positive, `x,y >=0`, `x+width,y+height <=1` for normalized coordinates. `endMs > startMs`; audio timing sorted/non-overlapping unless source marks overlap.
- `percent = min(100, 100 * completedUnits / targetUnits)` with target >0, deterministic rounding for UI only. Canonical progress is integer units, never client-supplied percent.
- Reading event: payload is a discriminated union by `kind`, capped (e.g. 16 KiB), no arbitrary HTML. `occurredAt` cannot be unbounded future; retain original timestamps but flag clock skew. `sequence` monotonically increases per device, but event ID is global dedupe key. Reject unknown schema versions; accept additive fields only via explicit version rollout.
- License restricted/pending content cannot be offered for offline download or public CDN distribution until approved. URLs must use HTTPS; no arbitrary content-origin URL from client.

### 2.3 Rust domain model sketch

```rust
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use time::OffsetDateTime;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ReadingEvent {
    pub event_id: Uuid,
    pub user_id: Uuid,
    pub device_id: Uuid,
    pub sequence: u64,
    pub kind: EventKind,
    pub occurred_at: OffsetDateTime,
    pub received_at: Option<OffsetDateTime>,
    pub edition_id: Uuid,
    pub location: Option<ReadingLocation>,
    pub units: Option<ReadingUnits>,
    pub plan_id: Option<Uuid>,
    pub payload: EventPayload,
    pub schema_version: u16,
}
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EventKind { ReadingStarted, ReadingProgressed, ReadingCompleted, BookmarkSet, BookmarkDeleted, PlanCreated, PlanUpdated, PlanArchived, ProfileUpdated }
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ReadingLocation { pub surah: u8, pub ayah: u16, pub word_position: Option<u16>, pub page: Option<u16> }
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ReadingUnits { pub ayahs: Option<u32>, pub pages: Option<u32>, pub duration_ms: Option<u64> }
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(tag = "kind", content = "data", rename_all = "snake_case")]
pub enum EventPayload { Reading { session_id: Uuid }, Bookmark { bookmark_id: Uuid, deleted: bool }, Plan { plan_id: Uuid, expected_version: Option<u64> }, Profile { changed_fields: Vec<String> } }

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CruxModel { pub profile: Option<UserReadingProfile>, pub plans: Vec<ReadingPlan>, pub progress: Vec<ReadingProgressSnapshot>, pub pending_events: Vec<ReadingEvent>, pub sync_cursor: Option<String>, pub connectivity: Connectivity, pub content_version: Option<String> }
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Connectivity { Unknown, Offline, Online }
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(tag = "type", content = "data", rename_all = "snake_case")]
pub enum CoreEvent { Start, SetConnectivity(Connectivity), RecordReading(ReadingEvent), SyncRequested, SyncSucceeded(SyncResponse), SyncFailed { retryable: bool, code: String }, UpdateProfile(UserReadingProfile), CreatePlan(ReadingPlan), PlanServerConflict(ReadingPlan) }
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(tag = "type", content = "data", rename_all = "snake_case")]
pub enum Effect { PersistOutbox { events: Vec<ReadingEvent> }, LoadLocalState, PostSyncBatch { events: Vec<ReadingEvent>, cursor: Option<String> }, ScheduleReminder(ReminderPreference), CancelReminder { id: Uuid } }
```

`UserReadingProfile`, `ReadingPlan`, `ReadingProgressSnapshot`, and catalog types mirror the TypeScript interfaces and use the same validation bounds. Generate Rust/TS bindings rather than hand-maintaining duplicate variants. Versioning uses `schemaVersion`, additive optional changes within v1; incompatible changes get v2 endpoint/envelope and migration. Store signed-off JSON examples and cross-language round-trip fixtures in `contracts/fixtures`.

## 3. Rendering strategy

| Mode | Strength | Tradeoffs / failure modes | Recommendation |
|---|---|---|---|
| Page PNG + hotspots | Exact printed page appearance and fixed typography; simple; robust across shaping engines; offline cache as assets | Large storage/bandwidth; resolution/zoom/vision limitations; hotspots needed for ayah/word interaction; image rights; inaccessible unless text/labels provided; per-image QA | Primary page-faithful mode when image edition rights + mappings confirmed. Serve AVIF/WebP derivatives with original quality and SHA-256; retain text/semantic overlay. |
| QCF glyph/font | Text-selectable at word level, compact versus high-res pages, page layout near printed Mushaf, good for word highlight and audio; per-page fonts may lazy-load | PUA glyphs are font/data coupled; version/edition/narration must match exactly; missing font yields wrong glyphs; browser/font-engine differences; 604 font requests/files possible; headers/ornaments special; assess font licensing; not standard Arabic copy/paste/search | Preferred page-faithful interactive mode if QCF dataset/font license and exhaustive visual/semantic QA pass. Bundle/cache by immutable font version; preload visible page only; do not inject untrusted HTML. QCF code strings are text/codepoints, not markup. |
| Unicode reflow | Searchable, selectable, accessible, adaptable to font size/screen; simpler and resilient fallback; works for ayah view and translation | Line/page composition varies with OS/font/shaping; not a facsimile; harakat, bidi, fallback fonts and line breaks vary; some layouts/scripts need licensed compatible fonts | Mandatory accessible/fallback and responsive reading mode; keep edition/script explicit, ship verified font where licensed; preserve canonical Arabic text and proper bidi isolation. |

Build renderer behind `MushafRenderer` adapter (`page_image`, `qcf`, `unicode`) consuming a common semantic `Ayah/Word` model. `PageVerseMapping` and `WordBoundingBox` enable hotspot mapping and syncing highlight with text. Coordinates normalized to source asset to survive responsive scaling; transform consistently for crop/rotation. Use `aria-label`/accessible ayah text over visual canvas, keyboard navigation, reduced motion, zoom, RTL tests. Font/image load failure surfaces explicit fallback and never claims wrong layout is exact. Test all 604 pages for missing asset/font, line/ayah bounds, actual glyph mapping, first/last page, cross-page ayah, special headers and waqf signs. Compare licensed ground-truth screenshots at fixed viewport; never infer correctness from successful HTTP loads alone.

## 4. Crux Core responsibilities

- **Core/domain:** validate reading location against edition; normalize progress events; compute plan schedule/due unit targets, completion, streaks, continuity; deterministic conflict decisions; build view models; emit typed persistence/sync/notification effects.
- **Shell/effects:** local transactional DB and outbox; secure credentials; HTTP/retry; UTC clock/timezone; APNs/FCM/Web Push; audio, cache and UI. Every effect has request ID; shell returns outcome including retryability and server cursor.
- **Reading rules:** define canonical order by surah/ayah independent of page style. Page/word targets map to ayah range through edition mapping; plan schedules use user IANA timezone and local dates (DST aware). Reading a range merges into completed set/ranges; duplicates do not inflate progress. Multi-edition progress may transfer only by explicit canonical ayah intersection, never page index. Khatam covers 6,236 ayahs only where chosen canonical dataset confirms count; product model uses edition catalog rather than hard-coded assumption.
- **Offline:** local encrypted SQLite/SQLCipher (mobile), IndexedDB plus platform encryption where available (web); bundled minimal catalog/content as rights permit. Reads and event creation continue offline; outbox marked pending. Cache-first immutable public assets with hash validation and quota-aware LRU for user-selected downloads. UI distinguishes offline, pending sync, error and synced; no false green tick. Graceful recovery if app terminated mid-sync.
- **Progress:** store monotonic completion facts (ranges/ayah keys) and append event history. `completedUnits` is union count scoped to plan/edition, `targetUnits` immutable plan target or recomputed on explicit plan revision. Day/streak uses event's effective local date (recorded timezone policy), not server receipt. Define inactivity and day boundary (local midnight); changing timezone does not rewrite historical local dates. Session duration is advisory and capped for habit stats; do not extrapolate completion from time.
- **Crux interface:** `CoreEvent` receives user actions, connectivity, effect results; `Effect` includes repository sync, load/save state, schedule/cancel reminders; view model includes durable status. Core processes duplicate events safely even before server; shell persistence must atomically write new event and outbox before UI claims durability.

## 5. Sync engine and conflict policy

### Event upload protocol
`POST /v1/sync/events` accepts `{schemaVersion, deviceId, cursor?, events:[ReadingEvent]}` (bounded batch, e.g. 500 events/1 MiB). Authenticated user identity comes from token, not body. Server validates owner/device, schema, sizes, catalog references, timestamps, entitlement. In one DB transaction insert events with unique `(user_id,event_id)` and `(user_id,device_id,sequence)` constraints; same event ID + same canonical payload hash returns prior receipt (idempotent); same ID + different payload is `409 EVENT_ID_REUSE` security/audit event. Respond per-event `accepted|duplicate|rejected`, stable event ID, cursor, projected progress revision; client retains pending items until accepted/duplicate, quarantines permanent rejects. Partial success is explicit.

### Exactly-once effect via at-least-once delivery
Network delivery is at least once; unique constraint makes committed effects idempotent. Never promise exactly-once transport. Client generates UUIDv7 once at durable event creation; retries reuse ID and bytes. Outbox drain is ordered per device, bounded backoff with jitter, no retry for permanent validation errors; retry after 429 using `Retry-After`, transient 5xx/network. Cursor is opaque server-owned, monotonic for pull; pull returns tombstones and changes after cursor; client persists applied data and cursor atomically.

### Concurrent edits
- Reading facts: append-only union, deterministic merge; duplicate completed ayah/range has no additive-count effect. Most recent *navigation location* uses `(occurredAt, deviceId, eventId)` stable ordering, with clock-skew markers; UI may prefer last local position until server confirms. Do not let stale device overwrite cumulative completion.
- Plan/profile/preferences: optimistic concurrency with `version`/ETag. Disjoint profile fields can field-merge; same-field updates resolve by server receipt order only when UX accepts it, else return conflict with current version for explicit user choice. Plan schedule/target changes are atomic revisioned snapshots; stale updates return `409 PLAN_VERSION_CONFLICT`; preserve prior plan/history. Archive/delete uses tombstones. No silent last-write-wins across materially different plan goals.
- Timezone/reminders: user's current preference wins only via versioned write; generated reminder delivery is deduped on `(user, plan, localDate, reminderSlot)`.

### Data model
Postgres: `users`, `devices`, `content_*` catalog, `reading_events` partitioned by event month or user hash after measured growth, `sync_cursors`, `reading_progress` projections, `plans` version rows, `reminder_preferences`, device token table, audit/deletion queue. Unique constraints are correctness mechanisms. Outbox/worker queue uses transactional outbox for reliable projection and notification work. Replay projection from event log must produce identical snapshot. Retention/erasure policy includes event PII minimization and account deletion cascade/tombstone semantics.

## 6. Security, privacy, CDN, operations

- OIDC/OAuth2 Authorization Code + PKCE for clients; short-lived access tokens, rotating refresh tokens in iOS Keychain/Android Keystore; web `HttpOnly`, `Secure`, `SameSite` cookie and CSRF defenses. Content API secrets stay server-side. Per-user row-level authorization; device binding/revocation; no user ID trust from request body.
- TLS everywhere; at-rest encryption; keys in managed KMS; secret rotation; signed URLs only for private assets, expiry/least privilege. Validate payload schema, rate limits, batch caps, request size; strict CORS, CSP, HSTS, MIME, `nosniff`; output escape; avoid raw HTML for glyphs. SAST/dependency scanning, SBOM, signed builds, audit events. No reading text or personal notes in analytics/logs.
- Minimize profile location, timezone, reading events; explicit sync consent, export/delete workflow, retention policy; permission-minimal push tokens and notification settings. Encrypt local DB and backups where possible; lock/log out clears credentials; accessibility content remains private by default.
- CDN: immutable assets keyed by version/hash (`/content/{editionId}/{version}/...`), `Cache-Control: public,max-age=31536000,immutable`; content manifests and API catalog short TTL/revalidation with ETag. User-specific progress never public/shared cached (`private,no-store`). Correct `Vary`, CORS for fonts, range requests for audio, compression/Brotli, AVIF/WebP derivatives, origin shield, stale-if-error only for immutable public content. License metadata checks block unauthorized assets; purge only mutable manifests, not immutable URLs.
- Scale: stateless API behind WAF/load balancer; read-heavy Quran catalog served from CDN; Postgres primary + replicas, indexes by user/time and canonical key, connection pooling; async jobs for reminders/projections/imports; queue dead-letter + replay. Start simple modular service; shard/partition only after measured growth. Use per-user rate limiting, idempotency, backpressure. Multi-region read CDN; keep user writes in a primary region until conflict/consistency model supports multi-writer.
- SLO starting targets: API sync p95 <500 ms (batch <=100), content p95 CDN <300 ms regional, sync availability 99.9%; monitor error rate, outbox age, projection lag, duplicate/reject rates, cache hit ratio, font/image missing rates. PII-redacted structured logs, traces, health checks, restore-tested backups, incident runbooks, queue replay tooling.

## 7. Content ingestion / correctness gates

Content pipeline validates provenance, exact source/version, license grant, attribution, checksums, expected surah/ayah counts, duplicate/missing keys, Arabic and glyph mapping. Store raw source immutable; normalize only into derived index, preserving raw checksum. Human review and two-person approval for Quran text/edition publication. Visual golden tests at fixed viewport for renderings; audio timing range/monotonicity checks. Publish signed manifest atomically only after all tests pass. Never redistribute Mushaf Makkah or third-party assets merely because they are publicly downloadable; obtain explicit license/permission first.

## 8. External references and evidence notes

- Mushaf Makkah project site describes web reading with Madinah Othmani script, translations, tafsir, recitation, search; actual web extraction exposed only a small Arabic navigation shell, so exact interaction/functionality is not exhaustively verified: https://mushafmakkah.com/ and https://web.mushafmakkah.com/ .
- Quran Foundation Content API docs describe content entities (chapters, verses, pages, audio, translations, tafsir) and OAuth client credentials plus `x-auth-token` / `x-client-id` for content API access: https://api-docs.quran.foundation/docs/content_apis_versioned/4.0.0/content-apis/ .
- Quran Foundation font rendering compares QCF glyph and Unicode modes, fields, per-page fonts: https://api-docs.quran.com/docs/tutorials/fonts/font-rendering .
- Crux overview: side-effect-free Rust core, event-driven updates, managed shell effects, generated typed interfaces: https://redbadger.github.io/crux/ .
- Feature observations for Mushaf Makkah include official homepage and Google Play listing; storefront claims are not assumed to represent web parity: https://play.google.com/store/apps/details?id=com.quran.mushaf.mecca .

This document is an engineering proposal, not an audit of source code. Verify availability, current feature behavior, rights, data counts, and dependencies in a live product and signed contracts before implementation.