// A1 "The ads weren't the problem" (prompts/ad-prompts-3-reel-styles.md, style A "the loop"), Elevate organic.
// Near-black ground, faint grid, floating dust, ONE glow colour (gold, or lime for the second version), rounded glowing
// cards, caption pill in the bottom third with the key word in a glow-colour pill. Red only for the bad news (the 2,
// WAITED, booked elsewhere, the X). Every scene is anchored to the voice-over's words (words.ts, frames at 30fps).
import React from "react";
import { AbsoluteFill, Audio, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DU_FONT, SfxTrack, type Sfx } from "../../styles/depth-ui/theme";
import { WORDS } from "./words";

export type A1Props = { accent: string };
export const A1_GOLD = "#CFA54E";
export const A1_LIME = "#C6FF3D";

export const RED = "#F2464E";
export const INK = "#070907";
export const WHITE = "#F4F2EC";
export const GREY = "#8D9089";
const f = (i: number) => Math.round((WORDS[i].startMs * 30) / 1000); // frame a word starts
const fe = (i: number) => Math.round((WORDS[i].endMs * 30) / 1000);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const rgb = (hex: string) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)).join(",");

// word anchors (indexes into WORDS)
const W = { thirty: 3, two: 9, turn: 15, hold: 19, when: 21, the: 34, they: 38, waited: 40, lead: 41, in: 45, at914: 47,
  first: 50, at1152: 53, by: 57, booked: 61, so: 64, bigger: 69, budget: 70, its: 71, text: 73, seconds: 78, person: 81,
  calls: 83, thats: 87, month: 94, link: 97, call: 104 };
export const A1_END = fe(W.call) + 50;
const END_AT = f(W.thats);

// ---------- ground ----------
export const Ground: React.FC<{ accent: string; lift: number }> = ({ accent, lift }) => {
  const frame = useCurrentFrame();
  const a = rgb(accent);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.035) 1.5px, transparent 1.5px)",
        backgroundSize: "90px 90px", backgroundPosition: `0 ${-(frame * 0.4) % 90}px` }} />
      <AbsoluteFill style={{ background: `radial-gradient(75% 40% at 50% 100%, rgba(${a},${0.16 + 0.14 * lift}) 0%, rgba(${a},0.03) 55%, rgba(0,0,0,0) 80%)` }} />
      {Array.from({ length: 46 }, (_, k) => {
        const x = random(`x${k}`) * 1080;
        const sp = 0.25 + random(`s${k}`) * 0.6;
        const y = (random(`y${k}`) * 2100 - frame * sp) % 2100;
        const r = 1.5 + random(`r${k}`) * 3;
        return <div key={k} style={{ position: "absolute", left: x + Math.sin(frame / 40 + k) * 12, top: y < -20 ? y + 2100 : y, width: r, height: r, borderRadius: r,
          background: `rgba(${a},${0.25 + random(`o${k}`) * 0.4})`, boxShadow: `0 0 ${r * 3}px rgba(${a},0.6)` }} />;
      })}
      <AbsoluteFill style={{ background: "radial-gradient(110% 75% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- pieces ----------
export const Glow: React.FC<{ accent: string; x: number; y: number; w: number; h: number; s?: number; r?: number; hot?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  accent, x, y, w, h, s = 1, r = 34, hot = 0.5, color, style, children,
}) => {
  const a = rgb(color ?? accent);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: r, boxSizing: "border-box",
      background: "linear-gradient(165deg, #1A1D19 0%, #0F110F 100%)", border: `2px solid rgba(${a},${0.35 + 0.4 * hot})`,
      boxShadow: `0 0 ${30 + 50 * hot}px rgba(${a},${0.18 + 0.3 * hot}), inset 0 1px 0 rgba(255,255,255,0.06)`,
      transform: `scale(${s})`, opacity: Math.min(1, s * 1.4), ...style }}>
      {children}
    </div>
  );
};

export const pop = (frame: number, at: number, fps: number, damping = 14) => (frame < at ? 0 : spring({ frame: frame - at, fps, config: { damping, stiffness: 170 } }));
export const out = (frame: number, at: number, d = 10) => interpolate(frame, [at, at + d], [1, 0], clamp);

export const Big: React.FC<{ children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties }> = ({ children, size, color = WHITE, style }) => (
  <div style={{ fontFamily: DU_FONT.display, fontWeight: 850, fontStretch: "125%", fontSize: size, lineHeight: 1, color, textAlign: "center", ...style }}>{children}</div>
);

// Scene 1: the two counters + the switch sliding toward OFF
const Counters: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = out(frame, f(W.hold) + 6, 10);
  if (frame > f(W.hold) + 18) return null;
  const s1 = pop(frame, f(W.thirty) - 8, fps);
  const n = Math.round(interpolate(frame, [f(W.thirty) - 4, f(W.thirty) + 14], [0, 30], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }));
  const s2 = pop(frame, f(W.two) - 2, fps, 10);
  const pulse = frame >= f(W.two) ? 0.5 + 0.5 * Math.sin((frame - f(W.two)) / 3.2) : 0;
  // switch: on (knob right) -> slides toward off from "turn"; freezes on "Hold" with a jolt
  const sw = pop(frame, f(W.turn) - 14, fps);
  const slide = interpolate(frame, [f(W.turn), f(W.hold)], [0, 0.72], { ...clamp, easing: (x) => x * x });
  const jolt = frame >= f(W.hold) ? Math.sin((frame - f(W.hold)) * 2.6) * Math.max(0, 8 - (frame - f(W.hold))) * 2 : 0;
  const on = 1 - slide;
  return (
    <AbsoluteFill style={{ opacity: o, transform: `translateY(${(1 - o) * -60}px)` }}>
      <Glow accent={accent} x={80} y={330} w={440} h={340} s={s1} hot={0.6}>
        <Big size={170} style={{ marginTop: 50 }}>{n}</Big>
        <Big size={52} color={accent} style={{ marginTop: 26 }}>LEADS</Big>
      </Glow>
      <Glow accent={accent} color={RED} x={560} y={330} w={440} h={340} s={s2} hot={0.4 + 0.6 * pulse}>
        <Big size={170} color={RED} style={{ marginTop: 50, transform: `scale(${1 + 0.08 * pulse})`, textShadow: `0 0 ${40 * pulse}px rgba(242,70,78,0.8)` }}>2</Big>
        <Big size={52} color={RED} style={{ marginTop: 26 }}>JOBS</Big>
      </Glow>
      <div style={{ position: "absolute", left: 270, top: 820, width: 540, height: 250, borderRadius: 125, boxSizing: "border-box", opacity: Math.min(1, sw * 1.4),
        transform: `scale(${0.8 + 0.2 * sw}) translateX(${jolt}px)`, background: `rgba(${rgb(accent)},${0.08 + 0.22 * on})`,
        border: `3px solid rgba(${rgb(accent)},${0.25 + 0.5 * on})`, boxShadow: `0 0 ${80 * on}px rgba(${rgb(accent)},${0.35 * on})` }}>
        <div style={{ position: "absolute", top: 22, left: 22 + (540 - 44 - 206) * on, width: 206, height: 206, borderRadius: 103,
          background: on > 0.5 ? accent : "#2A2D29", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
          <svg viewBox="0 0 24 24" width={110} height={110} style={{ margin: 48 }}>
            <path d="M12 3v8 M7.1 6.3a7 7 0 1 0 9.8 0" fill="none" stroke={on > 0.5 ? INK : GREY} strokeWidth={2.6} strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Scenes 2-3: the lead list, then every card flips to WAITED
const TIMES = ["9:14 PM", "6:02 PM", "8:47 PM", "7:30 AM", "12:15 PM", "10:41 PM"];
const LeadList: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = f(W.when);
  const leave = f(W.lead) - 6;
  if (frame < start || frame > leave + 16) return null;
  return (
    <AbsoluteFill>
      {TIMES.map((t, k) => {
        const s = pop(frame, start + k * 4, fps, 16);
        const flip = interpolate(frame, [f(W.they) + k * 6, f(W.they) + k * 6 + 8], [0, 1], clamp);
        const back = flip > 0.5;
        const gone = interpolate(frame, [leave + k * 1.5, leave + k * 1.5 + 10], [0, 1], { ...clamp, easing: (x) => x * x });
        return (
          <Glow key={k} accent={accent} color={back ? RED : accent} x={130} y={300 + k * 150} w={820} h={124} r={28} hot={back ? 0.55 : 0.3}
            style={{ transform: `translateX(${(1 - s) * 900 - gone * 1200}px) scaleX(${Math.max(0.02, Math.abs(Math.cos(flip * Math.PI)))})`, opacity: Math.min(1, s * 2) }}>
            {!back ? (
              <>
                <div style={{ position: "absolute", left: 28, top: 30, width: 64, height: 64, borderRadius: 32, background: `rgba(${rgb(accent)},0.25)`, border: `2px solid rgba(${rgb(accent)},0.6)` }} />
                <div style={{ position: "absolute", left: 120, top: 38, width: 210 + ((k * 67) % 150), height: 20, borderRadius: 10, background: "rgba(255,255,255,0.55)" }} />
                <div style={{ position: "absolute", left: 120, top: 72, width: 140 + ((k * 41) % 90), height: 14, borderRadius: 7, background: "rgba(255,255,255,0.18)" }} />
                <div style={{ position: "absolute", right: 34, top: 40, fontFamily: DU_FONT.ui, fontWeight: 700, fontSize: 38, color: WHITE }}>{t}</div>
              </>
            ) : (
              <>
                <div style={{ position: "absolute", left: 28, top: 30, width: 64, height: 64, borderRadius: 32, background: "rgba(242,70,78,0.18)", border: "2px solid rgba(242,70,78,0.6)" }} />
                <div style={{ position: "absolute", left: 120, top: 38, width: 210 + ((k * 67) % 150), height: 20, borderRadius: 10, background: "rgba(255,255,255,0.25)" }} />
                <div style={{ position: "absolute", right: 28, top: 28, padding: "10px 26px", borderRadius: 999, background: RED, fontFamily: DU_FONT.display, fontWeight: 850,
                  fontStretch: "115%", fontSize: 40, color: "#1a0506", boxShadow: "0 0 30px rgba(242,70,78,0.6)" }}>WAITED</div>
              </>
            )}
          </Glow>
        );
      })}
    </AbsoluteFill>
  );
};

// A phone with chat bubbles (scenes 4-5 the slow way, scene 6 the fix)
export const Bubble: React.FC<{ side: "in" | "out"; time: string; s: number; color: string; hot?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ side, time, s, color, hot = 0, children, style }) => (
  <div style={{ alignSelf: side === "in" ? "flex-start" : "flex-end", width: 420, borderRadius: 34, padding: "26px 30px", boxSizing: "border-box",
    background: side === "in" ? "#1E211D" : `rgba(${rgb(color)},0.16)`, border: `2px solid rgba(${rgb(color)},${0.3 + 0.5 * hot})`,
    boxShadow: `0 0 ${20 + 50 * hot}px rgba(${rgb(color)},${0.15 + 0.4 * hot})`, transform: `scale(${s})`, opacity: Math.min(1, s * 1.6),
    transformOrigin: side === "in" ? "0% 100%" : "100% 100%", position: "relative", ...style }}>
    {children ?? (
      <>
        <div style={{ width: 300, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.4)", marginBottom: 14 }} />
        <div style={{ width: 220, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.22)", marginBottom: 22 }} />
      </>
    )}
    <div style={{ fontFamily: DU_FONT.ui, fontWeight: 700, fontSize: 40, color: hot > 0.2 ? color : WHITE }}>{time}</div>
  </div>
);

export const Phone: React.FC<{ s: number; x?: number; children: React.ReactNode; accent: string }> = ({ s, x = 0, children, accent }) => (
  <div style={{ position: "absolute", left: 170 + x, top: 250, width: 740, height: 1080, borderRadius: 80, boxSizing: "border-box", padding: "110px 50px 60px",
    background: "linear-gradient(170deg, #151814 0%, #0B0D0B 100%)", border: "3px solid rgba(255,255,255,0.12)",
    boxShadow: `0 0 70px rgba(${rgb(accent)},0.18), 0 50px 120px rgba(0,0,0,0.7)`, transform: `translateY(${(1 - s) * 500}px) scale(${0.85 + 0.15 * s})`,
    opacity: Math.min(1, s * 1.5), display: "flex", flexDirection: "column", gap: 40 }}>
    <div style={{ position: "absolute", top: 34, left: 300, width: 140, height: 34, borderRadius: 17, background: "#000" }} />
    {children}
  </div>
);

export const Clock: React.FC<{ p: number; color: string }> = ({ p, color }) => {
  // 9:14 PM -> 11:52 AM next day = 14 h 38 min
  const mins = 21 * 60 + 14 + p * (14 * 60 + 38);
  const hr = ((mins / 60) % 12) * 30;
  const mn = (mins % 60) * 6;
  return (
    <svg width={190} height={190} viewBox="-100 -100 200 200" style={{ alignSelf: "center" }}>
      <circle r={88} fill="#121411" stroke={color} strokeWidth={5} strokeDasharray={p > 0 && p < 1 ? "14 10" : undefined} />
      {Array.from({ length: 12 }, (_, k) => <line key={k} x1={0} y1={-74} x2={0} y2={-64} stroke="rgba(255,255,255,0.35)" strokeWidth={4} transform={`rotate(${k * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-44} stroke={WHITE} strokeWidth={8} strokeLinecap="round" transform={`rotate(${hr})`} />
      <line x1={0} y1={0} x2={0} y2={-66} stroke={color} strokeWidth={5} strokeLinecap="round" transform={`rotate(${mn})`} />
      <circle r={7} fill={WHITE} />
    </svg>
  );
};

const SlowReply: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = f(W.lead) - 2;
  const end = f(W.so) + 4;
  if (frame < start || frame > end + 14) return null;
  const s = pop(frame, start, fps, 16) * out(frame, end, 12);
  const form = pop(frame, f(W.in), fps);
  const spin = interpolate(frame, [f(W.first), f(W.at1152) + 22], [0, 1], { ...clamp, easing: (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2) });
  const reply = pop(frame, f(W.at1152) + 20, fps);
  const hotForm = interpolate(frame, [f(W.at914), f(W.at914) + 6, f(W.at914) + 30], [0, 1, 0.2], clamp);
  // the lead card leaves: stamp on "booked", then slides off right
  const stamp = pop(frame, f(W.booked), fps, 9);
  const slide = interpolate(frame, [f(W.booked) + 12, f(W.booked) + 28], [0, 1], { ...clamp, easing: (x) => x * x });
  return (
    <Phone s={s} accent={accent}>
      <Bubble side="in" time="9:14 PM" s={form} color={accent} hot={hotForm} style={{ transform: `translateX(${slide * 900}px) scale(${form})` }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 20 }}>
          <div style={{ width: 54, height: 54, borderRadius: 27, background: `rgba(${rgb(accent)},0.3)` }} />
          <div style={{ width: 230, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.45)" }} />
        </div>
        <div style={{ width: 320, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.2)", marginBottom: 20 }} />
        {stamp > 0 ? (
          <div style={{ position: "absolute", right: -30, top: 40, transform: `rotate(-10deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 2), padding: "8px 18px",
            border: `5px solid ${RED}`, borderRadius: 14, color: RED, fontFamily: DU_FONT.display, fontWeight: 850, fontStretch: "110%", fontSize: 34, background: "rgba(7,9,7,0.85)", whiteSpace: "nowrap" }}>
            BOOKED ELSEWHERE
          </div>
        ) : null}
      </Bubble>
      <div style={{ opacity: interpolate(frame, [f(W.first) - 10, f(W.first)], [0, 1], clamp) }}>
        <Clock p={spin} color={spin > 0 && spin < 1 ? accent : GREY} />
      </div>
      <Bubble side="out" time="11:52 AM" s={reply} color={RED} hot={interpolate(frame, [f(W.at1152) + 20, f(W.at1152) + 30], [0, 0.7], clamp)} />
    </Phone>
  );
};

// "the fix isn't a bigger budget": a $ that inflates, then a red X
const Budget: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = f(W.so) + 4;
  const end = f(W.its) - 6;
  if (frame < start || frame > end + 12) return null;
  const s = pop(frame, start, fps) * out(frame, end, 10);
  const grow = 1 + 0.45 * pop(frame, f(W.bigger), fps, 10);
  const x = pop(frame, f(W.budget), fps, 9);
  const shake = frame >= f(W.budget) && frame < f(W.budget) + 8 ? Math.sin((frame - f(W.budget)) * 2.5) * 10 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <Glow accent={accent} x={340} y={520} w={400} h={400} r={200} s={s * grow} hot={0.6}>
        <Big size={250} color={accent} style={{ marginTop: 70 }}>$</Big>
      </Glow>
      {x > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, x * 2) * s }}>
          <g transform={`translate(540 720) scale(${1.8 - 0.8 * x})`}>
            <path d="M -230 -230 L 230 230 M 230 -230 L -230 230" stroke={RED} strokeWidth={34} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 20px rgba(242,70,78,0.7))" }} />
          </g>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// the fix: reply in 8 seconds, then a call rings
const FastReply: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = f(W.its) - 4;
  const end = END_AT - 10;
  if (frame < start || frame > end + 14) return null;
  const s = pop(frame, start, fps, 16) * out(frame, end, 12);
  const form = pop(frame, start + 4, fps);
  const reply = pop(frame, f(W.text), fps, 11);
  const hot = interpolate(frame, [f(W.seconds), f(W.seconds) + 8], [0.3, 1], clamp);
  const call = pop(frame, f(W.person), fps, 11);
  const ring = frame >= f(W.calls) ? (frame - f(W.calls)) % 24 / 24 : 0;
  const wob = frame >= f(W.calls) ? Math.sin((frame - f(W.calls)) * 1.4) * 8 * (((frame - f(W.calls)) % 24) < 12 ? 1 : 0) : 0;
  return (
    <Phone s={s} accent={accent}>
      <Bubble side="in" time="9:14 PM" s={form} color={accent}>
        <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 20 }}>
          <div style={{ width: 54, height: 54, borderRadius: 27, background: `rgba(${rgb(accent)},0.3)` }} />
          <div style={{ width: 230, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.45)" }} />
        </div>
        <div style={{ width: 320, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.2)", marginBottom: 20 }} />
      </Bubble>
      <Bubble side="out" time="9:14:08 PM" s={reply} color={accent} hot={hot} />
      <div style={{ alignSelf: "center", marginTop: 10, position: "relative", width: 200, height: 200, transform: `scale(${call})`, opacity: Math.min(1, call * 2) }}>
        {[0, 0.5].map((d, k) => {
          const r = (ring + d) % 1;
          return frame >= f(W.calls) ? <div key={k} style={{ position: "absolute", inset: -r * 90, borderRadius: "50%", border: `3px solid rgba(${rgb(accent)},${0.7 * (1 - r)})` }} /> : null;
        })}
        <div style={{ position: "absolute", inset: 0, borderRadius: 100, background: accent, boxShadow: `0 0 70px rgba(${rgb(accent)},0.7)`, transform: `rotate(${wob}deg)` }}>
          <svg viewBox="0 0 24 24" width={100} height={100} style={{ margin: 50 }}>
            <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill={INK} />
          </svg>
        </div>
      </div>
    </Phone>
  );
};

// end card: ELEVATE, a line drawing under it, "Month to month", "Free 15-min call - link in bio"
const EndCard: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < END_AT) return null;
  const s = pop(frame, END_AT, fps, 15);
  const line = interpolate(frame, [END_AT + 10, END_AT + 30], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const m = pop(frame, f(W.month), fps);
  const c = pop(frame, f(W.link), fps);
  return (
    <AbsoluteFill>
      <Big size={150} style={{ position: "absolute", left: 0, right: 0, top: 620, letterSpacing: 6, opacity: Math.min(1, s * 1.5), transform: `scale(${1.25 - 0.25 * s})`, filter: `blur(${(1 - s) * 12}px)` }}>ELEVATE</Big>
      <div style={{ position: "absolute", left: 540 - 380 * line, width: 760 * line, top: 800, height: 8, borderRadius: 4, background: accent, boxShadow: `0 0 30px rgba(${rgb(accent)},0.8)` }} />
      <Big size={64} color={WHITE} style={{ position: "absolute", left: 0, right: 0, top: 880, opacity: Math.min(1, m * 1.5), transform: `translateY(${(1 - m) * 30}px)` }}>Month to month</Big>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center", opacity: Math.min(1, c * 1.5), transform: `scale(${0.8 + 0.2 * c})` }}>
        <div style={{ padding: "24px 44px", borderRadius: 999, background: accent, color: INK, fontFamily: DU_FONT.display, fontWeight: 850, fontStretch: "110%", fontSize: 44,
          boxShadow: `0 0 50px rgba(${rgb(accent)},0.5)` }}>Free 15-min call - link in bio</div>
      </div>
    </AbsoluteFill>
  );
};

// captions: 2-4 words in a dark pill, bottom third; the key word in a glow-colour pill. Off once the end card speaks.
const KEY = new Set(["30", "leads", "2", "jobs", "off", "hold", "waited", "9:14", "11:52", "booked", "fix", "budget", "text", "seconds", "person", "hour", "local"]);
type Chunk = { from: number; to: number; words: string[] };
const chunks = (() => {
  const out: Chunk[] = [];
  let cur: string[] = [];
  let from = 0;
  WORDS.forEach((w, i) => {
    if (!cur.length) from = f(i);
    cur.push(w.text);
    const next = WORDS[i + 1];
    const brk = i === W.waited || /[.,?!]$/.test(w.text) || cur.length >= 4 || (cur.length >= 2 && next && next.startMs - w.endMs > 250) || !next;
    if (brk) { out.push({ from, to: next ? f(i + 1) : fe(i) + 10, words: cur }); cur = []; }
  });
  return out;
})();
const Captions: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  if (frame >= f(W.month)) return null;
  const c = chunks.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  const s = interpolate(frame, [c.from, c.from + 4], [0.9, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1440, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center", padding: "18px 30px", borderRadius: 999, background: "rgba(10,12,10,0.88)", border: "1.5px solid rgba(255,255,255,0.1)",
        transform: `scale(${s})`, fontFamily: DU_FONT.ui, fontWeight: 800, fontSize: 56, color: WHITE, whiteSpace: "nowrap" }}>
        {c.words.map((w, k) => {
          const key = KEY.has(w.toLowerCase().replace(/[.,?!]/g, ""));
          return <span key={k} style={key ? { background: accent, color: INK, borderRadius: 999, padding: "2px 22px" } : undefined}>{w.replace(/[.,]$/, "")}</span>;
        })}
      </div>
    </div>
  );
};

// sound: a cue per visual event (frames = where the peak lands)
const CUES: Sfx[] = [
  { at: f(W.thirty) - 6, f: "whoosh-in", v: 0.45 }, { at: f(W.thirty) + 14, f: "hit", v: 0.55 },
  { at: f(W.two), f: "hit", v: 0.7 },
  { at: f(W.turn) + 6, f: "whoosh-in", v: 0.35 }, { at: f(W.hold), f: "hit", v: 0.75 },
  { at: f(W.when) + 6, f: "whoosh-in", v: 0.4 },
  ...[0, 1, 2, 3, 4, 5].map((k): Sfx => ({ at: f(W.they) + k * 6 + 4, f: "tick", v: 0.75 })),
  { at: f(W.lead) - 2, f: "whoosh-out", v: 0.4 }, { at: f(W.lead) + 6, f: "whoosh-in", v: 0.35 },
  { at: f(W.in) + 2, f: "tick", v: 0.6 }, { at: f(W.at1152) + 22, f: "tick", v: 0.6 },
  { at: f(W.booked) + 3, f: "hit", v: 0.7 }, { at: f(W.booked) + 16, f: "whoosh-out", v: 0.45 },
  { at: f(W.so) + 8, f: "whoosh-in", v: 0.35 }, { at: f(W.budget) + 2, f: "hit", v: 0.7 },
  { at: f(W.its), f: "shimmer", v: 0.6 }, { at: f(W.text) + 4, f: "tick", v: 0.7 },
  ...[0, 24, 48].map((d): Sfx => ({ at: f(W.calls) + d, f: "tick", v: 0.55 })),
  { at: END_AT - 6, f: "whoosh-out", v: 0.45 }, { at: END_AT + 6, f: "hit", v: 0.7 },
  { at: f(W.month) + 4, f: "tick", v: 0.6 }, { at: f(W.link) + 4, f: "shimmer", v: 0.5 },
];

export const A1AdsWaited: React.FC<A1Props> = ({ accent }) => {
  const frame = useCurrentFrame();
  const lift = interpolate(frame, [f(W.its) - 4, f(W.its) + 16], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Ground accent={accent} lift={lift} />
      <Counters accent={accent} />
      <LeadList accent={accent} />
      <SlowReply accent={accent} />
      <Budget accent={accent} />
      <FastReply accent={accent} />
      <EndCard accent={accent} />
      <Captions accent={accent} />
      <Audio src={staticFile("recordings/a1-ads-waited.fixed.m4a")} volume={0.8} />
      <SfxTrack cues={CUES.map((c) => ({ ...c, v: (c.v ?? 1) * 0.7 }))} />
    </AbsoluteFill>
  );
};
