import { random } from 'remotion';
import beatsJson from './beats.json';
import timingJson from './timing.json';
export const beats = beatsJson as {
  hookSlam: number; dribbles: number[]; breaths: number[]; rustle: number[]; rimSplash: number[];
  montageDribbles: number[]; laceTighten: number; squeaks: number[]; release: number; swish: number;
  penClick: number; phoneBuzz: number; freeze: number;
};
export const timing = timingJson as { text: string; start: number; end: number }[];
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** maps t in [a,b] -> [0,1] clamped */
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);
export const easeIn = (k: number) => k * k * k;
export const rnd = (seed: string | number) => random(seed);
/** piecewise linear keyframes [[t, v], ...] */
export const kf = (t: number, keys: [number, number][], ease = (k: number) => k) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1] = keys[i];
      return lerp(v0, v1, ease((t - t0) / (t1 - t0)));
    }
  }
  return keys[keys.length - 1][1];
};
/** height (0..1) of a dribbled ball for a list of floor-hit times; 0 = on floor */
export const dribbleHeight = (t: number, hits: number[]) => {
  let prev = -1, next = -1;
  for (const h of hits) { if (h <= t) prev = h; else { next = h; break; } }
  if (prev < 0 || next < 0) return 1;
  const k = (t - prev) / (next - prev);
  return Math.sin(Math.PI * k) ** 0.7;
};
/** camera shake offset decaying after an impact */
export const shake = (t: number, at: number, amp: number, decay = 6) => {
  if (t < at) return { x: 0, y: 0 };
  const e = Math.exp(-(t - at) * decay) * amp;
  return { x: Math.sin((t - at) * 90) * e, y: Math.cos((t - at) * 77) * e };
};
