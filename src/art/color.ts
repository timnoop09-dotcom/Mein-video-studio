// Colour helpers for the night / fridge-light look of the illustrations.
const toRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

export const mix = (a: string, b: string, t: number) => {
  const x = toRgb(a);
  const y = toRgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
};
export const mul = (a: string, b: string, k = 1) => {
  const x = toRgb(a);
  const y = toRgb(b);
  return toHex(x.map((v, i) => (v * y[i] * k) / 255));
};

const NIGHT = '#4A5A8C'; // moonlit kitchen
const FRIDGE = '#FFF1DA'; // warm fridge bulb

/** Base colour as seen in the night kitchen (k=0) up to full fridge light (k=1). */
export const tone = (c: string, k: number) => mix(mul(c, NIGHT, 0.95), mul(c, FRIDGE, 1.06), Math.max(0, Math.min(1, k)));
