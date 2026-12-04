// Style A ("the loop") captions, shared by A1/A2: 2-4 words in a dark pill in the bottom third, the key word in a
// glow-colour pill. Chunks break on punctuation, a pause, 4 words, or an index in `breakAfter`.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { DU_FONT } from "../../styles/depth-ui/theme";

export type Word = { text: string; startMs: number; endMs: number };
type Chunk = { from: number; to: number; words: string[] };
const fr = (ms: number) => Math.round((ms * 30) / 1000);

export const makeChunks = (words: Word[], breakAfter: number[] = [], max = 4): Chunk[] => {
  const out: Chunk[] = [];
  let cur: string[] = [];
  let from = 0;
  words.forEach((w, i) => {
    if (!cur.length) from = fr(w.startMs);
    cur.push(w.text);
    const next = words[i + 1];
    const brk = breakAfter.includes(i) || /[.,?!:]$/.test(w.text) || cur.length >= max || (cur.length >= 2 && next && next.startMs - w.endMs > 250) || !next;
    if (brk) { out.push({ from, to: next ? fr(next.startMs) : fr(w.endMs) + 10, words: cur }); cur = []; }
  });
  return out;
};

export const LoopCaptions: React.FC<{ chunks: Chunk[]; accent: string; keys: Set<string>; until: number; top?: number }> = ({ chunks, accent, keys, until, top = 1440 }) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const c = chunks.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  const s = interpolate(frame, [c.from, c.from + 4], [0.9, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center", padding: "18px 30px", borderRadius: 999, background: "rgba(10,12,10,0.88)", border: "1.5px solid rgba(255,255,255,0.1)",
        transform: `scale(${s})`, fontFamily: DU_FONT.ui, fontWeight: 800, fontSize: 56, color: "#F4F2EC", whiteSpace: "nowrap" }}>
        {c.words.map((w, k) => {
          const key = keys.has(w.toLowerCase().replace(/[.,?!:]/g, ""));
          return <span key={k} style={key ? { background: accent, color: "#070907", borderRadius: 999, padding: "2px 22px" } : undefined}>{w.replace(/[.,:]$/, "")}</span>;
        })}
      </div>
    </div>
  );
};
