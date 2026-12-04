#!/usr/bin/env python3
"""List the CC0 sound library (public/sfx-library) with each file's length and the lead to fire it early by.

    python3 scripts/sfx_index.py                 # every bundled file, grouped by category
    python3 scripts/sfx_index.py whoosh impact   # only these categories
    python3 scripts/sfx_index.py --ts            # print a TypeScript LEAD table (frames @30fps) to paste into a composition

Lead = time from the file's start to its first sample above 12% of the peak (the onset) and to the peak itself.
Use the onset for clicks/pops/impacts, the peak for whooshes and risers (their point is the swell, not the start).
Needs ffmpeg (decodes the OGGs) and numpy.
"""
import json
import os
import subprocess
import sys

import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "sfx-library")
SR = 48000


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    ts = "--ts" in sys.argv
    man = json.load(open(os.path.join(ROOT, "manifest.json")))
    rows = [b for b in man["bundled"] if b.get("bundled") and b.get("file")]
    kit = {k["file"] for k in man.get("default_kit", []) if k.get("file")}
    rows += [{"file": f, "category": f.split("/")[1].split(".")[0]} for f in sorted(kit)]
    if args:
        rows = [r for r in rows if r["category"] in args]
    out = []
    for r in sorted(rows, key=lambda r: (r["category"], r["file"])):
        a = decode(os.path.join(ROOT, r["file"]))
        if not len(a):
            continue
        pk = float(np.max(np.abs(a)))
        onset = int(np.argmax(np.abs(a) > pk * 0.12)) / SR
        peak = int(np.argmax(np.abs(a))) / SR
        out.append((r["category"], r["file"], len(a) / SR, onset, peak))
    if ts:
        print("const LEAD: Record<string, number> = {")
        for cat, f, dur, onset, peak in out:
            lead = peak if cat in ("whoosh", "riser", "transition") else onset
            print(f'  "sfx-library/{f}": {round(lead * 30)},')
        print("};")
        return
    cat0 = None
    for cat, f, dur, onset, peak in out:
        if cat != cat0:
            print(f"\n{cat}")
            cat0 = cat
        print(f"  {f:44s} {dur:5.2f}s  onset {onset * 1000:5.0f} ms  peak {peak * 1000:5.0f} ms ({round(peak * 30)} f)")


if __name__ == "__main__":
    main()
