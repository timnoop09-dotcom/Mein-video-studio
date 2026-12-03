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
  /** episode 2 (Mothwife): neon motel palette */
  magenta: "#EC4899",
  cyan: "#22D3EE",
  violet: "#A855F7",
  dawn: "#FB923C",
  /** episode 3 (Drowned Usher): flood water */
  teal: "#14B8A6",
  /** episode 6 (Gullet Tree): moss */
  moss: "#65A30D",
} as const;

export const fg = (a: number) => `rgba(248,250,252,${a})`;
export const red = (a: number) => `rgba(220,38,38,${a})`;
export const bg = (a: number) => `rgba(9,10,15,${a})`;
export const amber = (a: number) => `rgba(245,165,36,${a})`;
export const moon = (a: number) => `rgba(143,179,224,${a})`;
export const magenta = (a: number) => `rgba(236,72,153,${a})`;
export const cyan = (a: number) => `rgba(34,211,238,${a})`;
export const violet = (a: number) => `rgba(168,85,247,${a})`;
export const dawn = (a: number) => `rgba(251,146,60,${a})`;
export const teal = (a: number) => `rgba(20,184,166,${a})`;
export const moss = (a: number) => `rgba(101,163,13,${a})`;

export const FONT = "Inter";
for (const w of [400, 600, 700, 800, 900]) {
  loadFont({
    family: FONT,
    url: staticFile(`fonts/inter-latin-${w}-normal.woff2`),
    weight: String(w),
  });
}
