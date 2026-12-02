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

// Plan coordinates of the people on the floor plan (stage space).
export const YOU = { x: 540, y: 640 };
export const PEOPLE: { x: number; y: number; tag?: string; v: "man" | "woman" | "guard" | "reader"; flip?: boolean }[] = [
  { x: 372, y: 262, tag: "guard", v: "guard" },
  { x: 616, y: 424, tag: "couple", v: "man" },
  { x: 640, y: 428, tag: "couple", v: "woman", flip: true },
  { x: 728, y: 662, tag: "newspaper", v: "reader", flip: true },
  { x: 380, y: 540, v: "woman" },
  { x: 470, y: 744, v: "man" },
  { x: 612, y: 840, v: "woman", flip: true },
  { x: 362, y: 880, v: "man" },
  { x: 690, y: 958, v: "man", flip: true },
  { x: 500, y: 400, v: "woman" },
  { x: 440, y: 1000, v: "woman", flip: true },
];
export const CLOCK_POS = { x: 540, y: 1046 };
export const STRANGER = { from: { x: 584, y: 596 }, to: { x: 556, y: 624 } };

const boards: Record<string, Board> = {
  hook: {
    location: "INCIDENT 0247 · RECONSTRUCTION",
    beats: { rings: 0, blips: 1.2, counter: 2.6 },
    camera: [{ t: 0, x: 540, y: 560, s: 0.92 }, { t: 0.2, x: 540, y: 560, s: 1.12, d: 6 }],
  },
  clock: {
    location: "LINE 9 · DEEP LEVEL STATION",
    beats: { section: 2.3, depth: 3.4, pin: 5.0 },
    camera: [{ t: 0, x: 540, y: 330, s: 1.0 }, { t: 2.6, x: 540, y: 720, s: 1.12, d: 3.6 }],
  },
  strangers: {
    location: "PLATFORM B · 02:47 AM",
    beats: { dots: 0.5, guard: 2.4, couple: 3.9, newspaper: 5.4 },
    camera: [
      { t: 0, x: 540, y: 600, s: 0.98 },
      { t: 2.2, x: 420, y: 290, s: 1.55, d: 1.0 },
      { t: 3.7, x: 600, y: 410, s: 1.6, d: 1.0 },
      { t: 5.2, x: 660, y: 610, s: 1.7, d: 1.0 },
    ],
  },
  flicker: {
    location: "PLATFORM B · 02:47 AM",
    beats: { strobe: 0.5, focus: 2.9, phone: 4.0 },
    camera: [{ t: 0, x: 540, y: 580, s: 1.1 }, { t: 2.9, x: 560, y: 600, s: 2.5, d: 0.9 }],
  },
  empty: {
    location: "PLATFORM B · 02:47 AM",
    beats: { reveal: 1.0, creep: 3.8 },
    camera: [
      { t: 0, x: 560, y: 600, s: 2.5 },
      { t: 1.0, x: 540, y: 600, s: 1.0, d: 1.4 },
      { t: 3.8, x: 540, y: 630, s: 1.3, d: 2.4 },
    ],
  },
  newspaper: {
    location: "PLATFORM B · AUDIO LOG",
    beats: { a: 0.1, b: 1.25, c: 2.4, fall: 2.7, land: 5.4 },
    camera: [{ t: 0, x: 540, y: 520, s: 1.0 }, { t: 2.6, x: 540, y: 640, s: 1.08, d: 3.0 }],
  },
  detail: {
    location: "PLATFORM B · TUNNEL CLOCK",
    beats: { zoom: 1.6, timeline: 5.6 },
    camera: [
      { t: 0, x: 540, y: 600, s: 1.0 },
      { t: 1.6, x: 540, y: 990, s: 3.0, d: 1.6 },
      { t: 4.4, x: 540, y: 1005, s: 3.4, d: 2.4 },
    ],
  },
  signal: {
    location: "ALL CHANNELS · 02:47:00",
    beats: { radio: 1.1, phone: 2.1 },
    camera: [{ t: 0, x: 540, y: 560, s: 1.0 }, { t: 0.2, x: 540, y: 580, s: 1.05, d: 3.2 }, { t: 3.5, x: 540, y: 660, s: 1.1, d: 2.2 }],
  },
  alone: {
    location: "LINE 9 · NETWORK SCAN",
    beats: { station: 1.8, network: 3.3 },
    camera: [
      { t: 0, x: 540, y: 605, s: 3.0 },
      { t: 1.8, x: 540, y: 600, s: 0.95, d: 1.3 },
      { t: 3.3, x: 540, y: 760, s: 0.42, d: 1.8 },
    ],
  },
  twist: {
    location: "CCTV · CAM 04 · PLATFORM B",
    beats: { second: 2.6, closer: 6.6, cut: 7.9 },
    camera: [
      { t: 0, x: 540, y: 600, s: 1.0 },
      { t: 0.5, x: 548, y: 610, s: 1.35, d: 2.6 },
      { t: 4.9, x: 552, y: 600, s: 2.6, d: 1.4 },
      { t: 6.5, x: 552, y: 596, s: 3.1, d: 2.0 },
    ],
  },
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
