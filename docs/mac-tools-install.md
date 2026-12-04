# Installing the four tools on the Mac

Paste each step into Claude Code **on the Mac** (or run the commands in Terminal), one at a time, and stop if a step
fails. Reviewed 2026-12-04: no malware or install hooks found in any of them; the cautions below are the things to know.

## 1. ghost-editor (skip the Gemini key)

```bash
git clone https://github.com/kurbaitaev/ghost-editor ~/.claude/skills/ghost-editor
bash ~/.claude/skills/ghost-editor/scripts/doctor.sh          # each MISS line ends with the command that fixes it; run those
python3 ~/.claude/skills/ghost-editor/scripts/library_restore.py   # ~60 MB: Mixkit SFX/music + Microsoft Fluent emoji
bash ~/.claude/skills/ghost-editor/scripts/doctor.sh          # repeat until "0 missing" ("opt" lines are optional)
```
- Needs Homebrew (brew.sh, asks for your password), then ffmpeg, Node 18+, `pip install openai-whisper numpy opencv-python pillow`.
- Skip step 5 (Gemini) as you asked: without it, its B-roll check is skipped and nothing is sent to Google.
- Its SKILL.md also copies a helper agent file (`templates/agents/reel-helper.md`) into `~/.claude/agents/`.
- **Don't run the optional extras unless you want them:** `setup_matte.sh` downloads and runs code from a Hugging Face
  repo (`trust_remote_code`), each extra is 1-2.4 GB. Its "own footage" feature scans your Photos library.
- Restart Claude Code afterwards so the skill shows up.

## 2. sound-effects (from Barty-Bart/motion-graphics)

```bash
git clone --depth 1 https://github.com/Barty-Bart/motion-graphics /tmp/motion-graphics
mkdir -p ~/.claude/skills && cp -R /tmp/motion-graphics/skills/sound-effects ~/.claude/skills/sound-effects
```
- 109 bundled sounds are CC0 (free for ads, no credit). 40 more are Mixkit links it downloads when chosen.
- **Caution:** its `scripts/sound_pass.py` writes the output with only the sound effects + music and **drops the video's
  own audio (your voice)**. On a voice video, tell Claude to mix the voice back in, or don't use that script.

## 3. sfxwright

```bash
git clone --depth 1 https://github.com/m4bwav/sfxwright /tmp/sfxwright
cp -R /tmp/sfxwright/skills/sfxwright ~/.claude/skills/sfxwright
```
- **Caution:** published on 2026-12-04 by one author (a single commit). Its instructions tell Claude to run a
  self-updating web-research routine when a date has passed (it already has), and it will run a "musicwright" script if
  one is ever installed. Tell Claude to skip the "evergreen refresh". It's mainly for making game/film SFX; the checks
  (clipping, clicks, mono, sync) are the useful part for reels.

## 4. WhisperX (Mac, CPU, int8)

```bash
brew install python@3.12 ffmpeg          # WhisperX needs Python 3.10-3.13
python3.12 -m venv ~/.venvs/whisperx
~/.venvs/whisperx/bin/pip install "whisperx==3.8.6"
```
Run (English, word timings as JSON):
```bash
PYANNOTE_METRICS_ENABLED=0 HF_HUB_DISABLE_TELEMETRY=1 \
~/.venvs/whisperx/bin/whisperx "/path/to/video.mp4" --model small.en --language en \
  --device cpu --compute_type int8 --batch_size 4 -f json -o ~/Desktop/whisperx-out
```
- First run downloads the speech model (~0.5 GB) and the alignment model (~360 MB).
- Skip `--diarize` (speaker labels): it needs a Hugging Face token and accepting model terms.
- Install is roughly 1-2 GB on a Mac (torch).
