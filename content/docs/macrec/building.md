---
title: Building from source
description: Build MacRec yourself, sign it so permissions survive rebuilds, and make a release.
---

This page is for people who work on MacRec. To use it, [install it with Homebrew](install.md).

## What you need

- macOS 15 or later
- Xcode, or the Xcode command line tools, with Swift 6
- ffmpeg: `brew install ffmpeg`
- [Bun](https://bun.sh), to build the web UI in `web/`: `brew install oven-sh/bun/bun`
- Node 22.19 or newer, for the web tests only (`bun run test` runs Vitest on Node; older Node can't start its workers)

## Build and run

```bash
git clone https://github.com/Phuzle/MacRec.git
cd MacRec
scripts/build.sh --run
```

`scripts/build.sh` builds the web UI with Bun, then the app, and puts both in `build/MacRec.app`. It signs the app and, with `--run`, opens it. Without `--run` it only builds. Without Bun it stops before building anything.

| Variable | What it does |
| --- | --- |
| `SIGN_ID="Name"` | Sign with that identity from your keychain. `SIGN_ID=-` signs ad hoc. |
| `VERSION=1.2.3` | Set the version in the app's `Info.plist` |
| `UNIVERSAL=1` | Build for Apple silicon and Intel in one app |

The source is in `Sources/MacRec`: `Capture/` records, `Processing/` runs ffmpeg and the job pipeline, `Upload/` talks to S3 and Drive, `Store/` keeps settings, secrets and the library, `Server/` is the local web server and its API, and `UI/` has the menu bar menu, the recording HUD and `AppRouter`, which opens pages in the browser. Run the Swift tests with `swift test`.

## Signing

macOS ties the Screen Recording, Microphone and Camera grants to the app's signature. Sign every build with the same certificate, and the grants survive rebuilds. Without one, the build is signed ad hoc, its signature changes every time, and macOS asks for the permissions again after each build.

`scripts/build.sh` picks the identity in this order:

1. `SIGN_ID`, if it is set.
2. Otherwise, the first line of `.signing-identity` in the repo. That file is in `.gitignore`, so each Mac names its own certificate.
3. Otherwise, ad hoc, with a note.

If the named identity isn't in the keychain, the build stops instead of signing ad hoc.

Check a build:

```bash
codesign -dvv build/MacRec.app
```

It shows `Authority=<your certificate>` for a stable signature, and `Signature=adhoc` otherwise.

### Make a signing certificate

A self-signed certificate is enough. macOS pins the grants to the certificate; it doesn't need to be trusted. You need Homebrew's OpenSSL 3 or later, because the system `openssl` has no `-legacy`:

```bash
openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj "/CN=MacRec Local Signing" \
  -addext "basicConstraints=critical,CA:false" -addext "keyUsage=critical,digitalSignature" \
  -addext "extendedKeyUsage=critical,codeSigning" -keyout key.pem -out cert.pem
openssl pkcs12 -export -legacy -inkey key.pem -in cert.pem -name "MacRec Local Signing" -out id.p12 -passout pass:temp
security import id.p12 -k ~/Library/Keychains/login.keychain-db -P temp -T /usr/bin/codesign
rm key.pem cert.pem id.p12
echo "MacRec Local Signing" > .signing-identity
```

Then `security find-identity -p codesigning` lists it, marked `CSSMERR_TP_NOT_TRUSTED`. That is fine.

Keychain Access can do the same: **Certificate Assistant › Create a Certificate**, type **Self-Signed Root**, certificate type **Code Signing**.

Grants made to builds signed with another certificate don't carry over. The first build with a new certificate asks for the permissions once more.

## The web UI

The library, recording, settings and Welcome pages are a web app in `web/` (Vite, React, TypeScript). `scripts/build.sh` builds it and copies `web/dist` into `MacRec.app/Contents/Resources/web`. The app serves it on `127.0.0.1`, port 7341 or the next free one up to 7360.

In `web/`:

```bash
bun install
bun run dev
```

This starts Vite on `http://localhost:5173` and a mock API on port 7399, so you can work on the pages without the app. Before you commit, run `bun run typecheck && bun run lint && bun run test && bun run build`. `bun run screenshots` takes the screenshots in `docs/site/images` against the mock.

To work against a running app instead of the mock:

1. Start a debug build with the dev origin allowed: `MACREC_DEV_ORIGIN=http://localhost:5173 swift run MacRec --print-web-url`. Release builds ignore this variable.
2. In `web/`, run `MACREC_API=http://127.0.0.1:7341 bun run dev`.
3. Take the token (`t=`) from the link the app printed, and open `http://localhost:5173/auth?t=<token>` within 60 seconds.

Other switches for development:

| Switch | What it does |
| --- | --- |
| `MacRec --print-web-url` | Prints a sign-in link for the web UI once the server listens, for `curl` or a browser. The link works once, within 60 seconds. With it, the pages the app would open (Open MacRec, Settings…, the first-run Welcome) are printed as sign-in links instead of opened, and a server that can't start is printed instead of shown in an alert. |
| `MACREC_PROFILE=<name>` | Keeps settings, the library, Keychain secrets, the HUD's place and the menu-bar icon's place apart from the normal app's, so a test build can't touch your real data. The library goes to `~/Library/Application Support/MacRec-<name>`. Recordings still go to `~/Movies/MacRec` unless you choose another folder with that profile. |
| `MACREC_WEB_DIR=<path>` | Serves the web UI from that folder instead of the app bundle. Point it at `web/dist` to try a fresh `bun run build` without rebuilding the app. |

The API between the two is described in [`docs/api.md`](https://github.com/Phuzle/MacRec/blob/main/docs/api.md).

## Development checks

The app binary has a few command-line modes for checking parts on their own:

| Command | What it does |
| --- | --- |
| `MacRec --render-zoom <raw.mov> <cursor.json> <out.mov> [level]` | Renders auto-zoom for a recording |
| `MacRec --aec-selftest <dir> [delay ms]` | Tests echo cancellation on a simulated room, from `far.f32` and `near.f32` (48 kHz mono float) in `<dir>` |
| `MacRec --process-test <folder>` | Runs echo cancellation and processing on a recording folder in `~/Movies/MacRec` |
| `MacRec --upload-test <endpoint> <bucket> <key> <secret>` | Tests uploads, partial failures, cleanup after upload and streaming links against a local S3 server, such as MinIO. Your settings are put back afterwards. |

Run them as `build/MacRec.app/Contents/MacOS/MacRec <mode> ...`.

## Release

Releases are built on the Mac that holds the release certificate, named in its `.signing-identity`.

```bash
scripts/release.sh v0.2.0
```

This builds a universal `dist/MacRec-0.2.0.zip`, its SHA-256, and the Homebrew cask `dist/macrec.rb`. It refuses an ad hoc build, because users would have to grant the permissions again after every update (`ALLOW_ADHOC=1` overrides that).

To publish, run it from an up-to-date, clean `main`, with `gh` signed in as an account that can push to Phuzle/MacRec and Phuzle/homebrew-tap:

```bash
GH_TOKEN=$(gh auth token -u <account>) scripts/release.sh v0.2.0 --publish
```

`--publish` also:

1. tags the release and pushes the tag,
2. creates the GitHub release with the zip and its checksum,
3. commits `Casks/macrec.rb` to Phuzle/homebrew-tap. `TAP_DIR` points at a local clone of the tap (default `../homebrew-tap`).

The cask installs ffmpeg with the app and removes the quarantine flag, because releases are not notarized.

## These docs

The pages are in `docs/site` in the MacRec repo, and are published to [docs.phuzle.com/macrec](https://docs.phuzle.com/macrec) through Phuzle/docs. To preview them, clone [Phuzle/docs](https://github.com/Phuzle/docs) next to MacRec and run:

```bash
bun install
bun run dev:with macrec=../MacRec/docs/site
```

Then open `http://localhost:3000/macrec`. Pages are `.md` files with `title` and `description` frontmatter; Phuzle/docs' README lists the rules.
