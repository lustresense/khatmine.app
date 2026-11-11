# kh-rev-quran gen:1

## Implemented
- loader.ts: both chapter/page loaders use unchanged Kemenag Arabic; removed stripped Tanzil text import. Existing textUthmani API, markers, translation/transliteration preserved.
- waqf.test.ts (new): exhaustive 6,236-verse chapter/page parity, IDs, exact text, waqf, numbering, translation/transliteration.
- ReaderPage.tsx: settings/navigation use createPortal(..., document.body), imported from preact/compat.
- reader.css (new): bundled AmiriQuran for verses/bismillah/headings; override legacy globals, preserve ligatures, disable synthetic weights.
- interaction-parity.test.tsx: existing tests preserved; stateful harness verifies both portals open/dismiss; font binding test.

## Evidence
- RED observed before each change: missing waqf, missing body portals, missing font CSS.
- Final focused run: bun test packages/domain/src/quran/waqf.test.ts apps/client/src/features/quran/interaction-parity.test.tsx: 11 pass, 0 fail, 74,877 assertions.
- Source marks preserved: ۗ 3645; ۖ 502; ۚ 1538; ۙ 1423; ۘ 86; ۜ 4. Paired stop ۛ also covered.
- fc-query: Amiri Quran covers U+06D6–U+06ED (all requested marks).
- Scoped git diff --check passed.

## Parent follow-up / blockers
- bun test packages/domain: 40 pass, 1 fail. packages/domain/tests/quran.test.ts:22 hard-codes Tanzil spelling بِسْمِ ٱللَّهِ; Kemenag source returns بِسْمِ اللّٰهِ. Update stale expectation outside worker scope. Do not modify authentic source text to satisfy old orthography assertion.
- bun test apps/client: 104 pass, 18 fail. All failures in KhatmineContext.test.tsx: KhatmineProvider undefined, combined-suite mock-module pollution. Same context file alone: 18 pass, 0 fail. Quran tests pass together and separately. Parent must address shared test isolation outside lease.
- Browser harness unavailable: no supported browser running/could launch. Visual/deployed acceptance unverified.
- Noninteractive SSH PATH lacks bun; tests used /home/user_06/.nvm/versions/node/v20.20.2/bin.
- Requested local report /home/agentops/.hermes/cache/khatmine-public/quran-rev-done.md rejected by dalang:scope_write. Parent must copy this report there.
- No commits/deployments. Existing dirty edits preserved. Worker source changes restricted to packages/domain/src/quran/** and apps/client/src/features/quran/**.
