// Motion effects for talking-head clips (prompts/motion-effect-prompts.md, skill .claude/skills/motion-fx).
// Every effect takes only the words and numbers the creator typed; nothing here invents text.
//
// Layers: BACK = the clip, MIDDLE = graphics (behind the person), FRONT = the cut-out person (matte from
// scripts/fx_prepare.py). Safe zone: words inside the middle 80% of the width, out of the top 10% and bottom 20%.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../../../styles/fonts";
import anton400 from "@fontsource/anton/files/anton-latin-400-normal.woff2";
import inter500 from "@fontsource/inter/files/inter-latin-500-normal.woff2";
import inter800 from "@fontsource/inter/files/inter-latin-800-normal.woff2";
import mono500 from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2";
import mono800 from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-800-normal.woff2";

export const HEAVY = fontFamily("FX Anton", [{ url: anton400, weight: "400" }]);
export const CLEAN = fontFamily("FX Inter", [{ url: inter500, weight: "500" }, { url: inter800, weight: "800" }]);
export const MONO = fontFamily("FX Mono", [{ url: mono500, weight: "500" }, { url: mono800, weight: "800" }]);
export const FX = { yellow: "#FFC400", green: "#22C55E", red: "#E5484D", white: "#FFFFFF", ink: "#0B0B0B", grey: "#9A9A9A" };
export const SAFE = { left: 108, right: 972, top: 192, bottom: 1536 }; // 10% / 80% / 10% top / 20% bottom

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0, 0, 1) });

// ---------------------------------------------------------------- clip data (from scripts/fx_prepare.py)
export type Word = { text: string; startMs: number; endMs: number };
/** Per-frame head track in 1080x1920 px. null = no face found on that frame. */
export type HeadFrame = { top: number; cx: number; cy: number; shoulderY: number } | null;
export type Head = { fps: number; frames: HeadFrame[] };
export const msToFrame = (ms: number, fps = 30) => Math.round((ms / 1000) * fps);

/** Head on a frame, falling back to the nearest tracked frame, then to a centred default. */
export const headAt = (head: Head | undefined, frame: number): NonNullable<HeadFrame> => {
  const fallback = { top: 520, cx: 540, cy: 700, shoulderY: 1000 };
  if (!head || !head.frames.length) return fallback;
  const n = head.frames.length;
  for (let d = 0; d < n; d++) {
    const a = head.frames[Math.min(n - 1, Math.max(0, frame - d))];
    if (a) return a;
    const b = head.frames[Math.min(n - 1, frame + d)];
    if (b) return b;
  }
  return fallback;
};
/** The side of the frame with more empty wall, from where the face sits. */
export const emptierSide = (head: Head | undefined, frame: number): "left" | "right" => (headAt(head, frame).cx < 540 ? "right" : "left");

/** Find when a phrase is said: start frame of the first word of the first match (case/punctuation-insensitive). */
export const findPhrase = (words: Word[], phrase: string, fps = 30): number | null => {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$%]/g, "");
  const want = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = 0; i + want.length <= words.length; i++) {
    if (want.every((w, k) => norm(words[i + k].text) === w)) return msToFrame(words[i].startMs, fps);
  }
  return null;
};

// ---------------------------------------------------------------- layers + punch-in + freeze + shake
export type Punch = { from: number; to: number }; // frames: zoom to 112% over 4 frames at `from`, cut back at `to`
export type Freeze = { at: number; frames: number }; // hold the source frame `at` for `frames` (PROMPT 9)
/** Source-clip frame shown on timeline frame `frame` when a freeze is inserted. */
export const sourceFrame = (frame: number, freeze?: Freeze) =>
  !freeze || frame < freeze.at ? frame : frame < freeze.at + freeze.frames ? freeze.at : frame - freeze.frames;

const punchScale = (frame: number, punches: Punch[]) => {
  for (const p of punches) if (frame >= p.from && frame < p.to) return 1 + 0.12 * ramp(frame, p.from, p.from + 4);
  return 1;
};

/** Small frame shake for `frames` frames after `at` (stamps). */
export const shakeAt = (frame: number, at: number, frames = 4, px = 10) => {
  const t = frame - at;
  if (t < 0 || t >= frames) return { x: 0, y: 0 };
  const k = 1 - t / frames;
  return { x: (random(`sx${at}-${t}`) - 0.5) * 2 * px * k, y: (random(`sy${at}-${t}`) - 0.5) * 2 * px * k };
};

/** BACK clip, MIDDLE children, FRONT cut-out, all moving together (punch-ins, shake, freeze).
 *  matte: transparent video (webm VP9 alpha) of the person. videoFx: blur/darken amount 0..1 for the end card. */
export const FxLayers: React.FC<{
  clip: string; matte?: string; head?: Head; punches?: Punch[]; freeze?: Freeze; shake?: { x: number; y: number };
  videoFx?: number; sticker?: number; children?: React.ReactNode; front?: React.ReactNode; keepAudio?: boolean;
}> = ({ clip, matte, head, punches = [], freeze, shake = { x: 0, y: 0 }, videoFx = 0, sticker = 0, children, front, keepAudio = true }) => {
  const frame = useCurrentFrame();
  const z = punchScale(frame, punches);
  const h = headAt(head, sourceFrame(frame, freeze));
  const move: React.CSSProperties = { position: "absolute", inset: 0, transformOrigin: `${h.cx}px ${h.cy}px`, transform: `translate(${shake.x}px, ${shake.y}px) scale(${z})` };
  const src = sourceFrame(frame, freeze);
  const video = (s: string, transparent: boolean, style?: React.CSSProperties) =>
    freeze ? (
      <Sequence from={frame - src} layout="none">
        <OffthreadVideo src={staticFile(s)} muted transparent={transparent} style={{ width: "100%", height: "100%", ...style }} />
      </Sequence>
    ) : (
      <OffthreadVideo src={staticFile(s)} muted transparent={transparent} style={{ width: "100%", height: "100%", ...style }} />
    );
  // white sticker outline: 8 hard drop-shadows around the matte
  const outline = sticker > 0 ? Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2;
    return `drop-shadow(${(Math.cos(a) * 9).toFixed(1)}px ${(Math.sin(a) * 9).toFixed(1)}px 0 rgba(255,255,255,${sticker}))`;
  }).join(" ") : undefined;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {keepAudio ? <ClipAudio clip={clip} freeze={freeze} /> : null}
      <div style={move}>
        <div style={{ position: "absolute", inset: 0, filter: videoFx > 0 ? `blur(${18 * videoFx}px) brightness(${1 - 0.6 * videoFx})` : sticker > 0 ? `brightness(${1 - 0.4 * sticker})` : undefined,
          transform: videoFx > 0 ? `scale(${1 + 0.05 * videoFx})` : undefined }}>{video(clip, false)}</div>
        <AbsoluteFill>{children}</AbsoluteFill>
        {matte ? <div style={{ position: "absolute", inset: 0, filter: outline, opacity: videoFx > 0 ? 1 - videoFx : 1 }}>{video(matte, true)}</div> : null}
      </div>
      {front}
    </AbsoluteFill>
  );
};

/** The clip's own sound, untouched; a freeze holds the picture and the sound waits (stays in sync). */
const ClipAudio: React.FC<{ clip: string; freeze?: Freeze }> = ({ clip, freeze }) =>
  !freeze ? (
    <Audio src={staticFile(clip)} />
  ) : (
    <>
      <Sequence durationInFrames={freeze.at}><Audio src={staticFile(clip)} /></Sequence>
      <Sequence from={freeze.at + freeze.frames}><Audio src={staticFile(clip)} startFrom={freeze.at} /></Sequence>
    </>
  );

// ---------------------------------------------------------------- PROMPT 1: big word behind the head
/** MIDDLE layer. Rises from behind the shoulders in 8 frames, holds, drops back in 6. Over 9 letters → two lines.
 *  Placed so the top half of the word clears the top of the head (the head covers the lower half), inside the safe zone. */
export const BigWordBehind: React.FC<{ text: string; from: number; dur: number; head?: Head }> = ({ text, from, dur, head }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= from + dur) return null;
  const h = headAt(head, frame);
  const up = ramp(frame, from, from + 8), down = ramp(frame, from + dur - 6, from + dur);
  const lines = text.replace(/\s+/g, "").length > 9 && text.includes(" ") ? splitTwo(text) : [text];
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(380, (SAFE.right - SAFE.left) / (longest * 0.47));
  const block = size * 0.92 * lines.length;
  const baseY = h.top - block * 0.55; // the top half (or the first line) sits above the head, the rest goes behind it
  const restY = Math.max(SAFE.top, Math.min(SAFE.bottom - block, baseY)); // never into the top 10% / bottom 20%
  const y = restY + (1 - up) * block * 0.8 + down * block * 0.9;
  return (
    <div style={{ position: "absolute", left: SAFE.left, right: 1080 - SAFE.right, top: y, textAlign: "center", fontFamily: HEAVY, fontSize: size, lineHeight: 0.92,
      color: FX.white, textTransform: "uppercase", opacity: Math.min(up * 2, 1 - down), textShadow: "0 10px 40px rgba(0,0,0,0.55), 0 2px 8px rgba(0,0,0,0.45)" }}>
      {lines.map((l, k) => <div key={k}>{l}</div>)}
    </div>
  );
};
const splitTwo = (t: string) => {
  const w = t.split(" ");
  let best = 1, diff = Infinity;
  for (let k = 1; k < w.length; k++) {
    const d = Math.abs(w.slice(0, k).join(" ").length - w.slice(k).join(" ").length);
    if (d < diff) { diff = d; best = k; }
  }
  return [w.slice(0, best).join(" "), w.slice(best).join(" ")];
};

// ---------------------------------------------------------------- PROMPT 2: word-by-word captions
/** Caption height from the head track: 62% down; 70% when the face sits low (chin past ~57%); and when even 70% would
 *  sit on the face (a close-up), the wall above the head if there's room inside the safe zone. warn = no clean spot:
 *  say so in the approval list instead of rendering it silently. */
export const captionY = (head: Head | undefined): { y: number; warn: boolean; where: "62%" | "70%" | "above head" } => {
  if (!head) return { y: 0.62, warn: false, where: "62%" };
  const tracked = head.frames.filter((h): h is NonNullable<HeadFrame> => !!h);
  if (!tracked.length) return { y: 0.62, warn: false, where: "62%" };
  const chin = Math.max(...tracked.map((h) => h.cy + (h.cy - h.top) * 0.62)); // lowest the chin gets in the clip
  const brow = Math.min(...tracked.map((h) => h.cy - (h.cy - h.top) * 0.3)); // highest the eyes get
  if (chin < 0.62 * 1920 - 70) return { y: 0.62, warn: false, where: "62%" };
  if (brow > 0.7 * 1920 + 70 || chin < 0.7 * 1920 - 70) return { y: 0.7, warn: false, where: "70%" };
  const headTop = Math.min(...tracked.map((h) => h.top));
  if (headTop - SAFE.top > 170) return { y: (SAFE.top + headTop) / 2 / 1920, warn: false, where: "above head" };
  return { y: 0.7, warn: true, where: "70%" };
};
/** 2-3 words at a time, caps, heavy, white with a thin outline; the word being said turns yellow; `big` words larger.
 *  y defaults to 62% down; pass 0.70 when the face sits low. fix: exact spellings by lower-case word. */
export const WordCaptions: React.FC<{ words: Word[]; y?: number; big?: string[]; fix?: Record<string, string>; size?: number }> = ({ words, y = 0.62, big = [], fix = {}, size = 92 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chunks = React.useMemo(() => chunkWords(words), [words]);
  const c = chunks.find((g) => frame >= msToFrame(g[0].startMs, fps) && frame < msToFrame(Math.min(g[g.length - 1].endMs, g[g.length - 1].startMs + 700), fps) + 3);
  if (!c) return null;
  const key = (t: string) => t.toLowerCase().replace(/[^a-z0-9$%']/g, "");
  const bigSet = new Set(big.map(key));
  const startF = msToFrame(c[0].startMs, fps);
  const pop = spring({ frame: frame - startF, fps, config: { damping: 14, stiffness: 220 } });
  // exactly one yellow word: the last one that has started (held a moment after it ends)
  let current = -1;
  c.forEach((w, k) => { if (frame >= msToFrame(w.startMs, fps)) current = k; });
  if (current >= 0 && frame > msToFrame(c[current].endMs, fps) + 4) current = -1;
  return (
    <div style={{ position: "absolute", left: SAFE.left, right: 1080 - SAFE.right, top: 1920 * y, transform: `translateY(-50%) scale(${0.9 + 0.1 * pop})`, textAlign: "center",
      fontFamily: HEAVY, textTransform: "uppercase", lineHeight: 1.04 }}>
      {c.map((w, k) => {
        const on = k === current;
        const raw = fix[key(w.text)] ?? w.text.replace(/[.,!?;:]+$/, "");
        const isBig = bigSet.has(key(w.text));
        return (
          <span key={k} style={{ display: "inline-block", margin: "0 0.12em", fontSize: isBig ? size * 1.45 : size, color: on ? FX.yellow : FX.white,
            WebkitTextStroke: "3px #000", paintOrder: "stroke fill", textShadow: "0 4px 14px rgba(0,0,0,0.45)" }}>{raw}</span>
        );
      })}
    </div>
  );
};
const chunkWords = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    const len = [...cur, w].map((x) => x.text).join(" ").length;
    if (cur.length >= 3 || (cur.length >= 2 && len > 16)) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[.?!,]$/.test(w.text) && cur.length >= 1) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
};

// ---------------------------------------------------------------- PROMPT 3: punch-in planning
/** Turn key words into punch-ins: zoom on each word, hold to the end of its sentence; at most one every 3 s. */
export const planPunches = (words: Word[], keys: string[], fps = 30): Punch[] => {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$%']/g, "");
  const want = keys.map(norm);
  const out: Punch[] = [];
  words.forEach((w, i) => {
    if (!want.includes(norm(w.text))) return;
    const from = msToFrame(w.startMs, fps);
    if (out.length && from - out[out.length - 1].from < 3 * fps) return;
    let j = i;
    while (j < words.length - 1 && !/[.?!]$/.test(words[j].text)) j++;
    out.push({ from, to: msToFrame(words[j].endMs, fps) + 4 });
  });
  return out;
};

// ---------------------------------------------------------------- PROMPT 4: glass card, number counts up
export const GlassCountCard: React.FC<{ to: number; label: string; kicker?: string; prefix?: string; suffix?: string; from: number; dur: number; side: "left" | "right"; y?: number }> = ({ to, label, kicker, prefix = "", suffix = "", from, dur, side, y = 620 }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= from + dur) return null;
  const inP = ramp(frame, from, from + 10), outP = ramp(frame, from + dur - 8, from + dur);
  const n = Math.round(to * interpolate(frame, [from, from + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const w = 430;
  const x = side === "left" ? SAFE.left : SAFE.right - w;
  const slide = (side === "left" ? -1 : 1) * ((1 - inP) * 200 + outP * 200);
  return (
    <div style={{ position: "absolute", left: x + slide, top: y, width: w, padding: "34px 36px", borderRadius: 34, textAlign: "center", fontFamily: CLEAN, opacity: inP * (1 - outP),
      background: "linear-gradient(150deg, rgba(255,255,255,0.32), rgba(255,255,255,0.12))", border: "1.5px solid rgba(255,255,255,0.55)", backdropFilter: "blur(22px) saturate(1.3)",
      boxShadow: "0 30px 60px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.6)", color: FX.white }}>
      {kicker ? <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: 4, textTransform: "uppercase", opacity: 0.9 }}>{kicker}</div> : null}
      <div style={{ fontFamily: HEAVY, fontSize: 190, lineHeight: 1, marginTop: kicker ? 12 : 0, textShadow: "0 6px 24px rgba(0,0,0,0.3)" }}>{prefix}{n.toLocaleString("en-US")}{suffix}</div>
      <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 2, textTransform: "uppercase", marginTop: 10 }}>{label}</div>
    </div>
  );
};

// ---------------------------------------------------------------- PROMPT 5: checklist that ticks
export const TickChecklist: React.FC<{ items: { text: string; at: number }[]; from: number; side: "left" | "right"; y?: number }> = ({ items, from, side, y = 560 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const last = Math.max(...items.map((i) => i.at));
  const until = last + fps; // all lines stay until 1 s after the last tick
  if (frame < from || frame >= until + 8) return null;
  const inP = ramp(frame, from, from + 10), outP = ramp(frame, until, until + 8);
  const w = 520;
  return (
    <div style={{ position: "absolute", left: side === "left" ? SAFE.left : SAFE.right - w, top: y, width: w, padding: "30px 32px", background: "#FFFFFF", borderRadius: 28,
      boxShadow: "0 30px 60px rgba(0,0,0,0.3)", fontFamily: CLEAN, opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * 40}px)` }}>
      {items.map((it, k) => {
        const on = frame >= it.at;
        const pop = spring({ frame: frame - it.at, fps, config: { damping: 9, stiffness: 260 } });
        return (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 20, padding: "14px 0", borderTop: k ? "1px solid #EEE" : undefined }}>
            <div style={{ width: 52, height: 52, borderRadius: 999, flexShrink: 0, background: on ? FX.green : "#E6E6E6", display: "flex", alignItems: "center", justifyContent: "center",
              transform: `scale(${on ? 0.7 + 0.3 * pop : 1})` }}>
              {on ? <svg width={30} height={30} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
            </div>
            <div style={{ fontWeight: 800, fontSize: 34, lineHeight: 1.15, color: on ? FX.ink : "#A9A9A9", transform: `scale(${on ? 0.96 + 0.04 * pop : 1})`, transformOrigin: "left center" }}>{it.text}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- PROMPT 6: price receipt that prints
export const Receipt: React.FC<{ header: string; lines: string[]; footer?: string; from: number; until: number; side: "left" | "right" }> = ({ header, lines, footer, from, until, side }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= until + 12) return null;
  const all = [header, ...lines, ...(footer ? [footer] : [])];
  const shown = Math.min(all.length, Math.floor((frame - from) / 10) + 1);
  const landed = (frame - from) % 10;
  const jiggle = shown <= all.length && landed < 3 && frame - from < all.length * 10 ? (random(`r${frame}`) - 0.5) * 6 : 0;
  const out = ramp(frame, until, until + 12);
  const w = 470;
  return (
    <div style={{ position: "absolute", left: side === "left" ? SAFE.left : SAFE.right - w, top: SAFE.top - out * 900, width: w, fontFamily: MONO, color: "#1a1a1a",
      transform: `translateX(${jiggle}px) rotate(${side === "left" ? -1.5 : 1.5}deg)` }}>
      <div style={{ background: "#FBFAF6", padding: "26px 28px 30px", boxShadow: "0 24px 50px rgba(0,0,0,0.3)",
        clipPath: "polygon(0 0, 100% 0, 100% 100%, 95% 98%, 90% 100%, 85% 98%, 80% 100%, 75% 98%, 70% 100%, 65% 98%, 60% 100%, 55% 98%, 50% 100%, 45% 98%, 40% 100%, 35% 98%, 30% 100%, 25% 98%, 20% 100%, 15% 98%, 10% 100%, 5% 98%, 0 100%)" }}>
        {all.slice(0, shown).map((l, k) => {
          const isHead = k === 0, isFoot = !!footer && k === all.length - 1;
          const [name, price] = l.includes("...") ? l.split("...").map((s) => s.trim()) : [l, ""];
          return (
            <div key={k} style={{ fontWeight: isHead || isFoot ? 800 : 500, fontSize: isHead ? 26 : 24, letterSpacing: isHead || isFoot ? 1 : 0, textAlign: isHead || isFoot ? "center" : "left",
              padding: "9px 0", borderBottom: isHead ? "2px dashed #999" : undefined, borderTop: isFoot ? "2px dashed #999" : undefined, marginTop: isFoot ? 8 : 0,
              display: price ? "flex" : "block", justifyContent: "space-between", gap: 12 }}>
              {price ? <><span>{name}</span><span style={{ whiteSpace: "nowrap" }}>{price}</span></> : l}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- PROMPT 7: old way vs new way
export const OldNewCards: React.FC<{ left: { title: string; lines: string[]; at: number }; right: { title: string; lines: string[]; at: number }; until: number; y?: number }> = ({ left, right, until, y = 520 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < left.at || frame >= until + 10) return null;
  const out = ramp(frame, until, until + 10);
  const card = (c: typeof left, good: boolean, x: number, rot: number) => {
    const s = spring({ frame: frame - c.at, fps, config: { damping: 13, stiffness: 180 } });
    if (frame < c.at) return null;
    return (
      <div style={{ position: "absolute", left: x, top: y, width: 380, padding: "26px 28px 30px", borderRadius: 24, fontFamily: CLEAN, background: good ? "#FFFFFF" : "#D9D9D9",
        color: good ? FX.ink : "#555", boxShadow: "0 26px 50px rgba(0,0,0,0.3)", opacity: s * (1 - out), transform: `translateY(${(1 - s) * 60 + out * 40}px) rotate(${rot}deg)` }}>
        <div style={{ position: "absolute", top: -18, right: -18, width: 56, height: 56, borderRadius: 999, background: good ? FX.green : FX.red, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={30} height={30} viewBox="0 0 24 24">{good ? <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /> : <path d="M6 6l12 12M18 6L6 18" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" />}</svg>
        </div>
        <div style={{ fontFamily: HEAVY, fontSize: 54, letterSpacing: 1, textTransform: "uppercase" }}>{c.title}</div>
        {c.lines.map((l, k) => <div key={k} style={{ fontWeight: 800, fontSize: 30, marginTop: 12, lineHeight: 1.2 }}>{l}</div>)}
      </div>
    );
  };
  return (
    <>
      {card(left, false, SAFE.left - 10, -3)}
      {card(right, true, SAFE.right - 370, 3)}
    </>
  );
};

// ---------------------------------------------------------------- PROMPT 8: stamp
/** In front of everything. 160% → 100% in 3 frames; pair with shakeAt(frame, at, 4) on FxLayers. Holds 1.5 s, fades in 6. */
export const InkStamp: React.FC<{ text: string; at: number; corner: "left" | "right"; color?: string }> = ({ text, at, corner, color = FX.red }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hold = Math.round(1.5 * fps);
  if (frame < at || frame >= at + hold + 6) return null;
  const s = interpolate(frame, [at, at + 3], [1.6, 1], clamp);
  const o = interpolate(frame, [at, at + 1], [0, 1], clamp) * (1 - ramp(frame, at + hold, at + hold + 6));
  const rot = corner === "left" ? -8 : 8;
  return (
    <div style={{ position: "absolute", top: SAFE.top + 40, [corner === "left" ? "left" : "right"]: corner === "left" ? SAFE.left : 1080 - SAFE.right, opacity: o,
      transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: "center", fontFamily: HEAVY, fontSize: 96, letterSpacing: 4, lineHeight: 1, color, padding: "14px 30px",
      border: `8px solid ${color}`, borderRadius: 16, textTransform: "uppercase", mixBlendMode: "multiply",
      WebkitMaskImage: INK_MASK, maskImage: INK_MASK, WebkitMaskSize: "220px 220px", maskSize: "220px 220px" }}>{text}</div>
  );
};
// speckled "ink" texture: a noise mask (SVG turbulence) so the stamp isn't a flat sticker
const INK_MASK = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.9"/></filter><rect width="220" height="220" filter="url(#n)"/></svg>',
)}")`;

// ---------------------------------------------------------------- PROMPT 9: name tag on a freeze frame
export const NameTag: React.FC<{ name: string; line: string; from: number; dur: number; head?: Head; freezeAt: number }> = ({ name, line, from, dur, head, freezeAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from || frame >= from + dur) return null;
  const s = spring({ frame: frame - from, fps, config: { damping: 14, stiffness: 200 } });
  const out = ramp(frame, from + dur - 5, from + dur);
  const h = headAt(head, freezeAt);
  const right = h.cx < 540; // tag goes on the emptier side, next to the shoulder
  const x = right ? Math.min(SAFE.right - 420, h.cx + 170) : Math.max(SAFE.left, h.cx - 170 - 420);
  return (
    <div style={{ position: "absolute", left: x + (1 - s) * (right ? 160 : -160), top: Math.min(SAFE.bottom - 200, h.shoulderY - 80), width: 420, opacity: s * (1 - out), fontFamily: CLEAN }}>
      <div style={{ display: "inline-block", background: FX.yellow, color: FX.ink, fontFamily: HEAVY, fontSize: 78, letterSpacing: 2, padding: "6px 24px", borderRadius: 12, transform: "rotate(-2deg)" }}>{name}</div>
      <div style={{ marginTop: 10, display: "inline-block", background: "#FFFFFF", color: FX.ink, fontWeight: 800, fontSize: 32, padding: "8px 18px", borderRadius: 10 }}>{line}</div>
    </div>
  );
};

// ---------------------------------------------------------------- PROMPT 10: end card
/** Over FxLayers with videoFx = endCardAmount(frame, from). Logo 35% down, line 1 big, line 2 in a yellow pill with a bobbing arrow. */
export const endCardAmount = (frame: number, from: number) => ramp(frame, from, from + 10);
export const EndCardFx: React.FC<{ logo?: string; line1: string; line2: string; from: number }> = ({ logo, line1, line2, from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from) return null;
  const s = spring({ frame: frame - from - 4, fps, config: { damping: 14, stiffness: 160 } });
  const bob = Math.sin((frame - from) / 5) * 8;
  return (
    <div style={{ position: "absolute", left: SAFE.left, right: 1080 - SAFE.right, top: 1920 * 0.35, transform: `translateY(-50%) scale(${0.9 + 0.1 * s})`, opacity: s, textAlign: "center", fontFamily: CLEAN }}>
      {logo ? <Img src={staticFile(logo)} style={{ maxWidth: 420, maxHeight: 200, objectFit: "contain" }} /> : null}
      <div style={{ fontFamily: HEAVY, fontSize: 104, lineHeight: 1, color: FX.white, textTransform: "uppercase", marginTop: logo ? 46 : 0, textShadow: "0 6px 26px rgba(0,0,0,0.5)" }}>{line1}</div>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 16, marginTop: 40, background: FX.yellow, color: FX.ink, fontWeight: 800, fontSize: 44, letterSpacing: 2, padding: "18px 38px", borderRadius: 999 }}>
        {line2}
        <svg width={34} height={34} viewBox="0 0 24 24" style={{ transform: `translateY(${bob}px)` }}><path d="M12 4v15M5 12l7 7 7-7" fill="none" stroke={FX.ink} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
};

/** PROMPT 0 step 6: red test box in the MIDDLE layer. */
export const TestBox: React.FC<{ head?: Head }> = ({ head }) => {
  const frame = useCurrentFrame();
  const h = headAt(head, frame);
  return <div style={{ position: "absolute", left: h.cx - 380, top: h.top + 60, width: 760, height: 420, background: FX.red, borderRadius: 24, opacity: 0.92 }} />;
};
