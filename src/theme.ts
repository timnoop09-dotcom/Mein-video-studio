import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/** The ONLY three colours allowed in this video. Shades are opacity variants of these. */
export const C = {
  bg: "#090A0F",
  fg: "#F8FAFC",
  red: "#DC2626",
  /** added on request for more colour: warm lantern/fire light + cold moonlight */
  amber: "#F5A524",
  moon: "#8FB3E0",
} as const;

export const fg = (a: number) => `rgba(248,250,252,${a})`;
export const red = (a: number) => `rgba(220,38,38,${a})`;
export const bg = (a: number) => `rgba(9,10,15,${a})`;
export const amber = (a: number) => `rgba(245,165,36,${a})`;
export const moon = (a: number) => `rgba(143,179,224,${a})`;

export const FONT = "Inter";
for (const w of [400, 600, 700, 800, 900]) {
  loadFont({
    family: FONT,
    url: staticFile(`fonts/inter-latin-${w}-normal.woff2`),
    weight: String(w),
  });
}
