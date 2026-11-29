import TL from './timeline.json';

export const T = TL;
export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const range = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const smooth = (t: number) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};
export const smoother = (t: number) => {
  t = clamp(t);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const easeIn = (t: number) => clamp(t) ** 2;
export const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 2;

/** Zeitlupe: 21 s – 26 s Video = 1 s Story-Zeit (0.2x). */
export const SLOW = 0.2;
export function story(t: number) {
  if (t < T.release) return t;
  if (t < T.swish) return T.release + (t - T.release) * SLOW;
  return T.release + (T.swish - T.release) * SLOW + (t - T.swish);
}

/** 0 = normale Arena, 1 = stille Dunkelheit. */
export function darkness(t: number) {
  if (t >= T.roar) return 0;
  return smoother(range(t, T.quietStart, T.quietEnd));
}

/** Helligkeits-Boost, wenn Licht & Jubel zurückkrachen. */
export function boost(t: number) {
  if (t < T.roar) return 0;
  const u = t - T.roar;
  return 0.35 + 0.65 * Math.exp(-u * 2.2);
}

/** deterministisches Pseudo-Rauschen */
export function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
export function noise1(x: number, seed = 0) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1;
}
