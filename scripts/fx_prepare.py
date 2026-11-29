#!/usr/bin/env python3
"""PROMPT 0 of prompts/motion-effect-prompts.md: set up a talking-head clip for motion graphics.

usage: python3 scripts/fx_prepare.py <clip> [--name NAME] [--skip-words]

Writes public/recordings/fx-NAME/ (the original clip is never touched):
  clip.mp4    1080x1920 @ 30 fps H.264 copy, original audio stream copied untouched (re-encoded only if it can't be copied)
  words.json  word-by-word transcript [{text,startMs,endMs}] (whisper.cpp via scripts/transcribe.mjs)
  matte.webm  the person cut out on every frame, VP9 with alpha (MODNet portrait matting, bin/models/modnet.onnx)
  head.json   {fps, frames:[{top,cx,cy,shoulderY} | null]} in 1080x1920 px (OpenCV face detector + the matte)
  meta.json   {fps, frames, width, height, seconds}
Prints the probe, the transcript as plain text, and how long each step took.
"""
import argparse, json, os, shutil, subprocess, sys, time
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS = 1080, 1920, 30


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def probe(path):
    out = json.loads(subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", path],
                                    capture_output=True, check=True).stdout)
    v = next(s for s in out["streams"] if s["codec_type"] == "video")
    a = next((s for s in out["streams"] if s["codec_type"] == "audio"), None)
    num, den = (int(x) for x in v["r_frame_rate"].split("/"))
    rot = 0
    for sd in v.get("side_data_list", []):
        rot = int(sd.get("rotation", 0) or 0)
    w, h = int(v["width"]), int(v["height"])
    if abs(rot) in (90, 270):
        w, h = h, w
    return {"width": w, "height": h, "fps": num / den, "seconds": float(out["format"]["duration"]), "audio": a["codec_name"] if a else None,
            "hdr": v.get("color_transfer") in ("arib-std-b67", "smpte2084")}


def step(name):
    t = time.time()
    print(f"\n== {name}", flush=True)
    return lambda: print(f"   ({time.time() - t:.1f}s)", flush=True)


def ingest(src, dst, info):
    # fill 1080x1920 (scale to cover, centre-crop), 30 fps; iPhone HDR tone-mapped to SDR
    vf = "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p," if info["hdr"] else ""
    vf += f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},setsar=1"
    base = ["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", vf, "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p"]
    try:
        run(base + (["-c:a", "copy"] if info["audio"] else ["-an"]) + ["-movflags", "+faststart", dst])
    except subprocess.CalledProcessError:
        run(base + ["-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", dst])  # audio codec mp4 can't hold: re-wrap as AAC


def matte_and_head(clip, out_dir, frames):
    import cv2
    import onnxruntime as ort

    model = os.path.join(ROOT, "bin/models/modnet.onnx")
    if not os.path.exists(model):
        sys.exit(f"missing {model}: run scripts/setup.sh (downloads MODNet from Hugging Face)")
    sess = ort.InferenceSession(model, providers=["CPUExecutionProvider"])
    face = cv2.CascadeClassifier(os.path.join(cv2.data.haarcascades, "haarcascade_frontalface_default.xml"))
    mw, mh = 512, 896  # MODNet works at ~512 on the short side, sides multiple of 32
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", clip, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "30", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4",
                            "-auto-alt-ref", "0", os.path.join(out_dir, "matte.webm")], stdin=subprocess.PIPE)
    prev = None
    heads = []
    last_face = None
    n = 0
    while True:
        buf = dec.stdout.read(W * H * 3)
        if len(buf) < W * H * 3:
            break
        rgb = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        small = cv2.resize(rgb, (mw, mh), interpolation=cv2.INTER_AREA).astype(np.float32)
        x = ((small / 127.5) - 1.0).transpose(2, 0, 1)[None]
        a = sess.run(None, {sess.get_inputs()[0].name: x})[0][0, 0]
        a = cv2.resize(a, (W, H), interpolation=cv2.INTER_LINEAR)
        a = np.clip(a, 0, 1)
        if prev is not None:
            a = 0.65 * a + 0.35 * prev  # light temporal smoothing against flicker at the hair edge
        prev = a
        rgba = np.dstack([rgb, (a * 255).astype(np.uint8)])
        enc.stdin.write(rgba.tobytes())
        # head: face box every frame (on a half-size grey image), head top and shoulder line from the matte
        gray = cv2.cvtColor(cv2.resize(rgb, (W // 2, H // 2)), cv2.COLOR_RGB2GRAY)
        found = face.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=6, minSize=(60, 60))
        if len(found):
            fx, fy, fw, fh = (int(v) * 2 for v in max(found, key=lambda b: b[2] * b[3]))
            if last_face is not None and abs((fx + fw / 2) - last_face[0]) > 300:  # ignore a jump to a second face
                fx, fy, fw, fh = last_face[2]
            last_face = (fx + fw / 2, fy + fh / 2, (fx, fy, fw, fh))
            body = a > 0.5
            cols = body[:, max(0, fx):min(W, fx + fw)]
            rows = np.nonzero(cols.any(axis=1))[0]
            top = int(rows[0]) if len(rows) and rows[0] < fy else max(0, fy - int(0.35 * fh))
            # shoulder line: first row under the chin clearly wider than the face; close-ups: the widest row in frame
            shoulder = None
            below = range(fy + fh, min(H, fy + int(3.2 * fh)))
            for y in below:
                if body[y].sum() > 1.6 * fw:
                    shoulder = y
                    break
            if shoulder is None:
                ys = list(below) or [H - 1]
                shoulder = max(ys, key=lambda y: body[y].sum())
            shoulder = min(shoulder, H - 1)
            heads.append({"top": top, "cx": fx + fw // 2, "cy": fy + fh // 2, "shoulderY": shoulder})
        else:
            heads.append(None)
        n += 1
        if n % 150 == 0:
            print(f"   {n}/{frames} frames", flush=True)
    enc.stdin.close()
    enc.wait()
    dec.wait()
    # smooth the track over 5 frames so graphics tied to it don't jitter
    keys = ["top", "cx", "cy", "shoulderY"]
    sm = []
    for i in range(len(heads)):
        win = [h for h in heads[max(0, i - 2):i + 3] if h]
        sm.append({k: int(round(sum(h[k] for h in win) / len(win))) for k in keys} if heads[i] and win else None)
    found = sum(1 for h in sm if h)
    json.dump({"fps": FPS, "frames": sm}, open(os.path.join(out_dir, "head.json"), "w"))
    return n, found


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("clip")
    ap.add_argument("--name")
    ap.add_argument("--skip-words", action="store_true")
    a = ap.parse_args()
    src = os.path.abspath(a.clip)
    name = a.name or os.path.splitext(os.path.basename(src))[0]
    out = os.path.join(ROOT, "public/recordings", f"fx-{name}")
    os.makedirs(out, exist_ok=True)
    total = time.time()

    done = step("1. probe")
    info = probe(src)
    print(f"   {info['width']}x{info['height']} @ {info['fps']:.2f} fps, {info['seconds']:.1f}s, audio {info['audio']}, HDR {info['hdr']}")
    clip = os.path.join(out, "clip.mp4")
    if info["width"] == W and info["height"] == H and abs(info["fps"] - FPS) < 0.01 and not info["hdr"] and src.endswith(".mp4"):
        shutil.copyfile(src, clip)
        print("   already 1080x1920 @ 30 fps: copied as-is")
    else:
        ingest(src, clip, info)
        print("   made a 1080x1920 @ 30 fps copy (original untouched)")
    done()
    frames = int(round(probe(clip)["seconds"] * FPS))

    if not a.skip_words:
        done = step("2. word-by-word transcript")
        run(["node", os.path.join(ROOT, "scripts/transcribe.mjs"), clip], cwd=ROOT, stdout=subprocess.DEVNULL)
        shutil.move(os.path.join(out, "clip.words.json"), os.path.join(out, "words.json"))
        words = json.load(open(os.path.join(out, "words.json")))
        print("   " + " ".join(w["text"] for w in words))
        done()

    done = step("3-4. cut-out matte + head track")
    n, found = matte_and_head(clip, out, frames)
    print(f"   {n} frames, face found on {found} ({100 * found / max(n, 1):.0f}%)")
    done()

    json.dump({"fps": FPS, "frames": n, "width": W, "height": H, "seconds": n / FPS}, open(os.path.join(out, "meta.json"), "w"))
    print(f"\nready: public/recordings/fx-{name}/  ({time.time() - total:.1f}s total)")
    print(f"next: render the layer test -> npx remotion render src/index.ts FxTest out/fx-{name}-test.mp4 --props='{{\"name\":\"{name}\"}}'")


if __name__ == "__main__":
    main()
