# Reloop: A-B Loop for YouTube

A Chrome extension that loops a chosen part of a YouTube video.

**Problem:** YouTube has no built-in way to repeat one part of a video.
**Users:** Music listeners replaying a favorite part, and students
replaying a hard part of a lesson.

## Features (v1)
- **A / B:** saves the video's current time as the start (A) or end (B)
  of the loop (clicking again replaces it).
- **Loops box:** leave it empty to loop until you press Stop, or type a
  whole number of plays (the first play counts).
- **Loop:** jumps to A and repeats the part from A to B.
- **Stop:** cancels a running loop; the video keeps playing.
- **Input checks:** A and B must be set, B must come after A, and a typed
  count must be a whole number of at least 1. An invalid click does not
  stop a loop that is already running.
- The panel sits inside the video player at the bottom left, fades in
  and out together with YouTube's own controls, and keeps working as you
  move between videos.

## Roadmap
1. **Show the loop's times.** Display the A and B times and the loop
   length in seconds (for example "0:16 to 0:19, 3 s"), so you can see
   that a click worked.
2. **Keyboard shortcuts.** Set A, set B, start and stop from the
   keyboard, with default keys first and custom keys later.
3. **Saved segments.** Several named segments per video, remembered
   between visits. Unnamed ones get default names (Segment 1, Segment 2).
4. **Playback speed.** Slow a loop down to practise a hard part.
5. **Typing times by hand.** Enter A and B exactly, such as 1:23.
6. **Plus and minus buttons for the loop count.** An empty box means
   loop forever, and the first plus press goes to 1.
7. **Icon buttons with hover tooltips,** styled like YouTube's own.
8. **Collapsible panel (undecided).** One small button that slides the
   panel open, which may not be worth the extra click.

## How it works
A content script runs on YouTube pages, adds the controls to the player,
and checks the video's time every 50 ms to jump back to the start.
It listens for YouTube's page-change event so the controls appear after
navigating between videos.

**Tech:** plain JavaScript, Chrome extension (Manifest V3), on-page
controls injected into the YouTube player.

## Why a timer instead of the timeupdate event?
To jump back at the end marker, the extension has to notice when the
video passes it. I measured how late the check fires after the end
marker, over 100 loops for each approach (two runs of 50, same video and
same A and B):

| Approach | Typical delay | Worst case |
|---|---|---|
| `timeupdate` event | about 220 ms | about 241 ms |
| 50 ms timer (`setInterval`) | about 11-25 ms | about 52 ms |

`timeupdate` fires about 4 times a second, so the delay can be as long as
that gap. A 50 ms timer bounds the delay at roughly 50 ms. The test code
is on the `overshoot-setinterval` and `overshoot-timeupdate` branches.

## Known behavior
- Clicking a timestamp in a video's comments or description while a loop
  is running seeks within the same video. If the timestamp is after the
  end point, the video jumps back to the start of the loop. Press Stop to
  leave the loop.
- Changing to another video stops any running loop and clears the saved
  start and end times. The number in the loops box is kept.
- The controls don't appear on YouTube Shorts. The extension is built for
  regular videos only.
- The controls are hidden in YouTube's miniplayer and during ads.