# Responsively App, lockyc fork

Fork of [responsively-org/responsively-app](https://github.com/responsively-org/responsively-app), built from source. What the fork changes and who it is for is the notice in `README.md`.

## Branches

`main` is the only branch: upstream plus our patches. `upstream/main` (the remote-tracking ref) is the untouched upstream. Merge it into `main`, never rebase: `main` is pushed and never force-pushed.

Keep the diff against upstream small. The fork's own files are `README.md` (the fork notice in place of upstream's), `CLAUDE.md`, `mycelium.toml` and `desktop-app/src/main/mcp/save-history.ts`. Every other change is a patch to an upstream file: the updater's `publish` target in `desktop-app/package.json`, and the MCP save tools across `desktop-app/src/common`, `desktop-app/src/main/mcp` and the renderer's `McpBridge` and `DeviceManager`. A fork test goes in the test file beside the code it covers.

## Build and test

From `desktop-app/`: `yarn install`, then `yarn test` (Vitest) and `yarn package` (the app in `desktop-app/release/build`).

## Footguns

**The updater's publish target is the fork's.** `build.publish` in `desktop-app/package.json` names `Lockyc/responsively-app`. An upstream merge that touches it must keep the fork's owner and repo, or the app offers upstream's binary, sign-in screen included.
