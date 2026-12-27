---
title: Processing
description: What MacRec does to a recording after you stop - audio cleanup, echo cancellation, auto-zoom, loudness and export - and how to change it.
---

When a recording stops, MacRec exports it to `final.mp4` in the recording's folder. The raw recording, `raw.mov`, is never changed, so you can export it again with other settings at any time: click **Export again** in the [library](library.md).

To skip the export after each recording, turn off **Export automatically** in [Settings › Export](settings.md#export). You can still export a recording by hand.

The export needs ffmpeg. See [Install](install.md#ffmpeg).

## The steps

The export runs these steps in order. Most of them can be turned off in [Settings](settings.md).

1. **Auto-zoom**, if it is on and you clicked during the recording.
2. **Echo cancellation**, if the recording has both system audio and a mic.
3. **Audio cleanup** of each track.
4. **Silence trim**, if it is on: long pauses are cut from the video and the audio together.
5. **Mix**: the system audio is turned down while you speak, then both tracks become one. With **Mix into one track** off, they stay [two tracks](#one-track-or-two).
6. **Loudness** to a standard level.
7. **Export** to the chosen profile, with any trim you set.

The card in the library shows **Exporting** and how far along it is. When it is done, you get a notification, and the recording's page shows notes about what was done.

## Auto-zoom

While you record, MacRec notes where the cursor is and where you click (`cursor.json`). Auto-zoom uses that to zoom in smoothly on each click, follow the cursor while zoomed, and zoom out again. Each click also shows a small ripple, if **Highlight clicks** is on in Settings › Recording.

| Setting | Default | What it does |
| --- | --- | --- |
| Zoom into clicks | On | Zoom in on clicks |
| Zoom level | 1.8× | How far to zoom in, from 1.2× to 3× |
| Only on bursts of clicks | Off | Zoom only when there are two or more clicks within 2 seconds, not on every single click |
| Highlight clicks | On | Show a ripple where you click |

A recording without clicks is not zoomed.

## Echo cancellation

Without headphones, your mic picks up what your speakers play, such as the other people in a call. **Remove speaker echo** finds that sound in the mic track by comparing it with the system-audio track, and takes it out.

- It runs only when the recording has both system audio and a mic.
- If it finds no echo, for example because you wore headphones, it leaves the mic as it is. The note says "No speaker echo detected (headphones?) — mic left as is".
- If it took echo out, the note says "Echo reduced" and how long the sound took from speaker to mic.

Headphones still give the best result.

## Audio cleanup

With **Clean up my voice** on, MacRec cleans each track on its own:

- **Mic**: removes low rumble and clicks, reduces steady background noise such as fans, softens hiss between sentences, evens out loud and quiet speech, and adds a little presence so the voice is clearer.
- **System audio**: removes low rumble and keeps peaks from clipping.

When both tracks are there, the system audio is turned down while you speak, so your voice stays easy to follow.

## RNNoise (experimental)

RNNoise is a stronger noise filter for speech. MacRec includes a model for it, but it is **off by default**: with some recordings it makes ffmpeg fail with an error like `Input contains (near) NaN/+-Inf`.

To try it, turn on **RNNoise (experimental)** in [Settings › Audio](settings.md#audio). It needs **Clean up my voice** on.

- MacRec uses the model it ships with. To use another one, set **RNNoise model** to the path of an `.rnnn` file.
- If the export fails with RNNoise and the log mentions `NaN`, MacRec exports the recording again once without it, and adds the note "RNNoise skipped: it produced invalid audio".
- On a failed recording, **Retry without RNNoise** exports it once with RNNoise off, whatever the setting says.

## Loudness and silence

**Even loudness** (on by default) brings the audio to −16 LUFS, the level most podcast and video sites use, with peaks below −1.5 dB. Recordings then sound equally loud, whatever your mic gain was.

**Trim long silences** (off by default) cuts pauses longer than 1.5 seconds, where your voice and the system audio both stay below −45 dB. The same parts are cut from the video and from every audio track, so sound and picture stay in sync. A pause keeps 0.3 seconds on each side, so words aren't clipped. Only pauses inside the [trim](#trim) are cut, and if there are no long pauses the export is the same as with it off. `process.log` says how much was kept.

## One track or two

When a recording has both your mic and system audio, the export has one audio track by default: your voice with the system audio mixed in and turned down while you speak.

Turn off **Mix into one track** in [Settings › Audio](settings.md#audio) to keep them apart. The export then has two audio tracks, **Voice** (the cleaned mic) first and **System audio** second, without the turning down. Each one is brought to the loudness level on its own, and silence trim cuts both the same way. Video editors show both tracks; most players play only the first, your voice.

A recording with only one of the two always has one track.

## Export profiles

| Profile | Video | Use it for |
| --- | --- | --- |
| **Share** (default) | Up to 1080p, H.264, small file | Links, chat, email |
| **Web** | Up to 1440p, H.264, starts playing before it is fully loaded | Web pages and video sites |
| **Archive** | Full resolution, HEVC 10-bit, high quality | Keeping an original |

Profiles never make a video larger than it was recorded. Audio is AAC at 192 kbit/s in every profile. Set the default in [Settings › Export](settings.md#export), or choose a profile for one export on the recording's page in the library.

## Trim

Trim a recording on its page in the [library](library.md#the-recording-page), then save it and export again. The trim applies to the export; `raw.mov` keeps everything.

## When the export fails

The recording shows **Failed**, and its page says what went wrong in plain words. See [Processing failed](troubleshooting.md#processing-failed).
