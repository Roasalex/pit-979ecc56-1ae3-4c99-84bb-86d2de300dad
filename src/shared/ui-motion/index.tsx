// "ui-motion" style pieces (styles/ui-motion/STYLE.md): mood glow background, wide headline with one accent word,
// 3D-tilted UI card, calendar grid with No-show / Booked / Showed states, incoming-call phone, glowing number,
// whip-blur word swap, end card with a clicked pill button. Every word and number comes from props.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { UM, UM_UI, UM_WIDE } from "../../../styles/ui-motion/theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0, 0, 1) });
const useSpring = (from: number, damping = 14, stiffness = 170) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - from, fps, config: { damping, stiffness } });
};

// ---------------------------------------------------------------- background
/** Dark base with one big soft glow: "pain" (red, from below) or "cool" (from above). Grain + vignette. */
export const MoodBg: React.FC<{ mood?: "pain" | "cool"; from?: number }> = ({ mood = "cool", from = 0 }) => {
  const frame = useCurrentFrame();
  const breathe = 1 + 0.04 * Math.sin((frame - from) / 20);
  const glow = mood === "pain"
    ? `radial-gradient(ellipse ${70 * breathe}% ${45 * breathe}% at 55% 82%, ${UM.glowPain} 0%, transparent 70%)`
    : `radial-gradient(ellipse ${75 * breathe}% ${40 * breathe}% at 50% 8%, ${UM.glowCool} 0%, transparent 72%)`;
  return (
    <AbsoluteFill style={{ background: UM.bg }}>
      <AbsoluteFill style={{ background: glow }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
      <Grain />
    </AbsoluteFill>
  );
};
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay" }}>
      <filter id={`g${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed % 50} /></filter>
      <rect width="100%" height="100%" filter={`url(#g${seed})`} />
    </svg>
  );
};

// ---------------------------------------------------------------- headline
/** 1-2 lines, Unbounded 900 caps, one accent word (pain red or good green). Words rise in with a slight stagger. */
export const WideHeadline: React.FC<{ lines: string[]; accent?: string; tone?: "pain" | "good"; from: number; y?: number; size?: number }> = ({ lines, accent, tone = "pain", from, y = 380, size = 92 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let n = 0;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, textAlign: "center", fontFamily: UM_WIDE, fontWeight: 900, fontSize: size, lineHeight: 0.98,
      letterSpacing: -1, textTransform: "uppercase", color: UM.white, textShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>
      {lines.map((l, i) => (
        <div key={i}>
          {l.split(" ").map((w, j) => {
            const k = n++;
            const s = spring({ frame: frame - from - k * 2, fps, config: { damping: 16, stiffness: 220 } });
            const bare = (x: string) => x.replace(/[.,?!:"]/g, "").toUpperCase();
            const isAccent = !!accent && bare(w) === bare(accent);
            return (
              <span key={j} style={{ display: "inline-block", margin: "0 0.12em", opacity: s, transform: `translateY(${(1 - s) * 30}px)`,
                color: isAccent ? (tone === "pain" ? UM.pain : UM.good) : UM.white }}>{w}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Whip-blur swap: the word smears in sideways with motion blur. */
export const WhipWord: React.FC<{ text: string; from: number; y?: number; size?: number; color?: string }> = ({ text, from, y = 880, size = 110, color = UM.white }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, from, from + 7);
  const blur = (1 - p) * 26;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: UM_WIDE, fontWeight: 900, fontSize: size, color, textTransform: "uppercase",
      transform: `translateX(${(1 - p) * -380}px) scaleX(${1 + (1 - p) * 0.5})`, filter: `blur(${blur}px)`, opacity: Math.min(1, p * 2.5) }}>{text}</div>
  );
};

// ---------------------------------------------------------------- 3D UI card
/** A dark UI card tilted in 3D that swings flatter as it lands. rows: [label, value, sub?]. */
export const TiltCard: React.FC<{ title: string; tag?: string; rows: [string, string, string?][]; from: number; y?: number; width?: number; example?: boolean }> = ({ title, tag, rows, from, y = 700, width = 760, example }) => {
  const frame = useCurrentFrame();
  const s = useSpring(from, 16, 110);
  const settle = ease(frame, from, from + 40);
  return (
    <div style={{ position: "absolute", left: (1080 - width) / 2, top: y, width, perspective: 1600 }}>
      <div style={{ background: UM.card, border: `1.5px solid ${UM.cardLine}`, borderRadius: 30, padding: "34px 40px", fontFamily: UM_UI, color: UM.white, opacity: s,
        transform: `translateY(${(1 - s) * 120}px) rotateX(${26 - 10 * settle}deg) rotateY(${-16 + 6 * settle}deg) rotateZ(${3 - settle}deg)`, transformStyle: "preserve-3d",
        boxShadow: "0 60px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.03) inset" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 700 }}>
          <span>{title}</span>{tag ? <span style={{ color: UM.grey, fontWeight: 500, fontSize: 22 }}>{tag}</span> : null}
        </div>
        {rows.map(([l, v, sub], k) => {
          const a = ease(frame, from + 10 + k * 8, from + 20 + k * 8);
          return (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 30, opacity: a }}>
              <span style={{ fontSize: 28, color: "#D4D4DA" }}>{l}{sub ? <div style={{ fontSize: 20, color: UM.grey, marginTop: 6 }}>{sub}</div> : null}</span>
              <span style={{ fontFamily: UM_WIDE, fontWeight: 800, fontSize: 52 }}>{v}</span>
            </div>
          );
        })}
        {example ? <div style={{ marginTop: 22, fontSize: 18, letterSpacing: 4, color: UM.grey, fontWeight: 700 }}>EXAMPLE</div> : null}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- calendar grid
export type Cell = "empty" | "noshow" | "booked" | "showed";
/** 5-column calendar in 3D; each cell flips to its state at `at`. */
export const CalendarGrid: React.FC<{ cells: { state: Cell; at: number; time?: string }[]; from: number; y?: number; days?: string[]; pop?: { cell: number; title: string; value: string; at: number } }> = ({ cells, from, y = 720, days = ["MON", "TUE", "WED", "THU", "FRI"], pop }) => {
  const frame = useCurrentFrame();
  const s = useSpring(from, 16, 110);
  const settle = ease(frame, from, from + 45);
  const color = (st: Cell) => (st === "noshow" ? UM.noShowCell : st === "booked" ? UM.booked : st === "showed" ? UM.good : "#1B1B21");
  const ink = (st: Cell) => (st === "noshow" ? UM.pain : st === "booked" ? "#121216" : UM.white);
  const label = (st: Cell) => (st === "noshow" ? "No-show" : st === "booked" ? "Booked" : st === "showed" ? "Showed" : "");
  return (
    <div style={{ position: "absolute", left: 70, width: 940, top: y, perspective: 1700 }}>
      <div style={{ background: "#18181D", border: `1.5px solid ${UM.cardLine}`, borderRadius: 30, padding: 22, opacity: s, fontFamily: UM_UI,
        transform: `translateY(${(1 - s) * 140}px) rotateX(${30 - 12 * settle}deg) rotateZ(${-4 + 2 * settle}deg)`, boxShadow: "0 70px 100px rgba(0,0,0,0.6)", position: "relative" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, color: UM.grey, fontSize: 20, fontWeight: 700, textAlign: "center", marginBottom: 12 }}>
          {days.map((d) => <div key={d}>{d}</div>)}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
          {cells.map((c, k) => {
            const on = frame >= c.at;
            const p = ease(frame, c.at, c.at + 8);
            const st: Cell = on ? c.state : "empty";
            return (
              <div key={k} style={{ height: 150, borderRadius: 16, background: color(st), padding: "12px 14px", display: "flex", flexDirection: "column", justifyContent: "space-between",
                transform: `scale(${on ? 0.92 + 0.08 * p : 1})`, boxShadow: st === "showed" ? "0 0 30px rgba(61,203,138,0.35)" : undefined }}>
                <span style={{ fontSize: 18, color: st === "empty" ? "#4A4A55" : st === "booked" ? "rgba(18,18,22,0.6)" : "rgba(255,255,255,0.75)" }}>{c.time ?? ""}</span>
                <span style={{ fontSize: 22, fontWeight: 700, color: ink(st), opacity: p }}>{st === "showed" ? "✓ " : ""}{label(st)}</span>
              </div>
            );
          })}
        </div>
        {pop && frame >= pop.at ? <PopOver {...pop} /> : null}
      </div>
    </div>
  );
};
const PopOver: React.FC<{ cell: number; title: string; value: string; at: number }> = ({ cell, title, value, at }) => {
  const s = useSpring(at, 12, 200);
  const col = cell % 5, row = Math.floor(cell / 5);
  return (
    <div style={{ position: "absolute", left: 22 + col * 182 - 30, top: 60 + row * 162 + 40, width: 300, padding: "18px 22px", borderRadius: 20,
      background: "rgba(40,44,52,0.75)", backdropFilter: "blur(16px)", border: "1.5px solid rgba(255,255,255,0.18)", transform: `scale(${0.7 + 0.3 * s})`, opacity: s,
      boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: UM.good }}>✓ {title}</div>
      <div style={{ fontFamily: UM_WIDE, fontWeight: 900, fontSize: 64, color: UM.white, marginTop: 6 }}>{value}</div>
    </div>
  );
};

// ---------------------------------------------------------------- phone: incoming call
export const IncomingCall: React.FC<{ name: string; sub: string; chip?: { text: string; at: number }; from: number; y?: number; example?: boolean }> = ({ name, sub, chip, from, y = 560, example }) => {
  const frame = useCurrentFrame();
  const s = useSpring(from, 15, 120);
  const ring = Math.sin((frame - from) / 3) * (frame - from < 40 ? 1 : 0);
  const chipS = useSpring(chip?.at ?? 1e9, 11, 220);
  return (
    <div style={{ position: "absolute", left: 250, top: y, width: 580, height: 1160, perspective: 1600 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 90, background: "linear-gradient(170deg, #26262E, #121216 60%, #241B2E)", border: "8px solid #2E2E36",
        boxShadow: "0 80px 120px rgba(0,0,0,0.6)", opacity: s, transform: `translateY(${(1 - s) * 160}px) rotateY(${-10 + 10 * s}deg) rotateZ(${ring * 1.2}deg)`, fontFamily: UM_UI, color: UM.white, textAlign: "center" }}>
        <div style={{ position: "absolute", left: "50%", top: 24, width: 150, height: 40, marginLeft: -75, borderRadius: 30, background: "#000" }} />
        <div style={{ marginTop: 230, width: 190, height: 190, borderRadius: 999, background: UM.pain, display: "inline-flex", alignItems: "center", justifyContent: "center",
          fontFamily: UM_WIDE, fontWeight: 900, fontSize: 90, boxShadow: `0 0 ${50 + 20 * Math.abs(ring)}px rgba(245,47,57,0.45)` }}>{name[0]}</div>
        <div style={{ fontSize: 72, fontWeight: 700, marginTop: 40 }}>{name}</div>
        <div style={{ fontSize: 32, color: "#C9C9D1", marginTop: 12 }}>{sub}</div>
        {chip && frame >= chip.at ? (
          <div style={{ margin: "48px 40px 0", padding: "24px 28px", borderRadius: 24, background: "#1E3A2E", border: "1.5px solid rgba(61,203,138,0.5)", display: "flex", alignItems: "center", gap: 18,
            fontSize: 34, fontWeight: 700, transform: `scale(${0.7 + 0.3 * chipS})`, opacity: chipS }}>
            <span style={{ width: 46, height: 46, borderRadius: 99, background: UM.good, display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#0B2A1C" }}>✓</span>{chip.text}
          </div>
        ) : null}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 110, display: "flex", justifyContent: "center", gap: 46 }}>
          {[0, 1, 2].map((k) => <div key={k} style={{ width: 92, height: 92, borderRadius: 99, background: "#3A3A44" }} />)}
        </div>
        {example ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 50, fontSize: 20, letterSpacing: 5, color: UM.grey, fontWeight: 700 }}>EXAMPLE</div> : null}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- big glowing number
export const GlowNumber: React.FC<{ value: string; label?: string; from: number; tone?: "pain" | "good"; y?: number }> = ({ value, label, from, tone = "good", y = 820 }) => {
  const frame = useCurrentFrame();
  const s = useSpring(from, 12, 180);
  const c = tone === "good" ? UM.good : UM.pain;
  const flicker = 0.85 + 0.15 * random(`f${Math.floor(frame / 3)}`);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: s, transform: `scale(${0.8 + 0.2 * s})` }}>
      <div style={{ fontFamily: UM_WIDE, fontWeight: 900, fontSize: 200, color: c, textShadow: `0 0 ${60 * flicker}px ${c}88, 0 0 140px ${c}44` }}>{value}</div>
      {label ? <div style={{ fontFamily: UM_UI, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: UM.grey, marginTop: 10, textTransform: "uppercase" }}>{label}</div> : null}
    </div>
  );
};

// ---------------------------------------------------------------- end card
/** Logo (or wordmark) builds from scattered slices, two-line question, glowing pill clicked by a cursor, URL. */
export const UmEndCard: React.FC<{ mark: string; logo?: { src: string; aspect: number }; lines: [string, string]; button: string; url: string; from: number }> = ({ mark, logo, lines, button, url, from }) => {
  const frame = useCurrentFrame();
  const build = ease(frame, from, from + 22);
  const q = useSpring(from + 10, 15, 170);
  const b = useSpring(from + 18, 13, 190);
  const click = from + 40;
  const cur = ease(frame, from + 22, click);
  const press = frame >= click && frame < click + 6 ? 0.92 : 1;
  return (
    <AbsoluteFill style={{ fontFamily: UM_WIDE, textAlign: "center" }}>
      {logo ? <LogoBuild src={logo.src} aspect={logo.aspect} build={build} /> : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, fontWeight: 900, fontSize: 130, color: UM.white, letterSpacing: -2, filter: `blur(${(1 - build) * 8}px)`, opacity: build }}>
          {mark.split("").map((ch, k) => (
            <span key={k} style={{ display: "inline-block", transform: `translate(${(1 - build) * (random(`x${k}`) - 0.5) * 300}px, ${(1 - build) * (random(`y${k}`) - 0.5) * 200}px)` }}>{ch}</span>
          ))}
        </div>
      )}
      <div style={{ position: "absolute", left: 60, right: 60, top: 840, fontWeight: 900, fontSize: 64, lineHeight: 1.02, opacity: q, transform: `translateY(${(1 - q) * 30}px)` }}>
        <div style={{ color: UM.white }}>{lines[0]}</div>
        <div style={{ color: UM.pain }}>{lines[1]}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, opacity: b }}>
        <span style={{ display: "inline-block", background: UM.pain, color: UM.white, fontFamily: UM_UI, fontWeight: 700, fontSize: 46, padding: "26px 64px", borderRadius: 999,
          boxShadow: `0 0 60px rgba(245,47,57,0.55)`, transform: `scale(${(0.8 + 0.2 * b) * press})` }}>{button}</span>
      </div>
      <svg width={70} height={70} viewBox="0 0 24 24" style={{ position: "absolute", left: 640 - 160 * (1 - cur), top: 1110 + 260 * (1 - cur), opacity: cur > 0 ? 1 : 0, transform: `scale(${press})` }}>
        <path d="M5 3l14 8-6 1.5L10 19z" fill="#fff" stroke="#000" strokeWidth={1.2} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1200, fontFamily: UM_UI, fontWeight: 500, fontSize: 30, color: UM.grey, opacity: b }}>{url}</div>
    </AbsoluteFill>
  );
};

/** The logo cut into 14 vertical slices that fly in from scattered spots and lock together. */
const LogoBuild: React.FC<{ src: string; aspect: number; build: number }> = ({ src, aspect, build }) => {
  const w = 620, h = w / aspect, N = 14;
  return (
    <div style={{ position: "absolute", left: (1080 - w) / 2, top: 800 - h - 20, width: w, height: h, opacity: Math.min(1, build * 1.6) }}>
      {Array.from({ length: N }, (_, k) => {
        const off = 1 - build;
        return (
          <div key={k} style={{ position: "absolute", left: (w / N) * k, top: 0, width: w / N + 1, height: h, overflow: "hidden",
            transform: `translate(${off * (random(`lx${k}`) - 0.5) * 420}px, ${off * (random(`ly${k}`) - 0.5) * 260}px)`, filter: `blur(${off * 6}px)` }}>
            <Img src={src} style={{ position: "absolute", left: -(w / N) * k, top: 0, width: w, height: h }} />
          </div>
        );
      })}
    </div>
  );
};
