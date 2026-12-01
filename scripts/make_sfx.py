#!/usr/bin/env python3
"""Synthesize the small set of motion-graphics sound effects the depth-ui style uses, so an edit has sound even where the
creator's own sound pack isn't present (it lives on the editing machine, not in git). Swap any cue for a sound-pack file
when it's there; the cue roles are the same.

    python3 scripts/make_sfx.py            # writes public/sfx/*.wav (48 kHz mono)

Each file's hit/peak position is printed (ms): fire the cue that much early so the peak lands on the frame.
  whoosh-in   noise sweeping up, peaks at the end (word/card flies IN)
  whoosh-out  noise sweeping down, peaks at the start (word/card flies OUT)
  hit         low thump with a click (headline lands / slam)
  tick        short bright blip (a calendar slot flips)
  shimmer     soft bright chord swell (the story turns: glow goes gold)
"""
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, sosfilt_zi

SR = 48000
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
rng = np.random.default_rng(7)


def pink(n):
    # Voss-ish pink noise: white noise through a gentle 1/f filter
    w = rng.standard_normal(n)
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1, -2.494956002, 2.017265875, -0.522189400]
    from scipy.signal import lfilter
    return lfilter(b, a, w)


def swept_band(x, f0, f1, q=1.4, block=256):
    """Band-pass x with a centre frequency gliding log-wise from f0 to f1."""
    out = np.zeros_like(x)
    n = len(x)
    zi = None
    for s in range(0, n, block):
        t = s / max(1, n - 1)
        fc = f0 * (f1 / f0) ** t
        bw = fc / q
        lo, hi = max(30, fc - bw / 2), min(SR / 2 - 100, fc + bw / 2)
        sos = butter(2, [lo, hi], btype="band", fs=SR, output="sos")
        if zi is None:
            zi = sosfilt_zi(sos) * 0
        out[s:s + block], zi = sosfilt(sos, x[s:s + block], zi=zi)
    return out


def norm(x, peak_db):
    return x / (np.max(np.abs(x)) + 1e-9) * 10 ** (peak_db / 20)


def whoosh(rising=True, dur=0.42):
    n = int(SR * dur)
    t = np.linspace(0, 1, n)
    x = swept_band(pink(n), 350, 4200, q=1.2) if rising else swept_band(pink(n), 4200, 350, q=1.2)
    env = (t / 0.88) ** 2.2 * (t < 0.88) + np.exp(-(t - 0.88) * 40) * (t >= 0.88) if rising else np.exp(-t * 6) * np.minimum(1, t / 0.05)
    return norm(x * env, -6)


def hit(dur=0.55):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = 45 + 80 * np.exp(-t * 18)  # pitch drop 125 -> 45 Hz
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    click = pink(n) * np.exp(-t * 400)
    click = sosfilt(butter(2, 3500, fs=SR, output="sos"), click)
    return norm(body + 0.35 * click / (np.max(np.abs(click)) + 1e-9), -3)


def tick(dur=0.05):
    n = int(SR * dur)
    t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 1900 * t) + 0.4 * np.sin(2 * np.pi * 3300 * t)) * np.exp(-t * 110)
    return norm(x, -10)


def shimmer(dur=1.4):
    n = int(SR * dur)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t * (1 + 0.002 * np.sin(2 * np.pi * 5 * t))) for f in (880, 1108.7, 1318.5, 1760))
    env = np.minimum(1, t / 0.18) * np.exp(-np.maximum(0, t - 0.18) * 2.6)
    return norm(x * env, -12)


def main():
    os.makedirs(OUT, exist_ok=True)
    sounds = {"whoosh-in": whoosh(True), "whoosh-out": whoosh(False), "hit": hit(), "tick": tick(), "shimmer": shimmer()}
    for name, x in sounds.items():
        fade = int(SR * 0.004)
        x[-fade:] *= np.linspace(1, 0, fade)
        wavfile.write(os.path.join(OUT, f"{name}.wav"), SR, (x * 32767).astype(np.int16))
        print(f"{name:11s} {len(x) / SR * 1000:5.0f} ms, peak at {np.argmax(np.abs(x)) / SR * 1000:4.0f} ms")


if __name__ == "__main__":
    main()
