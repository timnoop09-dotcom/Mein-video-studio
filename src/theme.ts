// One font (Inter). Default look: near-black charcoal background, warm light text, gold accent.
// Episodes may switch to a richer "look" (colour ramp + secondary colours + 2.5D depth) via setLook().
// Exports are live bindings: setLook() is called at the top of an episode's render, before any art.

export const FONT = "Inter, 'Inter Display', sans-serif";
export const W = 1080;
export const H = 1920;
export const FPS = 30;

export type Look = {
  bg: string; // background
  ink: string; // main text / brightest tone
  accent: string; // key word + highlights
  mid?: string; // colour the tone ramp passes through (makes greys coloured)
  midAt?: number; // ramp position of `mid`
  red?: string; // danger / alarm / violence
  cool?: string; // screens, police, water
  green?: string; // money, jungle
  skyTop?: string;
  skyMid?: string;
  skyLow?: string;
  depth?: boolean; // drop-shadow relief lighting, parallax particles
  motion?: boolean; // dynamics.md layer: curved camera paths, idle life on every figure
};

const DEFAULT: Look = {bg: '#0B0B0D', ink: '#F1ECE2', accent: '#D9AE4E'};

export let BG = DEFAULT.bg;
export let INK = DEFAULT.ink;
export let ACCENT = DEFAULT.accent;
export let RED = DEFAULT.accent;
export let COOL = DEFAULT.ink;
export let GREEN = DEFAULT.accent;
export let LOOK: Look = DEFAULT;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb = (h: string) => hex(h).join(',');
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

export const setLook = (l?: Look) => {
  LOOK = l ?? DEFAULT;
  BG = LOOK.bg;
  INK = LOOK.ink;
  ACCENT = LOOK.accent;
  RED = LOOK.red ?? LOOK.accent;
  COOL = LOOK.cool ?? LOOK.ink;
  GREEN = LOOK.green ?? LOOK.accent;
};

export const ink = (a: number) => `rgba(${rgb(INK)},${a})`;
export const acc = (a: number) => `rgba(${rgb(ACCENT)},${a})`;
export const bg = (a: number) => `rgba(${rgb(BG)},${a})`;
export const rgba = (c: string, a: number) => `rgba(${rgb(c)},${a})`;

/** Opaque tone between BG (0) and INK (1); passes through the look's `mid` colour if it has one. */
export const tone = (t: number) => {
  const a = hex(BG);
  const b = hex(INK);
  if (!LOOK.mid) return `rgb(${mix(a, b, t).join(',')})`;
  const m = hex(LOOK.mid);
  const k = LOOK.midAt ?? 0.3;
  return `rgb(${(t < k ? mix(a, m, t / k) : mix(m, b, (t - k) / (1 - k))).join(',')})`;
};
/** Opaque tone between BG (0) and ACCENT (1). */
export const gold = (t: number) => `rgb(${mix(hex(BG), hex(ACCENT), t).join(',')})`;
/** Opaque tone between BG (0) and any colour (1). */
export const shade = (c: string, t: number) => `rgb(${mix(hex(BG), hex(c), t).join(',')})`;
