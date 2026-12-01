// Sample frames for the "depth-ui" style (styles/depth-ui), in Elevate's palette, using lines from the Day 5 script so
// nothing on screen is invented: the problem beat (red) turns into the payoff beat (gold).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { Card3D, DU, DU_FONT, EndCardDU, FLY_LAND, Kinetic, LOGO_BUILD, LOGO_CLICK, SFX_LEAD, Slot, Stage, type Sfx, type SlotState } from "../../styles/depth-ui/theme";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const TIMES = ["9:00 AM", "12:00 PM", "3:00 PM"];
const NOSHOW = [1, 8, 11];
const FILLED = [0, 1, 2, 3, 4, 5, 7, 8, 11, 13];

const Week: React.FC<{ turnAt: number }> = ({ turnAt }) => {
  const frame = useCurrentFrame();
  return (
    <Card3D x={110} y={720} w={860} h={640} rx={20} ry={-16} rz={2} at={4}>
      <div style={{ position: "absolute", left: 28, right: 28, top: 22, display: "flex", fontFamily: DU_FONT.ui, fontWeight: 600, fontSize: 26, color: DU.grey }}>
        {DAYS.map((d) => <div key={d} style={{ flex: 1, textAlign: "center" }}>{d}</div>)}
      </div>
      <div style={{ position: "absolute", left: 28, right: 28, top: 74, bottom: 28, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gridTemplateRows: "repeat(3, 1fr)", gap: 14 }}>
        {Array.from({ length: 15 }, (_, k) => {
          const fillAt = 10 + FILLED.indexOf(k) * 2;
          const r = NOSHOW.indexOf(k);
          const redAt = 34 + r * 5;
          let state: SlotState = "empty";
          let pop = 0;
          if (FILLED.includes(k) && frame >= fillAt) {
            state = "booked";
            pop = interpolate(frame, [fillAt, fillAt + 8], [0, 1], { extrapolateRight: "clamp" });
            if (r >= 0 && frame >= redAt) { state = "noshow"; pop = interpolate(frame, [redAt, redAt + 8], [0, 1], { extrapolateRight: "clamp" }); }
            if (frame >= turnAt + 6 + k * 2) { state = r >= 0 && r !== 1 ? "noshow" : "showed"; pop = interpolate(frame, [turnAt + 6 + k * 2, turnAt + 14 + k * 2], [0, 1], { extrapolateRight: "clamp" }); }
          }
          return <Slot key={k} time={TIMES[Math.floor(k / 5)]} state={state} pop={pop % 1} />;
        })}
      </div>
    </Card3D>
  );
};

const TURN = 80;
const END = 150; // end card
const H1 = 8, H2 = TURN + 2;
// sound: every cue lands on a visual event (frames are when the peak should hit)
const CUES: Sfx[] = [
  { at: H1 + FLY_LAND - 4, f: "whoosh-in", v: 0.55 }, // line 1 flies in
  { at: H1 + FLY_LAND, f: "hit", v: 0.8 }, // headline lands
  { at: 14, f: "whoosh-in", v: 0.35 }, // calendar card rises in
  ...[34, 39, 44].map((at): Sfx => ({ at, f: "tick", v: 0.7 })), // the 3 no-shows flip red
  { at: TURN - 8, f: "whoosh-out", v: 0.5 }, // headline 1 shoots off
  { at: TURN + 4, f: "shimmer", v: 0.45 }, // the glow turns gold
  { at: H2 + FLY_LAND - 4, f: "whoosh-in", v: 0.55 },
  { at: H2 + FLY_LAND, f: "hit", v: 0.8 },
  ...[0, 3, 6, 9, 12].map((d): Sfx => ({ at: TURN + 8 + d * 2, f: "tick", v: 0.35 })), // slots go green
  { at: END - 4, f: "whoosh-out", v: 0.5 }, // the scene clears
  { at: END + LOGO_BUILD, f: "hit", v: 0.9 }, // logo snaps sharp
  { at: END + LOGO_BUILD + 2, f: "shimmer", v: 0.3 },
  { at: END + LOGO_CLICK, f: "tick", v: 0.8 }, // cursor clicks DM "LEADS"
];

export const DepthUISample: React.FC = () => (
  <Stage glow="red" glowTo="gold" mixAt={TURN}>
    {CUES.map((c, i) => {
      const from = Math.max(0, c.at - SFX_LEAD[c.f]);
      return (
        <Sequence key={i} from={from} durationInFrames={60}>
          <Audio src={staticFile(`sfx/${c.f}.wav`)} volume={c.v ?? 1} />
        </Sequence>
      );
    })}
    <AbsoluteFill style={{ opacity: interpolate(useCurrentFrame(), [END - 8, END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      filter: `blur(${interpolate(useCurrentFrame(), [END - 8, END], [0, 18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)` }}>
      {/* a second card behind, out of focus, for depth */}
      <Card3D x={560} y={560} w={420} h={260} rx={24} ry={-24} rz={-6} blur={6} at={0}>
        <div style={{ padding: 30, fontFamily: DU_FONT.ui, color: DU.grey, fontSize: 24, fontWeight: 600 }}>This week</div>
      </Card3D>
      <Week turnAt={TURN} />
    </AbsoluteFill>
    <Kinetic enter="fly" at={H1} out={TURN - 10} lines={[[{ t: "BOOKED" }, { t: "IS" }], [{ t: "NOT", accent: true }, { t: "PAID", accent: true }]]} />
    <Kinetic enter="fly" at={H2} accent={DU.gold} out={END - 10} lines={[[{ t: "A" }, { t: "JOB" }, { t: "THAT" }], [{ t: "SHOWS", accent: true }, { t: "UP", accent: true }]]} size={84} />
    <EndCardDU at={END} />
    <AbsoluteFill style={{ pointerEvents: "none" }} />
  </Stage>
);
