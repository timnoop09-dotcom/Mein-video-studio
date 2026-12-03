import {Easing, interpolate} from 'remotion';

// Soft curves only – never linear motion.
export const easeInOut = Easing.bezier(0.45, 0, 0.25, 1);
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.55, 0, 0.9, 0.4);
export const gentle = Easing.bezier(0.33, 0, 0.2, 1);

export const tween = (
  frame: number,
  input: number[],
  output: number[],
  easing: (t: number) => number = easeInOut,
) =>
  interpolate(frame, input, output, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

/** Smooth pseudo noise in [-1, 1] – for breathing, sway, gate weave. */
export const wobble = (t: number, seed = 0) =>
  Math.sin(t * 1.31 + seed) * 0.5 +
  Math.sin(t * 2.73 + seed * 1.7) * 0.3 +
  Math.sin(t * 5.19 + seed * 2.3) * 0.2;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
