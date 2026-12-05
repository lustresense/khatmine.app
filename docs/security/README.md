# Security baseline

Security is layered. Anthropic Claude Code's [security-guidance](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance) supplies regex warnings, LLM diff review, and agentic commit review when installed and configured. **The repository policy file does not install or activate the plugin**, and no developer should infer a passed security audit from its presence.

Install in Claude Code with `/plugin install security-guidance@claude-plugins-official`, check prerequisites and review credentials, and ensure code privacy rules are acceptable because the plugin transmits diffs and contextual file contents to the configured model endpoint. Its reviewers can miss vulnerabilities or produce false positives.

Hard security gates to maintain independently: authentication/authorization/IDOR integration tests, request validation, database account scope, dependency scanning, secret scanning, CSP/Permissions Policy, TLS, data license allowlist, rate-limiting and backup/restore verification. See `.claude/claude-security-guidance.md`.

Status: project policy committed; no installation or independent penetration testing claimed.
