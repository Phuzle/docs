---
title: MacRec
description: What MacRec is, what it does with a recording, and where to start.
---

MacRec records your screen on a Mac. It lives in the menu bar. You start a recording from the menu or with a shortcut, and when you stop, MacRec cleans up the audio, zooms in where you clicked, and can upload the video and copy a link.

Everything runs on your Mac. Recordings stay in a folder on your disk until you upload them to storage that you choose.

The library, Settings and the Welcome page open in your browser. The app serves them on this Mac only, and signs your browser in when it opens them.

> [!NOTE]
> MacRec is in development. These pages describe version 0.2.

## Start here

- [Install MacRec](install.md): Homebrew, permissions and ffmpeg
- [Quick start](quick-start.md): your first recording, from start to link
- [Troubleshooting](troubleshooting.md): when something goes wrong

## What each part does

| Part | What it is for | Guide |
| --- | --- | --- |
| Menu bar | Start and stop recordings, pick the display, window, microphone and camera | [Recording](recording.md) |
| HUD | A small floating bar with the timer, mic level, pause and stop. It is never in the recording. | [Recording](recording.md#the-hud) |
| Library | Every recording: play, rename, trim, export again, upload, delete | [Library](library.md) |
| Processing | Audio cleanup, echo cancellation, auto-zoom, loudness, export profiles | [Processing](processing.md) |
| Uploads | S3-compatible storage and Google Drive, with a link copied for you | [S3](uploads/s3.md), [Google Drive](uploads/google-drive.md) |
| Settings | Every option, in your browser | [Settings](settings.md) |

## What MacRec records

- A whole display, one window, or a region that you drag out.
- Up to 60 frames a second at the full Retina resolution, or scaled down to 4K, 1440p or 1080p.
- System audio and your microphone as separate tracks, so each one can be cleaned on its own.
- Your camera as a round bubble, if you turn it on.
- Where the cursor was and where you clicked, so processing can zoom in on it.

## Where things are

| What | Where |
| --- | --- |
| Recordings | `~/Movies/MacRec`, one folder per recording. You can change it in [Settings](settings.md#storage). |
| Library list and settings | `~/Library/Application Support/MacRec` |
| Upload secrets | Your login Keychain, as "MacRec upload credentials" |
| The web UI | `http://127.0.0.1:7341`, or the next free port up to 7360. Open it from the menu with **Open MacRec**. |

For people who work on MacRec itself: [Building from source](building.md).
