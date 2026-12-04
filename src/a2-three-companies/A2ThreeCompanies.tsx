// A2 "Three companies, one form" (prompts/ad-prompts-3-reel-styles.md, style A "the loop"), Elevate organic.
// Same look as A1 (lime: the creator picked it over gold, 2026-12-04). Scenes anchored to the voice-over (words.ts).
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DU_FONT, SfxTrack, type Sfx } from "../../styles/depth-ui/theme";
import { Big, clamp, Glow, Ground, INK, out, pop, RED, rgb, WHITE } from "../a1-ads-waited/A1AdsWaited";
import { LoopCaptions, makeChunks } from "../a1-ads-waited/LoopCaptions";
import { WORDS } from "./words";

const f = (i: number) => Math.round((WORDS[i].startMs * 30) / 1000);
const fe = (i: number) => Math.round((WORDS[i].endMs * 30) / 1000);
const W = { pm: 1, floors: 5, christmas: 11, she: 12, fills: 13, three: 15, which: 18, not: 23, cheapest: 25, reviews: 32, most: 33, first: 39,
  c1: 44, eight: 50, seconds: 51, c2: 52, next: 56, afternoon: 57, c3: 58, never: 60, she2: 62, booked: 63, we: 73, month: 77, link: 80, bio: 82 };
export const A2_END = fe(W.bio) + 50;

const X = [45, 390, 735]; // phone lefts
const PW = 300, PH = 560, PY = 560;

type Screen = "blank" | "form" | "reply" | "missed" | "noreply";
const MiniPhone: React.FC<{ accent: string; screen: Screen; fill: number; hot: number; dim: number; x: number; y: number; scale?: number; label: string; labelOn: number; note?: string }> = ({
  accent, screen, fill, hot, dim, x, y, scale = 1, label, labelOn, note,
}) => {
  const a = rgb(screen === "missed" ? RED : accent);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: PW, height: PH, transform: `scale(${scale})`, transformOrigin: "50% 0%", opacity: 1 - dim * 0.7, filter: dim > 0.5 ? "grayscale(1)" : undefined }}>
      <div style={{ position: "absolute", top: -70, left: 0, right: 0, textAlign: "center", fontFamily: DU_FONT.display, fontWeight: 850, fontStretch: "115%", fontSize: 34,
        color: hot > 0.3 ? accent : WHITE, opacity: labelOn, letterSpacing: 1 }}>{label}</div>
      <div style={{ position: "absolute", inset: 0, borderRadius: 48, boxSizing: "border-box", padding: "64px 22px 22px", background: "linear-gradient(170deg, #151814 0%, #0B0D0B 100%)",
        border: `2.5px solid rgba(${a},${0.2 + 0.6 * hot})`, boxShadow: `0 0 ${20 + 60 * hot}px rgba(${a},${0.1 + 0.45 * hot}), 0 30px 80px rgba(0,0,0,0.6)` }}>
        <div style={{ position: "absolute", top: 22, left: 110, width: 80, height: 22, borderRadius: 11, background: "#000" }} />
        {/* the form she fills */}
        <div style={{ borderRadius: 20, padding: 18, background: "#1C1F1B", border: "1.5px solid rgba(255,255,255,0.07)" }}>
          {[0.9, 0.7, 0.8].map((w, k) => (
            <div key={k} style={{ height: 30, borderRadius: 10, background: "#262A25", marginBottom: 12, overflow: "hidden" }}>
              <div style={{ width: `${Math.max(0, Math.min(1, fill * 3 - k)) * w * 100}%`, height: "100%", background: "rgba(255,255,255,0.35)" }} />
            </div>
          ))}
          <div style={{ height: 38, borderRadius: 12, background: fill >= 1 ? `rgba(${rgb(accent)},0.85)` : "#2A2E29", marginTop: 6 }} />
        </div>
        {screen === "reply" ? (
          <div style={{ marginTop: 26, marginLeft: 50, borderRadius: 22, padding: "16px 18px", background: `rgba(${rgb(accent)},0.16)`, border: `2px solid rgba(${rgb(accent)},0.8)`,
            boxShadow: `0 0 30px rgba(${rgb(accent)},0.5)` }}>
            <div style={{ width: 150, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.45)", marginBottom: 10 }} />
            <div style={{ width: 110, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.25)" }} />
          </div>
        ) : null}
        {screen === "missed" ? (
          <div style={{ marginTop: 40, display: "flex", justifyContent: "center" }}>
            <svg viewBox="0 0 24 24" width={96} height={96}>
              <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill={RED} />
              <path d="M15 3l6 6 M21 3l-6 6" stroke={RED} strokeWidth={2} strokeLinecap="round" />
            </svg>
          </div>
        ) : null}
      </div>
      {note ? <div style={{ position: "absolute", top: PH + 24, left: -20, right: -20, textAlign: "center", fontFamily: DU_FONT.ui, fontWeight: 800, fontSize: 46,
        color: screen === "missed" ? RED : "#B9BCB5" }}>{note}</div> : null}
    </div>
  );
};

// Scene 1: 9:00 PM, a house, a calendar with Dec 25 circled
const Night: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = f(W.she) - 4;
  if (frame > end + 12) return null;
  const o = out(frame, end, 10);
  const c = pop(frame, 0, fps);
  const h = pop(frame, f(W.floors) - 4, fps);
  const cal = pop(frame, f(W.christmas) - 14, fps);
  const ring = interpolate(frame, [f(W.christmas), f(W.christmas) + 16], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: o, transform: `translateY(${(1 - o) * -60}px)` }}>
      <Glow accent={accent} x={190} y={300} w={700} h={260} s={c} hot={0.7}>
        <Big size={118} color={WHITE} style={{ marginTop: 70, whiteSpace: "nowrap" }}>9:00 <span style={{ color: accent }}>PM</span></Big>
      </Glow>
      <div style={{ position: "absolute", left: 150, top: 700, transform: `scale(${h})`, opacity: Math.min(1, h * 2) }}>
        <svg width={340} height={340} viewBox="0 0 100 100">
          <path d="M14 48 L50 16 L86 48 V88 H14 Z" fill="#141713" stroke={accent} strokeWidth={3} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px rgba(${rgb(accent)},0.6))` }} />
          <rect x={42} y={62} width={16} height={26} rx={2} fill={accent} opacity={0.85} />
          <rect x={22} y={54} width={14} height={12} rx={2} fill={`rgba(${rgb(accent)},0.35)`} /><rect x={64} y={54} width={14} height={12} rx={2} fill={`rgba(${rgb(accent)},0.35)`} />
        </svg>
      </div>
      <Glow accent={accent} x={570} y={700} w={360} h={340} s={cal} hot={0.4}>
        <div style={{ height: 90, borderRadius: "32px 32px 0 0", background: `rgba(${rgb(accent)},0.85)`, fontFamily: DU_FONT.display, fontWeight: 850, fontStretch: "115%", fontSize: 52,
          color: INK, textAlign: "center", lineHeight: "90px" }}>DEC</div>
        <Big size={150} style={{ marginTop: 50 }}>25</Big>
        <svg width={360} height={250} style={{ position: "absolute", left: 0, top: 90 }}>
          <ellipse cx={180} cy={124} rx={150} ry={112} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${ring} 1`} transform="rotate(-80 180 124)" />
        </svg>
      </Glow>
    </AbsoluteFill>
  );
};

// Scenes 2-6: the three phones, the guesses crossed out, the race, the booking
const Race: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = f(W.she) - 4;
  const end = f(W.we) - 6;
  if (frame < start || frame > end + 14) return null;
  const o = out(frame, end, 12);
  const fill = (k: number) => interpolate(frame, [f(W.fills) + k * 6, f(W.three) + 20 + k * 6], [0, 1], clamp);
  const q = pop(frame, f(W.which), fps) * out(frame, f(W.not) - 4, 8);
  const qActive = frame >= f(W.which) && frame < f(W.not);
  // the guesses
  const t1 = pop(frame, f(W.cheapest) - 6, fps), x1 = interpolate(frame, [f(W.cheapest) + 12, f(W.cheapest) + 20], [0, 1], clamp);
  const t2 = pop(frame, f(W.reviews) - 6, fps), x2 = interpolate(frame, [f(W.reviews) + 10, f(W.reviews) + 18], [0, 1], clamp);
  const tagsOut = out(frame, f(W.most) + 6, 10);
  // stopwatch: runs from "first", stops on "8"
  const sw = pop(frame, f(W.first) - 4, fps) * out(frame, f(W.she2) - 6, 10);
  const secs = Math.floor(interpolate(frame, [f(W.c1) + 8, f(W.eight)], [0, 8], clamp));
  const won = frame >= f(W.eight);
  // phone states
  const s1: Screen = won ? "reply" : "form";
  const s2: Screen = frame >= f(W.afternoon) ? "missed" : "form";
  const s3: Screen = "form";
  const dim2 = frame >= f(W.c2) && frame < f(W.afternoon) ? 0.6 : 0;
  const dim3 = interpolate(frame, [f(W.never), f(W.never) + 10], [0, 1], clamp);
  // the booking: phone 1 to the centre, the others fade
  const grow = interpolate(frame, [f(W.she2), f(W.she2) + 16], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const others = 1 - grow;
  const booked = pop(frame, f(W.booked) + 2, fps, 11);
  const flip = interpolate(frame, [f(W.booked), f(W.booked) + 10], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {/* the question mark, the tags, the stopwatch share the band above the phones */}
      {q > 0.01 ? <Big size={300} color={accent} style={{ position: "absolute", left: 0, right: 0, top: 120, transform: `scale(${q})`, textShadow: `0 0 60px rgba(${rgb(accent)},0.9)` }}>?</Big> : null}
      {[{ s: t1, x: x1, label: "$", left: 170 }, { s: t2, x: x2, label: "★★★★★", left: 560 }].map((t, k) => (
        <div key={k} style={{ position: "absolute", left: t.left, top: 250, width: 350, height: 150, transform: `scale(${t.s})`, opacity: Math.min(1, t.s * 2) * tagsOut }}>
          <Glow accent={accent} x={0} y={0} w={350} h={150} r={75} hot={0.35}>
            <Big size={k === 0 ? 100 : 56} color={WHITE} style={{ marginTop: k === 0 ? 24 : 46, letterSpacing: k === 0 ? 0 : 4 }}>{t.label}</Big>
          </Glow>
          <svg width={350} height={150} style={{ position: "absolute", inset: 0 }}><line x1={20} y1={75} x2={20 + 310 * t.x} y2={75} stroke={RED} strokeWidth={14} strokeLinecap="round" /></svg>
        </div>
      ))}
      {sw > 0.01 ? (
        <div style={{ position: "absolute", left: 340, top: 240, width: 400, height: 190, transform: `scale(${sw * (1 - grow * 0.2)})`, opacity: Math.min(1, sw * 2) * others }}>
          <Glow accent={accent} x={0} y={0} w={400} h={190} r={95} hot={won ? 0.9 : 0.4}>
            <Big size={110} color={won ? accent : WHITE} style={{ marginTop: 40 }}>0:{String(secs).padStart(2, "0")}</Big>
          </Glow>
        </div>
      ) : null}
      {[0, 1, 2].map((k) => {
        const s = pop(frame, f(W.fills) - 8 + k * 4, fps, 16);
        const isOne = k === 0;
        const x = isOne ? X[0] + (X[1] - X[0]) * grow : X[k];
        const y = PY + (isOne ? -180 * grow : 0) + (1 - s) * 400;
        return (
          <div key={k} style={{ opacity: Math.min(1, s * 2) * (isOne ? 1 : others) * (qActive ? 0.55 : 1) }}>
            <MiniPhone accent={accent} x={x} y={y} scale={isOne ? 1 + 0.35 * grow : 1} label={`COMPANY ${k + 1}`} labelOn={interpolate(frame, [f(W.three) + k * 4, f(W.three) + k * 4 + 8], [0, 1], clamp)}
              screen={[s1, s2, s3][k]} fill={fill(k)} hot={k === 0 && won ? 1 : 0} dim={[0, dim2, dim3][k]}
              note={k === 1 && frame >= f(W.next) ? "next day 2 PM" : k === 2 && frame >= f(W.never) ? "no reply" : undefined} />
          </div>
        );
      })}
      {booked > 0.01 ? (
        <div style={{ position: "absolute", left: 250, top: 1210, width: 580, height: 150, transform: `scale(${booked}) scaleY(${Math.max(0.05, Math.abs(Math.cos(flip * Math.PI)))})` }}>
          <Glow accent={accent} x={0} y={0} w={580} h={150} r={30} hot={1}>
            {flip > 0.5 ? (
              <Big size={74} color={accent} style={{ marginTop: 38, whiteSpace: "nowrap" }}>✓ BOOKED</Big>
            ) : <Big size={60} color={WHITE} style={{ marginTop: 44 }}>DEC</Big>}
          </Glow>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = f(W.we);
  if (frame < at) return null;
  const s = pop(frame, at, fps, 15);
  const line = interpolate(frame, [at + 10, at + 30], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const m = pop(frame, f(W.month), fps);
  const c = pop(frame, f(W.link), fps);
  return (
    <AbsoluteFill>
      <Big size={150} style={{ position: "absolute", left: 0, right: 0, top: 620, letterSpacing: 6, opacity: Math.min(1, s * 1.5), transform: `scale(${1.25 - 0.25 * s})`, filter: `blur(${(1 - s) * 12}px)` }}>ELEVATE</Big>
      <div style={{ position: "absolute", left: 540 - 380 * line, width: 760 * line, top: 800, height: 8, borderRadius: 4, background: accent, boxShadow: `0 0 30px rgba(${rgb(accent)},0.8)` }} />
      <Big size={64} style={{ position: "absolute", left: 0, right: 0, top: 880, opacity: Math.min(1, m * 1.5), transform: `translateY(${(1 - m) * 30}px)` }}>Month to month</Big>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center", opacity: Math.min(1, c * 1.5), transform: `scale(${0.8 + 0.2 * c})` }}>
        <div style={{ padding: "24px 56px", borderRadius: 999, background: accent, color: INK, fontFamily: DU_FONT.display, fontWeight: 850, fontStretch: "110%", fontSize: 48,
          boxShadow: `0 0 50px rgba(${rgb(accent)},0.5)` }}>Link in bio</div>
      </div>
    </AbsoluteFill>
  );
};

const CHUNKS = makeChunks(WORDS, [W.christmas, 17, 43, 51, 57, 61, 72]);
const KEYS = new Set(["9", "pm", "christmas", "three", "cheapest", "reviews", "first", "answers", "1", "8", "seconds", "2", "afternoon", "3", "never", "booked"]);
const CUES: Sfx[] = [
  { at: 4, f: "hit", v: 0.6 }, { at: f(W.floors), f: "whoosh-in", v: 0.35 }, { at: f(W.christmas), f: "tick", v: 0.7 },
  { at: f(W.she), f: "whoosh-out", v: 0.4 }, ...[0, 1, 2].map((k): Sfx => ({ at: f(W.fills) + k * 4, f: "tick", v: 0.5 })),
  { at: f(W.which) + 2, f: "hit", v: 0.6 },
  { at: f(W.cheapest) + 16, f: "hit", v: 0.55 }, { at: f(W.reviews) + 14, f: "hit", v: 0.55 },
  { at: f(W.first), f: "whoosh-in", v: 0.35 }, { at: f(W.eight), f: "shimmer", v: 0.6 },
  { at: f(W.afternoon), f: "tick", v: 0.7 }, { at: f(W.never) + 4, f: "whoosh-out", v: 0.4 },
  { at: f(W.she2) + 6, f: "whoosh-in", v: 0.4 }, { at: f(W.booked) + 6, f: "hit", v: 0.7 },
  { at: f(W.we) - 4, f: "whoosh-out", v: 0.45 }, { at: f(W.we) + 8, f: "hit", v: 0.65 }, { at: f(W.month) + 4, f: "tick", v: 0.6 }, { at: f(W.link) + 4, f: "shimmer", v: 0.5 },
];

export const A2ThreeCompanies: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const lift = interpolate(frame, [f(W.eight), f(W.eight) + 16], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Ground accent={accent} lift={lift} />
      <Night accent={accent} />
      <Race accent={accent} />
      <EndCard accent={accent} />
      <LoopCaptions chunks={CHUNKS} accent={accent} keys={KEYS} until={f(W.month)} />
      <Audio src={staticFile("recordings/a2-three-companies.m4a")} volume={0.8} />
      <SfxTrack cues={CUES.map((c) => ({ ...c, v: (c.v ?? 1) * 0.7 }))} />
    </AbsoluteFill>
  );
};
