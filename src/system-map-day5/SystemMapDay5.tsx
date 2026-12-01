// System map, Day 5 (prompts/system-map-flowchart.md look + the Day 5 shot list): booked isn't paid -> a week of 10 jobs,
// 3 don't show -> no-shows aren't rude (forgot / couldn't find you / something came up) -> box 6, the reminder -> the text
// builds DAY / TIME / ADDRESS / move it -> a red slot moves to another day and turns green -> end card.
// Same map, palette and camera as Days 1-4. Speeds: trimmed voice, 1.12x, 1.2x; every cue hangs off a word index (98 words).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { EL_FONT } from "../../brand/elevate/theme";
import { Arrow, arrowPath, B, BoxCard, BOXES, C, MAP_CY, ramp, sketch, useIn } from "../system-map/SystemMap";
import { camAt, Captions, EndCard, Headline, LoopArrow, makeT, MapFrame, TimeCtx, useT, type Cam, type T } from "../system-map/kit";
import { WORDS_FAST, WORDS_FASTER, WORDS_NORMAL } from "./words";

type Speed = "normal" | "fast" | "faster";
const TS: Record<Speed, T> = { normal: makeT(WORDS_NORMAL), fast: makeT(WORDS_FAST), faster: makeT(WORDS_FASTER) };
const AUDIO: Record<Speed, string> = { normal: "recordings/system-map-day5.m4a", fast: "recordings/system-map-day5-fast.m4a", faster: "recordings/system-map-day5-faster.m4a" };
export const DAY5_END = TS.normal.end, DAY5_FAST_END = TS.fast.end, DAY5_FASTER_END = TS.faster.end;

// word anchors (see words.ts)
const W = {
  example: 13, ten: 17, three: 22, thats: 25, most: 34, forgot: 39, couldnt: 42, something: 46,
  so: 56, reminder: 61, before: 62, day: 66, time: 68, address: 70, easy: 73, a2: 78, moved: 82, send: 87,
} as const;

// ---------------------------------------------------------------- camera (map shown from "So the system" to "A job that gets moved", and for the end card)
const camFor = (frame: number, at: T["at"]): Cam => {
  const shots: [number, Cam][] = [
    [0, { cy: B(6).y, z: 0.92, ay: 800 }], // push in on box 6 (0.92: its gold circle stays inside the frame)
    [at(W.send), { cy: MAP_CY, z: 0.42, ay: 640 }], // end card over the small map
  ];
  return camAt(frame, shots, at(W.so));
};

// ---------------------------------------------------------------- the map
const MapWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { at } = useT();
  const on6 = frame >= at(W.so) && frame < at(W.send);
  const ellP = ramp(frame, at(W.so) + 6, at(W.so) + 20);
  const b6 = B(6);
  const dim = (n: number) => (on6 ? (n === 6 ? 1 : n === 5 ? 0.55 : 0.25) : 1);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 2700 }}>
      <svg width={1080} height={2700} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {BOXES.slice(1).map((b, k) => (
          <g key={b.n} opacity={on6 ? (b.n === 6 ? 0.8 : 0.25) : 1}>
            <Arrow {...arrowPath(BOXES[k], b)} start={-30} gold={on6 && b.n === 6} />
          </g>
        ))}
        <LoopArrow opacity={on6 ? 0.25 : 1} />
        {on6 && ellP > 0 ? (
          <path d={sketch(b6.x, b6.y, b6.w / 2 + 34, b6.h / 2 + 40, 2)} pathLength={1} fill="none" stroke={C.gold} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={1} strokeDashoffset={1 - ellP} />
        ) : null}
      </svg>
      {BOXES.map((b) => (
        <div key={b.n} style={{ opacity: dim(b.n) }}>
          <BoxCard b={{ ...b, at: -30 }} frame={frame} gold={on6 && b.n === 6} />
        </div>
      ))}
      {on6 ? <Bell x={b6.x - b6.w / 2 - 150} y={b6.y - 60} from={at(W.reminder)} /> : null}
    </div>
  );
};

const Bell: React.FC<{ x: number; y: number; from: number }> = ({ x, y, from }) => {
  const frame = useCurrentFrame();
  if (frame < from) return null;
  const t = frame - from;
  const swing = t < 40 ? Math.sin(t * 0.7) * 22 * (1 - t / 40) : 0;
  return (
    <svg width={120} height={120} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, transform: `rotate(${swing}deg)`, transformOrigin: "50% 10%", opacity: ramp(frame, from, from + 6),
      filter: "drop-shadow(0 0 16px rgba(207,165,78,0.6))" }}>
      <path d="M12 2a6 6 0 0 0-6 6v4l-2 3h16l-2-3V8a6 6 0 0 0-6-6z M9.5 18a2.5 2.5 0 0 0 5 0" fill="none" stroke={C.gold} strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
};

// ---------------------------------------------------------------- shot 1: BOOKED, alone, next to a dollar sign with a question mark
const BookedNotPaid: React.FC = () => {
  const frame = useCurrentFrame();
  const { at } = useT();
  const end = at(11);
  const q = useIn(at(3), 10); // "isn't"
  const dollar = useIn(4, 13);
  if (frame >= end + 10) return null;
  const out = 1 - ramp(frame, end, end + 10);
  const qPulse = 1 + 0.08 * Math.sin(frame / 5);
  return (
    <AbsoluteFill style={{ opacity: out, fontFamily: EL_FONT }}>
      <BoxCard b={{ ...B(5), x: 400, y: 960, at: 0 }} frame={frame} gold={false} />
      <div style={{ position: "absolute", left: 700, top: 960 - 120, height: 240, display: "flex", alignItems: "center", fontWeight: 800, fontSize: 200, lineHeight: 1 }}>
        <span style={{ color: C.white, opacity: dollar }}>$</span>
        <span style={{ color: C.gold, display: "inline-block", opacity: Math.min(1, q * 1.4), transform: `scale(${(0.4 + 0.6 * q) * qPulse}) rotate(${(1 - q) * 30 + 8}deg)` }}>?</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- shots 2 and 6: the week
const DAYS = ["MON", "TUE", "WED", "THU", "FRI"];
const FILLED = [0, 1, 2, 3, 4, 5, 7, 8, 11, 13]; // 10 jobs (cell = row * 5 + col)
const NOSHOW = [1, 8, 11]; // the 3 that don't show
const MOVE_FROM = 8, MOVE_TO = 9; // THU -> FRI
const CAL = { left: 90, top: 690, w: 900, pad: 28, head: 56, cellH: 118, gap: 16 };
const cellW = (CAL.w - 2 * CAL.pad - 4 * CAL.gap) / 5;
const cellXY = (k: number) => ({ x: CAL.pad + (k % 5) * (cellW + CAL.gap), y: CAL.pad + CAL.head + Math.floor(k / 5) * (CAL.cellH + CAL.gap) });

const Slot: React.FC<{ x: number; y: number; state: "empty" | "job" | "noshow" | "moved"; pop: number }> = ({ x, y, state, pop }) => {
  const st = {
    empty: { bg: "#121212", border: `2px solid ${C.line}`, color: "transparent", label: "" },
    job: { bg: "#2a2a2a", border: "2px solid #3a3a3a", color: C.white, label: "JOB" },
    noshow: { bg: "rgba(229,72,77,0.08)", border: `3px dashed ${C.red}`, color: C.red, label: "EMPTY" },
    moved: { bg: "#122419", border: `3px solid ${C.green}`, color: C.green, label: "JOB" },
  }[state];
  return (
    <div style={{ position: "absolute", left: x, top: y, width: cellW, height: CAL.cellH, borderRadius: 14, boxSizing: "border-box", background: st.bg, border: st.border,
      display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 28, letterSpacing: 3, color: st.color,
      transform: `scale(${1 + 0.18 * Math.sin(pop * Math.PI)})`, boxShadow: state === "moved" ? "0 0 30px rgba(61,190,123,0.35)" : "none" }}>{st.label}</div>
  );
};

const Week: React.FC = () => {
  const frame = useCurrentFrame();
  const { at } = useT();
  const shot2 = frame >= at(11) && frame < at(W.most) + 10;
  const shot6 = frame >= at(W.a2) && frame < at(W.send) + 10;
  if (!shot2 && !shot6) return null;
  const o = shot2 ? Math.min(ramp(frame, at(11), at(11) + 10), 1 - ramp(frame, at(W.most), at(W.most) + 10)) : Math.min(ramp(frame, at(W.a2), at(W.a2) + 10), 1 - ramp(frame, at(W.send), at(W.send) + 10));
  // shot 2: 10 jobs fill in on "you book 10 jobs", the 3 go red on "3 don't show"
  const fillAt = (j: number) => at(W.ten) - 6 + j * 3;
  const redAt = (j: number) => at(W.three) + j * 5;
  // shot 6: on "moved" the THU no-show slides to FRI and turns green
  const mv = shot6 ? ramp(frame, at(W.moved) - 4, at(W.moved) + 14) : 0;
  const green = shot6 && frame >= at(W.moved) + 14;
  const a = cellXY(MOVE_FROM), b = cellXY(MOVE_TO);
  return (
    <AbsoluteFill style={{ opacity: o, fontFamily: EL_FONT }}>
      <div style={{ position: "absolute", left: CAL.left, top: CAL.top, width: CAL.w, height: CAL.pad * 2 + CAL.head + 3 * CAL.cellH + 2 * CAL.gap, background: C.box,
        border: `2px solid ${C.line}`, borderRadius: 28, boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
        {DAYS.map((d, c) => (
          <div key={d} style={{ position: "absolute", left: CAL.pad + c * (cellW + CAL.gap), top: CAL.pad, width: cellW, textAlign: "center", fontWeight: 800, fontSize: 28, letterSpacing: 4, color: C.grey }}>{d}</div>
        ))}
        {Array.from({ length: 15 }, (_, k) => {
          const { x, y } = cellXY(k);
          const j = FILLED.indexOf(k), r = NOSHOW.indexOf(k);
          let state: "empty" | "job" | "noshow" = "empty";
          let pop = 0;
          if (shot6) state = j >= 0 ? (r >= 0 ? "noshow" : "job") : "empty";
          else if (j >= 0 && frame >= fillAt(j)) {
            state = r >= 0 && frame >= redAt(r) ? "noshow" : "job";
            pop = r >= 0 && frame >= redAt(r) ? ramp(frame, redAt(r), redAt(r) + 8) : ramp(frame, fillAt(j), fillAt(j) + 8);
          }
          if (shot6 && k === MOVE_FROM && mv > 0) state = "empty"; // its slot is free once it moves
          return <Slot key={k} x={x} y={y} state={state} pop={pop % 1} />;
        })}
        {shot6 && mv > 0 ? <Slot x={a.x + (b.x - a.x) * mv} y={a.y + (b.y - a.y) * mv - 30 * Math.sin(mv * Math.PI)} state={green ? "moved" : "noshow"} pop={green ? ramp(frame, at(W.moved) + 14, at(W.moved) + 22) % 1 : 0} /> : null}
      </div>
      <div style={{ position: "absolute", right: CAL.left + 6, top: CAL.top + CAL.pad * 2 + CAL.head + 3 * CAL.cellH + 2 * CAL.gap + 18, fontWeight: 700, fontSize: 26, letterSpacing: 6, color: C.grey,
        opacity: shot2 ? ramp(frame, at(W.example), at(W.example) + 8) : 1 }}>EXAMPLE</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- shot 3: one empty slot, three gray reasons float up around it
const Reasons: React.FC = () => {
  const frame = useCurrentFrame();
  const { at } = useT();
  const from = at(W.most), to = at(W.so);
  if (frame < from || frame >= to + 10) return null;
  const o = Math.min(ramp(frame, from, from + 10), 1 - ramp(frame, to, to + 10));
  const tags: [string, number, number, number][] = [["FORGOT", at(W.forgot), 300, 760], ["COULDN'T FIND YOU", at(W.couldnt), 640, 1170], ["SOMETHING CAME UP", at(W.something), 430, 1380]];
  return (
    <AbsoluteFill style={{ opacity: o, fontFamily: EL_FONT }}>
      <div style={{ position: "absolute", left: 540 - 170, top: 960 - 90, width: 340, height: 180, borderRadius: 22, boxSizing: "border-box", border: `4px dashed ${C.red}`, background: "rgba(229,72,77,0.08)",
        display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 44, letterSpacing: 5, color: C.red }}>EMPTY</div>
      {tags.map(([t, a, x, y]) => {
        if (frame < a) return null;
        const p = ramp(frame, a, a + 16);
        const drift = Math.sin((frame - a) / 14) * 6;
        return (
          <div key={t} style={{ position: "absolute", left: x, top: y - 50 * p + drift, opacity: Math.min(1, p * 2), transform: `translateX(-50%) scale(${0.7 + 0.3 * p})`, whiteSpace: "nowrap",
            fontWeight: 800, fontSize: 36, letterSpacing: 4, color: "#bdbdbd", background: "#1c1c1c", border: `2px solid ${C.line}`, borderRadius: 999, padding: "12px 28px" }}>{t}</div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- shot 5: the reminder text builds line by line
const Reminder: React.FC = () => {
  const frame = useCurrentFrame();
  const { at } = useT();
  const from = at(W.day) - 4, to = at(W.a2);
  const s = useIn(from, 14);
  if (frame < from || frame >= to + 10) return null;
  const o = 1 - ramp(frame, to, to + 10);
  const row = (a: number, label: string, last = false) => {
    const p = ramp(frame, a, a + 8);
    if (frame < a) return null;
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: last ? 26 : 18, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
        {last ? <div style={{ fontSize: 40, fontWeight: 600, color: C.white, lineHeight: 1.25 }}>Need to move it? Reply here.</div> : (
          <>
            <div style={{ width: 210, fontWeight: 800, fontSize: 36, letterSpacing: 4, color: C.gold }}>{label}</div>
            <div style={{ flex: 1, height: 22, borderRadius: 11, background: "#4a4a4a" }} />
          </>
        )}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ opacity: o, fontFamily: EL_FONT }}>
      <div style={{ position: "absolute", left: 120, top: 950, width: 780, opacity: s, transform: `scale(${0.8 + 0.2 * s})`, transformOrigin: "left top" }}>
        <div style={{ background: "#2f2f2f", padding: "30px 40px 36px", borderRadius: "40px 40px 40px 10px", boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
          {row(at(W.day), "DAY")}
          {row(at(W.time), "TIME")}
          {row(at(W.address), "ADDRESS")}
          {row(at(W.easy), "", true)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Day5: React.FC<{ speed: Speed }> = ({ speed }) => {
  const frame = useCurrentFrame();
  const { at, end } = useT();
  const cam = camFor(frame, at);
  const onMap = (frame >= at(W.so) && frame < at(W.a2) + 10) || frame >= at(W.send);
  const mapO = frame < at(W.so) ? 0 : frame < at(W.send) ? Math.min(ramp(frame, at(W.so), at(W.so) + 12), 1 - ramp(frame, at(W.a2), at(W.a2) + 10)) : ramp(frame, at(W.send), at(W.send) + 12);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile(AUDIO[speed])} />
      {onMap ? (
        <MapFrame cam={cam} opacity={mapO} band={frame < at(W.send)}>
          <MapWorld />
        </MapFrame>
      ) : null}
      <BookedNotPaid />
      <Week />
      <Reasons />
      <Reminder />
      <EndCard from={at(W.send)} />
      <Headline lines={[
        [0, "BOOKED IS NOT PAID"], [at(11), ""], [at(W.ten), "10 BOOKED"], [at(W.three), "3 DON'T SHOW"], [at(W.thats), "3 EMPTY SLOTS YOU ALREADY PAID TO FILL"],
        [at(W.most), "MOST NO-SHOWS AREN'T RUDE"], [at(W.so), "THE SYSTEM SENDS A REMINDER"], [at(W.before), "BEFORE THE JOB"],
        [at(W.a2), "MOVED BEATS AN EMPTY BAY"], [at(W.send), ""], [end, ""],
      ]} />
      <Captions />
    </AbsoluteFill>
  );
};

export const SystemMapDay5: React.FC<{ speed?: Speed }> = ({ speed = "normal" }) => (
  <TimeCtx.Provider value={TS[speed]}>
    <Day5 speed={speed} />
  </TimeCtx.Provider>
);
