# Development Tools

This folder inventories **agent and developer integrations**, not runtime services. External tool code and credentials are not vendored here. Dependency installation for the application remains under Bun workspaces.

```text
tools/
├── mcp/                     MCP server inventory and trust model
├── plugins/
│   └── security-guidance/   Official Anthropic Claude Code plugin integration docs
├── qa/                      Test gates and review checklists
└── skills/                  Reusable agent guides and source provenance
```

Every tool is opt-in, least privilege and version-reviewed. Secret values go to environment/secret managers; never track tokens, local OAuth state, or raw tool transcripts. See root [AGENTS.md](../AGENTS.md) for the mandatory checks.
