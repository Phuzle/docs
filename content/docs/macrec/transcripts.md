---
title: Transcripts
description: How MacRec turns what was said into text and captions on your Mac, how to edit and search them, and where the files go.
---

MacRec can write down what was said in a recording. The transcript becomes captions in the player and a subtitle track in the exported video, and you can search the library by it. It is made on your Mac by Apple's speech engine: nothing is sent anywhere, and no account or key is needed.

Transcripts need **macOS 26 or newer**. On macOS 15, MacRec works as before, and Settings › Transcripts says that transcripts need a newer macOS.

## After each recording

With **Transcribe new recordings** on (it is on by default), MacRec transcribes each recording right after the [export](processing.md), and before any upload to [S3](uploads/s3.md) or [Google Drive](uploads/google-drive.md), so the uploaded video carries the captions. The library card shows **Transcribing** while it runs.

The first time you use a language, macOS downloads its speech model. The recording's page shows **Downloading the speech model** and how far it is. After that, the model stays on your Mac.

MacRec transcribes the raw recording, not the export. Each audio track is transcribed on its own:

| Track | Shown as |
| --- | --- |
| Your microphone | **You** |
| System audio (a call, a video) | **Others** |

## Settings

In **Settings › Transcripts**:

| Setting | Default | What it does |
| --- | --- | --- |
| Transcribe new recordings | On | Transcribe each recording after the export. Recordings without sound are skipped. |
| Language | Automatic | The language spoken. **Automatic** uses your Mac's language; Apple's engine can't detect it by itself. |
| Transcribe | Your voice and others | Which tracks: both, only your voice, or only the system audio. |

## On the recording's page

The **Transcript** section lists what was said, line by line, and follows the video as it plays.

- Click a line's time to play from there.
- Click **You** or **Others** to change who said it.
- Click into a line to fix its text. **Save transcript** keeps your changes, and updates the captions and the subtitles in the export. If the video is playing, it reloads and carries on from the same moment.
- Search the transcript with the box above it.
- The **⋯** menu copies the text, downloads the captions as a `.vtt` file, or transcribes the recording again, in another language if you like. Transcribing again replaces your edits; if it fails, the transcript you had stays.

To see the captions in the player, turn them on with the player's captions button.

A recording that was never transcribed shows a **Transcribe** button, with a language to choose.

## Captions follow the export

Times in a transcript are times in the raw recording. When you [trim](library.md) a recording or cut long silences, the captions in the export move with it, and lines from parts that were cut are left out (they show faded in the list). Play the **Original capture** and the captions follow its own time.

When two people talk at once, the captions show both lines together for as long as they overlap.

An export made by MacRec 0.2 with **Trim long silences** on doesn't record what was cut. Export it again to get captions that line up; until then, the recording's page says so.

## Search

The library's search box also looks in transcripts. A recording found by what was said shows the words it matched under its title.

## Files

Everything sits in the recording's folder, next to `raw.mov` and `final.mp4`:

| File | What it is |
| --- | --- |
| `transcript.json` | The transcript: each line's text, times, speaker and word timings. |
| `transcript.<language>.vtt` | Captions for the export, in WebVTT. |
| `transcript.<language>.srt` | The same captions, in SRT. |

`final.mp4` also gets a soft subtitle track, which players such as QuickTime and VLC can turn on. When a recording is uploaded, the `.vtt` and `.srt` files go up next to the video.
