// Storyboard timing in frames, derived from an episode's voiceover timing
// (src/episodes/<name>/timing.json, written by tts/generate_voice.py <name>).
import {FPS} from './theme';

export const sec = (s: number) => Math.round(s * FPS);

type Word = {w: string; t: number; e: number};
type TimingJson = {
  total: number;
  lines: {id: string; start: number; end: number; words: Word[]}[];
  shots: {id: string; start: number; end: number}[];
  events: Record<string, number>;
};
type ScriptJson = {lines: {id: string; text: string; key: string}[]};

export type Line = {id: string; text: string; key: string; from: number; to: number; words: {w: string; f: number}[]};
export type Shot = {id: string; from: number; dur: number};

export const makeTimeline = (script: ScriptJson, timing: TimingJson) => {
  const TOTAL = sec(timing.total);
  const LINES: Line[] = timing.lines.map((l, i) => {
    const s = script.lines.find((x) => x.id === l.id)!;
    const next = timing.lines[i + 1];
    // caption stays up through the pause until shortly before the next line
    const to = next ? sec(next.start) - 2 : sec(l.end) + 6;
    return {id: l.id, text: s.text, key: s.key, from: sec(l.start) - 3, to, words: l.words.map((w) => ({w: w.w, f: sec(w.t)}))};
  });
  const SHOTS: Shot[] = timing.shots.map((s) => ({id: s.id, from: sec(s.start), dur: sec(s.end) - sec(s.start)}));
  const line = (id: string) => {
    const l = timing.lines.find((x) => x.id === id);
    if (!l) throw new Error(`no line ${id}`);
    return l;
  };
  /** Global frame of a sound/animation event. */
  const E = (name: string) => {
    if (!(name in timing.events)) throw new Error(`no event ${name}`);
    return sec(timing.events[name]);
  };
  /** Global frame of a spoken word (first match) in a line. */
  const Wd = (id: string, word: string, nth = 0) => {
    const w = line(id).words.filter((x) => x.w.toLowerCase() === word.toLowerCase())[nth];
    if (!w) throw new Error(`no word ${word} in ${id}`);
    return sec(w.t);
  };
  const lineStart = (id: string) => sec(line(id).start);
  const lineEnd = (id: string) => sec(line(id).end);
  return {TOTAL, LINES, SHOTS, E, Wd, lineStart, lineEnd};
};
export type Timeline = ReturnType<typeof makeTimeline>;
