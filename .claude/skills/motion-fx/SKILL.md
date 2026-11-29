---
name: motion-fx
description: Motion-graphics effects on a talking-head clip, from the creator's prompt doc (prompts/motion-effect-prompts.md) - set up a clip (cut-out matte, head track, word timings), then big word behind the head, word-by-word captions, punch-ins, glass count card, ticking checklist, printing price receipt, old-way/new-way cards, ink stamp, freeze-frame name tag, end card, the whole reel in one pass, and the fix-it pass. Use whenever the creator pastes one of those prompts, asks for any of these effects by name, or drops a face-to-camera clip and asks for "effects", "the motion prompts" or a reel "like the prompt doc".
---

# Motion effects on a talking-head clip

The creator's own prompts are in `prompts/motion-effect-prompts.md` (PROMPT 0-12). Read the one he pasted, then do it
with the pieces below. His wording wins over this file; this file says how to do it here.

## Rules in every prompt (never skip)

1. **Approval list before every render.** Before any render (still or video), show every word and number that will be on
   screen, with its time (`0:02.4 - 0:05.0  GLASS CARD: "ONE SHOP WE WORK WITH" / 30 / "PAID JOBS IN 45 DAYS"`), and wait
   for his yes. Stills first where the prompt says "show me a still first".
2. **Only his words and numbers.** Every on-screen word comes from his prompt or what he says in the clip. No number he
   didn't type. If a prompt needs a number he didn't give, stop and ask.
3. **No client business name and no client phone number** on screen, ever, even if they're said in the clip.
4. **Safe zone:** words inside the middle 80% of the width, out of the top 10% and the bottom 20% (Instagram covers it):
   `SAFE` in `src/shared/fx`. Nothing covers the face.
5. **Sound untouched.** The clip's audio plays as recorded (`FxLayers` does this; a freeze keeps it in sync). Music only
   if he puts a file in the folder, under the voice, final loudness -14 LUFS (PROMPT 11).
6. **Never change or delete the original clip.** Everything goes in `public/recordings/fx-<name>/`.
7. **Say how long each render took.**
8. Effects never overlap each other (captions excepted), and captions yield to the hook word if they'd collide.

## PROMPT 0: set up the clip (once per clip)

```bash
python3 scripts/fx_prepare.py "public/recordings/<clip>.mov" --name <name>
```

It probes the clip and makes a 1080x1920 @ 30 fps copy if needed (HDR tone-mapped, original untouched), transcribes
word by word (whisper.cpp), cuts the person out on every frame (MODNet, `bin/models/modnet.onnx`, from Hugging Face) as
`matte.webm` with alpha, tracks the head (`head.json`: top of head, face centre, shoulder line) and prints the
transcript. About 10 s of work per second of clip on this machine. Then render the layer test (PROMPT 0 step 6):

```bash
npx remotion render src/index.ts FxTest out/fx-<name>-test.mp4 --props='{"name":"<name>"}'
```

Look at it: the red box must sit behind the person and in front of the wall. Check the cut-out for holes or a halo at
the hair (PROMPT 12 lists those as faults). If the matte is bad, say so before building effects on it.

The doc says "Robust Video Matting or MediaPipe". Here MediaPipe can't fetch its models (Google storage is blocked) and
RVM needs a 2 GB torch install, so we use MODNet (Apache-2.0, 25 MB), which does the same job. Say so if he asks.

## The effects (src/shared/fx, compositions in src/fx-demo/FxReel.tsx)

| Prompt | Effect | How |
|---|---|---|
| 1 | Big word behind the head | `FxEffect` `effect:"bigword"`, `text`, `at`, `seconds`. `BigWordBehind`: MIDDLE layer, top half clears the head, over 9 letters splits in two lines |
| 2 | Word-by-word captions | `effect:"captions"`, `big`, `fix` (spellings), `captionsY`. Omit `captionsY` and `captionY()` picks 62% / 70% / above the head from the head track |
| 3 | Punch-in zooms | `effect:"punch"`, `punch: [words]`. `planPunches`: 112% over 4 frames on the face, hold to the sentence end, one per 3 s at most |
| 4 | Glass card, count-up | `effect:"card"`, `card: {to, label, kicker, prefix, suffix}`, `at`, `seconds`. Emptier side from `head.json` |
| 5 | Ticking checklist | `effect:"checklist"`, `items: [{text, at}]` (each `at` a phrase he says) |
| 6 | Price receipt | `effect:"receipt"`, `receipt: {header, lines ["name ... price"], footer, until}` (lines character for character) |
| 7 | Old way vs new way | `effect:"oldnew"`, `oldnew: {left, right, until}` |
| 8 | Stamp | `effect:"stamp"`, `text`, `at`: 160%→100% in 3 frames, 4-frame frame shake, ink texture, 1.5 s |
| 9 | Freeze-frame name tag | `effect:"nametag"`, `nametag: {name, line, freezeAt?}`: 20-frame freeze before he speaks, sticker outline, background -40%; sound waits so sync holds |
| 10 | End card | `effect:"endcard"`, `end: {line1, line2, logo?, seconds}`: video blurred and darkened 60%, logo 35% down, yellow pill with bobbing arrow |
| 11 | Whole reel | `FxReel` with `hook`, `bigWords`, `punch`, `card`, `end` (see its props) |
| 12 | Fix it | pull one frame per second of the last render (`ffmpeg -vf fps=1`), look at each, list faults, fix only those |

Moments: `at: {phrase: "when I say this"}` (looked up in `words.json`; a phrase that isn't there throws, so ask him),
or `at: {frame: N}`.

Render one effect: `npx remotion render src/index.ts FxEffect out/<name>-<effect>.mp4 --props='<json>'`.
Stills for approval: put jobs in a JSON file and `node scripts/fx_stills.mjs jobs.json out/stills 0.5`
(`[{id, props, frame, label}]`; negative `frame` counts from the end).

## Fonts and colours

Heavy sans = Anton (`HEAVY`), clean sans = Inter (`CLEAN`), receipt = JetBrains Mono (`MONO`), all self-hosted.
Active caption word yellow `#FFC400`; ticks green; stamp and X red. These are the doc's colours for clip effects; the
system-map videos keep their own palette (prompts/system-map-flowchart.md).

## After the render

Check it the way the other videos are checked: ffprobe (1080x1920, 30 fps), freezedetect, and the audio against the
clip (`np.corrcoef` of the decoded PCM should be ~1.0 with 0 offset: proof the sound is untouched). Then PROMPT 12's
list on one frame per second before sending.
