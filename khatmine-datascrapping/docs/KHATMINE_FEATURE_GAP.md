# Khatmine Feature Gap Analysis

**Date:** 2026-11-02 · **Comparison target:** Mushaf Makkah web (`web.mushafmakkah.com`) vs Khatmine vision. This is evidence-qualified desk research, not a full interactive UI/code audit. Product website describes broader app capabilities; do not equate app/Windows features with web parity.

## Executive summary

Mushaf Makkah web establishes a meaningful Quran-study baseline: Arabic reading, navigation/search, translations, tafsir, recitation. Public project pages and store descriptions indicate additional platform capabilities—bookmarks, sync, repetition/memorization, themes, multiple editions, annotations—but exact status on web could not be confirmed. Khatmine’s differentiator is not another broad reader; it is durable, cross-device reading continuity: goals, khatam scheduling, Ramadan carry-over, offline tracking, habit insights and reminder policy, all unified through one identity and shared Rust core.

## Evidence classes

- **Web-confirmed (medium):** official landing content and live page extraction. Landing describes browse by surah/ayah/juz, Madinah Othmani reading, translations, exegesis, recitation, search. Web DOM extraction showed login, home/blog/cards/resources/releases/about/help/contact/FAQ, language controls, day/night, font type/size. It did not expose the full reader due to likely JS/client rendering; absence from extraction is not proof of absence.
- **Project/app-level claim (low for web):** Mushaf Makkah official website and Google Play description report broader app ecosystem functions: bookmarks, notes/tags, sync, repetition/memorization, themes and multiple Mushaf editions; store listings describe audio, translations, tafsir. Feature presence in Android/iOS does not establish web availability.
- **Unknown:** live-reader interactive acceptance, guest/offline behavior, precise search semantics, platform coverage for plans, progress synchronization correctness, privacy/security, current web feature parity. Requires manual product QA.

## Gap matrix (priority is Khatmine implementation priority)

| Capability | Mushaf Makkah web evidence | Khatmine vision | Gap / recommendation | Priority |
|---|---|---|---|---|
| Quran reading / Arabic text | Official web copy says Madinah Othmani; live page title starts Fatihah; reader extraction sparse | Core reader across web/Android/iOS | Build verified multi-platform reader; preserve exact edition/narration and readable semantic text. | P0 |
| Surah/ayah/juz/page navigation | Landing explicitly names surah, verse, juz; extraction shows type and size controls | Seamless reading continuity | Equivalent basic navigation required; add resume-at-last-location synchronized across clients. | P0 |
| Search | Landing claims powerful/full-Quran search | Reader + fast retrieval | Implement search against canonical Arabic/translations with locale, exact/normalized query modes, edition/license filters; offline scope explicit. | P0 |
| Translation | Landing explicitly claims translations in multiple languages | Optional translations in profile | Licensed catalogue, attribution, edition selection, offline policy and display; prevent browser auto-translation. | P0 |
| Tafsir | Landing explicitly claims exegesis; platform pages mention curated tafsir library | Tafsir support in core vision/context | License-aware work/passage catalogue, ayah linking and offline access policy. | P1 |
| Audio recitation | Landing explicitly says listen to recitations; project pages mention verse highlighting | Reader may include listening; continuity for reading habits | Reciter/library, streaming/download entitlement, background playback and timing/highlight contract; avoid blocking plan MVP. | P1 |
| Mushaf edition/script | Web copy references Madinah Othmani; app/Windows store pages list multiple editions/riwayat (not confirmed web) | User profile has edition preference; multiple-client support | Explicit edition/narration identity across all progress. Do not assume pages portable across edition. Provide at least one approved edition at launch; add catalogue later. | P0 baseline / P1 catalogue breadth |
| Page-faithful rendering | Web page likely supports reader; direct visual validation unavailable; app claims distinct design | Khatmine needs reader choices | Choose one supported exact mode (licensed page asset or audited QCF); Unicode fallback. Add golden visual tests. | P0 |
| Word-level hotspots | No evidence confirmed for web; app listing claims some word-level features | Could support word-level sessions/highlight | Not required for day-one continuity. Need edition-specific word map before promising tap-to-word/audio. | P2 |
| Bookmarks / notes / tags | Project/app sources mention bookmarks, notes, tag management and cross-device sync; web presence unverified | Reading profile and continuity | P0 resume location, P1 bookmarks; notes/tags only after privacy model. Clearly label platform gaps. | P0 resume / P1 bookmark / P2 notes |
| Khatam / reading plan | Mushaf Makkah app/store claims Khatma planner; feature not verified on web | Central Khatmine concept: plan, daily target, Ramadan continuity | Not a differentiator if copied as generic plan. Khatmine needs understandable setup, flexible schedule, pause/revise, missed-day carry-over, completion projection and cross-device state. | P0 |
| Reading continuity / progress | Store page claims sync; not verified web | Cross-Ramadan, devices, offline-first | Append-only events, idempotent sync, deterministic merge; offline outbox, conflict handling, audit trail. This is Khatmine’s largest technical gap and core differentiator. | P0 |
| Habit tracking / streaks | No official web evidence found | Explicit habit tracker | Streak/day definitions, time zone and DST, privacy-aware weekly trends, no shame/gamification pressure; maintain historical timezone semantics. | P1 |
| Reminders | No web evidence confirmed; app source hints daily reading schedule | User-set habit support | Cross-platform push/local reminders, quiet hours, timezone-aware scheduling, deduplication and opt-out; avoid notification spam. | P1 |
| Offline reading | No web evidence confirmed | Offline-first mobile; continuity offline | Download manifest, encrypted local store, quota controls, offline reads/events, pending sync UI. Confirm content rights for offline use. | P0 mobile core; P1 web PWA |
| User profile / authentication | Web shell exposes login entry (details not verified) | Shared reading profile across clients | OIDC PKCE, profile sync, accountless local use strategy and merge-on-sign-in. | P0 |
| Accessibility | Unknown from available evidence | Needed for equitable reader | Semantic ayah text, keyboard, screen-reader RTL order, text scaling, contrast, Unicode mode, image alt/hotspot labels. | P0 |
| Language/theme/preferences | Web shell exposes Arabic/English and day/night/font settings | Cross-platform profile | Match preferences; sync only meaningful settings with local override. | P1 |
| Social/sharing/learning | Official/app pages mention verse sharing and memorization; exact web status unknown | Not stated as core Khatmine goal | Defer. Separate sharing rights/privacy from core tracking. | P2 |
| Content provenance/licensing | Public pages indicate curated/verified content; no detailed rights evidence available | Sustainable multi-source content | Khatmine needs per-item license/attribution/offline/redistribution metadata and publishing gate. Cannot use source assets without grant. | P0 |
| Reliability/security | Web endpoints expose reader; technical design unknown | Private reading profile and reliable sync | Threat model, secure tokens, encryption, rate limits, deletion/export, backups, observability. | P0 |
| Native cross-platform behavior | Project includes iOS/Android/Windows as separate products; web independently available | Shared web/Android/iOS | Rust core parity tests and thin shells; ensure feature parity without copying code/data outside license. | P0 |

## P0 / P1 / P2 scope

### P0 — safe, complete reading continuity foundation
1. Verified licensed content for one launch edition; content provenance manifests/checksum.
2. Reader with surah/ayah/page navigation, search, font-size/theme baseline, semantic accessibility, exact edition identity.
3. Account/profile and local-first last location.
4. Khatam plan create/edit/pause/completion: daily target, timezone, start/due date, missed-day carry-over, progress display.
5. Offline event creation and durable outbox on Android/iOS; web local-first baseline with honest cache state.
6. Idempotent multi-device sync, conflict semantics, deletion/export flow, security telemetry without sensitive content.
7. Cross-platform Crux Core logic; golden tests for progress and schedules.

### P1 — retention and study depth
1. Habit view: activity calendar/trend, well-defined streaks, plan-vs-actual; no pressure language.
2. Reminder preferences with local and push scheduling, quiet hours, timezone/DST tests.
3. Translations and tafsir with rights metadata; content selection and attribution.
4. Recitation/audio playback and optional ayah timing/highlights.
5. Bookmarks and limited private notes; sync/version conflict behavior.
6. Download management and richer offline content including translation/audio if rights allow.
7. Additional editions/scripts only after mapping, font, and license QA.

### P2 — differentiated or expensive enhancements
1. Word-level audio, hotspots, advanced memorization/repetition/testing.
2. Advanced analytics, social sharing, reflections, topic index, personalized recommendations.
3. Multi-device/household sharing or collaborative reading plans.
4. Extensive reciter/tafsir/mushaf catalogue; desktop-specific layouts.
5. Integrations such as prayer times/Qibla unless strategy expands beyond focused Khatmine vision.

## Gaps requiring validation before roadmap lock

- Exercise Mushaf Makkah web in browser with an authorized human session; extract page flows, controls, and offline behavior. Browser automation could not launch in this research environment.
- Confirm which advertised features are actually on web versus only Android/iOS/Windows; storefront claims change over time.
- Confirm Khatmine's target Quran edition(s), reading unit definition, accountless flow, profile merge policy, supported countries/languages, notification channels, and whether plans may span Ramadan boundaries.
- Secure written content/font/image/audio/translation/tafsir grants; publicly viewable/downloadable does not equal redistribution/offline authorization.
- Confirm privacy requirements and account deletion semantics; reading activity is sensitive behavioral data.

## Sources

- Mushaf Makkah home and official web app: https://mushafmakkah.com/ ; https://web.mushafmakkah.com/ .
- Google Play description for app-level claims only: https://play.google.com/store/apps/details?id=com.quran.mushaf.mecca .
- Windows edition description, not web parity evidence: https://win.mushafmakkah.com/ .
- Quran Foundation content API catalog demonstrates common content domains (chapters, verses, pages, translations, tafsirs, recitations): https://api-docs.quran.foundation/docs/category/content-apis .

Feature descriptions are attributed to public product materials. No proprietary implementation, private data, or source code was inspected.
