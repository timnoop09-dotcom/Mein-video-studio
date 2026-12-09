// Motion toolkit implementing dynamics.md: anticipation, arcs, squash & stretch, hit-stop.
import {Easing} from 'remotion';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Slow-in, fast-out (accelerating burst). */
export const burst = Easing.bezier(0.55, 0, 0.9, 0.45);
/** Soft settle. */
export const settle = Easing.bezier(0.16, 1, 0.3, 1);
const sineInOut = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));

/** Damped spring overshoot after `t0`: 1 → small wobble → 0. */
export const wobble = (g: number, t0: number, amp = 1, freq = 0.55, damp = 0.16) => {
  const t = g - t0;
  if (t < 0) return 0;
  return amp * Math.exp(-damp * t) * Math.cos(freq * t);
};

/**
 * Anticipation → action → impact → settle. Returns progress where 0 = rest pose, 1 = end pose.
 * The action lands exactly on `hit` (the spoken key word):
 *  [hit-act-wind, hit-act]  pull back to -amt (ease in-out)
 *  [hit-act, hit]           accelerate to 1 (slow-in, fast-out)
 *  after hit                overshoot + damped settle around 1.
 */
export const windUp = (g: number, hit: number, o: {wind?: number; act?: number; amt?: number; over?: number} = {}) => {
  const {wind = 8, act = 8, amt = 0.12, over = 0.08} = o;
  const a0 = hit - act - wind;
  const a1 = hit - act;
  if (g <= a0) return 0;
  if (g < a1) return -amt * sineInOut((g - a0) / wind);
  if (g < hit) return -amt + (1 + amt) * burst(clamp01((g - a1) / act));
  return 1 + over * Math.exp(-0.16 * (g - hit)) * Math.sin(0.5 * (g - hit));
};

/** Quadratic Bezier point between a and b, bowed by `lift` px (negative y = up). */
export const arcPath = (a: [number, number], b: [number, number], t: number, lift = 120): [number, number] => {
  const cx = (a[0] + b[0]) / 2;
  const cy = Math.min(a[1], b[1]) - lift;
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]];
};

export type Flight = {x: number; y: number; sx: number; sy: number; rot: number; on: boolean; t: number};

/**
 * An object thrown / dropped from `a` that lands on `b` exactly at frame `land`, after `dur` frames of flight
 * along a parabolic arc. Stretches along its velocity in flight, squashes on landing, springs back.
 * Before `land - dur - wind` it waits at `a`; during `wind` frames it rises a little (anticipation).
 */
export const flight = (g: number, land: number, a: [number, number], b: [number, number], o: {dur?: number; lift?: number; wind?: number; stretch?: number; spin?: number} = {}): Flight => {
  const {dur = 12, lift = 160, wind = 0, stretch = 0.22, spin = 0} = o;
  const t0 = land - dur;
  if (g < t0 - wind) return {x: a[0], y: a[1], sx: 1, sy: 1, rot: 0, on: false, t: 0};
  if (g < t0) {
    const k = sineInOut((g - (t0 - wind)) / Math.max(1, wind));
    return {x: a[0], y: a[1] + 14 * k, sx: 1 + 0.12 * k, sy: 1 - 0.12 * k, rot: 0, on: true, t: 0};
  }
  if (g < land) {
    const t = burst(clamp01((g - t0) / dur)) * 0.6 + clamp01((g - t0) / dur) * 0.4;
    const p = arcPath(a, b, t, lift);
    const q = arcPath(a, b, Math.max(0, t - 0.06), lift);
    const ang = Math.atan2(p[1] - q[1], p[0] - q[0]);
    const speed = Math.min(1, Math.hypot(p[0] - q[0], p[1] - q[1]) / 40);
    const st = stretch * speed;
    // stretch along velocity: approximate with axis-aligned scale weighted by direction
    const vx = Math.abs(Math.cos(ang));
    const vy = Math.abs(Math.sin(ang));
    return {x: p[0], y: p[1], sx: 1 + st * vx - st * 0.6 * vy, sy: 1 + st * vy - st * 0.6 * vx, rot: spin * (1 - t), on: true, t};
  }
  const w = wobble(g, land, 0.2, 0.7, 0.22);
  return {x: b[0], y: b[1], sx: 1 + w, sy: 1 - w, rot: 0, on: true, t: 1};
};

/** SVG transform for a Flight anchored at the object's base (squash keeps the feet on the ground). */
export const flightTf = (f: Flight, s = 1) => `translate(${f.x},${f.y}) rotate(${f.rot}) scale(${s * f.sx},${s * f.sy})`;

/** Pop-in that accelerates into `hit`, overshoots and settles (0 before it starts). */
export const popIn = (g: number, hit: number, act = 6) => {
  if (g < hit - act) return 0;
  if (g < hit) return 1.12 * burst(clamp01((g - (hit - act)) / act));
  return 1 + 0.12 * Math.exp(-0.2 * (g - hit)) * Math.cos(0.55 * (g - hit));
};

export type Hit = {at: number; x?: number; y?: number; s?: number; col?: string; hold?: number; shake?: number; flash?: number};

/**
 * Hit-stop time remap: at each impact frame time holds for `hold` frames (default 4), then catches
 * up over 6 frames, so everything after the impact stays in sync with the voiceover.
 */
export const hitStop = (g: number, hits: Hit[] = []) => {
  let out = g;
  for (const h of hits) {
    const hold = h.hold ?? 4;
    const catchUp = 6;
    if (g >= h.at && g < h.at + hold) out = h.at;
    else if (g >= h.at + hold && g < h.at + hold + catchUp) out = h.at + ((g - h.at - hold) * (hold + catchUp)) / catchUp;
  }
  return out;
};

/** Screen shake amplitude (px) contributed by impacts at global frame g. */
export const hitShake = (g: number, hits: Hit[] = []) =>
  hits.reduce((acc, h) => {
    const t = g - h.at;
    if (t < 0 || t > 16) return acc;
    return acc + (h.shake ?? 14) * Math.exp(-0.25 * t);
  }, 0);
