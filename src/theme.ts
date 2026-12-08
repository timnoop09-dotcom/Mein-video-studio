// One font (Inter), three colours: near-black charcoal background, warm light text, gold accent.
// Every grey/charcoal in the art is a mix of BG and INK; every highlight is ACCENT.
export const BG = '#0B0B0D'; // near-black charcoal
export const INK = '#F1ECE2'; // warm light main text
export const ACCENT = '#D9AE4E'; // subtle gold: key words + highlights

export const FONT = "Inter, 'Inter Display', sans-serif";
export const W = 1080;
export const H = 1920;
export const FPS = 30;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb = (h: string) => hex(h).join(',');
export const ink = (a: number) => `rgba(${rgb(INK)},${a})`;
export const acc = (a: number) => `rgba(${rgb(ACCENT)},${a})`;
export const bg = (a: number) => `rgba(${rgb(BG)},${a})`;

/** Opaque charcoal tone between BG (0) and INK (1). */
export const tone = (t: number) => {
  const a = hex(BG);
  const b = hex(INK);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
};
/** Opaque gold tone between BG (0) and ACCENT (1). */
export const gold = (t: number) => {
  const a = hex(BG);
  const b = hex(ACCENT);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
};
