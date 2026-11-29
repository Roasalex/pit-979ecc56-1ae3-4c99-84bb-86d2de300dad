// System map, Day 4 (prompts/system-map-flowchart.md look + the Day 4 shot list): a hidden price brings the wrong
// customers -> show the price, the wrong ones leave, the right ones turn gold -> box 1 with CITY and PRICE -> only gold
// passes to the form -> the first box decides everything after it. Same map, palette and camera as Days 1-3.
// Speeds: the trimmed voice, 1.12x and 1.2x. Every cue hangs off a word index; all three transcripts have 109 words.
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { EL_FONT } from "../../brand/elevate/theme";
import { Arrow, arrowPath, B, BoxCard, BOXES, C, clamp, MAP_CY, ramp, sketch, Tag, useIn } from "../system-map/SystemMap";
import { camAt, Captions, EndCard, Headline, LoopArrow, makeT, MapFrame, TimeCtx, useT, type Cam, type T } from "../system-map/kit";
import { WORDS_FAST, WORDS_FASTER, WORDS_NORMAL } from "./words";

type Speed = "normal" | "fast" | "faster";
const TS: Record<Speed, T> = { normal: makeT(WORDS_NORMAL), fast: makeT(WORDS_FAST), faster: makeT(WORDS_FASTER) };
const AUDIO: Record<Speed, string> = { normal: "recordings/system-map-day4.m4a", fast: "recordings/system-map-day4-fast.m4a", faster: "recordings/system-map-day4-faster.m4a" };
export const DAY4_FAST_END = TS.fast.end, DAY4_FASTER_END = TS.faster.end;

// ---------------------------------------------------------------- camera
const camFor = (frame: number, at: T["at"]): Cam => {
  const shots: [number, Cam][] = [
    [0, { cy: B(1).y, z: 1.05, ay: 820 }],
    [at(42), { cy: (B(1).y + B(2).y) / 2, z: 0.95, ay: 860 }], // box 1 -> box 2, the arrow the gold leads walk down
    [at(82), { cy: MAP_CY, z: 0.5, ay: 1070 }], // the whole map for the pulse
    [at(95), { cy: MAP_CY, z: 0.42, ay: 640 }], // end card
  ];
  return camAt(frame, shots, at(32));
};

// point on the box 1 -> box 2 arrow (same cubic as arrowPath)
const onArrow12 = (t: number) => {
  const a = B(1), b = B(2);
  const x1 = a.x, y1 = a.y + a.h / 2, x2 = b.x, y2 = b.y - b.h / 2 - 14, my = (y1 + y2) / 2;
  const u = 1 - t;
  return { x: u * u * u * x1 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x2, y: u * u * u * y1 + 3 * u * u * t * my + 3 * u * t * t * my + t * t * t * y2 };
};

const Person: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx={12} cy={7.5} r={4} fill={color} />
    <path d="M4 22c0-4.8 3.6-8.2 8-8.2s8 3.4 8 8.2z" fill={color} />
  </svg>
);

// ---------------------------------------------------------------- the map
const MapWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { at } = useT();
  const on1 = frame >= at(32) && frame < at(82); // box 1 is the subject
  const ellP = ramp(frame, at(32), at(32) + 14);
  const arrow12 = frame >= at(51);
  // shot 6: a gold pulse runs box 1 -> box 9
  const p0 = at(86), p1 = at(94);
  const pulseAt = (n: number) => p0 + ((p1 - p0) * (n - 1)) / 8;
  const pulsed = (n: number) => frame >= at(84) && frame >= pulseAt(n);
  const dim = (n: number) => (on1 ? (n === 1 || (n === 2 && frame >= at(42)) ? 1 : 0.28) : 1);
  const b1 = B(1);
  const passers = Array.from({ length: 6 }, (_, k) => at(55) + k * 12);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 2700 }}>
      <svg width={1080} height={2700} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {BOXES.slice(1).map((b, k) => (
          <g key={b.n} opacity={on1 ? (b.n === 2 ? (frame >= at(42) ? 1 : 0.28) : 0.28) : 1}>
            <Arrow {...arrowPath(BOXES[k], b)} start={-30} gold={(b.n === 2 && arrow12) || pulsed(b.n)} />
          </g>
        ))}
        <LoopArrow opacity={on1 ? 0.25 : 1} />
        {on1 && ellP > 0 ? (
          <path d={sketch(b1.x, b1.y, b1.w / 2 + 34, b1.h / 2 + 40, 1)} pathLength={1} fill="none" stroke={C.gold} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={1} strokeDashoffset={1 - ellP} />
        ) : null}
        {/* the pulse itself: a glowing dot that travels down the map */}
        {frame >= p0 && frame < p1 + 10 ? (() => {
          const t = interpolate(frame, [p0, p1], [1, 9], clamp);
          const k = Math.min(8, Math.floor(t)), fr = t - k;
          const a = B(k), b = B(Math.min(9, k + 1));
          const x = a.x + (b.x - a.x) * fr, y = a.y + (b.y - a.y) * fr;
          return <circle cx={x} cy={y} r={26} fill={C.gold} opacity={1 - ramp(frame, p1, p1 + 10)} style={{ filter: "drop-shadow(0 0 24px rgba(207,165,78,0.9))" }} />;
        })() : null}
      </svg>
      {BOXES.map((b) => (
        <div key={b.n} style={{ opacity: dim(b.n) }}>
          <BoxCard b={{ ...b, at: -30 }} frame={frame} gold={(on1 && b.n === 1) || pulsed(b.n)} />
        </div>
      ))}
      <Tag x={b1.x + b1.w / 2 + 40} y={b1.y - 50} at={at(34)}>CITY</Tag>
      <Tag x={b1.x + b1.w / 2 + 40} y={b1.y + 14} at={at(37)}>PRICE</Tag>
      {/* shot 4: only gold leads walk the arrow into the form */}
      {frame >= at(55) && frame < at(82) + 10
        ? passers.map((a, k) => {
            const t = ramp(frame, a, a + 40);
            if (frame < a || t >= 1) return null;
            const p = onArrow12(t);
            return (
              <div key={k} style={{ position: "absolute", left: p.x - 38, top: p.y - 38, opacity: Math.min(1, t * 6, (1 - t) * 6), filter: "drop-shadow(0 0 14px rgba(207,165,78,0.8))" }}>
                <Person size={76} color={C.gold} />
              </div>
            );
          })
        : null}
    </div>
  );
};


// ---------------------------------------------------------------- shots 1-2: the ad, the crowd
const Crowd: React.FC = () => {
  const frame = useCurrentFrame();
  const { at } = useT();
  const cardIn = useIn(0, 13);
  if (frame >= at(32) + 10) return null;
  const out = 1 - ramp(frame, at(32), at(32) + 10);
  const reveal = ramp(frame, at(19), at(19) + 10); // "if I show the price"
  const N = 8;
  return (
    <AbsoluteFill style={{ opacity: out, fontFamily: EL_FONT }}>
      {/* the ad */}
      <div style={{ position: "absolute", left: 270, top: 560, width: 540, padding: 26, background: C.box, border: `2px solid ${C.line}`, borderRadius: 30,
        opacity: cardIn, transform: `scale(${0.88 + 0.12 * cardIn})`, boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 5, color: C.grey }}>YOUR AD</div>
        <div style={{ height: 250, marginTop: 16, borderRadius: 18, background: "linear-gradient(150deg, #2a2a2a, #161616)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 0, height: 0, borderTop: "34px solid transparent", borderBottom: "34px solid transparent", borderLeft: "56px solid rgba(255,255,255,0.7)", marginLeft: 14 }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 22 }}>
          <div style={{ height: 16, flex: 1, borderRadius: 8, background: "#2c2c2c" }} />
          <div style={{ position: "relative", fontWeight: 800, fontSize: 40, color: "#0b0b0b", background: C.gold, borderRadius: 14, padding: "10px 22px" }}>
            <span style={{ filter: `blur(${10 * (1 - reveal)}px)` }}>$ YOUR PRICE</span>
          </div>
        </div>
      </div>
      {/* a line of people walks in; at "Good" half turn and leave, the rest turn gold */}
      {Array.from({ length: N }, (_, k) => {
        const enter = ramp(frame, at(3) + k * 4, at(3) + k * 4 + 30);
        const leaves = k % 2 === 1;
        const go = leaves ? ramp(frame, at(26) + k * 2, at(26) + k * 2 + 26) : 0;
        const gold = !leaves && frame >= at(29) + (k / 2) * 3;
        const walk = Math.abs(Math.sin((frame - k * 5) / 4)) * 8 * (enter < 1 || (go > 0 && go < 1) ? 1 : 0);
        const x = -140 + (130 + k * 112) * enter - go * 900;
        return (
          <div key={k} style={{ position: "absolute", left: x, top: 1180 - walk, opacity: enter > 0 ? 1 - go : 0, transform: `scaleX(${go > 0 ? -1 : 1})` }}>
            <Person size={96} color={gold ? C.gold : "#6b6b6b"} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};



const Day4: React.FC<{ speed: Speed }> = ({ speed }) => {
  const frame = useCurrentFrame();
  const { at, end } = useT();
  const cam = camFor(frame, at);
  const mapO = frame < at(32) ? 0 : ramp(frame, at(32), at(32) + 12);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile(AUDIO[speed])} />
      <MapFrame cam={cam} opacity={mapO} band={frame >= at(32) && frame < at(95)}>
        <MapWorld />
      </MapFrame>
      <Crowd />
      <EndCard from={at(95)} />
      <Headline lines={[
        [0, "NO PRICE = WRONG CUSTOMERS"], [at(14), "\"I'LL SCARE PEOPLE OFF.\""], [at(26), "GOOD. SCARE OFF THE WRONG ONES."], [at(32), "CITY + PRICE ON THE AD"],
        [at(42), "THEY KNOW WHAT IT COSTS"], [at(51), "THE ONES WHO CAN PAY"], [at(65), "FEWER LEADS. BETTER JOBS."], [at(82), "THE FIRST BOX DECIDES EVERYTHING"],
        [at(95), ""], [end, ""],
      ]} />
      <Captions />
    </AbsoluteFill>
  );
};

export const SystemMapDay4: React.FC<{ speed?: Speed }> = ({ speed = "normal" }) => (
  <TimeCtx.Provider value={TS[speed]}>
    <Day4 speed={speed} />
  </TimeCtx.Provider>
);
