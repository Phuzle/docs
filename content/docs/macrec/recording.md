---
title: Recording
description: Record a display, a window or a region, with the menu, the shortcuts, the HUD and the camera bubble.
---

## The menu

Click the MacRec icon in the menu bar to open its panel. Click outside it, or press Esc, to close it.

![The MacRec menu](images/menu.png)

From the top:

- **MacRec** and what it is doing: **Ready** (with the countdown, if you have one), **Starting in 3…**, **Recording**, **Paused** or **Saving…**. The buttons on the right open the [library](library.md) (**⌘O**) and [Settings](settings.md) (**⌘,**); **⋯** has **Setup steps…** and **Quit MacRec**.
- **Display**, **Window** and **Region** (**⌘1**, **⌘2**, **⌘3**): what to record. Below them, pick the display or the window. For a region, it shows the last area you picked; **Pick again** forgets it.
- **Microphone**, **System audio** and **Camera bubble**.
- The record button, which says what it records and shows your record shortcut. In Window mode it says **Choose a window first** until you pick one.

While MacRec counts down, the panel shows the countdown and **Cancel**. While it records, it shows the time, pause or resume, and **Stop**. You can switch the microphone and the camera bubble during a recording, from the panel or the HUD. The display and system audio stay as they were when you started.

### The right-click menu

Right-click the icon, or Control-click it, for a standard Mac menu with the same commands and your recent recordings. It closes as soon as you choose an item, and the arrow keys, Return and Esc work.

The first items change with what MacRec is doing:

| When | Items |
| --- | --- |
| Ready | **Record Display**, **Record Window** (a list of open windows) and **Record Region…**. The item for your default mode shows your record shortcut (**⌘⇧R** unless you changed it). |
| Counting down | **Starting in 3…** and **Cancel** |
| Recording | **Stop**, with the time, and **Pause** or **Resume** |
| Saving | **Saving the recording…** |

The rest of the right-click menu:

| Item | What it does |
| --- | --- |
| **Display** | Which display to record. It shows the display's name. |
| **Microphone** | **System Default**, a specific microphone, or **Off** |
| **System Audio** | Record the sound your Mac plays |
| **Camera Bubble** | Show your camera in a round bubble |
| **Recent** | The last five recordings, with length and status. Click one to copy its link. Without a link, it shows the file in Finder. If the file isn't on this Mac either, it opens the recording's page in the library. |
| **Open MacRec** | Opens the [library](library.md) in your browser, signed in |
| **Settings…** | Opens [Settings](settings.md) in your browser, signed in |
| **Quit MacRec** | Quits MacRec |

In this menu you can't change the display, microphone, system audio or camera bubble while a recording runs. Use the panel or the HUD for that.

Each time you choose **Open MacRec** or **Settings…**, MacRec opens a new tab. If its web server can't start, you get an alert with the reason instead. See [Troubleshooting](troubleshooting.md#the-web-ui-doesnt-open-or-asks-you-to-sign-in).

The menu-bar icon shows what MacRec is doing:

| Icon | Meaning |
| --- | --- |
| An outlined record button | Ready |
| A red dot and a number | Counting down |
| A red dot and the time | Recording |
| An orange dot and the time | Paused |
| A progress ring | Exporting, uploading or downloading. Hover over it to see how far along it is. |

### Problems in the menu

If something stops MacRec from recording, the menu says so in a grey line with a warning sign:

- **Screen Recording access is off**, **Microphone access is off** or **Camera access is off**. Click **Fix…** below it to open that page of System Settings.
- The error from the last recording. **Dismiss** hides it.
- When the disk is low, a line under **Record** says how long the space would last for a recording of this display. **Free up space** opens [Settings › Storage](settings.md#storage).

## Shortcuts

| Shortcut | What it does |
| --- | --- |
| **⌘⇧R** | Start recording, or stop. During the countdown, cancel. |
| **⌘⇧P** | Pause, or resume |
| **⌘1**, **⌘2**, **⌘3** | Display, Window or Region (while the panel is open) |
| **⌘O** | Open MacRec (while the panel or the menu is open) |
| **⌘,** | Settings (while the panel or the menu is open) |
| **⌘Q** | Quit MacRec (while the right-click menu is open) |

**⌘⇧R** and **⌘⇧P** work in any app. Change them in [Settings › Shortcuts](settings.md#shortcuts); the menu and the HUD's tooltips then show your keys. **⌘⇧R** starts the mode chosen under **Record** in [Settings › Recording](settings.md#recording).

## What to record

**Display.** The whole screen of one display. The camera bubble is part of the video.

**Window.** Choose **Window** in the panel and pick a window, or open **Record Window** in the right-click menu. MacRec records only that window, even when other windows cover it or you move it. The camera bubble is not part of a window recording.

**Region.** Choose **Region** and click **Record region**, or **Record Region…** in the right-click menu. The screen under the pointer dims. Drag over the part you want to record; the size shows as you drag. Press **Esc** to cancel. A region smaller than 40 × 40 points also cancels.

Each region recording asks for the region again. The camera bubble is part of a region recording when it is inside the region.

You can also start a recording with **New recording** in the library. It records the mode chosen in Settings.

## Countdown

After you start, a 3-second countdown runs in the HUD, so you can get ready. Press **⌘⇧R**, or click the cross in the HUD, to cancel. Set it from none to 10 seconds in [Settings › Recording](settings.md#recording).

## The HUD

While you record, a small bar floats on the screen with:

- a red dot (orange while paused) and the time
- your mic level
- the microphone and camera buttons, which switch them during the recording. A slashed icon means it's off; hover over a button to see which device is in use.
- pause or resume, and stop
- a status line under these, only when there's something to show:
  - a speaker icon while system audio is recorded;
  - a warning sign with the reason when the mic has been silent for 10 seconds or is clipping;
  - how the export while recording is doing;
  - how much recording time is left when the disk is low.

The HUD is never in the recording. It starts at the top of the screen, just below the menu bar. Drag it where you want it, and MacRec remembers the place. It stays clear of the menu bar and the Dock.

While you record, the web UI also shows a bar at the top of every page, with the time and pause, resume and stop.

## When the disk fills up

MacRec checks the free space every 5 seconds while you record, and keeps some back (at least 1 GB) so the recording, its export and its transcript can be finished.

| Space left | What happens |
| --- | --- |
| Under 15 minutes, or under 5 GB free | The HUD shows the time left in amber (or the free space, in the first seconds before MacRec knows the rate), and a notification says so. |
| Under 5 minutes | The HUD counts down in red, and a second notification comes. The web UI says it too. |
| Under 1 minute | MacRec stops and saves the recording, and tells you. If there isn't room to export it, the export and the transcript wait: free up space, then export it from the library. An automatic upload still goes ahead. |

Record doesn't start when there isn't room to finish a recording. When you aren't recording, MacRec tells you at most once a day when less than 5 GB are free. These warnings come even when **Notify when done** is off.

## Pause

Press **⌘⇧P**, or click pause in the HUD or **Pause** in the menu. The paused part is left out of the video, so there is no gap. Press it again to resume.

## Camera bubble

Turn on **Camera Bubble** in the menu or in Settings › Recording. Your camera appears in a round bubble in the bottom-left corner of the screen. Drag it where you want it. The first time, macOS asks for the Camera permission.

The bubble is part of display and region recordings. A window recording only has that window.

## Audio tracks

MacRec records the system audio and your microphone as separate tracks. That way the voice can be cleaned without changing the sound of a video you play, and echo from your speakers can be taken out. The export mixes them into one track, or keeps them as two if you turn off **Mix into one track**. See [Processing](processing.md#one-track-or-two).

If you turn on **Also save a live-cleaned mic track** in Settings › Audio, the raw recording also gets a third track: the mic, cleaned while you record.

## The recording folder

Each recording is a folder in `~/Movies/MacRec`, named for the date and time, such as `2026-12-27_121142`:

| File | What it is |
| --- | --- |
| `raw.mov` | The original recording: video, then the system-audio, mic and (with live clean) cleaned-mic tracks |
| `cursor.json` | Where the pointer was and where you clicked, for auto-zoom |
| `final.mp4` | The exported video |
| `process.log` | ffmpeg's log from the last export |
| `thumb.jpg` | The library thumbnail |

`raw.mov` is written in pieces as you record. If MacRec quits or your Mac restarts in the middle of a recording, the part recorded so far is kept. The next time MacRec starts, it adds the recording to the library as "Recovered" followed by the folder name.
