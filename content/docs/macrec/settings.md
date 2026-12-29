---
title: Settings
description: Every MacRec setting, what it does and its default.
---

Open Settings from the menu with **Settings…** (**⌘,**). It opens in a new tab of your browser, with the sections in the sidebar. In a tab that is already open, click a section in the sidebar. Changes are saved as you make them. Settings you change in the menu, such as the microphone, show here at once.

## Recording

**Capture**

| Setting | Default | What it does |
| --- | --- | --- |
| Record | Whole display | What **New recording** and **⌘⇧R** record: Whole display, One window or A region. The menu can pick each time. |
| Frame rate | 60 fps | 30 or 60 frames a second |
| Codec | HEVC (smaller) | HEVC files are about half the size; H.264 plays on older devices. Both use the Mac's hardware encoder. |
| Resolution | Native (full pixels) | Record at full Retina pixels, or at most 4K, 1440p or 1080p |
| Countdown | 3 s | Seconds before recording starts: none, or 1 to 10 |

**On screen**

| Setting | Default | What it does |
| --- | --- | --- |
| Show the pointer | On | Show the pointer in the video |
| Highlight clicks | On | Show a ripple where you click (drawn during [auto-zoom](processing.md#auto-zoom)) |
| Camera bubble | Off | Show your camera in a round bubble. See [Recording](recording.md#camera-bubble). |

**App**

| Setting | Default | What it does |
| --- | --- | --- |
| Open MacRec at login | Off | Start MacRec when you log in, so the shortcuts always work |
| Notify me when a recording is ready or uploaded | On | Show a notification when an export or an upload finishes |

## Audio

| Light | Dark |
| --- | --- |
| ![Settings › Audio](images/settings-audio-light.png) | ![Settings › Audio in dark mode](images/settings-audio-dark.png) |

**Sources**

| Setting | Default | What it does |
| --- | --- | --- |
| System audio | On | Record what your Mac plays, such as calls and videos, as its own track |
| Microphone | On | Record your mic, as its own track |
| Microphone device | System default | Which microphone |
| Level | | A meter that listens to the mic while this page is open. Nothing is recorded. |

**While recording**

| Setting | Default | What it does |
| --- | --- | --- |
| Also save a live-cleaned mic track | Off | An extra track in `raw.mov`: the mic, cleaned while you record |

**Cleanup** (applied when the recording is exported)

| Setting | Default | What it does |
| --- | --- | --- |
| Remove speaker echo | On | Takes the other side of a call out of your mic. See [Echo cancellation](processing.md#echo-cancellation). |
| Clean up my voice | On | Removes noise, evens out the level and adds clarity. See [Audio cleanup](processing.md#audio-cleanup). |
| RNNoise (experimental) | Off | A stronger noise filter that can fail on some recordings. See [RNNoise](processing.md#rnnoise-experimental). |
| RNNoise model | empty | Path to an `.rnnn` file. Empty uses the model that comes with MacRec. |
| Even loudness | On | Brings the audio to −16 LUFS |
| Trim long silences | Off | Cuts pauses longer than 1.5 s from the video and the audio together. See [Loudness and silence](processing.md#loudness-and-silence). |
| Mix into one track | On | Mixes your voice and the system audio into one track. Off exports them as two tracks, Voice and System audio. See [One track or two](processing.md#one-track-or-two). |

## Auto-zoom

| Setting | Default | What it does |
| --- | --- | --- |
| Zoom into clicks | On | Zoom in on clicks during the export, following the pointer |
| Zoom level | 1.8× | How close it gets: 1.2× to 3× |
| Only on bursts of clicks | Off | Zoom only when there are two or more clicks within 2 seconds |

See [Auto-zoom](processing.md#auto-zoom).

## Export

| Setting | Default | What it does |
| --- | --- | --- |
| Export automatically | On | Export each recording right after you stop. Off leaves it for later. |
| Export while recording | On | Encode the video as you record, when the Mac has room for it, so the export after you stop takes seconds. See [Export while recording](processing.md#export-while-recording). |
| Only on power | Off | Export while recording waits while the Mac runs on battery. |
| Default profile | Share | Share, Web or Archive. See [Export profiles](processing.md#export-profiles). |
| Encode with the media engine | Off | Share and Web are encoded by the Mac's media engine instead of x264. It uses about a third of the CPU, but the files come out several times larger for the same quality, and on Apple silicon it isn't faster. Archive always uses x265. |

## Transcripts

Needs macOS 26 or newer.

| Setting | Default | What it does |
| --- | --- | --- |
| Transcribe new recordings | On | Transcribe each recording after the export, on this Mac. |
| Language | Automatic | The language spoken; Automatic is your Mac's language. |
| Transcribe | Your voice and others | Both tracks, only the microphone, or only the system audio. |

See [Transcripts](transcripts.md).

## Uploads

| Light | Dark |
| --- | --- |
| ![Settings › Uploads](images/settings-uploads-light.png) | ![Settings › Uploads in dark mode](images/settings-uploads-dark.png) |

**S3-compatible storage** and **Google Drive** each have a switch, **Upload to S3** and **Upload to Google Drive**, and their own fields. The fields are explained in [S3](uploads/s3.md) and [Google Drive](uploads/google-drive.md). Each has a **Test** button under **Check the connection**.

**After export**

| Setting | Default | What it does |
| --- | --- | --- |
| Upload automatically | Off | Upload each recording after its export. Needs at least one destination. |
| Copy the link when the upload is done | On | Put the link on the clipboard |
| Link to copy | | With both destinations on: copy the S3 link or the Google Drive link |

**After every destination has it**: what happens to the files on this Mac.

| Choice | What it does |
| --- | --- |
| Keep everything (default) | The raw capture and the export stay on this Mac |
| Delete the raw capture | Keeps the exported video. You can't export it again. |
| Delete the local copy | The recording plays from the cloud. **Download to this Mac** brings it back. |

Secrets, such as the S3 secret key and the Google Drive client secret, are kept in your login Keychain. After you save one, Settings shows only whether it is set, never the secret itself.

## Shortcuts

| Setting | Default | What it does |
| --- | --- | --- |
| Start or stop recording | **⌘⇧R** | Start, stop, or cancel the countdown |
| Pause or resume | **⌘⇧P** | Pause or resume |

Click a shortcut, then press the new keys. **Esc** keeps the old one. A shortcut needs at least one of ⌘, ⌥ or ⌃, and can add ⇧. These shortcuts work in every app, so pick keys that other apps don't use.

## Storage

| Setting | Default | What it does |
| --- | --- | --- |
| Recordings folder | `~/Movies/MacRec` | Where new recordings go. **Choose…** picks another folder. Recordings you already made stay where they are, and the library still finds them. |
| Ask before deleting files after an upload | On | Ask before the **After every destination has it** choice deletes files |
| Delete raw captures | Never | After 1, 3, 7, 14 or 30 days, MacRec deletes the raw capture of each recording that has an export on this Mac, and keeps the export. It checks when it opens and every hour. Recordings without an export keep their raw capture. Without it, a recording can't be trimmed, exported again or transcribed again, so MacRec asks before turning this on |

**Space used** shows how much room recordings take on this Mac and in each destination. When the disk is low, it turns amber or red and says how long it would last for a recording. Google Drive turns amber when it's almost full and red when the next recording wouldn't fit.

**Free up space** lists what can go, biggest first: the local copies of recordings that are already uploaded (they play from the cloud), the raw captures of recordings that have an export, the Google Drive copies of recordings that are still on this Mac (to make room in Drive), and work files left by exports or transcripts that didn't finish. The local copy and the Drive copy of the same recording can't both be picked. Tick what you want gone, then **Delete selected**. MacRec asks before it deletes anything. Without its raw capture, a recording can't be exported or transcribed again.

## About

- **Version**: MacRec's version
- **ffmpeg**: the version and path that MacRec found, or how to install it
- **Address**: the web UI's address on this Mac
- **Permissions**: Screen Recording, Microphone and Camera, each with its state and a button to allow it or open System Settings
- **Files**: **Show** opens the recordings folder, or the folder with logs and app data
- **Help**: a link to these docs, and **First-run setup**, which opens the Welcome page again
