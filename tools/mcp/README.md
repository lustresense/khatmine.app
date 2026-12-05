# MCP integration registry

MCP means Model Context Protocol. An MCP server is **not** equivalent to a Claude Code plugin. Register available servers, permissions, provenance, network origin, authentication mode and data accessible in a separate reviewed inventory before activation.

| Integration | Purpose | Allowed scope | Status |
| --- | --- | --- | --- |
| GitHub connector | Repository audit and source editing | Branch-scoped reads/writes explicitly requested by owner | Connected via ChatGPT in this session; no MCP server vendored in repo |
| Future development MCPs | Not authorized | None | Not configured |

Keep personal MCP client configuration, credentials and machine-specific paths out of Git. No unverified MCP is approved by this README.
