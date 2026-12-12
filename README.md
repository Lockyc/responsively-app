# Responsively App, lockyc fork

![Platform](https://img.shields.io/badge/platform-macOS-555) [![License](https://img.shields.io/github/license/lockyc/responsively-app)](LICENSE)

> [!NOTE]
> **This fork builds Responsively App from its public source.** Pick it over upstream's macOS download if you want the app without the account sign-in screen: upstream's v2.0.0 macOS binary opens on "Welcome to Responsively — Sign in" at launch, and that screen is not in this repository's source, so a build from here never shows it. You give up upstream's signed, notarised download and its auto-updates: build it yourself (`desktop-app/`, `yarn install` then `yarn package`).
>
> Differences from upstream:
>
> - The auto-updater checks this fork's releases, not upstream's, so it never replaces this build with upstream's binary.
> - The MCP server can save what an agent sets up: `save_device` keeps a custom device preset and `save_suite` keeps a named set of devices, both persisting across launches, with `list_suites` to read them back. Upstream's MCP tools change the current session only. A save that would replace a device or suite needs the revision the agent last read, and is refused with the current values if you changed it since; every replaced version is appended to `mcp-save-history.jsonl` in the app's data folder (`~/Library/Application Support/ResponsivelyApp/` on macOS).
>
> Upstream's website downloads and Homebrew cask install upstream's binary, not this fork. Upstream: [responsively-org/responsively-app](https://github.com/responsively-org/responsively-app).
