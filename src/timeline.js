// Shared timeline: choreography keyframes + sound events.
// Used by the Remotion scenes AND by scripts/foley.py (via scripts/dump-events.mjs).
export const FPS = 30;
export const DURATION = 30;
export const W = 1080;
export const H = 1920;

export const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// keys: [[t, v, easing?], ...]  easing: 's' smooth (default), 'l' linear, 'i' ease-in, 'o' ease-out
export function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1, e] = keys[i + 1];
    if (t <= t1) {
      let u = (t - t0) / (t1 - t0 || 1);
      u = e === 'l' ? u : e === 'i' ? u * u : e === 'o' ? 1 - (1 - u) * (1 - u) : smooth(u);
      return v0 + (v1 - v0) * u;
    }
  }
  return keys[keys.length - 1][1];
}

// ---------- slow motion window ----------
export const SLOW_IN = 10.3;
export const SLOW_OUT = 17.4;
export const isSlow = (t) => t > SLOW_IN + 0.2 && t < SLOW_OUT;
export const CUT_C = 20.0; // cut to side view

// ---------- Scene A/B (front view from the baseline) ----------
export const P_S = 7.4; // player scale (px per unit)
export const D_S0 = 9.0; // defender base scale
export const P_GROUND = 1440;

export const P = {
  hipX: (t) =>
    kf(t, [
      [0, 690], [6.5, 690], [7.3, 745], [9.8, 752], [10.8, 730], [12.5, 726],
      [13.6, 640], [17.4, 590, 'l'], [18.4, 330, 'i'], [20, -220, 'l'],
    ]),
  hipH: (t) => // hip height in units above floor
    kf(t, [[0, 37], [6.5, 37], [7.3, 33.5], [9.8, 34], [12.4, 31.5], [13.6, 32], [17.4, 33], [18.4, 35]]),
  lean: (t) =>
    kf(t, [[0, 0], [6.4, 1], [7.3, 15], [9.8, 13], [10.8, 7], [12.6, 5], [13.5, -13], [17.4, -16], [18.4, -22]]),
  tilt: (t) => kf(t, [[0, 0], [6.4, 0], [7.3, 9], [9.8, 7], [11, 2], [12.6, 0], [13.5, -6], [18, -4]]),
  footR: (t) => // player's right foot = screen LEFT
    kf(t, [[0, 572], [12.9, 572], [13.6, 520, 'o'], [17.4, 500, 'l'], [17.75, 380], [18.5, 170], [19.2, -60], [20, -300]]),
  footRLift: (t) =>
    Math.max(0, kf(t, [[12.95, 0], [13.25, 1], [13.6, 0]])) + runLift(t, 17.45, 0),
  footL: (t) => // player's left foot = screen RIGHT (jab foot)
    kf(t, [[0, 808], [6.6, 808], [7.15, 892, 'o'], [12.3, 890], [14.8, 840, 'l'], [17.4, 790, 'l'], [18.1, 470], [18.9, 250], [19.6, -40], [20, -200]]),
  footLLift: (t) => Math.max(0, kf(t, [[6.62, 0], [6.85, 1], [7.15, 0]])) * 0.9 + runLift(t, 17.45, 0.5),
};
function runLift(t, start, phase) {
  if (t < start) return 0;
  const f = 2.4; // strides/s
  const v = Math.sin(2 * Math.PI * (f * (t - start) + phase * 0.5) + 0.0);
  return Math.max(0, v) * 1.3;
}

export const D = {
  hipX: (t) =>
    kf(t, [[0, 360], [7.45, 360], [7.75, 420, 'o'], [8.25, 490, 'o'], [9.6, 520], [13.4, 528], [13.9, 560], [14.6, 610], [16.9, 700], [20, 712]]),
  ground: (t) => kf(t, [[0, 1835], [14.2, 1838], [15.1, 1880], [16.0, 1930], [16.8, 1985]]),
  scale: (t) => kf(t, [[0, D_S0], [14.2, D_S0], [16.8, 11.4]]),
  hipH: (t) => kf(t, [[0, 33], [7.45, 31], [9.6, 31.5], [13.6, 30], [14.6, 31], [15.6, 27], [16.4, 20, 'i'], [16.8, 9, 'i'], [17.3, 10], [20, 10]]),
  lean: (t) => kf(t, [[0, 0], [7.5, 5], [9.6, 2], [13.6, 8], [14.6, -6], [15.4, 12], [16.2, 22], [16.8, 26], [18, 20]]),
  footL: (t) => // defender faces away; his left = screen left
    kf(t, [[0, 205], [7.6, 205], [7.95, 300], [8.45, 350], [9.6, 380], [13.8, 380], [14.4, 430], [15.1, 455], [16.2, 560], [16.8, 600]]),
  footLLift: (t) => Math.max(0, kf(t, [[7.55, 0], [7.8, 0.7], [7.95, 0], [8.2, 0], [8.35, 0.6], [8.45, 0], [14.0, 0], [14.3, 0.8], [14.6, 0], [15.6, 0], [15.95, 1.1], [16.2, 0]])),
  footR: (t) =>
    kf(t, [[0, 515], [7.45, 515], [7.7, 600], [8.2, 660], [9.6, 670], [13.6, 680], [14.0, 720], [14.9, 790], [15.6, 830], [16.8, 880]]),
  footRLift: (t) => Math.max(0, kf(t, [[7.45, 0], [7.58, 0.7], [7.7, 0], [8.05, 0], [8.15, 0.6], [8.22, 0], [14.6, 0], [14.85, 1.2], [15.05, 0], [16.6, 0], [16.75, 0.6], [16.85, 0]])),
};

// Ball dribble events for scene A/B: {t, kind:'catch'|'floor', hand:'L'|'R', dx(units rel hip), ...}
// L = player's left hand = screen right.
const dribA = [];
(function build() {
  // normal low dribbles, left hand, ~0.56s period
  let t = 0.15;
  while (t < 12.3) {
    const per = t < 6.5 ? 0.56 : t < 10.3 ? 0.5 : 0.95; // slower once slow-mo begins
    dribA.push({ t, kind: 'catch', hand: 'L', dx: t > 6.8 && t < 10.5 ? 26 : 21 });
    dribA.push({ t: t + per / 2, kind: 'floor', hand: 'L', dx: t > 6.8 && t < 10.5 ? 28 : 23 });
    t += per;
  }
  // crossover: final left-hand catch, snap across low to the right hand (slow motion)
  dribA.push({ t: 12.45, kind: 'catch', hand: 'L', dx: 22 });
  dribA.push({ t: 12.95, kind: 'floor', hand: 'X', dx: 0, cross: true });
  dribA.push({ t: 13.45, kind: 'catch', hand: 'R', dx: -22 });
  dribA.push({ t: 14.45, kind: 'floor', hand: 'R', dx: -26 });
  dribA.push({ t: 15.45, kind: 'catch', hand: 'R', dx: -24 });
  dribA.push({ t: 16.45, kind: 'floor', hand: 'R', dx: -28 });
  dribA.push({ t: 17.45, kind: 'catch', hand: 'R', dx: -26 });
  let u = 17.45;
  while (u < 20) {
    dribA.push({ t: u + 0.22, kind: 'floor', hand: 'R', dx: -30 });
    dribA.push({ t: u + 0.44, kind: 'catch', hand: 'R', dx: -27 });
    u += 0.44;
  }
})();
export const DRIBBLE_A = dribA;

export function ballA(t) {
  const ev = DRIBBLE_A;
  let i = 0;
  while (i < ev.length - 2 && ev[i + 1].t < t) i++;
  const a = ev[i], b = ev[i + 1];
  const pos = (e) => {
    const hx = P.hipX(e.t) + e.dx * P_S;
    const hy = e.kind === 'floor' ? P_GROUND - 5.5 * P_S : P_GROUND - 26 * P_S;
    return { x: hx, y: hy };
  };
  const pa = pos(a), pb = pos(b);
  let u = clamp((t - a.t) / (b.t - a.t), 0, 1);
  let yu;
  if (a.kind === 'catch') yu = Math.pow(u, 1.5); // pushed down, accelerating
  else yu = 1 - Math.pow(1 - u, 1.5); // rebounding up, decelerating
  const x = lerp(pa.x, pb.x, a.kind === 'catch' && b.cross ? smooth(u) : u);
  const y = lerp(pa.y, pb.y, yu);
  // squash at floor contact
  const near = Math.min(Math.abs(t - a.t) * (a.kind === 'floor' ? 1 : 99), Math.abs(t - b.t) * (b.kind === 'floor' ? 1 : 99));
  const squash = near < 0.04 ? 1 - (0.04 - near) * 3 : 1;
  const hand = a.kind === 'catch' ? a.hand : b.hand;
  return { x, y, squash, hand, crossing: !!(a.cross || b.cross) };
}

// ---------- Scene C (side view: drive + layup) ----------
export const C_S = 5.3;
export const C_GROUND = 1500;
export const RIM = { x: 930, y: C_GROUND - 166 * C_S, rx: 10.5 * C_S, ry: 2.6 * C_S };
export const BOARD_X = 1005;
export const C = {
  hipX: (t) => kf(t, [[20, -1500], [23.3, 330, 'l'], [23.85, 560, 'l'], [24.45, 735, 'o'], [25.0, 800, 'o'], [26.0, 812], [30, 815]]),
  // jump: hip height above floor in units
  hipH: (t) => kf(t, [[20, 40], [23.3, 41], [23.8, 37], [23.95, 45, 'o'], [24.4, 76, 'o'], [24.95, 46, 'i'], [25.15, 38], [25.6, 43], [30, 44]]),
  lean: (t) => kf(t, [[20, 18], [23.3, 16], [23.8, 10], [24.3, -4], [24.95, 4], [25.6, -6], [30, -8]]),
};
export const BALL_C_RELEASE = 24.32;
export const BALL_C = [
  // after release: path points [t, x, y]
  [24.32, null, null],
  [24.72, BOARD_X - 6.0 * C_S - 2, RIM.y - 30 * C_S],
  [25.08, RIM.x + 2, RIM.y - 2],
  [25.32, RIM.x - 4, RIM.y + 15 * C_S],
  [25.72, RIM.x - 20, C_GROUND - 5.5 * C_S],
  [26.12, RIM.x - 70, C_GROUND - 22 * C_S],
  [26.5, RIM.x - 115, C_GROUND - 5.5 * C_S],
  [26.75, RIM.x - 145, C_GROUND - 12 * C_S],
  [26.98, RIM.x - 170, C_GROUND - 5.5 * C_S],
  [30, RIM.x - 380, C_GROUND - 5.5 * C_S],
];
export const C_DRIB = (() => {
  const ev = [];
  let t = 20.0;
  while (t < 23.1) { ev.push(t); t += 0.52; }
  return ev; // catch times; floor at +0.26
})();
export const STEP_C = (() => {
  const ev = [];
  let t = 20.12;
  while (t < 23.3) { ev.push(t); t += 0.26; }
  ev.push(23.42, 23.78); // layup gather steps (right, left)
  return ev;
})();

// ---------- Sound events ----------
export function soundEvents() {
  const ev = [];
  const add = (t, type, gain = 1, extra = {}) => ev.push({ t: +t.toFixed(3), type, gain, slow: isSlow(t), ...extra });
  for (const e of DRIBBLE_A) if (e.kind === 'floor' && e.t < CUT_C) add(e.t, 'dribble', e.cross ? 1.25 : 0.85);
  for (const t of C_DRIB) add(t + 0.26, 'dribble', 0.9);
  add(BALL_C[4][0], 'dribble', 0.7); add(BALL_C[6][0], 'dribble', 0.45); add(BALL_C[8][0], 'dribble', 0.25);
  // sneaker squeaks
  [[2.3, 0.35], [4.6, 0.3], [6.95, 0.9], [7.15, 0.6], [7.6, 0.85], [8.3, 0.75], [12.35, 1.0], [13.3, 1.0], [13.7, 0.9], [14.3, 0.8], [17.55, 0.9], [18.05, 0.7], [23.42, 0.85], [23.78, 1.0], [25.0, 0.5]]
    .forEach(([t, g]) => add(t, 'squeak', g));
  // jersey rustle
  [[1.2, 0.3], [3.4, 0.3], [6.8, 0.6], [7.3, 0.5], [7.7, 0.5], [12.8, 0.7], [14.5, 0.8], [15.8, 0.8], [17.5, 0.6], [21.0, 0.4], [23.9, 0.7], [24.9, 0.5]]
    .forEach(([t, g]) => add(t, 'rustle', g));
  // footsteps (light) during drive
  for (const t of STEP_C) add(t, 'step', 0.35);
  [17.75, 18.15, 18.55, 18.95, 19.35].forEach((t) => add(t, 'step', 0.45));
  // stumble
  add(14.9, 'thud', 0.8); add(15.95, 'thud', 0.9); add(16.75, 'thud', 1.0); add(16.85, 'bodyfall', 1.0);
  // layup
  add(24.72, 'board', 1.0); add(25.12, 'rim', 0.25); add(25.2, 'swish', 1.0);
  add(25.25, 'crowdroar', 1.0);
  add(24.95, 'thud', 0.55); // landing
  return ev.sort((a, b) => a.t - b.t);
}

// ---------- Narration ----------
export const NARRATION = [
  { start: 0.7, text: "An ankle breaker isn't magic — it's weight transfer and timing." },
  { start: 5.75, text: 'Sell the drive in one direction so the defender commits their momentum.' },
  { start: 10.9, text: 'Once their balance shifts, snap a low crossover the other way.' },
  { start: 16.2, text: "By the time they try to recover, their feet can't catch up —" },
  { start: 21.5, text: 'and the lane is wide open.' },
];
