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

// Cinematic night palette for the illustrated scenes (text stays Cold White + Blood Red).
export const PAL = {
  night: "#0B1020", navy: "#14203A", ink: "#050608",
  teal: "#1E5A5E", tealDark: "#123C40", tealLight: "#2F7A7E",
  amber: "#FFC870", amberDeep: "#E89B3A", yellow: "#F2C230",
  cream: "#E8DCC4", concrete: "#555B68", floor: "#5A5650", floorDark: "#3A3732",
  wood: "#8A5A3A", brick: "#6A3428", brickLight: "#8A4636",
  phone: "#CFEAFF", phoneGlow: "#8FD0FF", led: "#FFB347", exit: "#3DDC84",
  blue: "#1E3F8A", purple: "#5B4B8A", orange: "#D9733B", maroon: "#7A2E3A",
  skin: ["#E8B892", "#C68A62", "#8D5A3B", "#F2CFB0", "#A86C4A"],
  hair: ["#1C1410", "#3B2416", "#6B4A2B", "#C9A15A", "#0F0F12"],
  cloth: ["#2F4A7A", "#8C2F39", "#C49A3A", "#3E6B4A", "#5B4B8A", "#B85C38", "#7A8BA0", "#D9D2C5", "#4A5A6A", "#A0485A"],
  pants: ["#22283A", "#3A3F55", "#4B3A2E", "#1E2A3A", "#2E3B2E"],
  shoe: "#15161C",
};

/** Mix two hex colours (t=0 → a, t=1 → b). */
export const mixHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, t))));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
