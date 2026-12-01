// Sample frames for styles/ui-motion (the reference reel the creator sent on 2026-12-01), recoloured into Elevate's
// brand. Six 2.5 s moments built from lines in the creator's own scripts (system-map days 1-3), not the reference's copy.
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { EL_LOGO } from "../../brand/elevate/theme";
import { CalendarGrid, IncomingCall, MoodBg, TiltCard, UmEndCard, WhipWord, WideHeadline, type Cell } from "../shared/ui-motion";

export const UI_MOTION_SCENE = 75;
const grid = (states: Cell[], start: number, step: number, times?: string[]) => states.map((state, k) => ({ state, at: start + k * step, time: times?.[k % times.length] }));
const T = ["9:00 AM", "11:00 AM", "2:00 PM"];

export const UiMotionSamples: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={UI_MOTION_SCENE}>
      <MoodBg mood="pain" />
      <WideHeadline lines={["CALENDAR STILL", "HAS HOLES?"]} accent="HOLES?" tone="pain" from={0} y={360} size={78} />
      <CalendarGrid from={6} y={720} cells={grid(["empty", "noshow", "empty", "noshow", "empty", "noshow", "empty", "empty", "noshow", "empty", "empty", "noshow", "empty", "empty", "noshow"], 14, 2, T)} />
    </Sequence>
    <Sequence from={UI_MOTION_SCENE} durationInFrames={UI_MOTION_SCENE}>
      <MoodBg mood="pain" />
      <WideHeadline lines={["ONE", "TOUCH."]} accent="TOUCH." tone="pain" from={0} y={330} size={120} />
      <TiltCard title="New lead" tag="Today" from={6} y={720} width={860} example rows={[["Texts sent", "1", "you talked to it once"], ["Replies", "0"]]} />
    </Sequence>
    <Sequence from={UI_MOTION_SCENE * 2} durationInFrames={UI_MOTION_SCENE}>
      <MoodBg mood="cool" />
      <WideHeadline lines={["THE SYSTEM", "KEEPS GOING."]} accent="GOING." tone="good" from={0} y={560} />
      <WhipWord text="DAY 1 · 3 · 7" from={18} y={900} size={96} />
    </Sequence>
    <Sequence from={UI_MOTION_SCENE * 3} durationInFrames={UI_MOTION_SCENE}>
      <MoodBg mood="cool" />
      <WideHeadline lines={["BOOKED ON YOUR", "CALENDAR."]} accent="CALENDAR." tone="good" from={0} y={330} size={80} />
      <CalendarGrid from={6} y={700} cells={grid(["booked", "showed", "booked", "showed", "booked", "showed", "booked", "showed", "showed", "booked", "showed", "booked", "showed", "booked", "showed"], 14, 2, T)}
      />
    </Sequence>
    <Sequence from={UI_MOTION_SCENE * 4} durationInFrames={UI_MOTION_SCENE}>
      <MoodBg mood="cool" />
      <WideHeadline lines={["TEXT BACK IN", "UNDER 60 SEC."]} accent="60" tone="good" from={0} y={250} size={72} />
      <IncomingCall name="Mike" sub="New lead" from={6} y={500} example chip={{ text: "Texted back in under 60 sec", at: 36 }} />
    </Sequence>
    <Sequence from={UI_MOTION_SCENE * 5} durationInFrames={UI_MOTION_SCENE}>
      <MoodBg mood="cool" />
      <UmEndCard mark="ELEVATE" logo={{ src: EL_LOGO.onDark, aspect: EL_LOGO.aspect }} lines={["WANT THIS IN", "YOUR BUSINESS?"]} button={'DM "LEADS"'} url="elevate-mk-tg.com" from={0} />
    </Sequence>
  </AbsoluteFill>
);
