# Anthropic Security Guidance integration

**Category:** Claude Code developer plugin. **Not:** MCP server, network/cloud node, runtime web firewall, product feature, npm package, or Python library dependency.

- Official upstream: https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance
- Official install command in Claude Code: `/plugin install security-guidance@claude-plugins-official`
- Minimum according to upstream: Claude Code CLI 2.1.144+, Python 3.8+ on PATH, and credentials for model-assisted reviews.
- Local configuration source understood by the official plugin: `.claude/claude-security-guidance.md` at repo root.
- Root `AGENTS.md` requires a code-level security review whether or not the plugin runs.

## Review layers

1. Pattern warning on edits/writes (regex hints, including unsafe deserialization, XSS, secrets).
2. LLM diff review on Claude Code Stop hook.
3. Agentic commit/push review tracing cross-file authorization/data flows.

Review results may contain false positives and missed findings. The plugin can transmit diff hunks and relevant source content to the configured LLM provider; check upstream privacy documentation before activation. Never put tokens, user data, or secrets in review policies or commits.

## Operating check

1. Open upstream README and verify current requirements, license and security updates.
2. Install only via official Claude Code plugin marketplace, **not** by copying its source into `tools/`.
3. Check hook status and credentials locally; do not claim enabled until proven.
4. Perform mandatory independent checks in `docs/security/SECURITY_REVIEW_WORKFLOW.md`, including two-account IDOR tests.
5. Record plugin version and review evidence outside repo secrets.

## Source of truth

- Reviewer-specific policy: [`.claude/claude-security-guidance.md`](../../../.claude/claude-security-guidance.md).
- All-agent process contract: [`AGENTS.md`](../../../AGENTS.md).
- Security gates and CI: [`docs/security/SECURITY_REVIEW_WORKFLOW.md`](../../../docs/security/SECURITY_REVIEW_WORKFLOW.md).

No third-party plugin code is included in this repository.
