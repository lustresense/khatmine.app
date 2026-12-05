# Khatmine: Rencana Migrasi Fondasi Preact + Capacitor + Bun

Status penutupan: **PLANNED**. Audit dan planning saja. Tidak ada izin migrasi, implementasi fitur, install dependency, perubahan DB, commit, push, atau deploy dari dokumen ini.

## 1. Keputusan dan batas pekerjaan

Keputusan Owner bersama partner: tanpa Astro/Crux pada target; Preact untuk UI; Capacitor sebagai container/bridge Android dan iOS; web browser target setara dalam core behavior dengan graceful degradation kemampuan platform; Bun untuk backend, package manager, tooling, dan test bila kompatibel. Vite boleh menjadi builder, dijalankan lewat tooling Bun. JavaScript hasil bundle berjalan di browser/WebView, **bukan Bun di HP**. Bun bukan compiler native Android/iOS; SDK Android/JDK/Gradle dan macOS/Xcode tetap diperlukan.

Urutan wajib: **migrasi fondasi tanpa perubahan fitur terlebih dahulu**, lolos parity/regression, baru integrasi domain/data dari pembicaraan sesuai readiness. Memindahkan scheduler yang sudah ada dengan output identik merupakan pekerjaan fondasi; mengganti hasil kalkulasi, menambah corpus Quran lengkap atau salat produksi merupakan pekerjaan domain berikutnya.

Audit hanya membaca checkout asli melalui `ssh wsl-khatmine 'COMMAND'`. Satu-satunya file proyek yang boleh dibuat pada pekerjaan ini adalah `/home/user_06/projects/khatmine-astrojs/khatmine-astrojs/plan.md`. Semua scratch/report di `/home/agentops/.hermes/cache/khatmine-bun-plan/`. Tidak mengubah CHANGELOG/NOW/INDEX; parent menangani catatan. Tidak membuat checkout bayangan di VM. Seluruh daftar perubahan/command pada bagian implementasi adalah **usulan masa depan, belum dijalankan**.

Tujuan: mempertahankan template UI terbaru dan WIP Owner, menghapus ketergantungan target pada Astro/Crux, memisahkan domain TS universal dari UI/platform/server, membuktikan offline dan sync melalui acceptance nyata. Tidak menjanjikan instalabilitas, ukuran bundle, performa, native parity, atau kompatibilitas package sebelum diuji.

## 2. Baseline Git, lingkungan, dan WIP

Hasil preflight read-only:

```text
Lokasi: /home/user_06/projects/khatmine-astrojs/khatmine-astrojs
.git: direktori nyata
Branch: can
HEAD: 79fecd2995b41f65f7fd67d8df8109b514cc6fd5
Status header: ## can...origin/can
origin: https://github.com/lustresense/khatmine.app.git
Node eksplisit: /home/user_06/.nvm/versions/node/v20.20.2/bin/node
node --version: v20.20.2
plan.md: belum ada pada preflight
```

Status awal yang harus dipertahankan, bukan dianggap perubahan audit:

```text
 M CHANGELOG.md
 M src/app/AstroApp.tsx
 M src/features/dashboard/DashboardPage.tsx
 M src/features/dashboard/index.ts
 M src/features/onboarding/JadwalStep.tsx
 M src/features/onboarding/PosisiStep.tsx
 M src/features/onboarding/TargetStep.tsx
 M src/features/onboarding/scheduleBuilder.ts
 M src/shared/components/ui/AppHeader.tsx
 M src/shared/components/ui/BottomTabBar.tsx
 M src/shared/components/ui/Icon.tsx
 M src/shared/context/KhatmineContext.tsx
 M src/shared/index.ts
 M src/shared/styles/tokens.css
 M src/shared/types/index.ts
?? audit-reports/
?? docs/
?? khatmine-data/
?? khatmine-datascrapping/
?? src/features/dashboard/HeroFocusCard.tsx
?? src/features/dashboard/PrayerGlanceBanner.tsx
?? src/features/dashboard/ReadingJourneyStats.tsx
?? src/features/dashboard/ResumeReadingCard.tsx
?? src/features/prayer/
?? src/features/quran/
?? src/shared/domain/
?? src/shared/routes.ts
?? src/shared/utils/storage.ts
```

Ada 15 modified tracked paths dan 13 entri untracked tingkat status; entri direktori bukan jumlah file. Audit menilai **working tree dirty**, bukan hanya clean HEAD. File:line berikut berlaku pada working tree yang dibaca. Perubahan paralel sesudah audit dapat menggeser baris.

`shutil.which('bun')` pada SSH noninteractive menghasilkan `None`. Kandidat `~/.bun/bin/bun`, `/usr/local/bin/bun`, `/usr/bin/bun` tidak ditemukan pada pemeriksaan terbatas. **Lokasi/versi Bun tetap belum diketahui**, bukan bukti Bun tidak terpasang di mesin. Jangan install/upgrade otomatis. Node 20 teramati tidak otomatis memenuhi kebutuhan Capacitor terpilih: dokumentasi environment Capacitor yang dibaca saat audit menyebut Node 22+, macOS/Xcode dan Android toolchain. Pin matriks versi setelah inspeksi, bukan mengarang versi target atau mengubah Node global sekarang.

Baseline hash SHA-256 disimpan lokal untuk 135 file source/config/manifest/lockfile/CHANGELOG dalam scope `src`, `backend`, `public` dan file root terpilih, mengecualikan dependency/build artifact dan nama credential. Hash bukan pengganti snapshot WIP lengkap. Semua untracked data/research harus tetap utuh, tidak dipindah/dihapus. Build Astro terdahulu bukan bukti typecheck, native runtime, correctness agama, ataupun performa.

## 3. Temuan audit source primer

### 3.1 Manifest, entrypoint, routing, konfigurasi

| Temuan | Bukti working-tree file:line | Dampak |
|---|---|---|
| Root saat ini Astro/React; bukan target Preact | `package.json:5-33`: Astro `^5.0.0`, React/DOM `^19.0.0`, React Router `^7.0.0`, Firebase `^12.12.0`, pg `^8.13.3`, GSAP `^3.15.0`, TS `^5.7.3` | Angka adalah rentang manifest, bukan versi dependency resolved/installability target |
| Script typecheck terpisah sudah dideklarasikan | `package.json:7-15`: build `astro build`; typecheck `astro check && tsc --noEmit`; backend scripts npm/Node | Belum menjalankan keduanya pada audit; build bukan typecheck |
| Shell browser benar-benar dipasang oleh Astro pages | `src/pages/index.astro:1-7`, `src/pages/[...path].astro:1-7`: `AstroApp client:only="react"` | Port entrypoint menjadi Preact client root; jaga deep-link dan fallback |
| Routing saat ini React Router dan protected-plan guard | `src/app/AstroApp.tsx:3-16,46-82` | Parity route `/`, `/posisi`, `/target`, `/jadwal`, `/dashboard`, `/quran`, `/reader`, `/prayer`, `/schedule`, `/store`, `/account`, fallback; guard bukan authorization server |
| Astro server/Vercel masih bagian konfigurasi | `astro.config.mjs:1-13` | Server route perlu pemetaan eksplisit ke API Bun; jangan menganggap static client menggantikan API |
| Ada tiga permukaan server | `src/pages/api/sync.ts:1-8`, `src/app/api/sync/route.ts` (inventaris), `backend/src/routes/sync.routes.js:1-79` | Astro API, Next-like legacy API, Express backend tidak boleh digabung atau dihapus berdasarkan nama. Deployment aktif belum dibuktikan |
| Typecheck root terlalu lebar untuk research subtree | `tsconfig.json:24-25`: include `**/*.ts`, `**/*.tsx`, `**/*.astro`; exclude belum menyebut `khatmine-data`/`khatmine-datascrapping` | Potensi TS repo riset ikut scan. Perlu include eksplisit dan negative-scope assertion |
| GPS browser saat ini diblok header terkonfigurasi | `vercel.json:10`: `geolocation=()`; CSP dan asset headers `:13-27` | Kebijakan hosting/CSP baru harus diuji; jangan menjanjikan GPS hanya dari tersedianya API |

### 3.2 Domain, state, storage, sync, UI

| Temuan | Bukti | Dampak |
|---|---|---|
| GodContext lintas domain | `src/shared/context/KhatmineContext.tsx:34-54,91-145,147-229,231-490` | State devotional, preferences, cart, catalog, checkout, auth-sync dan toast bercampur; split berdasarkan invariants/lifecycle, bukan jumlah file |
| Domain khatam sudah memiliki seam nyata | `src/shared/domain/khatam/scheduler.ts:1-3,5-70,125-163` | Saat ekstraksi bawa types/profile/Hijri dependencies; clock/timezone perlu explicit input. Jangan mengubah output pada fase fondasi |
| Wrapper onboarding bergantung pada domain | `src/features/onboarding/scheduleBuilder.ts:1-18,20-47` | Interface harus dibekukan sebelum scheduler/extractor bekerja; hindari dua writer |
| Persistensi lokal langsung dalam provider | `src/shared/context/KhatmineContext.tsx:56-89,147-183` | Ada legacy-key fallback; wajib migrasi repeatable dan jaga key lama |
| Validasi parsial, belum schema envelope/version | `src/shared/utils/storage.ts:1-17` | Clamp page 1..604, dedup bookmark, cek schedule nonempty; belum validasi lengkap nested plan/checklist/cart maupun unknown future schema |
| Queue sync global, tidak ber-scope akun | `src/shared/hooks/useSyncEngine.ts:18-50,93-119,208-220` | Queue `khatmine_pendingSync` diputar memakai user/token saat ini; potensi data akun A terkirim atas sesi B. Risiko high, bukan bukti eksploit live |
| Merge snapshot implisit | `src/shared/hooks/useSyncEngine.ts:123-187` | Remote profile mengganti field; object spread checklist/cart bukan protokol conflict/idempotency. Timestamp lokal queue bukan causal revision |
| Error quota queue disembunyikan | `src/shared/hooks/useSyncEngine.ts:31-50` | UI bisa terlihat tersimpan padahal pending hilang. Harus ada durable transaction dan pending/error UX |
| Transport bercampur types/env/auth | `src/shared/services/apiClient.ts:13-65,88-157` | Pisahkan contracts, HTTP adapter dan verified principal; `x-user-uid/email` bukan otoritas server |
| Firebase browser popup | `src/shared/context/AuthContext.tsx:1-38,55-81` | Popup bukan bukti Google sign-in bekerja dalam Android/iOS WebView. Rancang adapter native/system browser dan callback tervalidasi |
| UI terbaru ada pada dirty/untracked files | `src/app/AstroApp.tsx:4-16,49-70`; dashboard cards pada status Git; `src/shared/styles/tokens.css` | Pertahankan template, tokens, layout, Quran/prayer shell, bottom bar, tema, bahasa, GSAP. Tidak mengganti UI dengan scaffold generik |
| Salat masih demo | `src/features/prayer/prayerService.ts:2-9` | Waktu statis bukan jadwal salat lokasi-aware. Pertahankan demo secara jelas pada foundation; produksi tahap domain |
| Reader belum corpus lengkap | `src/features/quran/ReaderPage.tsx:68-109` | Teks contoh dan state page/bookmark bukan bukti integrasi 604 halaman |
| Shared barrel mencampur semua layer | `src/shared/index.ts:1-28`; consumer `src/app/AstroApp.tsx:12` | Hindari barrel besar dan import runtime lintas platform. Sample reviewer tidak menemukan reverse shared→features; graph lengkap belum dijalankan |

### 3.3 Backend nyata, identitas, database

`backend/package.json:4-23` adalah Express 4 ESM pada Node >=18, dependencies `cors ^2.8.5`, `dotenv ^16.4.7`, `express ^4.21.2`, `pg ^8.13.3`; tidak ada Firebase Admin SDK. `check` hanya `node --check` empat file, bukan integration/typecheck API.

**Perbedaan penting dua jalur auth:**

- Express `backend/src/middleware/auth.js:21-49`: fetch token ke endpoint OAuth `tokeninfo`; audience hanya dicek bila project ID tersedia, issuer prefix menerima securetoken/accounts, expiration bersyarat (nilai hilang/non-numeric tidak ditolak eksplisit), subject tidak diwajibkan sebelum return.
- Express `:58-112`: `AUTH_MODE=mock` membuka mock branch bahkan bila `nodeEnv` production; branch token `mock-token` dibatasi nonproduction tetapi keseluruhan branch `authMode=mock` tidak. HMAC opsional bukan pengganti signature JWT; email saja bukan stable account principal. Ini **high unresolved release gate** dari source, bukan klaim konfigurasi produksi sedang mock.
- Astro `src/db/auth.ts:16-73`: production menolak auth selain Firebase, project ID diwajibkan, exact audience/issuer, finite expiration, subject dan verified email. Namun masih memanggil endpoint OAuth tokeninfo. Belum ada bukti runtime endpoint ini memverifikasi Firebase ID token yang dipakai aplikasi dengan benar.
- Dokumentasi resmi Firebase meminta Admin `verifyIdToken()` atau verifier JWT yang memvalidasi signature RS256/kid/public keys serta exact `aud`, `iss`, `sub`, `exp`, `iat`, `auth_time` sesuai konteks. Jangan menyamakan Google OAuth ID token dengan Firebase ID token. Compatibility verifier terpilih dengan Bun wajib diuji, termasuk rotasi key, caching, revoked/disabled policy dan fail-closed configuration.

Target server: derive `uid` hanya dari token verified; client user/email/body/header bukan authority. Tolak tenant/project/account mismatch. Hapus mock production lewat policy/test pada implementasi berizin. Tidak membaca `.env`, service account, token, private key; tidak menaruh credential server dalam `VITE_*`, HTML, bundle, localStorage, atau Capacitor assets. Firebase public app config berbeda dari credential admin, tetap dibatasi domain dan rules.

`backend/src/db/pool.js:1-58` dan `src/db/pool.ts:1-60` memakai pg Pool, parameterized queries, TLS config, BEGIN/COMMIT/ROLLBACK/release. `backend/src/db/schema.sql:6-71` sama byte-for-byte dengan `src/db/schema.sql` saat audit: PostgreSQL tables `users_profile`, `users_progress`, `store_catalog`, `demo_orders`, `rate_limit_log`; JSONB, TIMESTAMPTZ, FK cascade, constraints, BIGSERIAL, indexes. Primary identity saat ini email dengan uid nullable. Tidak ada revision/idempotency/outbox/tombstone schema yang tampak pada DDL ini. Penggantian email menjadi stable uid perlu additive migration/backfill/reconciliation, bukan rewrite diam-diam.

`backend/src/db/migrate.js:1-23` menjalankan schema SQL; bukan migration ledger/version chain. `seed.js` dan route upserts memakai PostgreSQL SQL, bukan Bun SQLite. Bun runtime tidak mengganti dialect PostgreSQL. Tidak menjalankan migration, seed, koneksi DB, HTTP server atau request auth asli. Express/Node compatibility di docs adalah sinyal kelayakan, **bukan bukti pg Pool/TLS/Firebase aplikasi berjalan di Bun**. Native Bun SQL bukan alasan mengganti pg sekaligus saat fondasi.

### 3.4 Data, assets, research, tests

Inventaris langsung `khatmine-data/{adhan-js,quran-json}` adalah repo riset terpisah; bukan otomatis workspace/test root. `khatmine-datascrapping/{mushaf,azkar,docs}` berisi corpus riset. SQLite dibuka `mode=ro&immutable=1`, tanpa journal/write:

```text
mushaf/mushaf_makkah_5.db: pages 604, verses 6236, verse_hotspots 13252
pages_png: 604 file; pages_svg: 604 file; pages_json: 604 file
```

Hitungan membuktikan jumlah record/file, **bukan** completeness mapping, ketepatan teks/agama, safety SVG, redistributability atau license approved. `khatmine-datascrapping/README.md:10-19` mendeskripsikan dataset, bukan izin legal. `docs/SOURCE_AND_LICENSE_MATRIX.md:15,31-34,48-50` dan `docs/UNVERIFIED_AND_BLOCKERS.md:10-15` di subtree tersebut justru memuat pembatasan/uncertainty, termasuk Mushaf Makkah. Ringkasan legal lama seperti “likely permitted” tidak boleh dipromosikan menjadi approval. Perlu provenance setiap asset/text/font/translation/audio, upstream terms primer terbaru, attribution dan keputusan Owner/legal sebelum packaging/offline/distribusi. Data rights belum clear: blok integrasi/publikasi corpus tersebut, bukan blok refactor fondasi dengan fixtures sintetik.

Inventaris `src`, `backend`, `public` dan search test/config di project nonresearch tidak menemukan `.test.*`, `.spec.*`, Vite/Vitest/Playwright/Capacitor/Bun config dalam scope yang dipindai. Root manifest tidak punya test script. Bukan klaim semua repo riset tidak punya test. Public assets saat ini SVG branding, `ads.txt`, `_headers`; belum ada service worker/manifest yang ditemukan pada inventory. Tidak menjalankan test, build, typecheck, install atau native acceptance pada audit ini.

## 4. Current versus target

| Area | Saat ini | Target dan gate |
|---|---|---|
| UI/shell | Astro client-only React 19, React Router 7 | Preact root SPA, route/deep-link parity; compat hanya jembatan teruji; tanpa Astro/Crux pada target |
| Builder | Astro/Vercel adapter | Vite + Preact preset kandidat, Bun tooling setelah compatibility probe; browser output standar |
| Runtime API | Astro API + Express Node + legacy Next-like files | Satu canonical `apps/api`; Bun runtime setelah auth/pg/HTTP checks; Node fallback sementara bila diperlukan |
| Domain | scheduler TS terpisah sebagian, provider besar | `packages/domain` TS universal, offline khatam/read/bookmark/salat di client |
| Storage | localStorage state dan pending queue global | Versioned per-account repository + atomic outbox; IndexedDB web, durable native adapter mobile |
| Assets | research corpus belum runtime reader penuh | Content pack versioned dengan rights/integrity/attribution gate |
| Platform | browser demo/prayer/heading | Capacitor bridge + web capabilities/fallback, bukan jaminan GPS/compass/notifikasi identik |
| Test | scripts typecheck/build, belum baseline dijalankan | Unit/contract/migration/regression/typecheck/boundaries dan actual web/native acceptance terpisah |

Tidak menjadikan semua bisnis HTTP API. Server menangani verified identity, authorization, sync revisions, shared account persistence, optional catalog/distribution yang berizin. Client menghitung plan/progress, membaca corpus offline tersedia, bookmarks dan salat tanpa login/server. Fitur store/cart tetap dipertahankan, tidak dicampur devotional core, tidak diekspansi pada fondasi.

## 5. Struktur target modular dan arah dependency

Path berikut **proposed**, belum ada/dibuat oleh audit. Satu repo, lima workspace cukup; bukan pecah package untuk setiap komponen.

```text
package.json                         # private, workspaces apps/* dan packages/*
bun.lock                             # generated setelah pin/resolve disetujui
bunfig.toml                          # test root terbatas
scripts/check-boundaries.ts
scripts/check-scope.ts
tsconfig.json                        # koordinasi typecheck, bukan **/* subtree riset
tsconfig.base.json
apps/client/
  package.json
  index.html
  vite.config.ts
  tsconfig.json
  capacitor.config.ts
  public/manifest.webmanifest
  public/content/                     # HANYA pack approved
  src/main.tsx
  src/app/{App.tsx,router.tsx,providers.tsx}
  src/application/{plan,reader,prayer,identity,sync}/
  src/features/{onboarding,dashboard,schedule,quran,prayer,account,landing,store}/
  src/shared/{ui,styles,i18n}/
  src/pwa/service-worker.ts
  android/                           # generated native project, bukan dibuat manual
  ios/                               # generated; build/test pada macOS
apps/api/
  package.json
  tsconfig.json
  src/{index.ts,app.ts,config.ts}
  src/auth/{verifyIdentity.ts,authorize.ts}
  src/routes/{profile.ts,progress.ts,sync.ts,catalog.ts,health.ts}
  src/db/{pool.ts,migrate.ts,migrations/}
  src/db/migrations/{001_legacy_baseline.sql,002_sync_revisions.sql}
  src/sync/{applyOperation.ts,repository.ts}
packages/domain/
  package.json
  tsconfig.json
  src/khatam/{scheduler.ts,progress.ts,profiles.ts}
  src/quran/{reader.ts,bookmarks.ts,content.ts}
  src/prayer/{calculate.ts,qibla.ts,settings.ts}
  src/time/{clock.ts,calendar.ts}
packages/contracts/
  package.json
  tsconfig.json
  src/{identity.ts,sync.ts,profile.ts,content.ts,errors.ts}
packages/platform/
  package.json
  tsconfig.json
  src/ports/{storage.ts,auth.ts,network.ts,location.ts,heading.ts,notifications.ts}
  src/web/{indexedDb.ts,assetCache.ts,capabilities.ts}
  src/native/{storage.ts,assets.ts,capabilities.ts}
tests/
  unit/
  contracts/
  integration/
  regression/
  e2e/
  architecture/
  fixtures/
```

`packages/platform` exports ports terpisah dari `./web` dan `./native`; jangan barrel yang mengimpor semua native plugin saat browser import. Jika adapter tumbuh banyak, baru pecah workspace berdasarkan kebutuhan terbukti. Capability plugins hanya di adapter, tidak dalam domain. `apps/api` tidak mengimpor platform native/web.

Arah import wajib:

1. App composition mengimpor features + application + adapter konkret untuk dependency injection.
2. Features mengimpor narrow application commands/selectors, domain/contracts, shared UI; tidak deep-import fitur lain. Interaksi fitur lewat application contract.
3. Application mengimpor domain/contracts dan platform **ports**; menerima implementations melalui composition.
4. Domain hanya mengimpor domain internal dan type/value primitives universal; tidak React/Preact, Bun, Capacitor, DOM, fs, network, storage global, apps/features/platform implementations.
5. Contracts hanya schema/codec/type/error universal, tidak app/domain business implementations atau DB model. Domain dan contracts menjaga arah satu arah tanpa cycle; domain mengembalikan domain model, application memetakan DTO contract.
6. Shared UI/styles/i18n tidak mengimpor features/application stores/server. **Tidak ada shared→features.** API mengimpor contracts, optionally pure domain untuk validasi invariant, dan own DB/auth. Domain/client tidak mengimpor API.
7. Package exports eksplisit, lint/graph rules memeriksa relatif maupun alias/dynamic imports; tanpa cycle dan tanpa server modules/secret config dalam client bundle. Jumlah file/baris bukan bukti modularitas.

### Ownership state dan effects

- `application/plan`: target/start/profile/schedule/checklist dengan command create/reset/toggle; invariant total pages dan tanggal. Clock/calendar injected.
- `application/reader`: current page dan bookmarks; scoped corpus ID/version, bounds dan bookmark identity, bukan boolean UI seluruh app.
- `application/prayer`: calculation preferences, coordinates/timezone/manual city; hasil kalkulasi derived, permissions/heading melalui ports.
- `application/identity`: verified login session lifecycle, guest→account adoption eksplisit. Token refresh tidak memblok membaca offline.
- `application/sync`: outbox/revisions/conflicts/status, tidak JSX. Tidak menyimpan semua feature state lagi.
- UI state theme/lang/router/toast/modal lokal atau narrow shared UI provider. Catalog/cart/order dipisah dari devotional slices; guard login bukan plan guard.

Provider kecil per lifecycle; use-case command menjalankan persist lalu memberi status. Jangan satu MegaProvider baru dengan nama berbeda. Unit reducers/functions bebas hook; effecten cleanup, cancellation dan selector rerender diuji.

## 6. Contracts HTTP, identitas, DB dan sync

### 6.1 Canonical API dan keamanan

Sebelum cutover, petakan setiap legacy endpoint/action/status/error ke contract baru. Keep compatibility facade untuk `/api/profile`, `/api/progress`, `/api/sync`, `/api/catalog`, `/api/catalog/orders`, `/api/health` selama consumer lama aktif. Jangan mengklaim ketiga implementasi sama hanya karena nama mirip. Capture fixtures/status contract dari source dan isolated test environment, bukan produksi tanpa izin.

Target HTTP over HTTPS dari browser dan Capacitor ke API; local offline flow tidak mengirim request wajib. Browser same-origin proxy dan native API base URL configurable public, bukan DB URL. CORS allowlist origin yang memang dipakai; WebView scheme/host diverifikasi. Authorization Bearer diverifikasi server; CSRF/cookie policy sesuai mode terpilih, rate limit/body bound/error redaction/request cancellation. Jangan kirim token via URL/query/log. Server memetakan uid verified ke internal account; API tidak percaya `x-user-email`, `x-user-uid`, atau body email sebagai owner.

Server DB credentials, HMAC/JWT signing secrets dan service-account tetap server. Keputusan Admin SDK atau third-party JWT verifier dibuat setelah Bun probe dan test terhadap panduan Firebase. Mock hanya test/dev dengan production startup fail-closed. Verification test: invalid signature, wrong audience/exact issuer, missing/expired exp, future iat, invalid subject, revoked/disabled sesuai policy, unavailable key fetch, project misconfig, spoofed headers, cross-account IDs.

Schema legacy disalin sebagai baseline terdokumentasi, bukan dijalankan buta terhadap DB yang sudah ada. Migration ledger + checksum + schema-version/startup compatibility. Additive `account_uid`, unique keys per account/entity, revision integer server, operation dedup, tombstone, cursor/change log; backfill mapping email-uid dengan duplicate/changed email report dan rollback compatibility view/adapter. Tidak drop legacy columns/constraints sebelum semua consumer lama sunset dan izin Owner. DB integration hanya PostgreSQL disposable/test database yang eksplisit aman, tidak memakai `.env` produksi.

### 6.2 Protokol sync yang diusulkan

Interface dibekukan sebelum consumer:

```ts
// Sketsa kontrak, bukan implementasi atau compatibility runtime proof.
type Operation = {
  protocolVersion: 1;
  schemaVersion: number;
  accountId: string;       // server wajib cocokkan terhadap principal, bukan dipercaya
  deviceId: string;
  opId: string;            // ID unik, stabil sepanjang retry
  entityType: 'plan' | 'progress' | 'bookmark' | 'reader' | 'prayerPreferences';
  entityId: string;
  baseRevision: number;
  kind: string;           // nanti discriminated union tervalidasi per entity
  payload: unknown;       // validator union wajib sebelum apply
};
type ApplyResult =
  | { status: 'applied' | 'duplicate'; opId: string; revision: number; cursor: string }
  | { status: 'conflict'; opId: string; currentRevision: number; current: unknown }
  | { status: 'invalid' | 'forbidden'; opId: string; code: string };
```

- Local mutation dan enqueue outbox dalam **satu transaction**; UI “tersimpan lokal/pending N”, bukan “synced” sebelum ack. Native repository harus mendukung atomicity yang sama. Read-only fallback saat storage full, beri recovery/export, bukan diam-diam drop queue.
- Server transaction melakukan authorization account, dedup unique `(account_id, op_id)` beserta request hash, compare-and-swap `baseRevision`, apply invariant, append log, commit revision/cursor. Retry op sama mengembalikan ack sama; opId sama payload berbeda ditolak. Revision dialokasikan server, bukan waktu perangkat.
- Pull cursor per akun/schema, stable pagination; ack crash/retry/reorder safe. Expired cursor memicu resnapshot dengan pending ops dipertahankan/rebase. Simpan tombstone selama horizon offline yang disepakati; device terlalu lama offline harus resync, tidak menghidupkan data terhapus.
- Merge per domain: bookmark add/remove memakai stable element/op identity dan tombstones; checklist mark/unmark bukan OR monotonic karena uncheck sah, stale conflicting edit ditampilkan atau resolusi deterministic berbasis causal/base revision; plan parameter conflict perlu pilih version/explicit user resolution; current reader page per-device last position bisa disimpan terpisah, global resume bukan otomatis page terbesar; prayer settings concurrent change tampil conflict. Jangan device timestamp LWW dan jangan max(page) dianggap niat user.
- Backoff exponential+jitter bounded; single-flight token refresh, 401 refresh satu kali lalu pending auth; 403 isolation fail, 409 conflict UX, 429 Retry-After, network/5xx retry; invalid payload dead-letter terlihat, tidak loop tanpa batas. Logout menghentikan inflight, namespace/cache/outbox account A tidak pernah di-replay ke B. Guest namespace lokal, adoption consent/preview/dedup eksplisit.
- Pending UX: offline/pending/syncing/synced/conflict/needs-login/storage-error, last server ack, manual retry, conflict resolution dan local export. Tidak menghilangkan data hanya karena auth gagal.

Fondasi boleh memisahkan adapter dan menambah tests/policy safety sebagai gate, tidak diam-diam mengubah protokol produksi. Sync v2/schema rollout terjadi setelah izin implementasi tersendiri dan compatibility plan diterima; unresolved high auth/isolation menghalangi cutover/release, bukan disembunyikan demi parity.

## 7. Offline storage, assets dan kemampuan platform

| Kemampuan | Web browser | Android/iOS Capacitor | Acceptance/fallback |
|---|---|---|---|
| Durable state/outbox | IndexedDB transactional, account namespace, version migrations | Native transactional storage adapter kandidat SQLite; plugin/version/license/encryption compatibility belum dipilih | Same repository contract; crash/full disk/corrupt fixtures. Preferences hanya settings ringan, bukan corpus/outbox database |
| Asset Quran | Cache Storage + service worker app-shell/approved content pack; quota/persistence request best effort | Bundled/downloaded approved pack pada native asset/file adapter, verified manifest/hash | Download interrupted/resume, offline pack status, no partial pack “ready”; tidak janji storage tak pernah dievict |
| Relaunch offline | SW setelah first install/cache, deep link fallback, update cache atomic | Bundle lokal + durable storage, tanpa remote mandatory boot | Kill/relaunch airplane mode baca/bookmark/plan, cold vs warm diukur |
| Auth | Firebase browser capability/cookie/popup diuji Safari+Chromium | System browser/native-auth bridge + callback allowlist/nonce/state/PKCE sesuai flow | Guest offline tetap jalan; tidak otomatis menganggap signInWithPopup berfungsi dalam WebView |
| GPS | HTTPS, permission dan policy headers; manual city/coordinates | Capacitor Geolocation, Info.plist/Manifest permissions; approximate/denied handling | Manual location/timezone selalu tersedia; jangan request background GPS tanpa kebutuhan/izin |
| Compass/qibla | Device orientation bila didukung dan permission/user gesture; heading quality terukur | Sensor/heading plugin perlu feasibility native, bukan Geolocation memberi compass | Static qibla bearing/map/manual north, calibration & unavailable message; jangan “real compass” dari demo heading |
| Notifications/azan | In-app reminder; Web Notifications/push/PWA support berbeda OS/browser, tidak exact local background timer | Local Notifications permissions, channels/sound/limits/exact alarm OS/power policy | Revoked permission, reboot/timezone/DST, background/killed battery restrictions. **Tidak menjamin azan exact waktu atau full audio background** |

Capacitor Preferences docs menjelaskan localStorage dapat dibersihkan OS dan Preferences ringan memakai UserDefaults/SharedPreferences; PWA fallback localStorage, bukan local database. Itu tidak berarti SQLite kebal uninstall/corruption. Data backup/export, reinstall policy dan OS backup/encryption harus diputuskan dan diuji. Service worker bukan pengganti native bridge atau permission grant. API Bun bukan service worker.

Corpus contract: corpusId, mushafEdition, pageCount, contentVersion, schemaVersion, per-file SHA-256, provenance/license/attribution, page/ayah mapping. Validasi 604 halaman secara konten, file tersedia, ayah boundaries, hotspots bounds, font/Arabic rendering, checksum; jangan mengubah teks hanya untuk cocok layout. Corpus belum approved gunakan fixture sintetik/minimal berizin. Azkar/tafsir/terjemah/audio tahap terpisah sesuai rights, bukan otomatis ikut bundling.

Salat universal TS: method/calculation params, timezone IANA, coordinates, date, madhhab/asr/high-latitude policy/offset eksplisit. Jadwal offline, bukan selalu HTTP. Detail Kemenag/offset harus disepakati domain dan diverifikasi fixture referensi; demo times tidak jadi oracle. Heading hanya presentation adapter; qibla bearing matematis domain. Seluruh klaim waktu/akurasi diuji lokasi/date/timezone, tidak mengklaim otorisasi keagamaan dari unit PASS.

## 8. Strategi Bun/workspace/dependency dan tooling

Tidak memilih versi terbaru secara spekulatif. Inventaris Bun dari shell config yang aman tanpa membaca secret, kandidat binary/package manager yang relevan; catat path+`bun --version` bila ditemukan. Inspeksi Node/toolchain per Capacitor major yang dipin. Dokumentasi current dapat berbeda versi yang akhirnya disetujui. Pin package manager/runtime, Preact/preset/Vite/Capacitor core+CLI+plugins sesuai peer range dan host SDK; catat resolved graph di lockfile. Jangan pasang saat planning.

- Root `private: true`, workspaces **hanya** `apps/*`, `packages/*`; tidak globs semua subtree; workspace dependency `workspace:*` pada package internal.
- `package-lock.json` dan Astro/backend manifests/config tetap dipertahankan selama transisi. `bun.lock` ditambahkan terkontrol setelah resolve/peer/lifecycle review. Bun install bisa migrasi lockfile; review diff, tidak auto-delete legacy lockfile atau `node_modules` lama. Hindari dua package manager menulis graph yang sama bersamaan. Setelah cutover satu authoritative lockfile per active graph; retirement legacy perlu izin dan snapshot.
- Lifecycle/trusted dependencies ditinjau; jangan menyetujui semua scripts. Frozen install digunakan CI setelah lock terverifikasi. `bun run` package manager entrypoint bisa tetap menjalankan Node shebang; bedakan “Bun menjalankan script” dari **API benar-benar Bun runtime**. `bun --bun run ...` untuk probe CLI hanya bila supported. Node fallback tercatat bila plugin/test tooling belum compatible.
- Client pakai Vite + Preact preset candidate; compat aliases React/DOM/jsx-runtime dan TS paths konsisten saat transitional. React Router 7/GSAP behavior/ref/effects diuji, tidak diasumsikan peer compatibility. Target renderer Preact, tidak double React runtime. Pilih retain Router lewat compat dahulu untuk parity; replacement router perubahan terpisah hanya bila diperlukan bukti.
- `typecheck` job eksplisit TypeScript `tsc --noEmit --incremental false` per project; `build` Vite terpisah. Bun transpilation/runtime/test PASS bukan pengganti static check. Docs current juga menyebut checker Bun; adoption checker baru opsional setelah pin dan parity, bukan alasan menghapus gate TS yang diketahui.
- Target root `test` script membatasi unit/contracts/regression folders. UI DOM tests menggunakan runner DOM yang terbukti kompatibel (Vitest/jsdom kandidat); Playwright browser bisa dijalankan lewat Bun tooling atau Node fallback terdokumentasi. Pure domain tidak bergantung Bun test APIs dalam source runtime.
- `tsconfig.base.json` universal noEmit/strict, DOM types hanya client/web adapters, Bun/Node types hanya API/tooling; domain/contracts types tidak ambient browser/server. Root include koordinasi/explicit scopes. Exclude research, generated artifacts, data packs, old duplicate app trees dari **target** check; legacy baseline check terpisah jangan menghapus perbandingan.

## 9. Task list eksekusi masa depan: fondasi dahulu

Semua path di bawah relatif checkout WSL kecuali disebut lain. **Tidak ada command bagian ini dijalankan dalam audit.** Tidak ada implicit commit/push. Setiap task kode: tulis regression/failing test lebih dahulu, jalankan RED yang benar (bukan module-not-found akibat typo), minimal implementation, GREEN, diff review. Jika baseline sudah gagal, rekam error/exit dan bedakan dari regression; jangan mengklaim parity tanpa baseline.

### F0. Freeze WIP, baseline dan matriks runtime

Owner file: release coordinator. Read existing `package.json`, `backend/package.json`, locks, `src/**`, `backend/src/**`, config. Proposed create `docs/migration/runtime-matrix.md`, `docs/migration/route-contract-map.md`, `docs/migration/wip-checkpoint.md` **hanya sesudah izin implementasi**, tidak pada audit ini. Dokumen runtime mencatat target browsers/devices/OS, Bun/Node/native SDK pinned, active API deployment yang dibuktikan. Checkpoint harus memasukkan modified tracked + **semua untracked** termasuk data, tanpa expose credential. Backup storage owner-approved di PC, checksum index dan restore drill non-overwrite; jangan commit WIP tanpa izin.

Proposed read-only commands saat mulai fase berikutnya:

```sh
ssh wsl-khatmine 'cd /home/user_06/projects/khatmine-astrojs/khatmine-astrojs && git rev-parse HEAD && git status --short --branch && /home/user_06/.nvm/versions/node/v20.20.2/bin/node --version'
ssh wsl-khatmine 'cd /home/user_06/projects/khatmine-astrojs/khatmine-astrojs && command -v bun; test ! -x "$HOME/.bun/bin/bun" || "$HOME/.bun/bin/bun" --version'
```

Command discovery boleh exit nonzero saat tidak ada binary; bukan bukti globally absent. Dilarang `git reset --hard`, `git clean`, auto stash, overwrite folder, branch switch di dirty tree, `git init`/clone ke VM.

### F1. Characterization tests dan scope guard sebelum perpindahan

Writer QA harness: create `tests/regression/legacy-scheduler.test.ts`, `legacy-storage.test.ts`, `legacy-routes.test.ts`, `tests/fixtures/legacy-state-v1.json`, `legacy-state-corrupt.json`, `tests/architecture/scope.test.ts`, `scripts/check-scope.ts`. RED tambahkan invariant yang legacy memang memenuhi; capture expected output dari legacy fixtures, jangan mengarang golden. Cover scheduler range/days/custom slots/remaining total, leap/month/timezone boundaries, checked progress; storage legacy keys, invalid JSON/page/bookmark, theme/lang; all routes/guards and latest UI. Fixtures bebas user PII/token.

Root current typecheck include `**/*` diukur lebih dulu dengan list-files, lalu create scoped target configs, bukan sembunyikan error feature. Research repos sengaja dikecualikan dan package name/workspace assertions memverifikasi tidak ikut install/test/typecheck. `khatmine-data/adhan-js`, `khatmine-data/quran-json`, `khatmine-datascrapping`, `khatmine-automation`, `proto`, `dist`, generated native assets dan dependency trees bukan target TS source. Old `src` baseline diverifikasi job terpisah selama coexistence.

### F2. Bekukan interface, bangun graph workspace

Writer contracts/tooling: create root `tsconfig.base.json`, scoped `tsconfig.json`, `bunfig.toml`, `scripts/check-boundaries.ts`; modify root `package.json` setelah checkpoint; create `apps/client/package.json`, `apps/api/package.json`, `packages/{domain,contracts,platform}/package.json` dan scoped tsconfig masing-masing. Create `packages/contracts/src/{identity,sync,profile,content,errors}.ts`, `packages/platform/src/ports/{storage,auth,network,location,heading,notifications}.ts`, `tests/contracts/codec.test.ts`, `tests/architecture/boundaries.test.ts`.

Interface storage minimum transaction/read/write/version/namespace/migrate, bukan `getItem` saja. Auth port principal lifecycle/token accessor, no token persistence dalam domain. Freeze method names/types/error semantics/version; schema tests untuk malformed/future versions. Contracts reviewer ACK sebelum writer consumer menyentuhnya. Generate Bun lock pada approved environment setelah dependency compatibility probe; jangan edit lock manual.

### F3. Extract domain existing dengan output sama, tidak fitur baru

Writer domain memiliki source lease `src/shared/domain/khatam/**`, `src/shared/data/profiles.ts`, `src/shared/utils/hijri.ts`, `src/features/onboarding/scheduleBuilder.ts`, `src/shared/types/index.ts` bagian domain; target `packages/domain/src/khatam/{scheduler,progress,profiles}.ts`, `src/time/{clock,calendar}.ts`; tests `tests/unit/khatam.test.ts`, `tests/regression/scheduler-parity.test.ts`. Pindahkan dependensi kecil koheren, explicit clock/date policy melalui compatibility facade agar fixtures sama. Tidak sekaligus ganti algoritme, total halaman, atau interpretasi tanggal. Consumer menunggu freeze/export ACK. Original file dapat menjadi forwarding shim terkontrol setelah izin; tidak auto-delete old tree.

### F4. Client Preact + UI parity

Writer client: create `apps/client/{index.html,vite.config.ts,capacitor.config.ts,tsconfig.json}`, `src/main.tsx`, `src/app/{App,router,providers}.tsx`; port existing features ke `apps/client/src/features/**`, branding/svg/styles/i18n ke `src/shared/**`; create narrow application slices di `src/application/{plan,reader,prayer,identity,sync}/` dan shared UI hooks. Source mapping mengikuti tabel audit, preserve dashboard cards dan template dirty WIP. `tests/regression/preact-compat.test.tsx`, `tests/e2e/ui-parity.spec.ts`, `tests/e2e/routes.spec.ts` menguji routes/deep links/back/refresh, guards, theme/lang, typography/Arabic/RTL, responsiveness/keyboard/reduced-motion, GSAP cleanup. Jangan mengubah prayer demo menjadi production di task ini.

Preact compat probe harus membuktikan Router 7/GSAP/render/context/ref/effect cleanup dan hanya satu renderer; bila gagal, catat blocker dan rencana pengganti minimal sebelum rewrite. Baseline screenshots/video di cache, bukan repo/root HOME. Diff visual tidak mengesahkan perubahan UI tak diminta.

### F5. Adapter persistensi dan migrasi kompatibel

Writer storage: create `packages/platform/src/web/{indexedDb,assetCache,capabilities}.ts`, `src/native/{storage,assets,capabilities}.ts`; client wiring `apps/client/src/application/reader/repository.ts`, `plan/repository.ts`; tests `tests/contracts/storage-port.test.ts`, `tests/integration/storage-migration.test.ts`, `tests/fixtures/state-v1.json`, `state-v2.json`, `state-future-version.json`.

Pertama wrap localStorage behavior existing melalui port untuk parity. Berikutnya IndexedDB/native transaction adoption merupakan checkpoint data terpisah, perlu feature flag, copy-on-write migration dan backward-compatible strategy section 12; no silent deletion old keys. RED corruption/quota/interruption/future-version/guest/account-switch; GREEN di browser dan native, bukan mock adapter saja.

### F6. Canonical API Bun compatibility dan hard security gate

Writer API: create `apps/api/src/{index,app,config}.ts`, auth/routes/db files pada target tree; preserve Express semantics dulu, tidak wajib rewrite Bun.serve. Copy/adapt safe logic dari `backend/src/**` dan chosen canonical Astro API sesuai route map, jangan anggap backend auth sama kuat Astro. Tests create `tests/contracts/http-parity.test.ts`, `tests/integration/{auth,pg-pool,migrations}.test.ts`, `tests/fixtures/auth-claims.json` (synthetic).

RED auth production mock/wrong issuer/aud/expired/missing subject/header spoofing; GREEN explicit verifier fail closed. Bun pg probe menguji pool import, TLS verify CA, timeout, query parameterization, JSONB, transactions commit/rollback/release, reconnect and error handler. Migration test disposable PostgreSQL version recorded; ledger detects drift. Node dan Bun equivalent HTTP fixtures dibandingkan. Firebase browser SDK test tetap di browser; server SDK/verifier terpisah.

Auth security fixes harus ditulis dan diterima eksplisit sebagai prerequisite cutover, bukan “preserve insecure behavior”. Tidak mengganti PostgreSQL menjadi SQLite/Bun SQL. No production DB migration pada fase ini.

### F7. Native wrapper, offline shell, cutover readiness

Writer platform/client integration dengan file ownership terpisah: `apps/client/src/pwa/service-worker.ts`, `public/manifest.webmanifest`, native adapter wiring, generated `apps/client/android/**`, `apps/client/ios/**`, `tests/e2e/offline-foundation.spec.ts`. Build web lokal, `webDir: 'dist'` relatif `apps/client`, production tidak menunjuk remote dev server. iOS project generation/sync bukan iOS compile; compile/run harus macOS/Xcode. SDK/plugin entitlements/privacy requirements dilengkapi setelah versi dipin.

Fase fondasi selesai hanya bila route/UI/state/data legacy parity, typecheck/boundaries/security gates, browser/offline/native acceptance terbukti. Jika storage/sync baru belum siap, retain compatibility adapter dan tunda cutover; tidak menghapus legacy untuk memaksa selesai. No feature domain expansion pada F0–F7.

## 10. Integrasi domain setelah fondasi diterima

Gate entry: F0–F7 diterima, domain interfaces stable, rights approved untuk data yang akan dibundel, platform repo transactional dan sync isolation verified, tanpa critical/high unresolved pada target release. Tidak menunggu semua lisensi audio untuk refactor fondasi; hanya integrasi yang bergantung rights diblok.

| Task | Proposed exact files | RED/acceptance khusus |
|---|---|---|
| D1 Content pack/provenance | `packages/domain/src/quran/content.ts`, `packages/contracts/src/content.ts`, `scripts/validate-content.ts`, `apps/client/public/content/manifest.json`, `tests/integration/content-integrity.test.ts` | Test missing/invalid checksum/page map/unsafe SVG/future schema; manifest approved attribution dan user offline pack readiness. Tidak import binary research langsung ke bundle |
| D2 Quran reader/bookmarks 604 halaman | `packages/domain/src/quran/{reader,bookmarks}.ts`, `apps/client/src/application/reader/{commands,selectors}.ts`, `apps/client/src/features/quran/{ReaderPage,QuranPage}.tsx`, `tests/unit/bookmarks.test.ts`, `tests/e2e/quran-offline.spec.ts` | Page 1/604, ayah boundaries, RTL/fonts/hotspots, bookmarks persist relaunch, content absent/download fallback, corpus-version scoped bookmark reconciliation |
| D3 Jadwal khatam/read progress | `packages/domain/src/khatam/{scheduler,progress}.ts`, `apps/client/src/application/plan/{commands,selectors}.ts`, `apps/client/src/features/schedule/SchedulePage.tsx`, `tests/unit/khatam-domain.test.ts` | Invariants total/distribution, remaining pages, date/custom slots, reset/undo, deterministic timezone/leap day; perbedaan dari legacy dinyatakan keputusan produk, bukan accidental regression |
| D4 Salat/qibla offline | `packages/domain/src/prayer/{calculate,qibla,settings}.ts`, `apps/client/src/application/prayer/{commands,selectors}.ts`, `apps/client/src/features/prayer/{PrayerPage,QiblaFinder}.tsx`, `tests/unit/prayer.test.ts` | Reference fixture approved, lokasi/timezone/DST/high latitude, permission denied/manual city, unavailable heading; tanpa jam demo masquerading hasil kalkulasi |
| D5 Sync protokol versioned | `apps/api/src/sync/{applyOperation,repository}.ts`, `apps/api/src/db/migrations/002_sync_revisions.sql`, `packages/contracts/src/sync.ts`, `apps/client/src/application/sync/{engine,outbox,conflicts}.ts`, `tests/integration/sync-conflict.test.ts`, `tests/e2e/two-devices-sync.spec.ts` | Dedup/CAS/payload mismatch/retry/reorder, crash before/after ack, logout A→B, guest adoption, cursor expiry/tombstones, two devices conflict reconnect |
| D6 Platform reminders/location/heading | `packages/platform/src/{web,native}/capabilities.ts`, `apps/client/src/application/prayer/reminders.ts`, `tests/contracts/capabilities.test.ts`, `tests/e2e/permissions.spec.ts` | Android/iOS/browser real permission flows, fallback UI, revoked exact alarms, time change, battery restriction. Tidak janji azan exact |

D1 sebelum D2; D3/D4 dapat paralel setelah interfaces frozen; D5 hanya setelah storage/identity/contract stable, bukan prasyarat pembacaan offline. D6 setelah D4 dan native feasibility. UI terbaru tetap baseline, tidak kembali ke scaffold.

## 11. Commands usulan dan acceptance terpisah

**Semua command berikut proposed, NOT EXECUTED.** Jalankan dari checkout WSL, sesudah izin fase implementasi, dependency pin dan scripts/files sudah dibuat. `bun` diasumsikan telah ditemukan dan PATH distabilkan saat F0; jangan menjalankan jika prerequisite belum terpenuhi. Tidak ada `npx/bunx` fetch versi latest diam-diam. Gunakan local installed binaries lewat Bun.

Proposed scripts root:

```json
{
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "typecheck": "bun run typecheck:domain && bun run typecheck:contracts && bun run typecheck:platform && bun run typecheck:client && bun run typecheck:api",
    "typecheck:domain": "tsc -p packages/domain/tsconfig.json --noEmit --incremental false",
    "typecheck:contracts": "tsc -p packages/contracts/tsconfig.json --noEmit --incremental false",
    "typecheck:platform": "tsc -p packages/platform/tsconfig.json --noEmit --incremental false",
    "typecheck:client": "tsc -p apps/client/tsconfig.json --noEmit --incremental false",
    "typecheck:api": "tsc -p apps/api/tsconfig.json --noEmit --incremental false",
    "test": "bun test ./tests/unit ./tests/contracts ./tests/regression",
    "test:integration": "bun test ./tests/integration",
    "check:boundaries": "bun run ./scripts/check-boundaries.ts",
    "check:scope": "bun run ./scripts/check-scope.ts",
    "build:client": "bun run --cwd apps/client build",
    "test:web": "playwright test --config tests/e2e/playwright.config.ts"
  }
}
```

`apps/client/package.json` proposed scripts `dev: vite`, `build: vite build`, `preview: vite preview`, `cap:sync: cap sync`, `cap:add:android: cap add android`, `cap:add:ios: cap add ios`, `cap:open:android: cap open android`, `cap:open:ios: cap open ios`; local dependencies pinned. `apps/api/package.json` proposed `start: bun run ./src/index.ts`, `db:migrate:test: bun run ./src/db/migrate.ts --test-only`. Migration runner **wajib** refuse bila `KHATMINE_TEST_DATABASE_URL` unset/not allowlisted test DB; tidak fallback production URL. Tidak menambahkan script seed/setup destructive default.

```sh
cd /home/user_06/projects/khatmine-astrojs/khatmine-astrojs
bun --version
bun install --frozen-lockfile
bun run check:scope
bun run check:boundaries
bun run typecheck
bun test ./tests/regression/legacy-scheduler.test.ts
bun test ./tests/regression/scheduler-parity.test.ts
bun test ./tests/contracts/storage-port.test.ts
bun test ./tests/integration/storage-migration.test.ts
bun run test
bun run test:integration
bun run build:client
bun run test:web --project=chromium
bun run test:web --project=webkit
bun run --cwd apps/api start
```

API startup di managed terminal, health check actual HTTP dan auth/DB flows; jangan anggap file syntax atau shell echo runtime Bun. `process.versions.bun`/runtime introspection dalam approved health diagnostics, request/response+exit evidence tanpa secrets. UI build tidak menjalankan Bun dalam WebView. Integration PostgreSQL dan auth fixtures harus menggunakan environment test berizin; secret path cukup sebagai config parameter, jangan print.

Static scope check saat implementasi: F2 menambahkan root script `"list:client-types": "tsc --listFilesOnly --noEmit --incremental false -p apps/client/tsconfig.json"`, lalu jalankan:

```sh
bun run list:client-types
```

Scope test parse output dan fail bila ada research subtree/generated legacy target yang dilarang; sekadar exclude glob tidak cukup. Jangan menyimpulkan daftar kosong berarti PASS, assert entrypoint dan package source memang termasuk. F1/F4 juga membuat `tests/e2e/playwright.config.ts` dengan project `chromium` dan `webkit`, directory `tests/e2e`, testMatch `*.spec.ts`, base URL test eksplisit; menjalankan WebKit bukan pengganti Safari aktual.

Native proposed commands sesudah native dependencies/SDK dipin:

```sh
bun run --cwd apps/client cap:add:android
bun run --cwd apps/client cap:add:ios
bun run build:client
bun run --cwd apps/client cap:sync
cd apps/client/android
./gradlew assembleDebug
./gradlew connectedDebugAndroidTest
```

`cap:add:*` hanya sekali saat platform folder belum ada, tidak overwrite project lama. Android connected test butuh device/emulator configured; build saja bukan real acceptance. Pada macOS checkout terkontrol yang berizin, bukan copy source ke VM:

```sh
cd apps/client
bun run cap:open:ios
xcodebuild -list -project ios/App/App.xcodeproj
xcrun simctl list devices available
```

Sesudah scheme/destination hasil discovery dicatat, jalankan `xcodebuild` build/test memakai nilai **aktual** dan signature settings approved. Tidak mengarang UDID/scheme atau mengklaim macOS tersedia dari WSL. Mac access/signing saat audit belum diketahui. iOS acceptance blocked sampai host/device nyata tersedia, bukan dianggap PASS dari `cap sync`.

### Matriks acceptance (bukti harus actual)

1. Web Chromium dan **Safari aktual** (macOS/iOS), bukan Playwright WebKit saja. WebKit automation tambahan regression. Catat versions/OS/devices, normal touch/keyboard/pointer, route/deep link/back/refresh, responsive UI/RTL, theme/lang/accessibility, reduced motion. Host headers/CSP/CORS diverifikasi final target.
2. Web offline sesudah approved app shell/content cached: airplane/offline, reload dan tutup-buka, plan/read/bookmark/salat tetap usable; network absent tidak memblok boot. First-visit tanpa pack menjelaskan unavailable, bukan blank/false cached.
3. Android APK benar-benar install/run device/emulator lalu device nyata sesuai matriks; iOS app benar-benar build/install/run via Xcode macOS, actual WKWebView. App kill/relaunch offline, persistence/settings/bookmark/checklist dan asset cache; permission allow/deny/revoke, orientation, background/resume/reboot/timezone.
4. Dua perangkat akun sama: A/B offline edit konflik atas same baseRevision, clocks sengaja skew; reconnect dua urutan, duplicate/retry/request timeout setelah commit, app restart mid-outbox. Server ledger satu apply per op, no silent loss, konflik terlihat/resolved, both converge. Logout A login B, A payload tidak pernah masuk B. Token expiry tidak membuang outbox.
5. Data schema v1→v2→app rollback, interrupted migration, corrupt JSON, future schema, low quota/storage denied; old keys preserved, no false saved/synced status. Native storage contract bukan mock saja.
6. Security negative tests untuk identity/authorization/body size/DB queries, safe plugin configuration, no server modules/secrets in distributed client artifacts. Production mock fail startup.
7. Performa **diukur**, bukan janji: recorded device/hardware/OS/dataset/network, cold/warm startup, page navigation/render, memory/storage/bundle/asset size dan battery-sensitive GPS/notification behavior. Same workload legacy vs target, sample cukup, raw median/p95 via tool. Threshold ditetapkan dari baseline dan disetujui sebelum acceptance, bukan dibuat sesudah melihat hasil.
8. Quran correctness/rights: complete approved pack/page mapping/checksum/Arabic rendering/attribution; local prayer fixture references+settings. Unit PASS bukan persetujuan akademik/agama/legal.

## 12. Rollback dan backward compatibility

- Checkpoint sebelum tiap wave: freeze owner lease, capture HEAD+status+diff serta manifest/checksum untracked, backup WIP di storage PC approved dan uji restore ke lokasi scratch non-overwrite. Git diff saja tidak membackup untracked; worktree clean HEAD saja tidak mewakili dirty UI. Tidak menjalankan stash/reset/clean/checkout-overwrite. Tidak commit/push otomatis.
- Fondasi additive, legacy scripts/config/routes/lockfile dipertahankan pada controlled lane. Active entrypoint/deployment cutover melalui reversible config yang dicatat setelah izin; legacy tidak dihapus untuk membuat build hijau. Restore selektif hanya file perubahan task, jangan menimpa WIP awal. Deployment/remote switch memerlukan izin Owner dan rollback target terverifikasi.
- Local schema envelope: `{schemaVersion, minReaderVersion, accountId, corpusId, data, migrationId}`; validate unknown schema/refuse destructive downgrade. Copy-on-write namespace `v2` dari `v1`, verify+transaction pointer switch, original retained. Migration idempotent, crash-safe, checksums/counts/invariants, no half-commit, no blind JSON cast. Native/IndexedDB upgrade transactions diuji.
- Backward rollback bukan cuma “pakai key lama”: dual-read adapters, explicit compatibility projection untuk format lama, write journal/fence selama masa transisi agar writes baru tak hilang saat rollback. Jika field baru tidak dapat direpresentasikan format lama, legacy app read-only untuk record itu dan tawarkan export/upgrade; jangan silent truncate. Backup retention ditentukan Owner, tidak dihapus otomatis.
- Schema DB expand/contract: additive columns/tables/indexes, old API compatibility, backfill dry-run/test and verified mapping. New writes yang tidak dimengerti legacy ditahan/projection. Rollback app tidak menjalankan destructive down migration; DB restore/reversal produksi izin tersendiri. Migration ledger/checksum dan schema min/max support memblok startup incompatible.
- Service worker/content pack: versioned cache + verified manifest, atomic activate setelah lengkap, old assets retained selama old client masih hidup; rollback shell/pack cocok schema. Hindari skipWaiting/clear-all-cache tanpa lifecycle plan. Content version mismatch tidak boleh menggeser bookmark ke ayah lain.

## 13. DAG wave, file lease, dan koordinasi paralel

Setiap wave maksimal 2–8 worker sesuai scope, **1 writer/file**, interface sebelum consumer; lockfile/manifests root satu writer integration. Review/QA read-only setelah freeze; reviewer bukan writer kedua. Tidak ada implementasi worker pada audit ini.

| Wave | Parallel lanes dan output | Dependency/gate |
|---|---|---|
| W0 | Coordinator freeze/WIP/runtime inventory; QA baseline fixtures; security read-only topology review | Tidak edit source sampai snapshot dan lease ACK |
| W1 | Contracts/ports writer; QA characterization harness nonoverlap; platform feasibility read-only | F1 baseline, interface draft review/freeze; root scripts writer tunggal |
| W2 | Domain extractor/scheduler lane; client scaffold lane hanya interfaces frozen; API compatibility/security lane files terpisah | W1 accepted. Scheduler source frozen saat extractor baca/pindah |
| W3 | Client feature port; storage adapters; API integration/db tests | Domain/contracts release ACK; masing-masing target files leased |
| W4 | Native Android lane; iOS/macOS lane; web regression read-only | UI/storage/API freeze, no simultaneous `cap sync` edits shared configs; generate native file scope terpisah |
| W5 | QA independent acceptance/architecture/security read-only; coordinator integrates evidence | All writers stop, hash frozen; fixes kembali ke owner file, re-freeze/retest |
| W6 domain | Content/rights lane + D3 khatam + D4 prayer setelah gate; D2 setelah D1, D5 setelah storage/identity contract, D6 setelah D4 | Fondasi ACCEPTED, izin domain baru, no hidden scope expansion |

Lease record berisi task, owner, exact files/globs, base HEAD+working-tree hash, exported interface version, start/expiry/heartbeat, forbidden paths. Specific handshake scheduler/extractor:

1. Scheduler owner ACK source `scheduler.ts`, profiles/types/Hijri/scheduleBuilder **frozen** beserta hashes.
2. Extractor boleh read/move hanya frozen set sesuai lease; scheduler tidak mengedit walaupun extractor “hanya membaca”. Consumer tidak memodifikasi source itu.
3. Extractor menyerahkan mapped target files, exports, diff, hashes dan parity test evidence, lalu release lease.
4. Scheduler owner ACK new canonical path/interface, baru consumer resume. Hash berubah sebelum release berarti STOP/rebaseline, bukan merge diam-diam.
5. Expired lease bukan izin mencuri file saat writer masih hidup; coordinator verifikasi process/checkpoint dan explicit revoke/reassign. Manifest/lockfile/root config integration hanya satu writer, requests perubahan lewat coordinator.

Jangan memindah file pada saat worker lain mengimpor/membacanya. Domain extraction review setelah diff tersedia. QA hanya read-only di frozen snapshot, report test command/exit/runtime/path; hasil child bukan otomatis accepted atau persetujuan bot terpisah.

## 14. Quality gate modularitas: post-implementasi, bukan janji skor

Independent reviewer report tersedia dan dibaca: `/home/agentops/.hermes/cache/khatmine-bun-plan/modularity-review.md`. Temuan kunci terintegrasi: GodContext, broad shared barrel, ambient clock pada scheduler, queue global/storage effects, mixed server topology, sample Quran/demo salat, contracts implicit. Reviewer memberi **49/100 sebagai judgement audit sampled source**, bukan metrik runtime atau skor terverifikasi dependency graph lengkap. Parent memverifikasi langsung source penting tetapi tidak menyatakan skor tersebut hasil pengukuran objektif menyeluruh. Tidak memberikan skor target desain “90 sekarang”.

Rubrik transparan untuk **rescore aktual setelah implementasi**:

| Dimensi | Bobot | Bukti full credit; partial score harus dijelaskan |
|---|---:|---|
| Domain boundaries | 20 | Khatam/read/bookmark/salat universal deterministic, no UI/DB/platform dependency, invariants dan mapping jelas |
| Dependency direction | 20 | Complete graph/rules enforce no shared→features, no cycles/server-to-client imports, package exports narrow |
| State/effects ownership | 20 | Cohesive slices, injected ports/clock, atomic persistence, cleanup/cancellation, no GodContext replacement |
| Contracts | 15 | Runtime validation/versioned schemas/errors, identity auth server, migration/sync interop explicit |
| Testability | 15 | RED/GREEN evidence, parity/domain/storage/HTTP/conflict tests, web/native adapter tests, deterministic fixtures |
| Cohesion | 10 | File/module ownership sesuai perubahan dan lifecycle, no duplicated policy/junk drawer/barrel side effects |
| Total | 100 | Target **>=90/100 setelah implementasi**, independent evidence review |

Setiap dimensi 0 bila tidak ada boundary/evidence, parsial proporsional dengan checklist dan referensi yang gagal; full hanya bila criteria di atas terbukti. Reviewer mencatat earned/max, exact graph/tests/diff; parent review rescore. Target >=90 tidak mengesampingkan **nol critical/high unresolved bug** pada release scope. Source auth/isolation/data-loss risks saat ini belum resolved; fondasi belum implemented/accepted. Line count secondary signal, bukan reward memecah file atau menambah forwarding modules tanpa mengurangi coupling. Proses score tidak boleh menghapus finding demi angka; high issue menahan acceptance meski 95.

## 15. Sumber primer dan status compatibility

URL berikut dibaca langsung via HTTP selama audit (fallback fetch setelah extractor 403), bukan sekadar ingatan. Docs live bisa berubah; recheck terhadap versi pinned nanti.

- Bun Node API compatibility: https://bun.com/docs/runtime/nodejs-apis . Implementation module-specific dan masih ada caveats, termasuk TLS; bukan sertifikat kompatibilitas aplikasi.
- Bun workspaces: https://bun.com/docs/pm/workspaces . Root workspaces dan internal workspace protocol.
- Bun lockfile: https://bun.com/docs/pm/lockfile . `bun.lock`, migration/frozen-lockfile; review lock diff dan lifecycle.
- Preact migration/compat: https://preactjs.com/guide/v10/switching-to-preact/ dan https://preactjs.com/guide/v10/getting-started/ . Aliases React/DOM/jsx-runtime dan Vite preset; third-party React 19/Router/GSAP integration tetap test aplikasi.
- Capacitor environment: https://capacitorjs.com/docs/getting-started/environment-setup . Node version requirement current, Android Studio/SDK/JDK, macOS/Xcode; tidak dipenuhi Bun otomatis.
- Capacitor PWA: https://capacitorjs.com/docs/web/progressive-web-apps . Manifest/service worker dan per-platform plugin behavior, bukan auto offline seluruh konten.
- Preferences: https://capacitorjs.com/docs/apis/preferences . Lightweight persistence, bukan database, PWA localStorage fallback, privacy manifest requirements.
- Geolocation: https://capacitorjs.com/docs/apis/geolocation . Manifest/Info.plist permissions, platform behavior; bukan heading sensor.
- Local notifications: https://capacitorjs.com/docs/apis/local-notifications . Permissions/exact-alarm restrictions, scheduling/sound/channel behavior. Tidak ada jaminan azan exact.
- Firebase server token verification: https://firebase.google.com/docs/auth/admin/verify-id-tokens . Verify signature/key/claims; OAuth tokeninfo bukan bukti verifier Firebase aplikasi sudah benar.
- Browser quota/eviction: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria . Storage quota/persistence/eviction restrictions, bukan native immunity guarantee.

Sumber discovery primer tambahan yang dikembalikan web search: https://bun.com/docs/cli/run dan https://bun.com/docs/typescript (typecheck terpisah/optional checker pada docs current); child mengacu https://bun.sh/docs/guides/ecosystem/express dan https://bun.sh/docs/runtime/sql . Bun native SQL bukan bukti pg Pool compatibility. Fetch beberapa halaman Vite/test/TypeScript tambahan kena 403; tidak mengaku telah membaca isi penuh. Firebase environment support page yang fetched tidak memberi evidence Bun compatibility yang memadai, jadi compatibility Firebase JS SDK dalam target browser/WebView dan server verifier di Bun **pending tests**. Tidak mengambil legal approval dari docs matrix internal.

## 16. Eksekusi audit, evidence inference, uncertainty dan penutupan

Actual audit commands: SSH `git rev-parse`, `git status`, sanitized remote URL, Python scoped source inventory+numbered reads+SHA-256, explicit Node `--version`, `shutil.which`/limited Bun candidates; SQLite read-only counts; HTTP official docs fetch. Successful SSH audit invocations exit 0. Child satu query luas sempat ditolak watchdog sebelum berjalan karena pola berpotensi `.env`; diganti explicit safe paths. Tidak ada credential/token file dibaca. Secret-like source references direduksi tool redaction, bukan credential aktual.

Dua child dijalankan satu fan-out: backend/auth audit dan independent modularity review. Runtime mengembalikan hasil sinkron pada session ini, bukan detached background monitor. Tool evidence: backend `api_calls=14`, modularity `api_calls=8`, label model tool `worker`; identity resolved provider/model di balik alias belum dibuktikan, biaya `unknown` meski field numeric 0. Reports adalah petunjuk; parent memeriksa ulang manifest/context/sync/auth/schema/routing/data langsung. File reviewer tersedia saat integrasi, bukan ditunggu/poll.

**Actual inference command**, benar-benar dijalankan di VM cache, bukan shell echo dan bukan tes runtime Khatmine:

```sh
hermes chat --ignore-rules -t '' --max-turns 1 --run-budget 90 -Q -q 'Audit design only. In Indonesian, identify three concrete failure modes when migrating an offline Quran reader from React/Astro to Preact/Capacitor with Bun API, including server Firebase identity validation, per-account revision-based sync, and durable offline data. No tools, no file changes. Maximum 140 words. Do not claim runtime verification.'
```

Hasil aktual exit 0, `session_id: 20261105_130614_0e8a15`, menghasilkan analisis storage eviction, revision conflict dan token-refresh deadlock; output lengkap `/home/agentops/.hermes/cache/khatmine-bun-plan/inference-runtime.txt`. Ini bukti request inference dieksekusi dan jawaban diterima, **bukan** bukti klaim AI benar atau aplikasi/API Bun berjalan. Jawaban AI terlalu absolut tentang perlunya SQLite; rencana memakai dokumentasi storage primer dan verification gate, bukan menerima klaim “SQLite wajib/kebal data loss”. Tidak mengklaim resolved model dari nama alias atau prompt. Request trivial bukan benchmark performa.

Uncertainty yang sengaja belum ditutup: active deployment/API canonical; lokasi/versi Bun; exact package graph kompatibel Preact/Capacitor; Android SDK/device dan macOS/Xcode/signing tersedia; auth tokeninfo behavior live; pg TLS/transaction behavior di Bun; data rights primer per corpus dan mapping completeness; native auth/heading/notification plugin feasibility; storage recovery dan real two-device sync. Build/typecheck/native/performance acceptance **tidak dijalankan**.

Deliverable: hanya plan ini pada source WSL; cache reports/evidence di VM. Remote `plan.md` harus dibaca ulang persis, SHA-256/byte-size dihitung dari remote bytes dan dicocokkan payload; bandingkan baseline source hashes+Git status. Receipt hash/size berada di laporan penutupan/cache, bukan self-hash di file yang mengubah hash sendiri. Source tidak boleh disebut berubah atau migrasi selesai hanya karena plan dibuat.

**Status akhir: PLANNED.** Eksekusi fondasi, integrasi domain, commit/push dan deploy tetap menunggu izin scope berikutnya.
