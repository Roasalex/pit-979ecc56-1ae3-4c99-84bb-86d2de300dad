// Compositions for prompts/motion-effect-prompts.md on a clip prepared by scripts/fx_prepare.py:
//   FxTest    PROMPT 0 step 6: 3 s with a red box in the MIDDLE layer (behind the person, in front of the wall)
//   FxReel    PROMPT 11: the whole reel in one pass, every word and number from props (the creator's typed values)
//   FxEffect  one effect at a time (PROMPTS 1-10), for the "show me a still first" step and single-effect renders
// Moments are phrases from the clip's words.json ("when I say ..."); findPhrase turns them into frames.
import React from "react";
import { AbsoluteFill, type CalculateMetadataFunction, useCurrentFrame } from "remotion";
import {
  BigWordBehind, EndCardFx, captionY, FxLayers, GlassCountCard, InkStamp, NameTag, OldNewCards, Receipt, TestBox, TickChecklist, WordCaptions,
  emptierSide, endCardAmount, findPhrase, planPunches, shakeAt, sourceFrame, type Freeze,
} from "../shared/fx";
import { loadClip, type ClipData } from "../shared/fx/data";

// A clip that isn't prepared yet must not break the other compositions: show what to run instead.
const safeLoad = async (name: string) => {
  try {
    return { data: await loadClip(name) };
  } catch (e) {
    return { error: (e as Error).message };
  }
};
export const Missing: React.FC<{ error?: string }> = ({ error }) => (
  <AbsoluteFill style={{ background: "#111", color: "#fff", fontSize: 40, fontFamily: "sans-serif", padding: 80, justifyContent: "center" }}>{error}</AbsoluteFill>
);

type At = { phrase?: string; frame?: number };
const resolve = (d: ClipData, at: At | undefined, fallback: number) => {
  if (!at) return fallback;
  if (typeof at.frame === "number") return at.frame;
  const f = at.phrase ? findPhrase(d.words, at.phrase, d.fps) : null;
  if (f === null) throw new Error(`"${at.phrase}" is not in words.json: ask the creator when it's said`);
  return f;
};

// ---------------------------------------------------------------- FxTest
export type FxTestProps = { name: string; data?: ClipData; error?: string };
export const fxTestMeta: CalculateMetadataFunction<FxTestProps> = async ({ props }) => {
  const { data, error } = await safeLoad(props.name);
  if (!data) return { durationInFrames: 90, props: { ...props, error } };
  return { durationInFrames: Math.min(90, data.frames), fps: data.fps, props: { ...props, data } };
};
export const FxTest: React.FC<FxTestProps> = ({ data, error }) =>
  !data ? <Missing error={error} /> : (
    <FxLayers clip={data.clip} matte={data.matte} head={data.head}>
      <TestBox head={data.head} />
    </FxLayers>
  );

// ---------------------------------------------------------------- FxReel (PROMPT 11)
export type FxReelProps = {
  name: string;
  hook?: { text: string; at?: At; seconds?: number };
  bigWords?: string[];
  fix?: Record<string, string>;
  captionsY?: number; // omit: 62%, or 70% when the face sits low (captionY)
  punch?: string[];
  card?: { to: number; label: string; kicker?: string; prefix?: string; suffix?: string; at: At; seconds?: number };
  end?: { line1: string; line2: string; logo?: string; seconds?: number };
  data?: ClipData;
  error?: string;
};
export const fxReelMeta: CalculateMetadataFunction<FxReelProps> = async ({ props }) => {
  const { data, error } = await safeLoad(props.name);
  if (!data) return { durationInFrames: 90, props: { ...props, error } };
  return { durationInFrames: data.frames, fps: data.fps, props: { ...props, data } };
};
export const FxReel: React.FC<FxReelProps> = ({ hook, bigWords = [], fix, captionsY, punch = [], card, end, data, error }) => {
  const frame = useCurrentFrame();
  if (!data) return <Missing error={error} />;
  const fps = data.fps;
  const endFrom = end ? data.frames - Math.round((end.seconds ?? 2) * fps) : Infinity;
  const hookFrom = hook ? resolve(data, hook.at, 0) : 0;
  const hookDur = Math.round((hook?.seconds ?? 2.5) * fps);
  const cardFrom = card ? resolve(data, card.at, 0) : 0;
  const cardDur = Math.round((card?.seconds ?? 3) * fps);
  const punches = planPunches(data.words, punch, fps).filter((p) => p.from < endFrom);
  const side = emptierSide(data.head, cardFrom);
  const fx = end ? endCardAmount(frame, endFrom) : 0;
  // captions above the head would collide with the hook word: they sit out while the hook is up (said in the approval list)
  const cap = captionY(data.head);
  const capY = captionsY ?? cap.y;
  const capAboveHead = captionsY === undefined && cap.where === "above head";
  return (
    <AbsoluteFill>
      <FxLayers clip={data.clip} matte={data.matte} head={data.head} punches={punches} videoFx={fx}>
        {hook ? <BigWordBehind text={hook.text} from={hookFrom} dur={hookDur} head={data.head} /> : null}
        {card && cardFrom < endFrom ? <GlassCountCard {...card} from={cardFrom} dur={Math.min(cardDur, endFrom - cardFrom)} side={side} /> : null}
      </FxLayers>
      {frame < endFrom && !(hook && capAboveHead && frame >= hookFrom && frame < hookFrom + hookDur) ? <WordCaptions words={data.words} y={capY} big={bigWords} fix={fix} /> : null}
      {end ? <EndCardFx line1={end.line1} line2={end.line2} logo={end.logo} from={endFrom} /> : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- FxEffect (PROMPTS 1-10, one at a time)
export type FxEffectProps = {
  name: string;
  effect: "bigword" | "captions" | "punch" | "card" | "checklist" | "receipt" | "oldnew" | "stamp" | "nametag" | "endcard";
  text?: string; at?: At; seconds?: number;
  big?: string[]; fix?: Record<string, string>; captionsY?: number; punch?: string[];
  card?: { to: number; label: string; kicker?: string; prefix?: string; suffix?: string };
  items?: { text: string; at: At }[];
  receipt?: { header: string; lines: string[]; footer?: string; until: At };
  oldnew?: { left: { title: string; lines: string[]; at: At }; right: { title: string; lines: string[]; at: At }; until: At };
  nametag?: { name: string; line: string; freezeAt?: number };
  end?: { line1: string; line2: string; logo?: string; seconds?: number };
  data?: ClipData;
  error?: string;
};
export const fxEffectMeta: CalculateMetadataFunction<FxEffectProps> = async ({ props }) => {
  const { data, error } = await safeLoad(props.name);
  if (!data) return { durationInFrames: 90, props: { ...props, error } };
  const extra = props.effect === "nametag" ? 20 : 0; // the freeze adds 20 frames; the sound waits for it
  return { durationInFrames: data.frames + extra, fps: data.fps, props: { ...props, data } };
};
export const FxEffect: React.FC<FxEffectProps> = (p) => {
  const frame = useCurrentFrame();
  const d = p.data;
  if (!d) return <Missing error={p.error} />;
  const fps = d.fps;
  const at = resolve(d, p.at, 0);
  const dur = Math.round((p.seconds ?? 2.5) * fps);
  const side = emptierSide(d.head, at);
  const freeze: Freeze | undefined = p.effect === "nametag" ? { at: p.nametag?.freezeAt ?? Math.max(0, (d.words.length ? Math.round((d.words[0].startMs / 1000) * fps) : 10) - 1), frames: 20 } : undefined;
  const endFrom = p.end ? d.frames - Math.round((p.end.seconds ?? 2) * fps) : Infinity;
  const shake = p.effect === "stamp" ? shakeAt(frame, at, 4) : undefined;
  const inFreeze = freeze ? frame >= freeze.at && frame < freeze.at + freeze.frames : false;
  return (
    <AbsoluteFill>
      <FxLayers clip={d.clip} matte={d.matte} head={d.head} freeze={freeze} sticker={inFreeze ? 1 : 0} shake={shake}
        punches={p.effect === "punch" ? planPunches(d.words, p.punch ?? [], fps) : []} videoFx={p.effect === "endcard" ? endCardAmount(frame, endFrom) : 0}>
        {p.effect === "bigword" && p.text ? <BigWordBehind text={p.text} from={at} dur={dur} head={d.head} /> : null}
        {p.effect === "card" && p.card ? <GlassCountCard {...p.card} from={at} dur={dur} side={side} /> : null}
        {p.effect === "checklist" && p.items ? <TickChecklist items={p.items.map((i) => ({ text: i.text, at: resolve(d, i.at, at) }))} from={Math.max(0, resolve(d, p.items[0].at, at) - 15)} side={side} /> : null}
        {p.effect === "receipt" && p.receipt ? <Receipt {...p.receipt} from={at} until={resolve(d, p.receipt.until, at + 90)} side={side} /> : null}
        {p.effect === "oldnew" && p.oldnew ? (
          <OldNewCards left={{ ...p.oldnew.left, at: resolve(d, p.oldnew.left.at, at) }} right={{ ...p.oldnew.right, at: resolve(d, p.oldnew.right.at, at + 45) }} until={resolve(d, p.oldnew.until, at + 120)} />
        ) : null}
      </FxLayers>
      {p.effect === "captions" ? <WordCaptions words={d.words} y={p.captionsY ?? captionY(d.head).y} big={p.big} fix={p.fix} /> : null}
      {p.effect === "stamp" && p.text ? <InkStamp text={p.text} at={at} corner={side} /> : null}
      {p.effect === "nametag" && p.nametag && freeze ? <NameTag name={p.nametag.name} line={p.nametag.line} from={freeze.at + 2} dur={freeze.frames - 2} head={d.head} freezeAt={sourceFrame(freeze.at, freeze)} /> : null}
      {p.effect === "endcard" && p.end ? <EndCardFx {...p.end} from={endFrom} /> : null}
    </AbsoluteFill>
  );
};
