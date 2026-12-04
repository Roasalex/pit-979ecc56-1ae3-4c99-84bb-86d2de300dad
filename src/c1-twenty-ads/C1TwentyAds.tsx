// C1 "Why your ads stop working" (prompts/ad-prompts-3-reel-styles.md, style C paper explainer), Elevate organic.
// Doc rule: post only after a client shoot has really been filmed 5 openings / 2 middles / 2 endings.
// The sticker of the creator (me.jpg) is left out until a sharp photo is in public/images/.
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DU_FONT, SfxTrack, type Sfx } from "../../styles/depth-ui/theme";
import { makeChunks } from "../a1-ads-waited/LoopCaptions";
import { Card, clampP, Dot, EndCardPaper, Flecks, frameOf, P, Paper, PaperCaptions, popP, Title } from "./paper";
import { WORDS } from "./words";

const { f, fe } = frameOf(WORDS);
const W = { stops: 9, every: 11, first: 17, middle: 21, ending: 24, so: 25, five: 38, two: 40, two2: 43, five2: 45, times2: 48, twenty: 50, ads: 51, but: 55,
  we: 62, three: 64, keep: 70, book: 74, not: 76, cheap: 80, thats: 82, month: 90, link: 93, bio: 95 };
export const C1_END = fe(W.bio) + 45;

const AdCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = popP(frame, 10, fps);
  const fade = interpolate(frame, [f(W.stops), f(W.every) - 2], [0, 1], clampP);
  if (frame > f(W.every) + 2) return null;
  return (
    <Card x={330} y={640} w={420} h={640} s={s * (1 - 0.55 * fade)} style={{ opacity: Math.min(1, s * 2) * (1 - fade * 0.9) }}>
      <div style={{ position: "absolute", left: 30, right: 30, top: 30, height: 380, borderRadius: 18, background: P.soft, border: `4px solid ${P.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={120} height={120} viewBox="0 0 24 24"><circle cx={12} cy={12} r={11} fill={P.ink} /><path d="M10 8l6 4-6 4z" fill={P.paper} /></svg>
      </div>
      <div style={{ position: "absolute", left: 30, top: 450, width: 300, height: 26, borderRadius: 13, background: P.line }} />
      <div style={{ position: "absolute", left: 30, top: 500, width: 220, height: 22, borderRadius: 11, background: P.soft }} />
      <div style={{ position: "absolute", left: 30, top: 560, width: 160, height: 44, borderRadius: 22, background: P.ink }} />
    </Card>
  );
};

const PARTS = [{ t: "OPENING", c: P.orange, at: () => f(W.first) }, { t: "MIDDLE", c: P.blue, at: () => f(W.middle) }, { t: "ENDING", c: P.green, at: () => f(W.ending) }];
const Parts: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < f(W.every) || frame > f(W.five) - 4) return null;
  const o = interpolate(frame, [f(W.five) - 14, f(W.five) - 4], [1, 0], clampP);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {PARTS.map((p, k) => {
        const s = popP(frame, p.at() - 6, fps);
        return (
          <Card key={k} x={90 + k * 310} y={720} w={280} h={360} s={s} style={{ transform: `translateX(${(1 - s) * 300}px) rotate(${(k - 1) * 3}deg)` }}>
            <div style={{ height: 120, borderRadius: "22px 22px 0 0", background: p.c, borderBottom: `4px solid ${P.line}` }} />
            <div style={{ textAlign: "center", marginTop: 70, fontFamily: DU_FONT.display, fontWeight: 850, fontSize: 44, color: P.ink }}>{p.t}</div>
          </Card>
        );
      })}
    </AbsoluteFill>
  );
};

// 5 openings, 2 middles, 2 endings -> 5 x 2 x 2 = 20 -> 20 dots -> test 3 -> one gets BOOKED
const Math20: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < f(W.so) + 10 || frame > f(W.not) + 10) return null;
  const end = interpolate(frame, [f(W.not), f(W.not) + 10], [1, 0], clampP);
  const cols = [{ n: 5, c: P.orange, at: f(W.five), label: "OPENINGS" }, { n: 2, c: P.blue, at: f(W.two), label: "MIDDLES" }, { n: 2, c: P.green, at: f(W.two2), label: "ENDINGS" }];
  const grid = interpolate(frame, [f(W.ads), f(W.ads) + 14], [0, 1], clampP); // columns -> 20-dot grid
  const eq = popP(frame, f(W.five2) - 4, fps);
  const twenty = popP(frame, f(W.twenty), fps, 10);
  const pick = [3, 9, 16]; // the 3 being tested
  const lit = frame >= f(W.three);
  const keep = interpolate(frame, [f(W.keep), f(W.keep) + 10], [0, 1], clampP);
  const booked = popP(frame, f(W.book), fps, 10);
  return (
    <AbsoluteFill style={{ opacity: end }}>
      {/* the three columns */}
      <div style={{ opacity: 1 - grid }}>
        {cols.map((c, k) => (
          <div key={k} style={{ position: "absolute", left: 90 + k * 310, top: 560, width: 280, textAlign: "center" }}>
            <div style={{ fontFamily: DU_FONT.display, fontWeight: 850, fontSize: 36, color: P.ink, opacity: interpolate(frame, [f(W.so) + 10, f(W.so) + 20], [0, 1], clampP) }}>{c.label}</div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, marginTop: 24 }}>
              {Array.from({ length: c.n }, (_, i) => <Dot key={i} c={c.c} s={popP(frame, c.at + i * 3, fps, 10)} r={34} />)}
            </div>
          </div>
        ))}
      </div>
      {/* the maths */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, textAlign: "center", fontFamily: DU_FONT.display, fontWeight: 850, fontSize: 96, color: P.ink, opacity: Math.min(1, eq * 2) * (1 - grid * 0.0),
        transform: `scale(${0.8 + 0.2 * eq})` }}>
        <span style={{ color: P.orange }}>5</span> × <span style={{ color: P.blue }}>2</span> × <span style={{ color: P.green }}>2</span> ={" "}
        <span style={{ display: "inline-block", background: P.ink, color: P.paper, borderRadius: 10, padding: "0 0.2em", transform: `scale(${twenty})`, opacity: Math.min(1, twenty * 2) }}>20</span>
      </div>
      {/* the 20-dot grid (5 x 4) */}
      {grid > 0 ? (
        <div style={{ position: "absolute", left: 160, top: 560, width: 760, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", rowGap: 34, justifyItems: "center", opacity: grid }}>
          {Array.from({ length: 20 }, (_, i) => {
            const k = pick.indexOf(i);
            const c = i < 5 ? P.orange : i < 10 ? P.blue : i < 15 ? P.green : P.orange;
            const isWin = k === 1;
            const dim = lit && k < 0 ? 0.25 : k >= 0 && !isWin ? 1 - 0.75 * keep : 1;
            const grow = isWin ? 1 + 0.9 * booked : 1;
            return (
              <div key={i} style={{ position: "relative", opacity: dim, zIndex: isWin ? 2 : 1 }}>
                <Dot c={c} s={popP(frame, f(W.ads) + i, fps, 12) * grow} r={38} style={lit && k >= 0 ? { boxShadow: `0 0 0 8px ${P.paper}, 0 0 0 13px ${P.ink}` } : undefined} />
                {isWin && booked > 0.01 ? (
                  <div style={{ position: "absolute", left: -70, top: 110, transform: `rotate(-8deg) scale(${2 - booked})`, opacity: Math.min(1, booked * 2), padding: "6px 16px",
                    border: `6px solid ${P.green}`, borderRadius: 12, color: P.green, fontFamily: DU_FONT.display, fontWeight: 850, fontSize: 44, background: P.paper, whiteSpace: "nowrap" }}>BOOKED</div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Tags: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < f(W.not) - 2 || frame > f(W.thats) + 6) return null;
  const o = interpolate(frame, [f(W.thats) - 4, f(W.thats) + 6], [1, 0], clampP);
  const a = popP(frame, f(W.not), fps);
  const b = popP(frame, f(W.cheap) - 4, fps);
  const x = interpolate(frame, [f(W.cheap) + 12, f(W.cheap) + 20], [0, 1], clampP);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Card x={110} y={780} w={400} h={170} s={b} fill="#FBF6EC">
        <div style={{ textAlign: "center", marginTop: 46, fontFamily: DU_FONT.display, fontWeight: 850, fontSize: 50, color: P.ink, whiteSpace: "nowrap" }}>cheap clicks</div>
        <svg width={400} height={170} style={{ position: "absolute", left: -4, top: -4 }}><line x1={30} y1={85} x2={30 + 340 * x} y2={85} stroke={P.red} strokeWidth={14} strokeLinecap="round" /></svg>
      </Card>
      <Card x={570} y={780} w={400} h={170} s={a} fill="#E3F3E7">
        <div style={{ textAlign: "center", marginTop: 46, fontFamily: DU_FONT.display, fontWeight: 850, fontSize: 50, color: P.ink, whiteSpace: "nowrap" }}>✓ booked jobs</div>
      </Card>
    </AbsoluteFill>
  );
};

const CHUNKS = makeChunks(WORDS, [], 4);
const CUES: Sfx[] = [
  { at: 8, f: "hit", v: 0.5 }, { at: 14, f: "whoosh-in", v: 0.35 }, { at: f(W.stops) + 6, f: "whoosh-out", v: 0.4 },
  { at: f(W.every), f: "hit", v: 0.45 }, ...[W.first, W.middle, W.ending].map((i): Sfx => ({ at: f(i), f: "tick", v: 0.7 })),
  { at: f(W.so) + 10, f: "hit", v: 0.45 }, ...[0, 1, 2, 3, 4].map((i): Sfx => ({ at: f(W.five) + i * 3, f: "tick", v: 0.45 })),
  ...[0, 1].map((i): Sfx => ({ at: f(W.two) + i * 3, f: "tick", v: 0.45 })), ...[0, 1].map((i): Sfx => ({ at: f(W.two2) + i * 3, f: "tick", v: 0.45 })),
  { at: f(W.twenty) + 2, f: "hit", v: 0.65 }, { at: f(W.ads) + 4, f: "shimmer", v: 0.4 },
  { at: f(W.we), f: "hit", v: 0.45 }, { at: f(W.three) + 2, f: "tick", v: 0.6 }, { at: f(W.book) + 4, f: "hit", v: 0.65 },
  { at: f(W.cheap) + 16, f: "whoosh-out", v: 0.4 }, { at: f(W.thats) + 4, f: "hit", v: 0.55 }, { at: f(W.link) + 4, f: "tick", v: 0.6 },
];

export const C1TwentyAds: React.FC = () => (
  <Paper>
    <Flecks />
    <Title at={0} out={f(W.every) - 6} words={[{ t: "Most" }, { t: "businesses" }, { t: "run" }, { t: "just" }, { t: "ONE", box: true }, { t: "ad" }]} />
    <AdCard />
    <Title at={f(W.every)} out={f(W.so) + 2} words={[{ t: "Every" }, { t: "ad" }, { t: "=" }, { t: "3", box: true }, { t: "parts" }]} />
    <Parts />
    <Title at={f(W.so) + 8} out={f(W.but) - 4} words={[{ t: "One" }, { t: "visit" }, { t: "=" }, { t: "20", box: true }, { t: "ads" }]} />
    <Math20 />
    <Title at={f(W.we) - 4} out={f(W.not) - 6} words={[{ t: "Test" }, { t: "3", box: true }, { t: "at" }, { t: "a" }, { t: "time" }]} />
    <Tags />
    <EndCardPaper at={f(W.thats)} monthAt={f(W.month)} linkAt={f(W.link)} />
    <PaperCaptions chunks={CHUNKS} until={f(W.month)} />
    <Audio src={staticFile("recordings/c1-twenty-ads.m4a")} volume={0.8} />
    <SfxTrack cues={CUES.map((c) => ({ ...c, v: (c.v ?? 1) * 0.7 }))} />
    <AbsoluteFill />
  </Paper>
);
