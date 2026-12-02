import { Easing, interpolate } from "remotion";

// Rule 4: one font, three colours. Everything else is an alpha variant of these three.
export const C = { bg: "#090A0F", fg: "#F8FAFC", red: "#DC2626" } as const;
export const fgA = (a: number) => `rgba(248,250,252,${a})`;
export const redA = (a: number) => `rgba(220,38,38,${a})`;
export const bgA = (a: number) => `rgba(9,10,15,${a})`;
export const FONT = "Inter";

export const W = 1080;
export const H = 1920;
// Visual stage (below the headline, above the progress bar)
export const STAGE = { top: 640, height: 1160, width: 1080 } as const;

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.45, 0, 0.2, 1);

/** 0→1 progress between frame `start` and `start+dur` with a soft curve. */
export const prog = (frame: number, start: number, dur: number, easing = easeOut) =>
  dur <= 0
    ? frame >= start ? 1 : 0
    : interpolate(frame, [start, start + dur], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing,
      });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
