// Style reference "depth-ui" (from an agency ad reel the creator likes, measured 2026-12-01; see STYLE.md): pieces to reuse,
// already recoloured in Elevate's palette. Headline font: Archivo at expanded width (self-hosted variable font), the closest
// free match to the reel's wide heavy grotesk. UI text inside the cards: Inter (Elevate's font).
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";
import archivoWdth from "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2";
import { EL, EL_FONT } from "../../brand/elevate/theme";

loadFont({ family: "Depth Archivo", url: archivoWdth, weight: "100 900", stretch: "62% 125%" });

export const DU_FONT = { display: "Depth Archivo", ui: EL_FONT };

/** Palette: the reel's roles, Elevate's colours. Problem = Elevate red; payoff = gold (the system-map series' accent,
 *  not on the draft brand sheet yet); "showed" = green; grounds = near-black with a coloured floor glow. */
export const DU = {
  ink: "#07070A",
  ink2: "#121218",
  card: "#1A1B21",
  cardHi: "#26272F",
  edge: "rgba(255,255,255,0.08)",
  paper: EL.paper,
  grey: "#8C8D96",
  red: EL.red,
  gold: "#CFA54E",
  green: "#22C98A",
};

export type Glow = "red" | "gold" | "green" | "none";
const GLOW: Record<Glow, string> = { red: "245,47,57", gold: "207,165,78", green: "34,201,138", none: "120,120,140" };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** The ground: near-black, a soft coloured glow rising from the floor, a faint perspective floor grid, a vignette.
 *  glowFrom/glowTo cross-fade the glow colour (the reel shifts red -> brand colour as the story turns). */
export const Stage: React.FC<{ glow?: Glow; glowTo?: Glow; mixAt?: number; children?: React.ReactNode }> = ({ glow = "none", glowTo, mixAt = 0, children }) => {
  const frame = useCurrentFrame();
  const mix = glowTo ? interpolate(frame, [mixAt, mixAt + 20], [0, 1], clamp) : 0;
  const breathe = 0.85 + 0.15 * Math.sin(frame / 22);
  const layer = (g: Glow, o: number) => (
    <AbsoluteFill style={{ opacity: o * breathe, background: `radial-gradient(70% 38% at 50% 92%, rgba(${GLOW[g]},0.42) 0%, rgba(${GLOW[g]},0.10) 45%, rgba(0,0,0,0) 75%)` }} />
  );
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${DU.ink2} 0%, ${DU.ink} 55%, #050507 100%)`, overflow: "hidden" }}>
      {layer(glow, 1 - mix)}
      {glowTo ? layer(glowTo, mix) : null}
      {/* floor grid, laid back in perspective and drifting slowly toward camera */}
      <div style={{ position: "absolute", left: -1080, right: -1080, top: 1180, height: 1400, transformOrigin: "50% 0%", transform: "perspective(900px) rotateX(72deg)",
        backgroundImage: "linear-gradient(rgba(255,255,255,0.07) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.07) 2px, transparent 2px)",
        backgroundSize: "140px 140px", backgroundPosition: `0 ${(frame * 1.2) % 140}px`,
        maskImage: "linear-gradient(180deg, transparent 0%, black 30%, black 60%, transparent 100%)", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 30%, black 60%, transparent 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)" }} />
      {children}
    </AbsoluteFill>
  );
};

/** Kinetic headline: wide heavy caps, centred in the top band. Each word slams in (scale down from 1.35, motion blur
 *  clearing, 3-frame stagger); the whole line blurs out at `out`. Accent words take the accent colour. */
export type Word = { t: string; accent?: boolean };
export const Kinetic: React.FC<{ lines: Word[][]; at: number; out?: number; accent?: string; size?: number; top?: number }> = ({ lines, at, out, accent = DU.red, size = 92, top = 250 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at || (out !== undefined && frame >= out + 8)) return null;
  const gone = out === undefined ? 0 : interpolate(frame, [out, out + 8], [0, 1], clamp);
  let k = 0;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top, textAlign: "center", fontFamily: DU_FONT.display, fontWeight: 850, fontStretch: "125%",
      fontSize: size, lineHeight: 0.98, letterSpacing: -1, textTransform: "uppercase", opacity: 1 - gone, filter: `blur(${gone * 16}px)`,
      transform: `scale(${1 + gone * 0.08})` }}>
      {lines.map((line, li) => (
        <div key={li}>
          {line.map((w, wi) => {
            const s = spring({ frame: frame - at - 3 * k++, fps, config: { damping: 16, stiffness: 220, mass: 0.7 } });
            return (
              <span key={wi} style={{ display: "inline-block", margin: "0 0.12em", color: w.accent ? accent : DU.paper, opacity: Math.min(1, s * 2),
                transform: `scale(${1.35 - 0.35 * s}) translateY(${(1 - s) * 24}px)`, filter: `blur(${(1 - s) * 14}px)`, textShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>{w.t}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** A glossy UI card floating in 3D: perspective tilt, slow drift, depth-of-field blur, soft contact shadow. */
export const Card3D: React.FC<{ x: number; y: number; w: number; h: number; rx?: number; ry?: number; rz?: number; blur?: number; at?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, h, rx = 18, ry = -14, rz = 3, blur = 0, at = 0, children, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 18, stiffness: 120 } });
  const drift = (frame - at) / 30;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 1600, opacity: Math.min(1, s * 1.5), filter: blur ? `blur(${blur}px)` : undefined }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 30, boxSizing: "border-box", overflow: "hidden", position: "relative",
        background: `linear-gradient(160deg, ${DU.cardHi} 0%, ${DU.card} 60%, #141419 100%)`, border: `1.5px solid ${DU.edge}`,
        boxShadow: "0 60px 120px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.08)",
        transform: `translateY(${(1 - s) * 140}px) rotateX(${rx + Math.sin(drift) * 2}deg) rotateY(${ry + Math.cos(drift * 0.8) * 3}deg) rotateZ(${rz}deg) scale(${0.9 + 0.1 * s})`,
        transformStyle: "preserve-3d", ...style }}>
        {/* sheen */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 35%)", pointerEvents: "none" }} />
        {children}
      </div>
    </div>
  );
};

/** One calendar cell, the reel's way: time label top-left, status bottom, colour by state. */
export type SlotState = "empty" | "booked" | "noshow" | "showed";
export const Slot: React.FC<{ time?: string; state: SlotState; pop?: number }> = ({ time, state, pop = 0 }) => {
  const st = {
    empty: { bg: "#202127", bd: "rgba(255,255,255,0.05)", fg: "#6c6d76", label: "" },
    booked: { bg: "rgba(207,165,78,0.92)", bd: "rgba(255,230,170,0.5)", fg: "#17130a", label: "Booked" },
    noshow: { bg: "rgba(245,47,57,0.16)", bd: "rgba(245,47,57,0.65)", fg: "#ff6b72", label: "No-show" },
    showed: { bg: "rgba(34,201,138,0.9)", bd: "rgba(160,255,215,0.5)", fg: "#06281b", label: "Showed" },
  }[state];
  return (
    <div style={{ position: "relative", height: "100%", borderRadius: 16, background: st.bg, border: `2px solid ${st.bd}`, boxSizing: "border-box", fontFamily: DU_FONT.ui,
      transform: `scale(${1 + 0.12 * Math.sin(pop * Math.PI)})` }}>
      {time ? <div style={{ position: "absolute", left: 14, top: 10, fontSize: 22, fontWeight: 600, color: state === "empty" ? "#6c6d76" : st.fg, opacity: 0.85 }}>{time}</div> : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontSize: 26, fontWeight: 700, color: st.fg }}>{st.label}</div>
    </div>
  );
};
