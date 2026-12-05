# REA Environment Documentation

## Version
```
rea --version: 6.8.0
```

## Doctor Output
```
rea doctor:
healthy: false
environment_healthy: false

Scope Checks (9):
- node: OK (v22.23.4) ✓
- host: OK (Ubuntu 26.04) ✓
- hopper: MISSING (missing_analysis_engine) - Run `rea setup` to install Hopper, or set HOPPER_LAUNCHER_PATH
- ghidra: MISSING (missing_analysis_engine) - Set GHIDRA_INSTALL_DIR to extracted Ghidra 12.1.x release
- ida-registration: MISSING (missing_analysis_engine) - Set REA_IDA_MCP_CONFIG
- jadx: MISSING (missing_analysis_engine) - Set REA_JADX_MCP_JAR
- kuna-installation: MISSING (missing_analysis_engine) - Set REA_KUNA_COMMAND
- skill:identity: CONFIG_DRIFT - Installed REA skill identity missing
- registration:hermes: CONFIG_DRIFT - /home/user_06/.hermes/config.yaml needs refresh

Providers (4): ghidra, ida, jadx, kuna - all NOT configured, NOT available

Identity:
- CLI package version: 6.8.0
- Expected skill version: 49
- SDK: server 2.3.1, client_test 2.3.1, core 2.3.1
- Catalog: 175 CLI commands, 229 MCP tools, 6 MCP prompts
- Live server state: unknown
- Skill state: missing
- Hermes registration state: missing
```

## REA Runtime Path
```
/home/user_06/projects/external/rea-runtime/node_modules/.bin/rea
```

## Node.js Path on WSL
```
export PATH=/home/user_06/.nvm/versions/node/v22.23.4/bin:$PATH
```

## Exported Scripts Location
```
/home/user_06/projects/rea-test/exported_scripts/files
```

## Capture File
```
/home/user_06/projects/rea-test/capture_full.json
```

## Summary
REA 6.8.0 is installed but **not fully configured**. Analysis engines (Hopper, Ghidra, IDA, Jadx, Kuna) are missing. The REA skill is not installed. Hermes registration needs refresh. For static frontend analysis, the exported scripts are available and the capture file contains network events and DOM data.