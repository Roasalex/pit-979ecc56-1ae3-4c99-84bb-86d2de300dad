// Style C ("the paper explainer", prompts/ad-prompts-3-reel-styles.md), shared by C1/C2: cream paper with grain, bold black
// titles near the top with ONE word in a black box, flat icons, rounded cards with a thin dark outline, dot grids,
// white captions with a dark outline in the lower third.
import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DU_FONT } from "../../styles/depth-ui/theme";
import type { Word } from "../a1-ads-waited/LoopCaptions";

export const P = { paper: "#EFE6D6", ink: "#161412", line: "#2A2622", soft: "#D9CDB8", orange: "#F08A24", blue: "#2F7DE1", green: "#2FA866", red: "#E0443C" };
export const clampP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const popP = (frame: number, at: number, fps: number, damping = 13) => (frame < at ? 0 : spring({ frame: frame - at, fps, config: { damping, stiffness: 180 } }));

export const Paper: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 3); // grain shimmers a little, like the reel's
  return (
    <AbsoluteFill style={{ background: P.paper, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.22, mixBlendMode: "multiply" }}>
        <filter id={`g${seed % 4}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed % 4} /><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.3  0 0 0 0.6 0" /></filter>
        <rect width={1080} height={1920} filter={`url(#g${seed % 4})`} />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 40%, rgba(0,0,0,0) 60%, rgba(80,60,30,0.18) 100%)" }} />
      {children}
    </AbsoluteFill>
  );
};

/** Title: words in bold black; `box` marks the word(s) drawn in a black box with cream text. Words pop in one by one. */
export const Title: React.FC<{ words: { t: string; box?: boolean }[]; at: number; out?: number; top?: number; size?: number }> = ({ words, at, out, top = 250, size = 88 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at || (out !== undefined && frame > out + 10)) return null;
  const o = out === undefined ? 1 : interpolate(frame, [out, out + 8], [1, 0], clampP);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", fontFamily: DU_FONT.display, fontWeight: 850, fontStretch: "100%", fontSize: size,
      lineHeight: 1.18, color: P.ink, opacity: o, transform: `translateY(${(1 - o) * -30}px)` }}>
      {words.map((w, k) => {
        const s = popP(frame, at + k * 2, fps, 15);
        return (
          <span key={k} style={{ display: "inline-block", margin: "0 0.14em", transform: `translateY(${(1 - s) * 40}px) scale(${0.8 + 0.2 * s})`, opacity: Math.min(1, s * 2),
            ...(w.box ? { background: P.ink, color: P.paper, padding: "0 0.22em", borderRadius: 8 } : {}) }}>{w.t}</span>
        );
      })}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; fill?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, s = 1, fill = "#FBF6EC", children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 28, boxSizing: "border-box", background: fill, border: `4px solid ${P.line}`,
    boxShadow: `0 8px 0 ${P.line}`, transform: `scale(${s})`, opacity: Math.min(1, s * 2), ...style }}>{children}</div>
);

export const Dot: React.FC<{ c: string; s: number; r?: number; style?: React.CSSProperties }> = ({ c, s, r = 30, style }) => (
  <div style={{ width: r * 2, height: r * 2, borderRadius: r, background: c, border: `4px solid ${P.line}`, boxSizing: "border-box", transform: `scale(${s})`, ...style }} />
);

/** White bold caption with a dark outline, 2-4 words, centred in the lower third. */
type Chunk = { from: number; to: number; words: string[] };
export const PaperCaptions: React.FC<{ chunks: Chunk[]; until: number; top?: number }> = ({ chunks, until, top = 1560 }) => {
  const frame = useCurrentFrame();
  if (frame >= until) return null;
  const c = chunks.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  const s = interpolate(frame, [c.from, c.from + 4], [0.88, 1], clampP);
  const text = c.words.map((w) => w.replace(/[.,:]$/, "")).join(" ");
  return (
    <svg width={1080} height={200} style={{ position: "absolute", left: 0, top, transform: `scale(${s})` }}>
      <text x={540} y={100} textAnchor="middle" fontFamily={DU_FONT.ui} fontWeight={800} fontSize={68} letterSpacing={1.5} fill="#fff" stroke={P.ink} strokeWidth={9} strokeLinejoin="round" style={{ paintOrder: "stroke" }}>{text}</text>
    </svg>
  );
};

export const EndCardPaper: React.FC<{ at: number; monthAt?: number; linkAt: number }> = ({ at, monthAt, linkAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const s = popP(frame, at, fps, 14);
  const m = monthAt === undefined ? 0 : popP(frame, monthAt, fps);
  const l = popP(frame, linkAt, fps);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: DU_FONT.display, fontWeight: 850, fontStretch: "125%", fontSize: 150,
        letterSpacing: 6, color: P.ink, transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 2) }}>ELEVATE</div>
      {monthAt !== undefined ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 850, textAlign: "center", fontFamily: DU_FONT.display, fontWeight: 800, fontSize: 64, color: P.ink,
          opacity: Math.min(1, m * 2), transform: `translateY(${(1 - m) * 30}px)` }}>Month to month</div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: monthAt === undefined ? 880 : 980, display: "flex", justifyContent: "center", opacity: Math.min(1, l * 2), transform: `scale(${0.8 + 0.2 * l})` }}>
        <div style={{ padding: "20px 54px", borderRadius: 999, background: P.ink, color: P.paper, fontFamily: DU_FONT.display, fontWeight: 850, fontSize: 52 }}>Link in bio</div>
      </div>
    </AbsoluteFill>
  );
};

export const frameOf = (words: Word[]) => ({
  f: (i: number) => Math.round((words[i].startMs * 30) / 1000),
  fe: (i: number) => Math.round((words[i].endMs * 30) / 1000),
});

/** Confetti-free "dust" of paper flecks, very subtle, so the frame never sits dead still. */
export const Flecks: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 18 }, (_, k) => (
        <div key={k} style={{ position: "absolute", left: random(`fx${k}`) * 1080, top: (random(`fy${k}`) * 1920 + frame * (0.2 + random(`fs${k}`) * 0.3)) % 1920,
          width: 6, height: 6, borderRadius: 3, background: "rgba(40,30,20,0.12)" }} />
      ))}
    </>
  );
};
