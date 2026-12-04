import timing from "../videos/choice/timing.json";

export type Word = { w: string; f: number; end: number };
export type SceneTiming = {
  id: string;
  visual: string;
  text: string;
  highlight: string;
  start: number;
  duration: number;
  highlightFrame: number;
  words: Word[];
};

export const TIMING = timing as { fps: number; totalFrames: number; scenes: SceneTiming[] };

/** frame (relative to the scene) at which a spoken word starts; n-th occurrence if repeated */
export const wordAt = (s: SceneTiming, word: string, nth = 0) => {
  const hits = s.words.filter((w) => w.w.toLowerCase().replace(/[^a-z']/g, "") === word);
  return hits[nth]?.f ?? 0;
};
