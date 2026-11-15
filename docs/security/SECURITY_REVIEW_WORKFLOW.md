# Mandatory security review workflow

The canonical agent entrypoint is `AGENTS.md`; plugin inventory is `tools/plugins/security-guidance/README.md`; the plugin-compatible code review rules are `.claude/claude-security-guidance.md`. These are separate responsibilities.

## Required before merge

1. **Trust boundaries**: verify every API endpoint derives UID from verified Firebase credentials. Reject guest/demo tokens on protected endpoints. Never trust request body, query, UID header or local queue owner as identity.
2. **Authorization**: create two test accounts, attempt account-to-account progress, bookmark, profile and sync access; IDOR must be denied.
3. **Offline sync**: idempotent requests, version conflicts and account changes must not replay another user's mutations. Log and resolve conflicts explicitly.
4. **Input/output safety**: bounded JSON payload, schema validation, parameterized SQL, proper response content types, no raw HTML injection, safe URL/origin handling, no secret logging.
5. **Data protection**: `khatmine-datascrapping/` and `data/scraping/` must not enter production outputs, public assets, test artifacts or API responses without release authorization.
6. **Browser controls**: review CSP, Permissions-Policy, CORS, OAuth redirects, secure context for geolocation, safe iframe policy, HTTPS/TLS and caching of private API content.
7. **Dependencies and keys**: no hardcoded tokens, rotated secrets when leaked, lockfile reviewed, installed dependency scan and source license audit.
8. **Independent verification**: run tests + typecheck + builds and inspect Cloudflare/production rules before calling the app secure.

## Plugin review is supplementary

Anthropic's [security-guidance](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance) can warn on patterns, review diffs, and review commits when installed inside Claude Code. A policy file **does not install the plugin**; plugin findings are not proof that security gates passed. It may transmit diffs and related file content to its configured provider. Don't submit secrets.

## Evidence status

This document is a required process, not an attest of completion. For each change, publish executed command, result, source SHA and follow-up for blockers. Never claim physical-device tests, external licenses, OAuth, or PostgreSQL security were verified without executing them.
