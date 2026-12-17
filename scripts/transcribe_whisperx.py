#!/usr/bin/env python3
"""Word-level transcript of a take with WhisperX (forced alignment), English or Spanish.

    ~/.venvs/whisperx/bin/python scripts/transcribe_whisperx.py public/recordings/name.mp4 --lang en
    ~/.venvs/whisperx/bin/python scripts/transcribe_whisperx.py public/recordings/name.mp4 --lang es

Writes the same shape as scripts/transcribe.mjs (whisper.cpp): [{ "text", "startMs", "endMs" }],
default path <input without extension>.words.json. Reads the input only; never writes next to it
unless that is the output path you asked for.

CPU only (device cpu, compute_type int8). Alignment models are pinned to Hugging Face checkpoints so
every machine runs the same ones (WhisperX's own defaults come from download.pytorch.org):
  en: facebook/wav2vec2-base-960h  (same checkpoint as WhisperX's default WAV2VEC2_ASR_BASE_960H)
  es: jonatasgrosman/wav2vec2-large-xlsr-53-spanish
Words the aligner can't place (bare numbers like "2026", symbols) get the neighbouring words' gap,
and are listed on stderr so you can check them.
"""
import argparse
import json
import os
import sys
import time

ALIGN_MODELS = {
    "en": "facebook/wav2vec2-base-960h",
    "es": "jonatasgrosman/wav2vec2-large-xlsr-53-spanish",
}


def main():
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    p.add_argument("input")
    p.add_argument("out", nargs="?")
    p.add_argument("--lang", choices=sorted(ALIGN_MODELS), required=True)
    p.add_argument("--model", default="small", help="Whisper model: tiny, base, small (default), medium, large-v3")
    p.add_argument("--align-model", help="Override the pinned alignment model (Hugging Face id)")
    p.add_argument("--batch-size", type=int, default=8)
    a = p.parse_args()
    out = a.out or os.path.splitext(a.input)[0] + ".words.json"
    if os.path.abspath(out) == os.path.abspath(a.input):
        sys.exit("Refusing to overwrite the input file.")

    os.environ.setdefault("PYANNOTE_METRICS_ENABLED", "false")  # no telemetry (kit rule)
    import whisperx  # slow import; after arg parsing so --help is instant

    t0 = time.time()
    audio = whisperx.load_audio(a.input)  # ffmpeg -> 16 kHz mono; the input file is only read

    model = whisperx.load_model(a.model, "cpu", compute_type="int8", language=a.lang)
    result = model.transcribe(audio, batch_size=a.batch_size, language=a.lang)
    t_asr = time.time()

    align_model, meta = whisperx.load_align_model(a.lang, "cpu", model_name=a.align_model or ALIGN_MODELS[a.lang])
    aligned = whisperx.align(result["segments"], align_model, meta, audio, "cpu", return_char_alignments=False)
    t_align = time.time()

    raw = [w for s in aligned["segments"] for w in s.get("words", []) if w.get("word", "").strip()]
    # Fill words the aligner couldn't time (no start/end) from their neighbours.
    unplaced = []
    for i, w in enumerate(raw):
        if "start" in w and "end" in w:
            continue
        unplaced.append(w["word"])
        prev_end = next((raw[j]["end"] for j in range(i - 1, -1, -1) if "end" in raw[j]), 0.0)
        next_start = next((raw[j]["start"] for j in range(i + 1, len(raw)) if "start" in raw[j]), prev_end + 0.3)
        w["start"], w["end"] = prev_end, max(next_start, prev_end + 0.001)

    words = []
    for w in raw:
        text = w["word"].strip()
        start, end = round(w["start"] * 1000), round(w["end"] * 1000)
        words.append({"text": text, "startMs": start, "endMs": max(end, start + 1)})

    with open(out, "w") as f:
        json.dump(words, f, indent=1, ensure_ascii=False)
    total = time.time() - t0
    print(f"{len(words)} words -> {out}  (transcribe {t_asr - t0:.1f}s, align {t_align - t_asr:.1f}s, total {total:.1f}s)")
    if unplaced:
        print(f"Not aligned, timed from neighbours: {', '.join(unplaced)}", file=sys.stderr)


if __name__ == "__main__":
    main()
