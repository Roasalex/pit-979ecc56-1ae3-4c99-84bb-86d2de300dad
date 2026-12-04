# Four outside tools the creator sent (2026-12-04): what we took, what we didn't

The creator asked to "download and learn" four GitHub projects. Each was read in full before anything was used (none
was run here). The creator also wants them installed on his Mac; `docs/mac-tools-install.md` has those steps and the
cautions. This file is what *this* editor takes from them.

| Tool | Licence | What it is | Here |
|---|---|---|---|
| kurbaitaev/ghost-editor | MIT | A whole Mac reel editor as one skill (HyperFrames, openai-whisper, Gemini) | **Ideas + code to port** (take selection), not installed |
| Barty-Bart/motion-graphics `skills/sound-effects` | MIT, sounds CC0 | SFX placement method + 109 CC0 sounds | **Sounds copied** to `public/sfx-cc0/`; rules below |
| m4bwav/sfxwright | MIT | Game/film SFX maker with audio checks (published 2026-12-04, one commit) | **Check ideas** below, not installed |
| m-bain/whisperX | BSD-2 | Whisper + wav2vec2 forced alignment for exact word times | **Planned "precise timing" step**, not installed (see why) |

## 1. Sound effects (from motion-graphics/sound-effects; rules adapted to our Remotion mix)

Library: `public/sfx-cc0/` (kept in git): `kit/` = one default per category (whoosh, click, pop, riser, impact, tick),
plus alternatives in `whoosh/ transition/ riser/ impact/ pop/ click/ tick/ ui-blip/ ding/ glitch/ typing/ ambience/`.
All 109 files are CC0 1.0 (Kenney + Freesound, sources in `manifest.json` / `LICENSES.md`): no credit needed in ads.
**The creator's own `public/sound pack/` always wins**; use `sfx-cc0` only for a cue he has no sound for.
The manifest's 40 `runtime` Mixkit entries are web links, not files: we don't use them.

Cue → sound and timing:
- Text or card **slides in**: whoosh, starting **2 frames before** the motion.
- **Big reveal** (number lands, stamp, logo locks): impact on the exact frame.
- **Build-up** into a reveal: riser that **ends on** the impact frame (place by its end, not its start).
- **Small UI moves** (tick, check, chip pops, calendar cell flips): tick / pop / ui-blip, quiet (-6 to -10 dB under the
  whooshes).
- Typing on screen: typing loop only while text types.
- Never synthesize beeps in code. Never more than one SFX per ~0.5 s unless it's a deliberate run (ticks on a list).
- Creators cut about a third of any SFX plan: list the cues with times and let him prune before rendering.

Mix (our numbers, not the skill's): voice stays as recorded; music 15-18 dB under the voice; SFX peak 6-10 dB under the
voice. **Never replace the video's audio track** (the source script `sound_pass.py` maps only SFX+music and drops the
voice: we do not use it). Check on the exported mp4: integrated -16 LUFS ±1, true peak ≤ -1 dBTP, and a mono downmix
(`-ac 1`) still has the voice and SFX (no phase cancel). Hand the creator ~5 timestamps to check with headphones, and
write `CREDITS.txt` next to the render if any credited sound or music was used.

Music beats (if a track is used): find beats with librosa, then check the grid against kick energy below 120 Hz; if the
grid sits on the off-beat, shift it half a beat. Land cuts on beats by moving where the music starts, not the cuts.

## 2. Audio checks (ideas from sfxwright, to add to scripts/verify-audio.py)

sfxwright flags things our loudness check doesn't: **clipping** (4+ equal samples at the peak), **no headroom**, **DC
offset**, **clicks at cut points** (sample jump at a splice vs its neighbours: check at every `joinFrames` cut),
**mono-sum loss**, and an **audio-onset vs cue lag** per SFX (median ms late/early). Its own `avsync` (motion events
from frames) is uncalibrated and false-fires on jump cuts, so we compare onsets against our own cue list instead.
Not installed: one-day-old project, its SKILL.md runs a self-refreshing web research routine and it silently executes a
sister plugin's script if one exists. If ported, keep the MIT header.

## 3. Retakes and best-take picking (from ghost-editor, MIT; port planned)

Today we spot retakes by reading the transcript. ghost-editor does it properly; the pieces worth porting to `scripts/`:
- `takes.py`: given the script, Smith-Waterman alignment with fuzzy word match finds **every attempt at each
  sentence**, scoring coverage, extra words (stumbles, fillers), missing words and longest gap; picks the best take.
  numpy + stdlib only; feed it our `.words.json`.
- `vad_pauses.py`: Silero VAD (ONNX mode, no torch) for speech islands: robust to room noise and won't eat quiet words
  the way our dB floor did on the AI voice-overs.
- `islands_tx.py` idea: transcribe each speech island separately (whole-file Whisper merges a restart into one clean
  sentence and hides it). `subcheck.py`: re-transcribe each kept piece split at its silences to catch hidden restarts.
- Optional: `facescan.py` blink/look-away flags so cuts avoid blinks; `voice_smooth.py` 35 ms equal-power crossfades
  with level match at each join.
Skip: everything Gemini (uploads the whole recording to Google), the HF `trust_remote_code` matte, scrapers, the
Photos-library footage scan, HyperFrames recipes.

## 4. Exact word timing (WhisperX; not installed here, why, and the plan)

Our whisper.cpp DTW word times can drift 100-300 ms; wav2vec2 forced alignment is typically within 20-50 ms (published
figures, not measured on our takes). That would tighten caption pops, cue hits and mouth flaps.
Why not installed in this cloud workspace: PyPI's Linux torch is the CUDA build (~4-5 GB), the CPU wheels and the
default English alignment model live on download.pytorch.org (blocked here), NLTK data comes from GitHub raw.
Plan: keep whisper.cpp for the text; add an optional align step that re-times our existing `words.json` with
`facebook/wav2vec2-base-960h` (Hugging Face, allowed) — via `whisperx.align` if disk allows, or a ~200-line numpy port
of its CTC aligner on onnxruntime. Words must stay identical (so the raw-vs-cut word diff still holds). A/B on one take
before switching. Numbers/symbols ("$3k") get interpolated times either way.
