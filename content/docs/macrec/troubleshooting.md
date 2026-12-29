---
title: Troubleshooting
description: Fix failed processing, lost permissions, silent audio, uploads and the web UI.
---

## Processing failed

The recording shows **Failed** in the library. Open it: the page says "The export failed" and what went wrong.

1. Click **Show log**. It shows `process.log`, ffmpeg's full log of the last run. The same file is in the recording's folder (**Show in Finder**).
2. Fix what the log or the error names, then click **Retry**.

The raw recording is never changed by the export, so retrying is always safe. A failed run leaves no half-written `final.mp4` behind.

Common causes:

| Error or log line | What to do |
| --- | --- |
| `ffmpeg not found` | Run `brew install ffmpeg`, then **Retry**. |
| `Input contains (near) NaN/+-Inf` | RNNoise produced invalid audio. This should no longer happen, since MacRec clears it after the filter; if it does, MacRec retries without RNNoise by itself; if not, click **Retry without RNNoise**, and consider turning RNNoise off. See [RNNoise](processing.md#rnnoise-experimental). |
| `Interrupted` | MacRec quit while it was processing, uploading or downloading. Click **Retry**. |
| `Could not extract audio for echo cancellation` | The raw recording's audio tracks can't be read. Turn off **Remove speaker echo** in Settings › Audio and retry. |
| `No space left on device` | Free some disk space, then retry. |

If the same recording fails again, keep its folder and [open an issue](https://github.com/Phuzle/MacRec/issues) with `process.log` attached.

## Permissions after an update

macOS ties Screen Recording, Microphone and Camera grants to the app's signature. Releases are all signed with the same certificate, so `brew upgrade` keeps your grants.

If macOS asks again, or recordings come out black or without sound:

1. Open **System Settings › Privacy & Security › Screen & System Audio Recording**.
2. Select MacRec and remove it with **−**, then add it again with **+** (from Applications), and turn it on.
3. Quit MacRec from its menu and open it again. macOS applies this permission only after a restart.
4. Do the same for **Microphone**, and **Camera** if you use the bubble.

If that does not help, reset the grants and let MacRec ask again:

```bash
tccutil reset ScreenCapture dev.phuzle.MacRec
tccutil reset Microphone dev.phuzle.MacRec
tccutil reset Camera dev.phuzle.MacRec
```

A build you made yourself without a signing certificate gets a new signature each time, so macOS asks after every build. See [Signing](building.md#signing).

## macOS says the app can't be opened

MacRec releases are signed but not notarized by Apple. Homebrew removes the quarantine flag when it installs the cask, so this only happens when you downloaded the zip yourself, or copied the app from another Mac. Remove the flag:

```bash
xattr -dr com.apple.quarantine /Applications/MacRec.app
```

Or open **System Settings › Privacy & Security**, find the message about MacRec, and click **Open Anyway**.

## The system-audio track is silent

- Check that **System Audio** is ticked in the menu.
- Check the **Screen & System Audio Recording** permission (above). System audio comes with it.
- Play something while you record. A track is silent when nothing played.

## No mic, or the mic is too quiet

- Check the **Microphone** item in the menu: is the right device chosen, and not **Off**?
- Watch the mic level in the HUD while you speak. If it doesn't move, or shows a warning sign, check the Microphone permission and the device.
- In Settings › Audio, **Level** shows what MacRec hears, without recording.

## The web UI doesn't open, or asks you to sign in

MacRec's pages are a web UI that the app serves on this Mac. **Open MacRec**, **Settings…** and the first-run Welcome open it in your default browser, with a sign-in link.

- **The page says "Open MacRec from the menu bar to sign in".** Choose **Open MacRec** again. The sign-in link works once, within 60 seconds, so an old link, a bookmark or an address typed by hand isn't enough. You also need to sign in again after you quit the browser or MacRec.
- **Use a browser on the same Mac.** MacRec listens only on `127.0.0.1`, so the page doesn't open on another computer or a phone.
- **An alert says "MacRec couldn't open its window".** The app's web server didn't start, and the alert gives the reason. Most often another copy of MacRec is running: quit it, then choose **Open MacRec** again. MacRec tries to start the server again each time.
- **Port.** MacRec uses port 7341. If another app uses it, MacRec takes the next free one, up to 7360. If none is free, the alert says so. **Open MacRec** always opens the right port, and Settings › About shows it under **Address**.
- **The sidebar says Reconnecting….** The page lost touch with MacRec, for example because MacRec quit. Open MacRec from Applications, then choose **Open MacRec** in its menu.

## Uploads fail

- Click **Test** for the destination in Settings › Uploads. It shows the error from the storage service.
- **S3**: check the bucket, region and endpoint, and that the key may list, upload, read and delete. See [S3](uploads/s3.md#what-you-need).
- **Google Drive**: if uploads worked for a week and then stopped, the consent screen is still in Testing. Click **Sign out**, then **Sign in with Google** again, and see the note in [Google Drive](uploads/google-drive.md#1-make-an-oauth-client).
- With two destinations, a failed upload doesn't redo the one that worked. Fix the problem and click **Upload** again.
- If Settings says it couldn't save a secret to the Keychain, open Keychain Access, find **MacRec upload credentials**, and check that your login keychain is unlocked.

## A recording is missing from the library

If MacRec quit during a recording, it adds the recording back the next time it starts, as "Recovered" followed by the folder name. The recording is in `~/Movies/MacRec` either way.

If the library list itself can't be read, MacRec keeps a copy of it as `library.corrupt-<time>.json` in `~/Library/Application Support/MacRec` and starts a new one. Your recordings' folders are not touched, and MacRec adds them back as "Recovered".
