// Storyboard & timing ONLY. Visual components read from here; nothing visual is defined in this file.
import script from "./script.json";
import timing from "../public/timing.json";

export const FPS = 30;

export type CamKey = { t: number; x: number; y: number; s: number; d?: number };

type Board = {
  location: string; // TimelineHeader label
  beats: Record<string, number>; // seconds, relative to scene start
  camera: CamKey[]; // seconds, stage coordinates (1080×1160)
};

import type { PersonSpec } from "./components/art/Person";

// ---------- Cast & set dressing (storyboard data, stage/world coordinates) ----------

// Scene 1 – night train car (seated feet 960 / standing feet 1040)
export const TRAIN_PEOPLE: (PersonSpec & { leaves?: "phone" | "paper" | "cup" | "backpack" | "bag" })[] = [
  { x: 40, y: 960, size: 380, pose: "sitphone", hair: "long", tone: 0.2, leaves: "phone" },
  { x: 250, y: 960, size: 380, pose: "read", tone: 0.2, leaves: "paper" },
  { x: 470, y: 960, size: 380, pose: "sitphone", hair: "hood", tone: 0.2, leaves: "phone" },
  { x: 690, y: 960, size: 380, pose: "sit", hair: "bun", tone: 0.2, bag: "shoulder", leaves: "bag" },
  { x: 900, y: 960, size: 380, pose: "sitphone", hair: "short", tone: 0.2, leaves: "phone" },
  { x: 1110, y: 960, size: 380, pose: "sitphone", hair: "long", tone: 0.2, leaves: "phone" },
  { x: 170, y: 1040, size: 450, pose: "strap", coat: true, tone: 0.28, leaves: "cup" },
  { x: 650, y: 1040, size: 450, pose: "phone", bag: "backpack", facing: -1, tone: 0.28, leaves: "backpack" },
  { x: 1010, y: 1040, size: 450, pose: "strap", hair: "long", dress: true, facing: -1, tone: 0.28 },
];

// Scenes 3 & 5 – platform B (back row feet 700, front row feet 790)
export const PLATFORM_PEOPLE: PersonSpec[] = [
  { x: -250, y: 700, size: 300, pose: "phone", tone: 0.14 },
  { x: 20, y: 700, size: 300, pose: "stand", hair: "long", dress: true, bag: "shoulder", tone: 0.14 },
  { x: 330, y: 700, size: 300, pose: "phone", hair: "hood", tone: 0.14 },
  { x: 820, y: 700, size: 300, pose: "phone", hair: "long", facing: -1, tone: 0.14 },
  { x: 1260, y: 700, size: 300, pose: "stand", coat: true, bag: "briefcase", tone: 0.14 },
  { x: 130, y: 790, size: 360, pose: "flashlight", hair: "cap", tone: 0.23, tag: "guard" },
  { x: 290, y: 790, size: 350, pose: "coffee", hair: "bun", tone: 0.23 },
  { x: 555, y: 790, size: 365, pose: "stand", coat: true, tone: 0.23, tag: "couple" },
  { x: 640, y: 790, size: 345, pose: "stand", hair: "long", dress: true, facing: -1, tone: 0.23, tag: "couple" },
  { x: 790, y: 790, size: 355, pose: "phone", bag: "backpack", facing: -1, tone: 0.23 },
  { x: 960, y: 790, size: 360, pose: "read", coat: true, tone: 0.23, tag: "newspaper" },
];
export const YOU_COLORS = { skin: "#C68A62", hair: "#1C1410", top: "#C49A3A", pants: "#22283A" };
export const YOU_ON_PLATFORM: PersonSpec = { x: 420, y: 790, size: 370, pose: "stand", tone: 0.42, colors: YOU_COLORS };
export const YOU_IN_CORRIDOR: PersonSpec = { x: 540, y: 1000, size: 400, pose: "stand", tone: 0.42, colors: YOU_COLORS };
export const SHADOW = { far: { x: 540, y: 560, size: 120 }, near: { x: 606, y: 975, size: 570 } };

const boards: Record<string, Board> = {
  cold: { location: "CCTV · LAST RECORDING", beats: { flare: 1.3 },
    camera: [{ t: 0, x: 556, y: 700, s: 1.35 }, { t: 0.1, x: 566, y: 690, s: 1.55, d: 3.6 }] },
  hook: { location: "LINE 9 · LAST TRAIN · CAR 3", beats: { blink: 2.0, counter: 0.6 },
    camera: [{ t: 0, x: 540, y: 600, s: 0.95 }, { t: 0.2, x: 560, y: 615, s: 1.08, d: 6.5 }] },
  clock: { location: "LINE 9 · DEEP LEVEL STATION", beats: { section: 2.3, depth: 3.4, pin: 5.0 },
    camera: [{ t: 0, x: 540, y: 330, s: 1.0 }, { t: 2.6, x: 540, y: 720, s: 1.12, d: 3.6 }] },
  strangers: { location: "PLATFORM B · 02:47 AM", beats: { people: 0.3, guard: 2.4, couple: 3.9, newspaper: 5.4 },
    camera: [{ t: 0, x: 540, y: 520, s: 0.85 }, { t: 2.2, x: 240, y: 520, s: 1.3, d: 1.0 }, { t: 3.7, x: 600, y: 520, s: 1.3, d: 1.0 }, { t: 5.2, x: 960, y: 540, s: 1.32, d: 1.0 }] },
  flicker: { location: "PLATFORM B · 02:47 AM", beats: { strobe: 0.5, focus: 2.9, phone: 4.0 },
    camera: [{ t: 0, x: 540, y: 600, s: 1.0 }, { t: 2.9, x: 640, y: 560, s: 1.3, d: 0.9 }] },
  empty: { location: "PLATFORM B · 02:47 AM", beats: { reveal: 1.0, creep: 3.8 },
    camera: [{ t: 0, x: 420, y: 520, s: 2.0 }, { t: 1.0, x: 540, y: 520, s: 0.85, d: 1.4 }, { t: 3.8, x: 470, y: 540, s: 1.0, d: 2.4 }] },
  newspaper: { location: "PLATFORM B · BENCH 3", beats: { a: 0.1, b: 1.25, c: 2.4, fall: 2.7, land: 5.4 },
    camera: [{ t: 0, x: 540, y: 560, s: 1.0 }, { t: 2.6, x: 540, y: 680, s: 1.06, d: 3.0 }] },
  detail: { location: "PLATFORM B · TUNNEL CLOCK", beats: { zoom: 1.6, timeline: 5.6 },
    camera: [{ t: 0, x: 540, y: 600, s: 0.9 }, { t: 1.6, x: 540, y: 300, s: 2.4, d: 1.6 }, { t: 4.4, x: 540, y: 305, s: 2.7, d: 2.4 }] },
  signal: { location: "ALL CHANNELS · 02:47:00", beats: { radio: 1.1, phone: 2.1 },
    camera: [{ t: 0, x: 540, y: 560, s: 1.0 }, { t: 0.2, x: 540, y: 560, s: 1.03, d: 3.0 }, { t: 3.5, x: 540, y: 330, s: 1.3, d: 2.2 }] },
  alone: { location: "LINE 9 · SERVICE CORRIDOR", beats: { station: 1.8, network: 3.3 },
    camera: [{ t: 0, x: 540, y: 840, s: 1.5 }, { t: 1.8, x: 540, y: 640, s: 0.95, d: 1.3 }, { t: 3.3, x: 540, y: 580, s: 0.72, d: 1.8 }] },
  twist: { location: "CCTV · CAM 04 · SERVICE CORRIDOR", beats: { second: 2.6, closer: 6.6, cut: 7.9 },
    camera: [{ t: 0, x: 540, y: 620, s: 0.85 }, { t: 0.5, x: 540, y: 580, s: 1.05, d: 2.4 }] },
};

export type Scene = {
  id: string;
  index: number;
  text: string;
  highlight: string;
  from: number; // absolute frame
  dur: number; // frames
  hl: number; // frame (relative) where the highlight word is spoken
  speechEnd: number; // frame (relative)
} & Board;

const raw = timing.scenes;
export const TOTAL_FRAMES = Math.ceil(timing.total * FPS);

export const SCENES: Scene[] = script.sentences.map((s, i) => {
  const from = i === 0 ? 0 : Math.round(raw[i].start * FPS);
  const next = i + 1 < raw.length ? Math.round(raw[i + 1].start * FPS) : TOTAL_FRAMES;
  return {
    id: s.id,
    index: i,
    text: s.text,
    highlight: s.highlight,
    from,
    dur: next - from,
    hl: Math.round(raw[i].highlightAt * FPS) - from,
    speechEnd: Math.round(raw[i].speechEnd * FPS) - from,
    ...boards[s.id],
  };
});

/** seconds → frames helper for beats */
export const sec = (t: number) => Math.round(t * FPS);
