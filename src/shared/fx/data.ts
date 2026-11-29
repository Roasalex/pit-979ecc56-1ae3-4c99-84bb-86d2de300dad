// Load a clip prepared by scripts/fx_prepare.py (public/recordings/fx-<name>/) into a composition.
import { staticFile } from "remotion";
import type { Head, Word } from "./index";

export type ClipData = { name: string; dir: string; clip: string; matte: string; words: Word[]; head: Head; frames: number; fps: number };

/** For calculateMetadata: reads meta/words/head once, before rendering, so frames never wait on a fetch. */
export const loadClip = async (name: string): Promise<ClipData> => {
  const dir = `recordings/fx-${name}`;
  const get = async <J,>(f: string): Promise<J> => {
    const r = await fetch(staticFile(`${dir}/${f}`));
    if (!r.ok) throw new Error(`missing ${dir}/${f}: run python3 scripts/fx_prepare.py <clip> --name ${name}`);
    return r.json() as Promise<J>;
  };
  const [meta, words, head] = await Promise.all([get<{ frames: number; fps: number }>("meta.json"), get<Word[]>("words.json"), get<Head>("head.json")]);
  return { name, dir, clip: `${dir}/clip.mp4`, matte: `${dir}/matte.webm`, words, head, frames: meta.frames, fps: meta.fps };
};
