import {Easing, interpolate, random} from 'remotion';

export const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.55, 0, 1, 0.45);

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Range progress 0..1 with easing. */
export const prog = (t: number, a: number, b: number, easing = easeInOut) =>
  interpolate(t, [a, b], [0, 1], {easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Keyframe interpolation: keys = [[time, value], ...], eased per segment. */
export const kf = (t: number, keys: [number, number][], easing = easeInOut) => {
  if (keys.length === 1) return keys[0][1];
  return interpolate(
    t,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    {easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
};

/** Smooth 1D value noise in [-1, 1]. */
export const noise = (x: number, seed: string | number = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  const a = random(`${seed}-${i}`) * 2 - 1;
  const b = random(`${seed}-${i + 1}`) * 2 - 1;
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
};

/** Damped spring-like overshoot 0..1 driven by time since start. */
export const pop = (t: number, start: number, dur = 0.5) => {
  const x = clamp01((t - start) / dur);
  if (x <= 0) return 0;
  return 1 - Math.exp(-6 * x) * Math.cos(x * Math.PI * 2.2);
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
