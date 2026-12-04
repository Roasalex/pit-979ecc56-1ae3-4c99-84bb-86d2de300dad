// C2 "Your ad isn't bad. Your first 3 seconds are." (prompts/ad-prompts-3-reel-styles.md, style C paper explainer), Elevate organic.
// Scenes per the doc: (1) title + phone feed scrolling fast, (2) stopwatch at 0:03 with the feed still scrolling,
// (3) "3 openings that stop the scroll", three numbered cards stack in, (4) each card opens and types its example line,
// (5) ELEVATE + "Link in bio". The sticker of the creator (me.jpg) is left out until a sharp photo is in public/images/.
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DU_FONT, SfxTrack, type Sfx } from "../../styles/depth-ui/theme";
import { makeChunks } from "../a1-ads-waited/LoopCaptions";
import { Card, clampP, EndCardPaper, Flecks, frameOf, P, Paper, PaperCaptions, popP, Title } from "../c1-twenty-ads/paper";
import { WORDS } from "./words";

const { f, fe } = frameOf(WORDS);
const W = { your2: 4, first: 5, are: 8, if: 9, nobody2: 13, here: 17, one: 28, call: 29, ifC1: 34, watch: 44, thisC1: 45, two: 46, most: 50, way2: 57,
  three: 58, parker: 64, month: 72, only: 73, true: 79, we: 80, every: 85, withE: 92, link: 93, bio: 95 };
export const C2_END = fe(W.bio) + 45;

// ---- scenes 1-2: the phone feed and the stopwatch ----
const FEED = [P.orange, P.blue, P.soft, P.green, P.red, P.soft, P.blue, P.orange];
const Feed: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame > f(W.here) + 4) return null;
  const s = popP(frame, 6, fps);
  const out = interpolate(frame, [f(W.here) - 8, f(W.here) + 2], [1, 0], clampP);
  const side = interpolate(frame, [f(W.your2) - 4, f(W.your2) + 8], [0, 1], clampP); // slides left when the stopwatch comes in
  const scroll = frame * 38; // fast flick-scroll
  const muted = popP(frame, f(W.nobody2), fps, 11);
  return (
    <div style={{ position: "absolute", left: 300 - 190 * side, top: 600, width: 480, height: 860, borderRadius: 56, border: `6px solid ${P.line}`, background: "#FBF6EC",
      boxShadow: `0 10px 0 ${P.line}`, overflow: "hidden", transform: `scale(${s * out})`, opacity: Math.min(1, s * 2) }}>
      {Array.from({ length: 12 }, (_, k) => {
        const y = ((k * 300 - scroll) % 3600 + 3600) % 3600 - 300;
        if (y > 900) return null;
        return (
          <div key={k} style={{ position: "absolute", left: 28, right: 28, top: y, height: 270 }}>
            <div style={{ height: 190, borderRadius: 18, background: FEED[k % FEED.length], border: `4px solid ${P.line}` }} />
            <div style={{ marginTop: 16, width: 260, height: 20, borderRadius: 10, background: P.line }} />
            <div style={{ marginTop: 10, width: 170, height: 16, borderRadius: 8, background: P.soft }} />
          </div>
        );
      })}
      {/* "nobody hears the rest": a muted speaker */}
      {muted > 0.01 ? (
        <div style={{ position: "absolute", left: 140, top: 330, width: 200, height: 200, borderRadius: 100, background: P.ink, display: "flex", alignItems: "center", justifyContent: "center",
          transform: `scale(${muted})` }}>
          <svg width={120} height={120} viewBox="0 0 24 24" fill="none" stroke={P.paper} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 9h4l5-4v14l-5-4H4z" fill={P.paper} /><path d="M17 9l5 6M22 9l-5 6" stroke={P.red} />
          </svg>
        </div>
      ) : null}
    </div>
  );
};

const Stopwatch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < f(W.your2) || frame > f(W.here) + 4) return null;
  const s = popP(frame, f(W.your2) + 2, fps);
  const out = interpolate(frame, [f(W.here) - 8, f(W.here) + 2], [1, 0], clampP);
  // counts 0:00 -> 0:03 between "first" and "are", then holds at 0:03
  const t = interpolate(frame, [f(W.first), f(W.are)], [0, 3], clampP);
  const done = frame >= f(W.are);
  const hand = (t / 3) * 360;
  const c = done ? P.red : P.ink;
  return (
    <div style={{ position: "absolute", left: 640, top: 760, width: 340, textAlign: "center", transform: `scale(${s * out})`, opacity: Math.min(1, s * 2) }}>
      <svg width={300} height={340} viewBox="0 0 300 340">
        <rect x={130} y={8} width={40} height={30} rx={8} fill={P.line} />
        <circle cx={150} cy={190} r={130} fill="#FBF6EC" stroke={P.line} strokeWidth={10} />
        {done ? <circle cx={150} cy={190} r={120} fill={P.red} opacity={0.85} /> : null}
        <path d={`M150 190 L150 70 A120 120 0 ${hand > 180 ? 1 : 0} 1 ${150 + 120 * Math.sin((hand * Math.PI) / 180)} ${190 - 120 * Math.cos((hand * Math.PI) / 180)} Z`} fill={done ? P.red : P.orange} opacity={0.85} />
        <line x1={150} y1={190} x2={150 + 110 * Math.sin((hand * Math.PI) / 180)} y2={190 - 110 * Math.cos((hand * Math.PI) / 180)} stroke={P.ink} strokeWidth={10} strokeLinecap="round" />
        <circle cx={150} cy={190} r={14} fill={P.ink} />
      </svg>
      <div style={{ marginTop: 10, fontFamily: DU_FONT.display, fontWeight: 850, fontSize: 96, color: c, fontVariantNumeric: "tabular-nums" }}>0:0{Math.floor(t + 0.001)}</div>
    </div>
  );
};

// ---- scenes 3-4: the three openings ----
const OPENINGS = [
  { n: 1, label: "Call out who it's for", line: "If you own a home in Littleton with old carpet...", head: W.one, from: W.ifC1, to: W.thisC1, c: P.orange },
  { n: 2, label: "The wrong way", line: "Most people pick a roofer the wrong way", head: W.two, from: W.most, to: W.way2, c: P.blue },
  { n: 3, label: "The town and the job", line: "Parker: 2 install dates left this month", head: W.three, from: W.parker, to: W.month, c: P.green },
];

const Openings: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < f(W.here) + 10 || frame > f(W.link)) return null;
  const end = interpolate(frame, [fe(W.withE) - 10, fe(W.withE)], [1, 0], clampP);
  const open = OPENINGS.findIndex((o, k) => frame >= f(o.head) - 4 && (k === 2 || frame < f(OPENINGS[k + 1].head) - 4));
  const back = frame >= f(W.we) - 4; // "we test openings like these every week": all three back in a row
  const row = interpolate(frame, [f(W.we) - 4, f(W.we) + 8], [0, 1], clampP);
  return (
    <AbsoluteFill style={{ opacity: end }}>
      {OPENINGS.map((o, k) => {
        const inS = popP(frame, f(19) + k * 6, fps); // stack in on "three openings"
        const isOpen = !back && open === k;
        const op = isOpen ? popP(frame, f(o.head) - 4, fps, 15) : 0;
        // stacked: small cards fanned in the middle; open: the card fills the frame; row: three small cards side by side
        const stackX = 190 + k * 40, stackY = 700 + k * 60;
        const rowX = 60 + k * 330, rowY = 760;
        const sx = back ? stackX + (rowX - stackX) * row : stackX;
        const sy = back ? stackY + (rowY - stackY) * row : stackY;
        const sw = back ? 700 + (300 - 700) * row : 700;
        const sh = back ? 300 + (360 - 300) * row : 300;
        const x = sx + (60 - sx) * op, y = sy + (600 - sy) * op, w = sw + (960 - sw) * op, h = sh + (520 - sh) * op;
        const hidden = !back && open >= 0 && open !== k; // only the open card shows while it types
        const typed = interpolate(frame, [f(o.from), fe(o.to)], [0, o.line.length], clampP);
        const z = isOpen ? 5 : k;
        return (
          <Card key={k} x={x} y={y} w={w} h={h} s={inS} style={{ zIndex: z, opacity: hidden ? 0 : Math.min(1, inS * 2), transform: `scale(${inS}) rotate(${back || isOpen ? 0 : (k - 1) * 2}deg)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 22, padding: back ? "22px 22px" : "28px 34px", borderBottom: `4px solid ${P.line}`, background: o.c, borderRadius: "24px 24px 0 0" }}>
              <div style={{ width: 76, height: 76, borderRadius: 38, background: P.ink, color: P.paper, display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: DU_FONT.display, fontWeight: 850, fontSize: 48, flexShrink: 0 }}>{o.n}</div>
              {back ? null : <div style={{ fontFamily: DU_FONT.display, fontWeight: 850, fontSize: 48, color: P.ink, whiteSpace: "nowrap" }}>{o.label}</div>}
            </div>
            {isOpen && op > 0.5 ? (
              <div style={{ padding: "56px 56px", fontFamily: DU_FONT.display, fontWeight: 800, fontSize: 76, lineHeight: 1.18, color: P.ink }}>
                “{o.line.slice(0, Math.floor(typed))}{typed < o.line.length && Math.floor(frame / 8) % 2 === 0 ? "|" : ""}{typed >= o.line.length ? "”" : ""}
              </div>
            ) : null}
            {back ? (
              <div style={{ padding: "26px 24px", fontFamily: DU_FONT.display, fontWeight: 800, fontSize: 36, lineHeight: 1.2, color: P.ink }}>{o.label}</div>
            ) : null}
          </Card>
        );
      })}
      <OnlyIfTrue />
    </AbsoluteFill>
  );
};

const OnlyIfTrue: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < f(W.only) || frame >= f(W.we) - 4) return null;
  const s = popP(frame, f(W.only), fps, 11);
  const u = interpolate(frame, [f(W.true), f(W.true) + 10], [0, 1], clampP);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center", zIndex: 9 }}>
      <div style={{ position: "relative", padding: "14px 34px", background: "#FFE9A8", border: `4px solid ${P.line}`, borderRadius: 14, transform: `rotate(-3deg) scale(${s})`,
        fontFamily: DU_FONT.display, fontWeight: 850, fontSize: 54, color: P.ink, whiteSpace: "nowrap", boxShadow: `0 6px 0 ${P.line}` }}>
        only if it's true
        <svg width={260} height={20} style={{ position: "absolute", right: 30, bottom: 4 }}><line x1={4} y1={10} x2={4 + 250 * u} y2={10} stroke={P.red} strokeWidth={8} strokeLinecap="round" /></svg>
      </div>
    </div>
  );
};

const CHUNKS = makeChunks(WORDS, [], 4);
const CUES: Sfx[] = [
  { at: 4, f: "hit", v: 0.5 }, { at: 8, f: "whoosh-in", v: 0.4 }, { at: f(W.your2) + 2, f: "whoosh-in", v: 0.35 },
  ...[1, 2, 3].map((n): Sfx => ({ at: Math.round(f(W.first) + ((f(W.are) - f(W.first)) * n) / 3), f: "tick", v: 0.7 })),
  { at: f(W.are) + 1, f: "hit", v: 0.6 }, { at: f(W.nobody2) + 2, f: "hit", v: 0.45 }, { at: f(W.here) - 4, f: "whoosh-out", v: 0.4 },
  ...[0, 1, 2].map((k): Sfx => ({ at: f(19) + k * 6, f: "tick", v: 0.55 })),
  ...OPENINGS.map((o): Sfx => ({ at: f(o.head) - 4, f: "whoosh-in", v: 0.45 })),
  ...OPENINGS.map((o): Sfx => ({ at: fe(o.to), f: "tick", v: 0.55 })),
  { at: f(W.only) + 2, f: "hit", v: 0.45 }, { at: f(W.we) - 4, f: "whoosh-out", v: 0.35 }, { at: fe(W.withE) + 2, f: "hit", v: 0.55 }, { at: f(W.link) + 4, f: "tick", v: 0.6 },
];

export const C2FirstThreeSeconds: React.FC = () => (
  <Paper>
    <Flecks />
    <Title at={0} out={f(W.your2) - 4} words={[{ t: "Your" }, { t: "ad" }, { t: "isn't", box: true }, { t: "the" }, { t: "problem" }]} />
    <Title at={f(W.your2)} out={f(W.here) - 4} words={[{ t: "Your" }, { t: "first" }, { t: "3", box: true }, { t: "seconds" }]} />
    <Feed />
    <Stopwatch />
    <Title at={f(W.here)} out={f(W.one) - 8} words={[{ t: "3", box: true }, { t: "openings" }, { t: "that" }, { t: "stop" }, { t: "the" }, { t: "scroll" }]} />
    <Openings />
    <Title at={f(W.we)} out={fe(W.withE) - 6} words={[{ t: "Tested" }, { t: "every", box: true }, { t: "week" }]} />
    <EndCardPaper at={fe(W.withE)} linkAt={f(W.link)} />
    <PaperCaptions chunks={CHUNKS} until={fe(W.withE)} />
    <Audio src={staticFile("recordings/c2-first-3-seconds.fixed.m4a")} volume={0.8} />
    <SfxTrack cues={CUES.map((c) => ({ ...c, v: (c.v ?? 1) * 0.7 }))} />
  </Paper>
);
