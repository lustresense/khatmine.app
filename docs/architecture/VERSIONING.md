# Khatmine Versioning Policy

Version authority: root `VERSION`. Project remains **alpha** until the owner explicitly authorizes a different stage.

## Format and upgrade rules

`MAJOR.MINOR.PATCH-alpha`. The existing changelog's latest claimed pre-V3 version was `0.0.5`, so the first consolidated development snapshot is `0.0.6-alpha`. Root `package.json` previously used `3.0.0` for an architecture V3 iteration, while workspace package versions differed. This change reconciles them, not a claim of a v3 public release.

- **Minor** when adding a reviewed feature or an owner-approved UI batch.
- **Patch** for corrections, tests, refactors and documentation.
- **Alpha** remains unless the owner approves beta or stable release. No semantic status inferred from CI.
- **Every accepted push** documents version, date, type, user/source, exact changes, commit and verification evidence. Never invent verification.
- All seven workspace/root package versions must match root `VERSION`. Do not bump independently.

## Commands

```sh
bun run version:check
bun scripts/version.ts --bump patch --type Perbaikan --source "Owner request" --evidence "CI URL or pending" --change "Fix immersive navigation"
```

The bump script updates `VERSION`, all package version fields, and prepends the next version's changelog entry. It does not commit or deploy. Run `bun install` and review lockfile changes after any version/dependency changes, then typecheck, tests, and builds. CI runs `bun run version:check`.

Changelog records implemented changes under the versioned development snapshot. Existing historical entries remain untouched.
