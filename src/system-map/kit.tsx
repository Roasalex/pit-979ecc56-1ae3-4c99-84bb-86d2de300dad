// Shared pieces for the "system map" day videos (Day 2 onward): word timing, the camera over the map, the headline,
// word-by-word captions, the red X, the green "paid jobs teach the ads" loop, the map frame and the end card.
// Each day file keeps only its own shots. The map itself (boxes, arrows, sketch circle, stamps) is in ./SystemMap.
import React, { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { EL_FONT } from "../../brand/elevate/theme";
import { Arrow, B, C, LeadsButton, clamp, ramp, useIn } from "./SystemMap";

export const FPS = 30;
export const f = (ms: number) => Math.round((ms / 1000) * FPS);
export type W = { i: number; text: string; startMs: number; endMs: number };

/** Word timing for one cut: at(i) = frame where word i starts; end = last word + 2.5s for the end card. */
export type T = { at: (i: number) => number; words: W[]; end: number };
export const makeT = (words: W[]): T => {
  const by = new Map(words.map((w) => [w.i, w]));
  return { at: (i: number) => f(by.get(i)!.startMs), words, end: f(words[words.length - 1].endMs) + 75 };
};
export const TimeCtx = createContext<T | null>(null);
export const useT = () => {
  const t = useContext(TimeCtx);
  if (!t) throw new Error("useT outside a TimeCtx provider");
  return t;
};

/** Camera over the map: eased 26-frame moves between shots, plus a slow push-in while a shot holds.
 *  holdFrom: when the first shot's push-in starts (the map may appear after frame 0). */
export type Cam = { cy: number; z: number; ay: number };
export const camAt = (frame: number, shots: [number, Cam][], holdFrom = shots[0][0]): Cam => {
  let k = 0;
  while (k + 1 < shots.length && shots[k + 1][0] <= frame) k++;
  const [start, to] = shots[k];
  const push = (c: Cam, held: number) => ({ ...c, z: c.z * (1 + 0.012 * Math.min(Math.max(held, 0) / FPS, 6)) });
  if (k === 0) return push(to, frame - holdFrom);
  const [ps, from] = shots[k - 1];
  const a = push(from, start - (k === 1 ? holdFrom : ps) - 26), b = push(to, frame - start - 26);
  const p = ramp(frame, start, start + 26);
  const l = (x: number, y: number) => x + (y - x) * p;
  return { cy: l(a.cy, b.cy), z: Math.exp(l(Math.log(a.z), Math.log(b.z))), ay: l(a.ay, b.ay) };
};

/** The world (2700px tall map) placed by the camera, and the fade that keeps it out from under headline and captions. */
export const MapFrame: React.FC<{ cam: Cam; opacity: number; band: boolean; children: React.ReactNode }> = ({ cam, opacity, band, children }) => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 2700, opacity, transformOrigin: "0 0",
      transform: `translate(540px, ${cam.ay}px) scale(${cam.z}) translate(-540px, ${-cam.cy}px)` }}>
      {children}
    </div>
    <AbsoluteFill style={{ pointerEvents: "none", opacity: band ? interpolate(cam.z, [0.7, 0.95], [0, 1], clamp) : 0,
      background: `linear-gradient(to bottom, ${C.bg} 0%, ${C.bg} 23%, rgba(9,9,9,0) 31%, rgba(9,9,9,0) 78%, ${C.bg} 85%, ${C.bg} 100%)` }} />
  </>
);

/** Green curved arrow from box 7 back up to box 1 ("paid jobs teach the ads"), already drawn. */
export const LoopArrow: React.FC<{ opacity: number }> = ({ opacity }) => (
  <g opacity={opacity}>
    <Arrow d={`M ${B(7).x - 260} ${B(7).y} C -60 ${B(7).y}, -60 ${B(1).y}, ${B(1).x - 274} ${B(1).y}`} ex={B(1).x - 274} ey={B(1).y} angle={0} start={-30} color={C.green} width={5} gold={false} />
  </g>
);

/** Headline in the top third: [startFrame, text] list, "" = none; each fades out as the next starts. */
export const Headline: React.FC<{ lines: [number, string][] }> = ({ lines }) => {
  const frame = useCurrentFrame();
  let k = 0;
  for (let j = 0; j < lines.length; j++) if (frame >= lines[j][0]) k = j;
  const [start, text] = lines[k];
  if (!text || k + 1 >= lines.length) return null;
  const stop = lines[k + 1][0];
  const o = Math.min(ramp(frame, start, start + 8), 1 - ramp(frame, stop - 6, stop));
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 190, height: 330, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
      fontFamily: EL_FONT, fontWeight: 800, fontSize: text.length > 20 ? 64 : 92, letterSpacing: 6, lineHeight: 1.12, color: C.white, opacity: o,
      transform: `translateY(${(1 - ramp(frame, start, start + 8)) * 18}px)`, textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>{text}</div>
  );
};

/** Word-by-word captions, 1-3 words (<=16 chars), bottom centre. skip: word indices to leave out (shown elsewhere). */
type Chunk = { from: number; to: number; text: string };
const chunkCache = new WeakMap<W[], Map<string, Chunk[]>>();
const chunk = (words: W[], skip?: [number, number]): Chunk[] => {
  const key = skip ? skip.join("-") : "";
  const byWords = chunkCache.get(words) ?? new Map<string, Chunk[]>();
  chunkCache.set(words, byWords);
  const hit = byWords.get(key);
  if (hit) return hit;
  const out: Chunk[] = [];
  let cur: W[] = [];
  const flush = () => {
    if (!cur.length) return;
    const last = cur[cur.length - 1];
    out.push({ from: f(cur[0].startMs), to: f(Math.min(last.endMs, last.startMs + 600)) + 3, text: cur.map((w) => w.text).join(" ").replace(/[.,:?"]+$/, "").replace(/^"/, "") });
    cur = [];
  };
  for (const w of words) {
    if (skip && w.i >= skip[0] && w.i <= skip[1]) { flush(); continue; }
    const cand = [...cur, w].map((x) => x.text).join(" ");
    if (cur.length >= 3 || (cur.length > 0 && cand.length > 16)) flush();
    cur.push(w);
    if (/[.?!,:]"?$/.test(w.text)) flush();
  }
  flush();
  byWords.set(key, out);
  return out;
};
export const Captions: React.FC<{ skip?: [number, number] }> = ({ skip }) => {
  const frame = useCurrentFrame();
  const { words } = useT();
  const c = chunk(words, skip).find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <text x={540} y={1740} textAnchor="middle" fontFamily={EL_FONT} fontWeight={800} fontSize={72} letterSpacing={-1} fill={C.white} stroke="#000" strokeWidth={12} style={{ paintOrder: "stroke" }}>{c.text}</text>
    </svg>
  );
};

/** A red X that slams across the headline. half / rise: half its width and height. */
export const BigX: React.FC<{ from: number; to: number; half?: number; rise?: number }> = ({ from, to, half = 270, rise = 90 }) => {
  const frame = useCurrentFrame();
  const s = useIn(from, 10);
  if (frame < from || frame >= to) return null;
  const t = frame - from;
  const shake = t < 8 ? Math.sin(t * 2.4) * (8 - t) * 1.2 : 0;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, s * 1.6) * (1 - ramp(frame, to - 6, to)) }}>
      <g transform={`translate(${540 + shake} 355) scale(${2 - s}) rotate(-4)`}>
        <path d={`M ${-half} ${-rise} L ${half} ${rise} M ${half} ${-rise} L ${-half} ${rise}`} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** End card: DM "LEADS" button and the site, over the small map. */
export const EndCard: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  if (frame < from) return null;
  return (
    <>
      <LeadsButton from={from + 8} top={1300} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1470, textAlign: "center", fontFamily: EL_FONT, fontWeight: 700, fontSize: 44, letterSpacing: 2, color: C.white,
        opacity: ramp(frame, from + 18, from + 30) }}>elevate-mk-tg.com</div>
    </>
  );
};
