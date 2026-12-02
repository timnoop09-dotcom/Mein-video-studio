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

export const LINES: Line[] = script.lines.map((l) => {
  const t = timing[l.id];
  return {
    id: l.id,
    text: l.text,
    accent: l.accent,
    start: l.start,
    end: l.start + t.duration,
    phrases: t.phrases.map((p) => ({text: p.text, t0: l.start + p.t0, t1: l.start + p.t1})),
  };
});

export const TITLES = script.titles as {text: string; start: number; end: number; slam?: boolean}[];
export const EV = script.events;
export const DROP = script.dropSec;
export const DURATION = script.durationSec;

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
  | 'training';

export type SceneDef = {
  id: SceneId;
  from: number;
  to: number;
  line: string; // voice line id this scene illustrates
  shot: string; // human-readable plan: what we see + camera
};

export const SCENES: SceneDef[] = [
  {id: 'outcast', from: 0, to: 8, line: 'l1', shot: 'Wide rainy neon street, lone outcast -> medium (callout OUTFIT VALUE) -> face close-up. Slow push-ins, cuts at 3.0s and 5.9s.'},
  {id: 'disrespect', from: 8, to: 12, line: 'l2', shot: 'Low angle: three hooded rich avatars stride in laughing, shoulder-bump at 9.7s, outcast stumbles; whip + shake; value counter.'},
  {id: 'fist', from: 12, to: 13.4, line: 'l3', shot: 'Extreme close-up: blocky fist clenching and trembling, red rim light creeping in. Slow push.'},
  {id: 'streets', from: 13.4, to: 16, line: 'l3', shot: 'Pull back: blueprint lines draw the streets he built; screen darkens into the vacuum before the drop.'},
  {id: 'strike', from: 16, to: 21, line: 'l4', shot: 'DROP: crimson lightning strike, flash, smoke & embers, 360 orbit spin while the outfit burns away into the King.'},
  {id: 'reveal', from: 21, to: 26, line: 'l5', shot: 'Slow-motion low-angle reveal: trench coat, winged helm, eyes ignite on "woke", shockwave at 24.6s.'},
  {id: 'ots', from: 26, to: 28.6, line: 'l6', shot: 'Over-the-shoulder behind the King walking down the wet street toward the three; walking bob, push-in.'},
  {id: 'convoy', from: 28.6, to: 31.4, line: 'l6', shot: 'Side wide: two black SUVs slide in behind him, headlights throw his long shadow toward the three.'},
  {id: 'fear', from: 31.4, to: 35, line: 'l6', shot: 'Reverse: the three freeze and step back, glow dies, his shadow swallows them. Counter: STREETS CONTROLLED.'},
  {id: 'warning', from: 35, to: 38.85, line: 'l7', shot: 'Extreme close-up of the helm; behind him the city windows switch off one by one (everyone asleep); smirk, eyes flare on "except".'},
  {id: 'training', from: 38.85, to: 42, line: 'l8', shot: 'Rooftop in the rain, dark sleeping city: the King pounds a heavy bag on the beat, big final punch, cut to black.'},
];
