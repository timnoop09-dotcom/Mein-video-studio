import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * The ONLY three colours of this video:
 *  - night  : blue-black background; its lighter tints (same hue) are the cool dusk / mirror glow
 *  - light  : warm off-white for text and highlights
 *  - amber  : accent for the key word, the watch, lamp and memories
 */
export const C = {
  bg: "#0A0F1A",
  fg: "#EFE9DF",
  amber: "#F2A33A",
} as const;

/** tints of the background hue (dark -> light), used for depth and the cool light */
export const N = {
  n0: "#06090F",
  n1: "#0E1524",
  n2: "#152036",
  n3: "#1F2F4D",
  n4: "#2E4570",
  n5: "#4A6A9E",
  n6: "#7C9CCF",
  n7: "#B5C8E8",
} as const;

export const bg = (a: number) => `rgba(10,15,26,${a})`;
export const fg = (a: number) => `rgba(239,233,223,${a})`;
export const amber = (a: number) => `rgba(242,163,58,${a})`;
export const cool = (a: number) => `rgba(124,156,207,${a})`;

export const FONT = "Inter";
for (const w of [400, 600, 700, 800, 900]) {
  loadFont({ family: FONT, url: staticFile(`fonts/inter-latin-${w}-normal.woff2`), weight: String(w) });
}
