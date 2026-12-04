// Storyboard + timing. Visuals live in ./scenes/*, timing comes from the voiceover (timing.json).
import script from '../script.json';
import timing from './timing.json';
import {CamKey} from './components/CameraRig';
import {FPS} from './theme';

export type SceneId = 'money' | 'stranger' | 'unknown' | 'never' | 'noone' | 'screen' | 'finger' | 'press' | 'ends' | 'choice' | 'onemillion' | 'howmany';

export type SceneDef = {
  id: SceneId;
  text: string;
  key: string;
  from: number; // global start frame
  dur: number; // frames until next scene
  keyF: number; // frame (relative) where the key word is spoken
  cut: boolean; // hard cut instead of a soft crossfade
  place: string;
  cam: CamKey[];
  beats: Record<string, number>; // extra in-scene beats (relative frames)
};

const sec = (s: number) => Math.round(s * FPS);
export const TOTAL = sec(timing.total);
export const OVERLAP = 8;

type T = {id: string; start: number; keyAt: number; marks?: Record<string, number>};
/** Frame of a word mark, relative to its scene's start frame. */
const mark = (id: string, name: string) => {
  const t = (timing.scenes as T[]).find((s) => s.id === id)!;
  const from = id === 'money' ? 0 : sec(t.start);
  return sec(t.marks?.[name] ?? t.keyAt) - from;
};

type Plan = Omit<SceneDef, 'id' | 'text' | 'key' | 'from' | 'dur' | 'keyF' | 'cam' | 'beats'> & {
  cam: (d: number, k: number) => CamKey[];
  beats?: (d: number, k: number) => Record<string, number>;
};

// Scene plan: sentence -> 2D scene with people/action -> camera move.
const PLAN: Record<SceneId, Plan> = {
  // Slow glide across the wood grain toward the button; phone lights up with the transfer.
  money: {cut: true, place: 'YOUR ROOM', cam: (d) => [{f: 0, s: 1.75, x: 330, y: -330}, {f: d, s: 1.22, x: 20, y: -150}],
    beats: (d, k) => ({notif: k - 3, taxfree: mark('money', 'taxfree'), button: mark('money', 'button')})},
  // Hard cut: rainy far-away street, a hooded stranger is singled out of the crowd.
  stranger: {cut: true, place: 'SOMEWHERE FAR AWAY', cam: (d, k) => [{f: 0, s: 1.0, x: 0, y: 0}, {f: k, s: 1.08, x: 0, y: -30}, {f: d, s: 1.2, x: -20, y: -90}]},
  // Close on the hooded face in shadow: nothing about him is known.
  unknown: {cut: false, place: 'SOMEWHERE FAR AWAY', cam: (d) => [{f: 0, s: 1.0, y: 30}, {f: d, s: 1.08, y: 0}]},
  // Pull out to the planet: you and him, thousands of kilometres apart.
  never: {cut: false, place: 'DISTANCE', cam: (d) => [{f: 0, s: 1.18, r: -3}, {f: d, s: 1.0, r: 0}]},
  // Back in the room: the face in phone light, eyes searching. No witnesses.
  noone: {cut: true, place: 'YOUR ROOM', cam: (d) => [{f: 0, s: 1.0, x: 30, y: 30}, {f: d, s: 1.22, x: -40, y: 60}],
    beats: (d) => ({lookAway: Math.round(d * 0.35), lookBack: Math.round(d * 0.7)})},
  // Close-up: the notification pulses.
  screen: {cut: false, place: 'YOUR ROOM', cam: (d) => [{f: 0, s: 1.04, r: -2, y: 20}, {f: d, s: 1.16, r: 1, y: -40}]},
  // Tilt from the hovering finger down to the button.
  finger: {cut: false, place: 'YOUR ROOM', cam: (d, k) => [{f: 0, s: 1.5, y: -100}, {f: k, s: 1.18, y: -200}, {f: d, s: 1.2, y: -214}]},
  // Tight on the trembling finger; nervous handheld shake; push in on "forever".
  press: {cut: false, place: 'YOUR ROOM', cam: (d, k) => [{f: 0, s: 1.3, y: -226}, {f: k - 6, s: 1.38, y: -240}, {f: k + 8, s: 1.62, y: -268}, {f: d, s: 1.66, y: -272}]},
  // Far away a man stands under a lamp; the lamp dies, the umbrella falls, the line goes flat.
  ends: {cut: true, place: 'SOMEWHERE FAR AWAY', cam: (d, k) => [{f: 0, s: 1.0, y: 0}, {f: k, s: 1.12, y: -40}, {f: d, s: 1.16, y: -50}],
    beats: () => ({})},
  // Back to the quiet, waiting button. The question stays open.
  choice: {cut: true, place: 'YOUR ROOM', cam: (d) => [{f: 0, s: 1.0, y: 0}, {f: d, s: 1.3, y: -10}],
    beats: () => ({leave: sec(1.47)})},
  // Twist: the finger finally presses. One press pays only one million.
  onemillion: {cut: true, place: 'YOUR ROOM', cam: (d, k) => [{f: 0, s: 1.1, y: -120}, {f: 18, s: 1.24, y: -170}, {f: k, s: 1.1, y: -90}, {f: d, s: 1.06, y: -80}],
    beats: () => ({press: mark('onemillion', 'press') + 3})},
  // Open end: a line of strangers waits behind the button. How many presses?
  howmany: {cut: false, place: 'YOUR ROOM', cam: (d) => [{f: 0, s: 1.0, y: 0}, {f: d, s: 1.18, y: 40}]},
};

export const SCENES: SceneDef[] = script.scenes.map((s) => {
  const t = timing.scenes.find((x) => x.id === s.id)!;
  // the first scene also covers the short lead-in before the first word
  const from = s.id === 'money' ? 0 : sec(t.start);
  const dur = sec(t.end) - from;
  const keyF = sec(t.keyAt) - from;
  const p = PLAN[s.id as SceneId];
  return {
    id: s.id as SceneId,
    text: s.text,
    key: s.key,
    from,
    dur,
    keyF,
    cut: p.cut,
    place: p.place,
    cam: p.cam(dur, keyF),
    beats: p.beats ? p.beats(dur, keyF) : {},
  };
});
