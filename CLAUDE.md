# AI Video Editor

Vertical short-form reels (1080x1920 @ 30fps) built in code with Remotion, ffmpeg, whisper.cpp and
(for a few special looks) HyperFrames. **The workflow lives in the `remotion-reel` skill**
(`.claude/skills/remotion-reel/SKILL.md`): follow it for every edit. This file only adds what's specific
to this project.

## Layout

| Path | What |
|---|---|
| `public/recordings/` | Talking-head takes as filmed, plus the cut take (`<name>.mp4`), `<name>.cuts.json` and `<name>.words.json` |
| `public/screen-recordings/` | Screen captures (always muted in the edit) |
| `public/images/` | Stills, screenshots, logos |
| `public/sound pack/`, `public/music pack/` | The creator's sound effects and music. Use the original files; trim and level in code |
| `public/sfx-cc0/` | 109 CC0 sound effects (kept in git; sources in its `manifest.json`). Only for cues the creator's own pack doesn't cover. Rules: skill `references/third-party-tools.md` |
| `brand/<brand>/BRAND.md` + `theme.tsx` | The creator's own brand sheet(s) (Elevate first). Where the skill says `brand/BRAND.md`, use this. None yet: offer to set one up before the first edit (skill: `references/brand-sheet.md`) |
| `styles/<style>/STYLE.md` + `theme.tsx` | **Editing styles the creator wants copied**, measured from reels they like (not their brand). Borrow pacing, caption treatment, layouts and motifs; recolour in the creator's brand; never reuse the other creator's name, logo, tagline or CTA |
| `src/style-samples/` | Sample-frame compositions (`StyleSamples-<Style>`, `RoadmapSample`) |
| `src/shared/` | Reusable graphics ported from web components (e.g. `AnimatedRoadmap.tsx`); see the `lovable-component` skill for how to port one |
| `prompts/` | **The creator's prompt library. Read it before planning any ad or video**, and save every new prompt they share there (see `prompts/README.md`) |
| `src/<video>/` | One folder + one composition per video, registered in `src/Root.tsx` |
| `hyperframes/` | One HyperFrames project per asset (skill: `references/hyperframes-hybrid.md`) |
| `out/` | Finished mp4s and storyboard pages only |
| `bin/whisper.cpp/` | Built whisper.cpp with `models/ggml-base.en.bin` and `models/ggml-small.bin` |

## Step 0: cut the dead air (before the skill's ingest)

The skill assumes a take that's already cut. Ours aren't: the creator films with pauses and retakes and
expects every gap longer than 0.1s gone. So before the skill's step 1:

```bash
python3 scripts/cut_silences.py public/recordings/<take1> [<take2> ...] --name <video> --dry-run   # report first
python3 scripts/cut_silences.py public/recordings/<take1> [<take2> ...] --name <video>
node scripts/transcribe.mjs public/recordings/<video>.mp4
```

- This also does the skill's ingest: H.264, 30fps, iPhone HDR tone-mapped to SDR, resolution kept
  (4K stays 4K so punch-ins stay sharp). Several takes are joined in the order given.
- `--min-silence 0.1` is the default. If the result feels breathless or clips word endings, raise
  `--pad` (0.08) or `--min-silence` (0.2) and say so; if it leaves pauses in, the room is noisy: try `--noise -30dB`.
- **AI voice-overs** (the creator's voice clone, `hf_*.mp3`): only trim pauses over 0.4s (`--min-silence 0.4 --pad 0.12`)
  and use `--noise=-45dB`: the default -35dB floor treats quiet words ("you", "lead") as silence and cuts them. After
  every cut, transcribe the raw file and the cut and diff the words; they must match before anything is anchored.
- `<video>.cuts.json` → `joinFrames` lists every jump cut on the new timeline. Use them as the take's
  cuts in the skill's step 3 (scene detection misses jump cuts on the same framing), and punch in on them.
- Retakes: read the transcript for repeated sentences or false starts, tell the creator which ones you'd
  remove, and cut them out of the cut take with ffmpeg before anchoring anything to words.
  Removing anything after transcription means re-transcribing (the skill: never re-transcribe an
  unchanged file; this file *has* changed).

## Word timings: WhisperX first, whisper.cpp as fallback

Use WhisperX (forced alignment, tighter word edges) for the words.json of any take with captions, and always for
Spanish. It writes the same `[{ text, startMs, endMs }]` file as `scripts/transcribe.mjs`, so nothing downstream changes.
It lives in its own venv, `~/.venvs/whisperx` (Python 3.10–3.13, CPU, int8). Pass the language explicitly:

```bash
~/.venvs/whisperx/bin/python scripts/transcribe_whisperx.py public/recordings/<video>.mp4 --lang en
~/.venvs/whisperx/bin/python scripts/transcribe_whisperx.py public/recordings/<video>.mp4 --lang es
```

- Alignment models are pinned to Hugging Face (`facebook/wav2vec2-base-960h`, `jonatasgrosman/wav2vec2-large-xlsr-53-spanish`).
  Words it can't align (bare numbers, symbols) are timed from their neighbours and listed on stderr: check those.
- In a cloud session the venv isn't there and the Xet host is blocked: install with `pip install whisperx` into the same
  path, set `HF_HUB_DISABLE_XET=1`, and put NLTK's `punkt_tab` in `~/nltk_data/tokenizers/`. If that isn't possible,
  or WhisperX fails, fall back to whisper.cpp (`node scripts/transcribe.mjs`; for Spanish prefix it with
  `WHISPER_LANG=es WHISPER_MODEL=bin/whisper.cpp/models/ggml-small.bin`).
- On the creator's Mac (installed Dec 17, Python 3.12 via `~/.local/bin/uv`): the venv is `~/.venvs/whisperx` and a copy
  of the wrapper is `~/.venvs/whisperx/transcribe_whisperx.py` (it also prints a word/start/end table). Tested on a 10s
  English ad and a 28s Spanish ad. Write test output to `/tmp`, never next to the creator's files.
  The `libtorchcodec` / `libavutil.56.dylib` "no such file" traceback it prints first is a harmless warning (audio goes
  through ffmpeg instead); success is the `N words -> …` line. Don't switch tools or reinstall over it.
- WhisperX only hears speech. To *see* a video, extract frames with ffmpeg; downloading other people's reels needs a
  separate tool that isn't installed.
- Same rule as whisper.cpp: never re-run on an unchanged file once beats are anchored to its words.

## Finished edits go to the client's Google Drive

Every finished edit gets uploaded to its client's folder, without being asked:
Google Drive › **Clients Elevate (Content+documents)** › `<business name>` › **02 Edited Videos** › a new batch folder
named `Mon DD — what it is` (no year, e.g. `Dec 17 — Don Ritchie ads V1–V8`).

- Follow that Drive folder's "READ ME — how every client folder is organized": raw footage goes in `01 Raw Content`,
  edits in `02`, picture ads in `03`; never mix raw and edited, never rename camera files (`IMG_`, `VID_`).
- Find the client folder by business name. If there's no clear match (or two), ask; don't create a new client folder.
- After uploading, list the folder to confirm every file arrived, and give the creator the link. If an upload fails
  (file too big for the connector), say so and give the link so they can drag it in through drive.google.com.
- Delete local copies only after they're confirmed in Drive and the creator says to. Don't copy large files into the
  Google Drive folder in Finder: the Mac keeps local copies there and the disk fills up.

## Motion effects on a face-to-camera clip

The creator's effect prompts (`prompts/motion-effect-prompts.md`, PROMPT 0-12) run through the `motion-fx` skill
(`.claude/skills/motion-fx/SKILL.md`): `scripts/fx_prepare.py` sets the clip up (cut-out, head track, words), effects are
in `src/shared/fx/`. For those edits their rules apply on top of the ones below: show every on-screen word and number
and wait for a yes before each render, nothing in the bottom 20% or top 10%, say how long each render took.

## Rules

- A brand sheet marked **draft** isn't approved: show its sample frames and get a yes before using it in an edit.
- The skill says never borrow another creator's look. Here the creator *asked* for the styles in `styles/`: copy
  their editing patterns, but the identity (colours, logo, name, CTA) is always the creator's own.

- Never modify or delete the creator's original takes or audio files.
- Graphics only state what's said in the video or written in the brand sheet. No invented stats or claims.
- Storyboard review before the final render unless the creator says to skip it (skill: `references/storyboard.md`).
- Tools: `bin/whisper.cpp/build/bin/whisper-cli`; HyperFrames is pinned in `package.json`, so `npx hyperframes`
  runs the local copy. Telemetry stays off and never run `hyperframes feedback` or `publish`.
