> [!NOTE]
> **This fork builds Responsively App from its public source.** Pick it over upstream's macOS download if you want the app without the account sign-in screen: upstream's v2.0.0 macOS binary opens on "Welcome to Responsively — Sign in" at launch, and that screen is not in this repository's source, so a build from here never shows it. You give up upstream's signed, notarised download and its auto-updates: build it yourself (`desktop-app/`, `yarn install` then `yarn package`).
>
> Differences from upstream:
>
> - The auto-updater checks this fork's releases, not upstream's, so it never replaces this build with upstream's binary.
>
> Upstream's website downloads and Homebrew cask install upstream's binary, not this fork. Upstream: [responsively-org/responsively-app](https://github.com/responsively-org/responsively-app).
