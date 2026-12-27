---
title: Library
description: Find, play, rename, trim, export, upload and delete your recordings in the library.
---

The library is the home page of MacRec's web UI. Open it with **Open MacRec** in the menu. It opens in a new tab of your default browser, at `http://127.0.0.1:7341`. MacRec also opens it each time you stop a recording.

| Light | Dark |
| --- | --- |
| ![The library](images/library-light.png) | ![The library in dark mode](images/library-dark.png) |

The sidebar has the library, **Setup** (the Welcome page) and the Settings sections. At the bottom it shows whether the page is connected to MacRec, and a menu to choose a light or dark theme, or to follow the Mac.

## Signing in

The web UI is only for you. When you choose **Open MacRec**, the app hands your browser a one-time key, and the browser stays signed in until you quit the browser or MacRec. If a page says "Open MacRec from the menu bar to sign in", do that.

Only this Mac can reach the web UI: MacRec listens on `127.0.0.1` and nowhere else.

## Find a recording

Recordings are listed newest first, as cards with a thumbnail, title, length, date and status. A small icon shows whether a recording has mic and system audio.

- **Filters**: All, Starred, Uploaded and Failed, each with a count.
- **Search**: type words from the title, the notes or the date, such as `2026-12`. Press **/** to jump to the search box, and **Esc** to clear it.
- **Star** a recording to find it under Starred.

The filter and the search are part of the page's address, so **Back** and bookmarks work.

The status shows where each recording is:

| Status | Meaning |
| --- | --- |
| Not exported | Saved, but there is no MP4 yet |
| Exporting | Being exported, with how far along it is |
| Exported | `final.mp4` is there |
| Uploading | Being uploaded, with how far along it is |
| Uploaded | In every destination you chose; the link is ready |
| In the cloud | Uploaded, and no longer on this Mac. See [Recordings in the cloud only](#recordings-in-the-cloud-only). |
| Downloading | Coming back from the cloud to this Mac |
| Failed | The export failed, or MacRec quit in the middle. Open it to see why. |

When a recording failed, the sidebar shows how many failed, next to **Library**.

**New recording** at the top starts a recording, in the mode chosen in [Settings › Recording](settings.md#recording).

At the bottom, **Storage** shows how much space recordings use on this Mac, and in Google Drive and S3 if you use them.

## Quick actions

Hover over a card to:

- **Copy link**: copies the link of an uploaded recording
- **Show in Finder**: opens the recording's folder
- **Export** or **Export again**: exports it with the current settings
- **Upload** or **Upload again**: uploads it to your destinations
- **Delete…**: see [Delete](#delete)

## The recording page

Click a card to open its page.

| Light | Dark |
| --- | --- |
| ![A recording](images/recording-light.png) | ![A recording in dark mode](images/recording-dark.png) |

- **Title**: click it to rename the recording. Press Return to save, or Esc to keep the old name. Uploads made after that use the new name.
- **Copy link** and **Show in Finder**, as on the card. The **⋯** menu has the rest: **Download to this Mac**, **Delete the uploaded copies**, **Show the processing log** and **Delete…**.
- **Player**: plays the export. When the raw recording is also on this Mac, switch between **Export** and **Original capture** under the player.
- **Trim**: drag the two handles to cut the start and the end. **Play selection** plays what is left. Then click **Save trim**, or **Save and export again**. The next export applies the trim. The raw recording is not changed, so you can trim again later, or click **Keep all**.
- **Export**: choose a profile, Share, Web or Archive, and click **Export** or **Export again**. See [Export profiles](processing.md#export-profiles).
- **Uploads**: each destination, with its link, a button to copy it and one to open it. **Upload** sends it to every destination; a destination without a link has its own upload button.
- **Notes**: what the export did, such as "Echo reduced (speaker→mic delay 42 ms)".
- **Details**: when it was recorded, its length, the trim, its audio tracks and which files are on this Mac.

While a recording is exporting, uploading or downloading, the page shows the progress and a **Cancel** button.

When the export failed, the page says "The export failed", what went wrong, and offers:

- **Retry**: export it again.
- **Retry without RNNoise**: export it again with RNNoise off, only this time.
- **Show log**: ffmpeg's full log (`process.log`). See [Processing failed](troubleshooting.md#processing-failed).

## Recordings in the cloud only

If you chose **Delete the local copy** in [Settings › Uploads](settings.md#uploads), MacRec removes a recording from this Mac once every destination has it. It stays in the library as **In the cloud** and plays from S3 or Google Drive. To bring it back, open it and choose **Download to this Mac** in the **⋯** menu.

A recording that is only in the cloud can't be trimmed or exported again.

## Delete

Choose **Delete…** on a card or in the recording page's **⋯** menu. The web UI asks first:

- The recording's files on this Mac go to the Trash, so you can still get them back from there.
- If the recording was uploaded, you can also tick **Also delete the copies in S3** (or Google Drive). Links you shared then stop working. This can't be undone.
- For a recording that is only in the cloud, **Delete** takes it out of the library and leaves the uploaded copies where they are. Tick the box to delete those too.

To delete only the uploaded copies and keep the recording on this Mac, choose **Delete the uploaded copies** in the **⋯** menu.

Some recordings uploaded by older versions of MacRec have no stored file ID. MacRec can't delete those from the cloud and says so; delete them by hand in the bucket or in Drive.
