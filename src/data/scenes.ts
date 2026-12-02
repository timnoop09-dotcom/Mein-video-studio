/**
 * Storyboard & timing. Pure data – no visuals in here.
 * Sentence -> timestamp -> 2D scene -> camera move.
 * Voice timings come from scripts/voice.py (audio-first), events from script.json.
 */
import script from './script.json';
import voiceTiming from './voice-timing.json';

export type Phrase = {text: string; t0: number; t1: number};
export type Line = {
  id: string;
  text: string;
  accent: string;
  start: number;
  end: number;
  phrases: Phrase[];
};

const timing = voiceTiming as Record<string, {start: number; duration: number; phrases: Phrase[]}>;

/**
 * The video = a cold-open HOOK (the King today) followed by the STORY (the flashback).
 * Each part keeps its own local clock; global time = local time + part offset.
 */
export type Part = 'hook' | 'story';
export const HOOK = script.hook;
export const H = HOOK.duration;
export const STORY_END = 35; // last voiced story scene ends here (story-local)
export const offsetOf = (part: string) => (part === 'hook' ? 0 : H);

/** Lines in GLOBAL time, with the moment their headline must be gone by. */
export const LINES: (Line & {hideBy: number})[] = script.lines.map((l) => {
  const t = timing[l.id];
  const o = offsetOf(l.part);
  return {
    id: l.id,
    text: l.text,
    accent: l.accent,
    start: o + l.start,
    end: o + l.start + t.duration,
    hideBy: l.part === 'hook' ? H - 0.1 : H + STORY_END,
    phrases: t.phrases.map((p) => ({text: p.text, t0: o + l.start + p.t0, t1: o + l.start + p.t1})),
  };
});

/** Story-local line lookup (for scenes that sync to a word). */
export const storyLine = (id: string) => {
  const l = LINES.find((x) => x.id === id)!;
  const shift = (v: number) => v - H;
  return {...l, start: shift(l.start), end: shift(l.end), phrases: l.phrases.map((p) => ({...p, t0: shift(p.t0), t1: shift(p.t1)}))};
};

export const TITLES = (script.titles as {text: string; start: number; end: number; slam?: boolean; part: string}[]).map((ti) => ({
  ...ti,
  start: ti.start + offsetOf(ti.part),
  end: ti.end + offsetOf(ti.part),
}));
/** Story events (story-local seconds). */
export const EV = script.events;
export const DROP = script.dropSec;
/** Total video length in seconds. */
export const DURATION = H + script.durationSec;

export type SceneId =
  | 'outcast'
  | 'disrespect'
  | 'fist'
  | 'streets'
  | 'strike'
  | 'reveal'
  | 'ots'
  | 'convoy'
  | 'fear'
  | 'warning'
  | 'hookCity'
  | 'hookEyes'
  | 'hookTrain';

export type SceneDef = {
  id: SceneId;
  part: Part; // from/to are in this part's local time
  from: number;
  to: number;
  line: string; // voice line id this scene illustrates
  shot: string; // human-readable plan: what we see + camera
};

export const SCENES: SceneDef[] = [
  {id: 'hookCity', part: 'hook', from: 0, to: 3.0, line: 'l7', shot: 'HOOK: rooftop at night, the King looks over the city while its windows switch off one by one (everyone asleep). Slow push-in.'},
  {id: 'hookEyes', part: 'hook', from: 3.0, to: 4.1, line: 'l7', shot: 'Snap to the helm close-up on "except me": eyes flare, smirk.'},
  {id: 'hookTrain', part: 'hook', from: 4.1, to: 6.4, line: 'l8', shot: 'He pounds a heavy bag on the beat in the rain, big final punch, red flash into the flashback.'},
  {id: 'outcast', part: 'story', from: 0, to: 8, line: 'l1', shot: 'Wide rainy neon street, lone outcast -> medium (callout OUTFIT VALUE) -> face close-up. Slow push-ins, cuts at 3.0s and 5.9s.'},
  {id: 'disrespect', part: 'story', from: 8, to: 12, line: 'l2', shot: 'Low angle: three hooded rich avatars stride in laughing, shoulder-bump at 9.7s, outcast stumbles; whip + shake; value counter.'},
  {id: 'fist', part: 'story', from: 12, to: 13.4, line: 'l3', shot: 'Extreme close-up: blocky fist clenching and trembling, red rim light creeping in. Slow push.'},
  {id: 'streets', part: 'story', from: 13.4, to: 16, line: 'l3', shot: 'Pull back: blueprint lines draw the streets he built; screen darkens into the vacuum before the drop.'},
  {id: 'strike', part: 'story', from: 16, to: 21, line: 'l4', shot: 'DROP: crimson lightning strike, flash, smoke & embers, 360 orbit spin while the outfit burns away into the King.'},
  {id: 'reveal', part: 'story', from: 21, to: 26, line: 'l5', shot: 'Slow-motion low-angle reveal: trench coat, winged helm, eyes ignite on "woke", shockwave at 24.6s.'},
  {id: 'ots', part: 'story', from: 26, to: 28.6, line: 'l6', shot: 'Over-the-shoulder behind the King walking down the wet street toward the three; walking bob, push-in.'},
  {id: 'convoy', part: 'story', from: 28.6, to: 31.4, line: 'l6', shot: 'Side wide: two black SUVs slide in behind him, headlights throw his long shadow toward the three.'},
  {id: 'fear', part: 'story', from: 31.4, to: 35, line: 'l6', shot: 'Reverse: the three freeze and step back, glow dies, his shadow swallows them. Counter: STREETS CONTROLLED.'},
  {id: 'warning', part: 'story', from: 35, to: 38, line: 'l6', shot: 'Back to the present: extreme close-up of the helm, the sleeping city behind him, eyes flare, smirk, final hit, black.'},
];
