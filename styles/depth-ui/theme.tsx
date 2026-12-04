// Style reference "depth-ui" (from an agency ad reel the creator likes, measured 2026-12-01; see STYLE.md): pieces to reuse,
// already recoloured in Elevate's palette. Headline font: Archivo at expanded width (self-hosted variable font), the closest
// free match to the reel's wide heavy grotesk. UI text inside the cards: Inter (Elevate's font).
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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
/** enter "slam": words scale down into place. enter "fly": each line shoots in from off-screen (line 1 from the left,
 *  line 2 from the right...), overshoots a touch and settles, smeared with motion blur while it moves; at `out` the
 *  lines accelerate off the opposite side. FLY_LAND = frames from `at` until the first line has landed (put the hit there). */
export const FLY_LAND = 9;
export const Kinetic: React.FC<{ lines: Word[][]; at: number; out?: number; accent?: string; size?: number; top?: number; enter?: "slam" | "fly" }> = ({
  lines, at, out, accent = DU.red, size = 92, top = 250, enter = "slam",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at || (out !== undefined && frame >= out + 12)) return null;
  const fly = enter === "fly";
  const gone = out === undefined ? 0 : interpolate(frame, [out, out + 8], [0, 1], clamp);
  let k = 0;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top, textAlign: "center", fontFamily: DU_FONT.display, fontWeight: 850, fontStretch: "125%",
      fontSize: size, lineHeight: 0.98, letterSpacing: -1, textTransform: "uppercase",
      ...(fly ? {} : { opacity: 1 - gone, filter: `blur(${gone * 16}px)`, transform: `scale(${1 + gone * 0.08})` }) }}>
      {lines.map((line, li) => {
        const side = li % 2 === 0 ? -1 : 1; // where this line comes from
        // fly in: spring with a little overshoot; fly out: ease-in acceleration toward the other side
        const sIn = spring({ frame: frame - at - li * 3, fps, config: { damping: 13, stiffness: 190, mass: 0.8 } });
        const pOut = out === undefined ? 0 : Math.pow(interpolate(frame, [out + li * 2, out + li * 2 + 10], [0, 1], clamp), 2.2);
        const x = fly ? side * (1 - sIn) * 1300 - side * pOut * 1500 : 0;
        const speed = fly ? Math.abs(side * (1 - spring({ frame: frame - at - li * 3 - 1, fps, config: { damping: 13, stiffness: 190, mass: 0.8 } })) * 1300 - Math.abs(x)) : 0;
        const smear = fly ? Math.min(40, Math.abs(1 - sIn) * 30 + pOut * 40 + speed * 0.02) : 0;
        return (
          <div key={li} style={fly ? { transform: `translateX(${x}px) skewX(${-side * (1 - sIn) * 14 + side * pOut * 14}deg) scaleX(${1 + smear * 0.006})`,
            filter: smear > 0.5 ? `blur(${smear * 0.35}px)` : undefined, opacity: Math.min(1, sIn * 3) } : undefined}>
            {line.map((w, wi) => {
              const s = fly ? 1 : spring({ frame: frame - at - 3 * k++, fps, config: { damping: 16, stiffness: 220, mass: 0.7 } });
              return (
                <span key={wi} style={{ display: "inline-block", margin: "0 0.12em", color: w.accent ? accent : DU.paper, opacity: Math.min(1, s * 2),
                  transform: fly ? undefined : `scale(${1.35 - 0.35 * s}) translateY(${(1 - s) * 24}px)`, filter: fly ? undefined : `blur(${(1 - s) * 14}px)`,
                  textShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>{w.t}</span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/** End card: the Elevate mark resolves from big pixels to sharp (the reel's pixel build), a DM "LEADS" pill that a cursor
 *  clicks, the site underneath. Logo: public/images/elevate-logo-on-dark.png (made from the creator's file, 784x356). */
export const LOGO_BUILD = 14; // frames from `at` until the logo is sharp (put a hit there)
export const LOGO_CLICK = 34; // frame (from `at`) the cursor clicks the pill (put a tick there)
export const EndCardDU: React.FC<{ at: number; keyword?: string; site?: string }> = ({ at, keyword = "LEADS", site = "elevate-mk-tg.com" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const t = frame - at;
  const W = 640, H = Math.round((640 * 356) / 784);
  const steps = [48, 32, 20, 12, 7, 4, 2, 1]; // pixel size per step, ~2 frames each
  const px = steps[Math.min(steps.length - 1, Math.floor(t / 2))];
  const sharp = px === 1;
  const glow = interpolate(t, [LOGO_BUILD, LOGO_BUILD + 10, LOGO_BUILD + 30], [0, 1, 0.35], clamp);
  const pill = spring({ frame: t - 18, fps, config: { damping: 14, stiffness: 180 } });
  const press = interpolate(t, [LOGO_CLICK - 2, LOGO_CLICK, LOGO_CLICK + 4], [1, 0.92, 1], clamp);
  const cur = interpolate(t, [22, LOGO_CLICK], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const logoSrc = staticFile("images/elevate-logo-on-dark.png");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: (1080 - W) / 2, top: 640, width: W, height: H, opacity: Math.min(1, t / 3),
        filter: `drop-shadow(0 0 ${30 * glow}px rgba(255,255,255,${0.35 * glow}))` }}>
        {/* pre-pixelated steps (public/images/elevate-logo-on-dark-px<N>.png, nearest-neighbour; Chrome smooths a CSS-scaled image) */}
        <Img src={sharp ? logoSrc : staticFile(`images/elevate-logo-on-dark-px${px}.png`)} style={{ width: W, height: H }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", opacity: Math.min(1, pill * 1.5) }}>
        <div style={{ fontFamily: DU_FONT.display, fontWeight: 800, fontStretch: "115%", fontSize: 46, letterSpacing: 1, color: "#14110a", background: DU.gold,
          padding: "22px 54px", borderRadius: 999, transform: `scale(${(0.7 + 0.3 * pill) * press})`, boxShadow: `0 20px 60px rgba(207,165,78,${0.25 + 0.3 * (1 - press) * 10})` }}>
          DM "{keyword}"
        </div>
      </div>
      {/* cursor glides in from the lower right and clicks */}
      {t >= 22 ? (
        <svg width={64} height={64} viewBox="0 0 24 24" style={{ position: "absolute", left: 760 - 160 * cur, top: 1300 - 150 * cur, transform: `scale(${t >= LOGO_CLICK && t < LOGO_CLICK + 4 ? 0.85 : 1})` }}>
          <path d="M4 2l15 9-7 1.5L8.5 20z" fill="#fff" stroke="#000" strokeWidth={1.2} strokeLinejoin="round" />
        </svg>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1200, textAlign: "center", fontFamily: DU_FONT.ui, fontWeight: 600, fontSize: 34, letterSpacing: 1, color: DU.grey,
        opacity: interpolate(t, [24, 34], [0, 1], clamp) }}>{site}</div>
    </AbsoluteFill>
  );
};

/** Sound-effect cues: `at` is the frame the peak should land on; each file's own lead (its peak position) is subtracted.
 *  Files from scripts/make_sfx.py (public/sfx); swap `f` for a sound-pack file when the creator's pack is present. */
export type Sfx = { at: number; f: "whoosh-in" | "whoosh-out" | "hit" | "tick" | "shimmer"; v?: number };
export const SFX_LEAD: Record<Sfx["f"], number> = { "whoosh-in": 11, "whoosh-out": 1, hit: 0, tick: 0, shimmer: 6 };

/** Real recordings for each cue role from the CC0 library (public/sfx-library), rotated so repeats don't machine-gun.
 *  lead = frames from file start to its peak (scripts/sfx_index.py); gain matches them to the synthesized set's levels
 *  (library files are peak-normalised to -3 dBFS). */
export const SFX_REAL: Record<Sfx["f"], { files: string[]; lead: number; gain: number }> = {
  "whoosh-in": { files: ["whoosh/fs830856.ogg", "whoosh/fs-127197-fast-simple-chop-5-aif.ogg"], lead: 3, gain: 0.7 },
  "whoosh-out": { files: ["whoosh/fs810485.ogg", "whoosh/fs-683101-quick-woosh.ogg"], lead: 1, gain: 0.7 },
  hit: { files: ["impact/kenney-impact-impactpunch-heavy-000.ogg", "impact/kenney-impact-impactpunch-heavy-001.ogg"], lead: 1, gain: 0.9 },
  tick: { files: ["tick/fs528561.ogg", "tick/fs721514.ogg", "kit/tick.ogg"], lead: 0, gain: 0.45 },
  shimmer: { files: ["ding/fs-571513-soft-notifications-bell-ding-d.ogg"], lead: 5, gain: 0.5 },
};

/** Plays a cue list. source "library" = real CC0 recordings (default), "synth" = scripts/make_sfx.py's public/sfx. */
export const SfxTrack: React.FC<{ cues: Sfx[]; source?: "library" | "synth" }> = ({ cues, source = "library" }) => {
  const seen: Partial<Record<Sfx["f"], number>> = {};
  return (
    <>
      {cues.map((c, i) => {
        const n = (seen[c.f] = (seen[c.f] ?? -1) + 1);
        const real = SFX_REAL[c.f];
        const lib = source === "library";
        const from = Math.max(0, c.at - (lib ? real.lead : SFX_LEAD[c.f]));
        const src = lib ? `sfx-library/${real.files[n % real.files.length]}` : `sfx/${c.f}.wav`;
        return (
          <Sequence key={i} from={from} durationInFrames={lib && c.f === "shimmer" ? 45 : 60}>
            <Audio src={staticFile(src)} volume={Math.min(1, (c.v ?? 1) * (lib ? real.gain : 1))} />
          </Sequence>
        );
      })}
    </>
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
