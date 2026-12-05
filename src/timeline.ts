// Storyboard timing in frames, all derived from the voiceover (src/timing.json, written by tts/generate_voice.py).
import script from '../script.json';
import timing from './timing.json';
import {FPS} from './theme';

export const sec = (s: number) => Math.round(s * FPS);
export const TOTAL = sec(timing.total); // exactly 30 s = 900 frames

export type Word = {w: string; t: number; e: number};
export type Line = {id: string; text: string; key: string; from: number; to: number; words: {w: string; f: number}[]};

export const LINES: Line[] = timing.lines.map((l, i) => {
  const s = script.lines.find((x) => x.id === l.id)!;
  const next = timing.lines[i + 1];
  // caption stays up through the pause until shortly before the next line
  const to = next ? sec(next.start) - 2 : sec(l.end) + 6;
  return {id: l.id, text: s.text, key: s.key, from: sec(l.start) - 3, to, words: l.words.map((w: Word) => ({w: w.w, f: sec(w.t)}))};
});

export type ShotId = 'walkIn' | 'stare' | 'shelves' | 'shuffle' | 'magic' | 'slump' | 'reopen' | 'inspect' | 'third' | 'pizza' | 'awe' | 'proud' | 'stop' | 'again' | 'final';
export const SHOTS = timing.shots.map((s) => ({id: s.id as ShotId, from: sec(s.start), dur: sec(s.end) - sec(s.start)}));

type EvName = keyof typeof timing.events;
/** Global frame of a sound/animation event. */
export const E = (name: EvName) => sec(timing.events[name]);
/** Global frame of a spoken word (first match) in a line. */
export const Wd = (line: string, word: string) => {
  const l = timing.lines.find((x) => x.id === line)!;
  const w = l.words.find((x: Word) => x.w.toLowerCase() === word.toLowerCase())!;
  return sec(w.t);
};
export const lineStart = (line: string) => sec(timing.lines.find((x) => x.id === line)!.start);
export const lineEnd = (line: string) => sec(timing.lines.find((x) => x.id === line)!.end);
