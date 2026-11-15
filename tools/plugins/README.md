# Development plugin registry

Plugins are developer-time automation, not application dependencies. Never put plugins in a fake "Claude cloud node" or include them in frontend bundles. A source README is not evidence that a plugin is installed.

- [Anthropic security-guidance](security-guidance/README.md): optional Claude Code plugin and mandatory review policy for all development.
- Enforce security independently through tests and CI when plugin is not installed or review is skipped.

Register other plugins by name, trusted upstream, version/pin, scope, permissions, data transmitted, and enablement state before use.
