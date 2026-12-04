import { Easing, interpolate } from "remotion";

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.5, 0, 0.75, 0);

/** clamp-interpolate with a soft ease-out by default */
export const tw = (
  f: number,
  input: [number, number],
  output: [number, number],
  easing: (t: number) => number = easeOut,
) => interpolate(f, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/** multi-keyframe eased interpolation */
export const kf = (f: number, frames: number[], values: number[], easing = easeInOut) =>
  interpolate(f, frames, values, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/** smooth deterministic pseudo-noise (sum of sines) for organic drift, breathing, flicker */
export const wobble = (f: number, seed = 0, speed = 1) =>
  Math.sin(f * 0.031 * speed + seed * 1.7) * 0.6 +
  Math.sin(f * 0.073 * speed + seed * 3.1) * 0.3 +
  Math.sin(f * 0.191 * speed + seed * 5.3) * 0.1;

/** candle flicker 0..1 */
export const flicker = (f: number, seed = 0) =>
  0.82 + 0.1 * Math.sin(f * 0.9 + seed) + 0.06 * Math.sin(f * 2.3 + seed * 2) + 0.04 * Math.sin(f * 5.1 + seed * 3);
