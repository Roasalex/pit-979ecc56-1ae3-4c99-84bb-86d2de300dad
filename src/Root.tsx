import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { BullAndBuiltSamples, DaisySamples } from "./style-samples/StyleSamples";
import { DepthUISample } from "./style-samples/DepthUISample";
import { RoadmapSample } from "./style-samples/RoadmapSample";
import { TigerTearSample } from "./style-samples/TigerTearSample";
import { CardFanSample } from "./style-samples/CardFanSample";
import { QuoteFrameSample } from "./style-samples/QuoteFrameSample";
import { OrbitSample } from "./style-samples/OrbitSample";
import { HairlineSample } from "./style-samples/HairlineSample";
import { DataFlowSample } from "./style-samples/DataFlowSample";
import { StatCountSample } from "./style-samples/StatCountSample";
import { AssembleTextSample } from "./style-samples/AssembleTextSample";
import { WorksWheelSample } from "./style-samples/WorksWheelSample";
import { ReviewWallSample } from "./style-samples/ReviewWallSample";
import { SegmentMeterSample } from "./style-samples/SegmentMeterSample";
import { ElevateSamples } from "./style-samples/ElevateSamples";
import { ElevateVsl, END as ELEVATE_VSL_END } from "./elevate-vsl/ElevateVsl";
import { ElevateAd4, END as ELEVATE_AD4_END } from "./elevate-ad4/ElevateAd4";
import { SystemMap, SYSTEM_MAP_END } from "./system-map/SystemMap";
import { SystemMapDay2, DAY2_END, DAY2_FAST_END } from "./system-map-day2/SystemMapDay2";
import { SystemMapDay3, DAY3_FAST_END, DAY3_FASTER_END } from "./system-map-day3/SystemMapDay3";
import { FxEffect, FxReel, FxTest, fxEffectMeta, fxReelMeta, fxTestMeta } from "./fx-demo/FxReel";
import { SystemMapDay4, DAY4_FAST_END, DAY4_FASTER_END } from "./system-map-day4/SystemMapDay4";
import { SystemMapDay5, DAY5_END, DAY5_FAST_END, DAY5_FASTER_END } from "./system-map-day5/SystemMapDay5";
import { A1AdsWaited, A1_END, A1_GOLD, A1_LIME } from "./a1-ads-waited/A1AdsWaited";
import { A2ThreeCompanies, A2_END } from "./a2-three-companies/A2ThreeCompanies";
import { C1TwentyAds, C1_END } from "./c1-twenty-ads/C1TwentyAds";
import { C2FirstThreeSeconds, C2_END } from "./c2-first-3-seconds/C2FirstThreeSeconds";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition id="StyleSamples-Notecards" component={BullAndBuiltSamples} durationInFrames={120} fps={30} width={1080} height={1920} />
      <Composition id="StyleSamples-GlassLuxury" component={DaisySamples} durationInFrames={120} fps={30} width={1080} height={1920} />
      <Composition id="StyleSamples-DepthUI" component={DepthUISample} durationInFrames={210} fps={30} width={1080} height={1920} />
      <Composition id="A1-AdsWaited-Gold" component={A1AdsWaited} defaultProps={{ accent: A1_GOLD }} durationInFrames={A1_END} fps={30} width={1080} height={1920} />
      <Composition id="A1-AdsWaited-Lime" component={A1AdsWaited} defaultProps={{ accent: A1_LIME }} durationInFrames={A1_END} fps={30} width={1080} height={1920} />
      <Composition id="A2-ThreeCompanies" component={A2ThreeCompanies} defaultProps={{ accent: A1_LIME }} durationInFrames={A2_END} fps={30} width={1080} height={1920} />
      <Composition id="C1-TwentyAds" component={C1TwentyAds} durationInFrames={C1_END} fps={30} width={1080} height={1920} />
      <Composition id="C2-FirstThreeSeconds" component={C2FirstThreeSeconds} durationInFrames={C2_END} fps={30} width={1080} height={1920} />
      <Composition id="RoadmapSample" component={RoadmapSample} durationInFrames={120} fps={30} width={1080} height={1920} />
      <Composition id="TigerTearSample" component={TigerTearSample} durationInFrames={180} fps={30} width={1080} height={1920} />
      <Composition id="CardFanSample" component={CardFanSample} durationInFrames={120} fps={30} width={1080} height={1920} />
      <Composition id="QuoteFrameSample" component={QuoteFrameSample} durationInFrames={120} fps={30} width={1080} height={1920} />
      <Composition id="OrbitSample" component={OrbitSample} durationInFrames={150} fps={30} width={1080} height={1920} />
      <Composition id="HairlineSample" component={HairlineSample} durationInFrames={240} fps={30} width={1080} height={1920} />
      <Composition id="DataFlowSample" component={DataFlowSample} durationInFrames={180} fps={30} width={1080} height={1920} />
      <Composition id="StatCountSample" component={StatCountSample} durationInFrames={120} fps={30} width={1080} height={1920} />
      <Composition id="AssembleTextSample" component={AssembleTextSample} durationInFrames={75} fps={30} width={1080} height={1920} />
      <Composition id="WorksWheelSample" component={WorksWheelSample} durationInFrames={240} fps={30} width={1080} height={1920} />
      <Composition id="ReviewWallSample" component={ReviewWallSample} durationInFrames={150} fps={30} width={1080} height={1920} />
      <Composition id="SegmentMeterSample" component={SegmentMeterSample} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="BrandSamples-Elevate" component={ElevateSamples} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="ElevateVsl" component={ElevateVsl} durationInFrames={ELEVATE_VSL_END} fps={30} width={1080} height={1920} />
      <Composition id="ElevateVslVisuals" component={ElevateVsl} defaultProps={{ visualsOnly: true }} durationInFrames={ELEVATE_VSL_END} fps={30} width={1080} height={1920} />
      <Composition id="ElevateAd4" component={ElevateAd4} durationInFrames={ELEVATE_AD4_END} fps={30} width={1080} height={1920} />
      <Composition id="ElevateAd4Visuals" component={ElevateAd4} defaultProps={{ visualsOnly: true }} durationInFrames={ELEVATE_AD4_END} fps={30} width={1080} height={1920} />
      <Composition id="SystemMap" component={SystemMap} durationInFrames={SYSTEM_MAP_END} fps={30} width={1080} height={1920} />
      <Composition id="SystemMapDay2" component={SystemMapDay2} durationInFrames={DAY2_END} fps={30} width={1080} height={1920} />
      <Composition id="SystemMapDay2Fast" component={SystemMapDay2} defaultProps={{ fast: true }} durationInFrames={DAY2_FAST_END} fps={30} width={1080} height={1920} />
      <Composition id="SystemMapDay3Fast" component={SystemMapDay3} defaultProps={{ speed: "fast" as const }} durationInFrames={DAY3_FAST_END} fps={30} width={1080} height={1920} />
      <Composition id="SystemMapDay3Faster" component={SystemMapDay3} defaultProps={{ speed: "faster" as const }} durationInFrames={DAY3_FASTER_END} fps={30} width={1080} height={1920} />
      <Composition id="SystemMapDay4Fast" component={SystemMapDay4} defaultProps={{ speed: "fast" as const }} durationInFrames={DAY4_FAST_END} fps={30} width={1080} height={1920} />
      <Composition id="SystemMapDay4Faster" component={SystemMapDay4} defaultProps={{ speed: "faster" as const }} durationInFrames={DAY4_FASTER_END} fps={30} width={1080} height={1920} />
      <Composition id="SystemMapDay5" component={SystemMapDay5} defaultProps={{ speed: "normal" as const }} durationInFrames={DAY5_END} fps={30} width={1080} height={1920} />
      <Composition id="SystemMapDay5Fast" component={SystemMapDay5} defaultProps={{ speed: "fast" as const }} durationInFrames={DAY5_FAST_END} fps={30} width={1080} height={1920} />
      <Composition id="SystemMapDay5Faster" component={SystemMapDay5} defaultProps={{ speed: "faster" as const }} durationInFrames={DAY5_FASTER_END} fps={30} width={1080} height={1920} />
      {/* Motion effect prompts (prompts/motion-effect-prompts.md) on a clip prepared by scripts/fx_prepare.py. Defaults: the
          stand-in test clip and the example values typed in the creator's doc; real edits pass their own props. */}
      <Composition id="FxTest" component={FxTest} calculateMetadata={fxTestMeta} defaultProps={{ name: "test" }} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="FxReel" component={FxReel} calculateMetadata={fxReelMeta} durationInFrames={240} fps={30} width={1080} height={1920}
        defaultProps={{ name: "test", hook: { text: "EMPTY CALENDAR?", at: { frame: 0 }, seconds: 2.5 }, bigWords: ["price"], punch: ["week", "good"],
          card: { to: 30, label: "PAID JOBS IN 45 DAYS", kicker: "ONE SHOP WE WORK WITH", at: { phrase: "owners tell me" }, seconds: 2.4 },
          end: { line1: "FREE IN-HOME ESTIMATE", line2: "TAP BELOW", seconds: 2 } }} />
      <Composition id="FxEffect" component={FxEffect} calculateMetadata={fxEffectMeta} durationInFrames={240} fps={30} width={1080} height={1920}
        defaultProps={{ name: "test", effect: "bigword" as const, text: "EMPTY CALENDAR?", at: { frame: 0 }, seconds: 2.5 }} />
    </>
  );
};
