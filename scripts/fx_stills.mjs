// "Show me a still first" for the motion-effect prompts: render stills with props from a jobs file.
// usage: node scripts/fx_stills.mjs <jobs.json> <outDir> [scale]
//   jobs.json: [{ "id": "FxEffect", "props": {...}, "frame": 30, "label": "1-bigword" }, ...]
//   "frame" may be negative: counted back from the end of the composition.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const [jobsFile, outDir, scale = "0.5"] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, "utf8"));
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = process.env.REMOTION_BROWSER;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const j of jobs) {
  const composition = await selectComposition({ serveUrl, id: j.id, inputProps: j.props, browserExecutable });
  const frame = j.frame < 0 ? composition.durationInFrames + j.frame : j.frame;
  await renderStill({ serveUrl, composition, frame, output: `${outDir}/${j.label}.png`, scale: Number(scale), inputProps: j.props, browserExecutable });
  console.log(j.label, frame);
}
