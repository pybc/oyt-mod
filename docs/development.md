# Development

The repository is a single-plugin Claude Code marketplace named `oyt-mods`. The installable package is `plugins/oyt`. Its runtime files stay inside that folder because Claude copies only the plugin to its cache.

| Path inside the plugin | Responsibility |
| --- | --- |
| `.claude-plugin/plugin.json` | Version, configuration and icon |
| `hooks/hooks.json` and `hooks/register.tsx` | Hook registration, Claude API calls and panel composition |
| `hooks/core` | Flow tracking, roster and usage calculations |
| `hooks/art` | Pixel maps, poses and Christmas accessories |
| `hooks/battle` | Stages, sky, village, combat and outcomes |
| `hooks/ui` | Panel rows, translations and controls |
| `hooks/register.test.tsx` | Tests using the Claude Code test engine |
| `types/index.d.ts` | Session state types |

## Check a change

From the repository root, run `make check` with Claude Code on your PATH. To preview without installing, use `claude --plugin-dir ./plugins/oyt`. Load one copy per session. To test the graphics, install the local marketplace as described in the root README and use Claude Desktop.

Verify both themes in the full and compact panels. Start two workers, switch themes mid-task, check a failed run, and verify that a successful batch celebrates only once. Confirm the theme survives a reload.

## Distribution

Publish the whole repository, including the hidden `.claude-plugin` folders. Keep the plugin name `oyt` and the marketplace name `oyt-mods` stable. Set a new version in `plugins/oyt/.claude-plugin/plugin.json` for each release. The marketplace uses a relative source and inherits this version. The marketplace lives at [pybc/oyt-mod](https://github.com/pybc/oyt-mod). Keep access tokens and SSH keys out of the package.
