# Motion effect prompts (Nov 29)

- **For:** video (effects on a talking-head clip; also usable on voice-over videos where they make sense)
- **Added:** 2026-11-29, from the Google Doc "Elevate - Motion effect prompts (Nov 29)"
- **Built as:** skill `.claude/skills/motion-fx/` (how to run each prompt here), components `src/shared/fx/`,
  setup script `scripts/fx_prepare.py` (PROMPT 0), demo composition `FxDemo` (every effect on a stand-in clip).
- **Notes when used:**
  - Written for "Claude Code on the Mac mini"; they run the same in this cloud workspace (paths are `public/...`).
  - These rules now apply to clip edits: approval list of every on-screen word and number before each render; nothing
    in the bottom 20% or top 10%; words inside the middle 80% of the width; never over the face; only typed numbers;
    no client business name or phone number; original sound untouched; report how long each render took.
  - The doc's last section lists free GitHub packs. Per the doc, the creator installs those himself; we don't.

---

# **Motion effect prompts — paste into Claude Code**

Written Sun Nov 29 by Claude. These are our own prompts. They make the same effects as the $20 packs. **Not tested on the Mac mini yet. The first run is a test on one clip.**

Blue = paste this.   Yellow = change this part.

## **How to use it**

1.  Open Claude Code on the Mac mini. Go to the folder where the clip is.
2.  Paste PROMPT 0 one time for each new clip. It makes the cut-out of the person and the word timings. Every effect needs it.
3.  Paste one effect prompt. Change the yellow parts.
4.  It shows you every word and number before it renders. You say yes. Then it renders.

## **Rules that are inside every prompt**

  - The sound of the clip is never changed unless you ask.
  - Only numbers you type. No made-up numbers.
  - Nothing covers the face. Nothing sits in the bottom 20% of the screen (Instagram covers it).
  - Elevate videos: no client business name and no client phone number on screen.

## **PROMPT 0 — Set up the clip (once per clip)**

Set up this clip for motion graphics. Clip: \[FULL PATH TO THE CLIP\]. Make a folder next to it called fx-\[clip name\] and work only there. Never change or delete the original clip.

1\. Check the clip with ffprobe. Tell me size, frames per second and length. If it is not 1080x1920 at 30 fps, make a 1080x1920, 30 fps copy and use the copy.

2\. Make a word-by-word transcript with start and end times (Whisper with word timestamps). Save words.json. Show me the transcript as plain text.

3\. Make a cut-out of the person for every frame (a matte). Use what is already installed. If nothing is, install one tool: Robust Video Matting, or MediaPipe selfie segmentation if that fails. Save it as matte.mov with alpha, or as a PNG sequence.

4\. Track the head on every frame: top of head, center of face, shoulder line. Save head.json.

5\. Make a Remotion project in the folder with three layers: BACK = the clip, MIDDLE = graphics, FRONT = the cut-out person. Fonts: one heavy sans (Anton or Bebas Neue) and one clean sans (Inter).

6\. Render a 3-second test with a red box in the MIDDLE layer so I can see it sits behind the person and in front of the wall. Open it.

Rules for this clip from now on: keep the original sound untouched. Never cover the face. Keep words inside the middle 80% of the width, out of the bottom 20% and out of the top 10%. Use only numbers and names I type. Before every render, show me a list of every word and number that will be on screen and wait for my yes. Tell me how long each render took.

## **PROMPT 1 — Big word behind the head**

Effect: big word behind my head. Clip folder: fx-\[clip name\]. Word: \[EMPTY CALENDAR?\]. Show it from \[the moment I say "calendar"\] for \[2.5\] seconds.

The word sits in the MIDDLE layer, so my head covers part of it. Heavy sans, all caps, white, as wide as the frame allows, centered just above my shoulders so the top half shows above my head. It rises from behind my shoulders in 8 frames, holds, then drops back in 6 frames. Add a soft dark shadow so it reads on a light wall. If the word is longer than 9 letters, split it on two lines. Show me one still frame first. After my yes, render the whole clip with the original sound.

## **PROMPT 2 — Captions, word by word**

Effect: word-by-word captions. Clip folder: fx-\[clip name\]. Use words.json. Show 2 to 3 words at a time, all caps, heavy sans, white with a thin black outline, centered, 62% down the frame. The word being said turns yellow (\#FFC400). Make these words bigger: \[3 to 5 words, or write: you pick the numbers and the offer words\]. No emojis. No word may cover my mouth: if my face is low in the frame, move the captions down to 70%. Spell these right: \[names and brand words\]. Show me the caption text line by line first. After my yes, render.

## **PROMPT 3 — Punch-in on the key words**

Effect: punch-in zooms. Clip folder: fx-\[clip name\]. On each of these words: \[2 to 4 words\], zoom in to 112% over 4 frames, centered on my face (use head.json), hold until the end of that sentence, then cut back to 100%. Never more than one punch-in every 3 seconds. Keep my whole head in the frame. Add a soft whoosh under each zoom at low volume only if a sound pack is in the folder. If not, no sound. Show me the list of zoom times first. After my yes, render.

## **PROMPT 4 — Glass card with a number that counts up**

Effect: glass card with a number that counts up. Clip folder: fx-\[clip name\]. Number: \[30\]. Label under it: \[PAID JOBS IN 45 DAYS\]. Small line on top: \[ONE SHOP WE WORK WITH\]. Show it from \[when I say the number\] for \[3\] seconds.

A frosted-glass card with rounded corners, in the MIDDLE layer, beside my head on the side with more empty wall, so my shoulder overlaps its edge. The number counts from 0 to the final number in 20 frames, then holds. The card slides in over 10 frames and out over 8. Use ONLY the number and words above. If I gave no number, stop and ask me. Show me a still first. After my yes, render.

## **PROMPT 5 — Checklist that ticks as you talk**

Effect: checklist that ticks as I talk. Clip folder: fx-\[clip name\]. Items: \[1. Lead comes in\] \[2. Text goes out right away\] \[3. Booked on the calendar\]. Find in words.json the moment I say each one. If you can't find one, ask me. A clean white card in the MIDDLE layer on the emptier side of the frame. Each line shows up grey, then gets a green tick and turns black at its moment, with a small pop. All lines stay until 1 second after the last tick. Show me the times you matched first. After my yes, render.

## **PROMPT 6 — Price receipt that prints**

Effect: price receipt that prints. Clip folder: fx-\[clip name\]. Header: \[WHAT FLOORS COST · LABOR\]. Lines: \[LVP install ... 2–2.50 / sq ft\] \[Hardwood ... 3.75–4.50 / sq ft\] \[Tile ... 12–15 / sq ft\]. Footer: \[MATERIALS EXTRA · FREE IN-HOME ESTIMATE\].

A white paper receipt in a mono font prints down from the top of the frame on the emptier side, one line every 10 frames, with a tiny shake as each line lands. It stays until \[the end of the price part\], then slides up and out. In front of the wall, behind me. Use ONLY the lines above, character for character. Show me a still first. After my yes, render.

## **PROMPT 7 — Old way vs new way (two cards)**

Effect: old way and new way cards. Clip folder: fx-\[clip name\]. Left card title: \[OLD WAY\], lines: \[line 1\] \[line 2\]. Right card title: \[NEW WAY\], lines: \[line 1\] \[line 2\]. Show the left card when I say \[words\] and the right card when I say \[words\]. Left card a little grey with a red X in the corner. Right card white with a green tick. Each one sits over a shoulder in the MIDDLE layer, tilted 3 degrees. Both leave together 1 second after I finish. Words exactly as typed. Show me a still first. After my yes, render.

## **PROMPT 8 — Stamp**

Effect: stamp. Clip folder: fx-\[clip name\]. Text: \[FREE ESTIMATE\]. Moment: \[when I say "free"\]. A red ink stamp, turned a few degrees, slams onto the upper corner with more empty wall. In front of everything, never over my face. It scales from 160% to 100% in 3 frames, the frame shakes for 4 frames, and it has a little ink texture. It stays 1.5 seconds and fades in 6 frames. Show me a still first. After my yes, render.

## **PROMPT 9 — Name tag on a freeze frame (first second)**

Effect: name tag on a freeze frame. Clip folder: fx-\[clip name\]. Name: \[ALEX\]. Line under it: \[Elevate Marketing\]. At the first clear frame where I look at the camera, freeze for 20 frames, cut me out with a thick white outline like a sticker, darken the background 40%, and slide a name tag in next to my shoulder. Then unfreeze and carry on. The voice must stay in sync: if the freeze would push the sound out of sync, put the freeze before I start talking. Show me a still first. After my yes, render.

## **PROMPT 10 — End card**

Effect: end card. Clip folder: fx-\[clip name\]. Logo file: \[path to the logo\]. Line 1: \[FREE IN-HOME ESTIMATE\]. Line 2: \[TAP BELOW\]. For the last \[2\] seconds: blur and darken the video 60%, logo centered 35% down the frame, line 1 big under it, line 2 in a yellow pill under that with a small arrow that bobs. No phone number unless I type one. Show me a still first. After my yes, render.

## **PROMPT 11 — The whole reel in one go**

Build the whole reel in one pass. Clip folder: fx-\[clip name\].

1\. Hook, first 2.5 seconds: big word behind my head: \[EMPTY CALENDAR?\].

2\. Captions word by word for the whole clip. Make \[the numbers and the offer words\] bigger.

3\. Punch-in on \[2 to 3 words\].

4\. One glass card: number \[\_\_\], label \[\_\_\], when I say it.

5\. End card for the last 2 seconds: \[line 1\] / \[line 2\], logo \[path\].

Never two effects on screen at the same moment, except captions. Keep the original voice. If a music file is in the folder, put it under the voice at a low level and set the final loudness to -14 LUFS. Show me the full list of on-screen words and numbers with their times. After my yes, render 1080x1920, 30 fps, H.264, and save it as \[clip name\]-final.mp4.

## **PROMPT 12 — Fix it (when a render looks wrong)**

Look at the last render. Pull one frame every second and look at each one yourself. Tell me every frame where: a word covers my face or mouth, a word is cut off at the edge, the cut-out has holes or a halo around my hair, a graphic sits in the bottom 20%, or a caption is spelled wrong. Fix only those things and render again. Do not change anything I did not list.

## **Where to use it first**

Tue Dec 1, on the 3 face hooks you are filming. PROMPT 0, then PROMPT 1 with the word EMPTY CALENDAR?. That is one clip and one effect. If it looks good, try PROMPT 11.

## **The free packs (if you want all 45 effects)**

  - 45 effects in one skill (free, MIT): https://github.com/inspiriflow/awesome-motion-graphics
  - 35 caption styles, runs on the Mac: https://github.com/0xpratzyy/subtle
  - Motion video director skill: https://github.com/mattypark/Motion-graphics-skill
  - 5 one-line effects: https://itsjackgpt.com/guides/claude-video-effects-skill/

**You install these yourself.** Claude does not put other people's code on your Mac. Read the SKILL.md file before you install one: a skill can run commands on your computer. Their prompts are their own words, so they are not copied here. The prompts above are ours and do the same jobs.
