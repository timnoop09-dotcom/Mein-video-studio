import {Easing, interpolate, random} from 'remotion';

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.45, 0, 0.2, 1);
export const smooth = Easing.bezier(0.33, 0, 0.2, 1);

/** 0..1 progress between frame a and b with easing. */
export const prog = (f: number, a: number, b: number, ease = easeOut) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

/** Smooth value noise in [-1,1] (for breathing, shake, flicker). */
export const noise1 = (seed: string, x: number) => {
  const i = Math.floor(x);
  const t = x - i;
  const s = t * t * (3 - 2 * t);
  const a = random(`${seed}-${i}`) * 2 - 1;
  const b = random(`${seed}-${i + 1}`) * 2 - 1;
  return a + (b - a) * s;
};

/** Candle/screen flicker multiplier around 1. */
export const flicker = (seed: string, f: number, amt = 0.08) =>
  1 + amt * (noise1(seed, f / 3) * 0.6 + noise1(seed + 'b', f / 11) * 0.4);

/** Piecewise value: holds v0, then eases to each [frame, value] over `d` frames. */
export const steps = (f: number, v0: number, keys: [number, number][], d = 6, ease = easeInOut) => {
  let v = v0;
  for (const [at, to] of keys) {
    v = v + (to - v) * prog(f, at, at + d, ease);
  }
  return v;
};

/** Walk cycle helpers: step (-1..1) and bounce (px). */
export const walk = (f: number, speed = 3.2, on = 1) => ({step: Math.sin(f / speed) * on, bob: -Math.abs(Math.sin(f / speed)) * 16 * on});
