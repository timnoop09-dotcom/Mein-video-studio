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

// ---------- Scene A/B (SIDE view duel at the top of the key) ----------
// Player faces right (toward the hoop), defender faces left. "z" = depth (+ toward camera).
export const P_S = 7.0; // player scale (px per unit)
export const D_S0 = 7.0;
export const GROUND = 1560;
export const depthY = (z) => GROUND + z * 110;
export const depthK = (z) => 1 + z * 0.13;

export const P = {
  hipX: (t) => kf(t, [[0, 330], [6.5, 330], [7.3, 365], [9.8, 362], [12.4, 350], [13.5, 420], [17.4, 560, 'l'], [18.6, 900, 'i'], [20, 1450, 'l']]),
  z: (t) => kf(t, [[0, 0], [6.6, 0], [7.3, -0.45], [9.8, -0.45], [12.4, -0.35], [13.6, 0.45], [17.4, 0.8], [18.6, 1.1], [20, 1.15]]),
  hipH: (t) => kf(t, [[0, 37], [6.5, 37], [7.3, 33.5], [9.8, 34], [12.4, 31.5], [13.6, 32], [17.4, 33], [18.4, 37]]),
  lean: (t) => kf(t, [[0, 7], [6.4, 8], [7.3, 17], [9.8, 15], [10.8, 11], [12.4, 13], [13.5, 24], [17.4, 23], [18.6, 20]]),
  // stride phase (cycles) for the drive past the defender
  phase: (t) => kf(t, [[13.4, 0], [17.4, 1.6, 'l'], [20, 1.6 + 2.6 * 2.3, 'l']]),
};

export const D = {
  hipX: (t) => kf(t, [[0, 745], [13.6, 745], [14.6, 765], [16.75, 790], [18.9, 1030, 'o'], [20, 1035]]),
  z: (t) => kf(t, [[0, 0], [7.45, 0], [7.8, -0.3, 'o'], [8.4, -0.62, 'o'], [13.3, -0.62], [13.9, -0.48], [16.75, -0.32]]),
  hipH: (t) => kf(t, [[0, 33], [7.45, 31], [9.6, 31.5], [13.6, 30], [14.3, 31.5], [15.3, 27], [16.2, 18, 'i'], [16.75, 7.5, 'i'], [17.1, 8.5], [17.4, 7.5], [20, 7.5]]),
  // lean in his own facing direction: + = forward (toward player), - = falling back
  lean: (t) => kf(t, [[0, 3], [7.5, 7], [9.6, 5], [13.6, 8], [14.3, -4], [15.3, -16], [16.2, -30], [16.75, -50], [17.6, -58], [20, -55]]),
  // feet: forward offset (units, toward player) and lift (units)
  footN: (t) => kf(t, [[0, 9], [7.45, 9], [7.65, 4], [8.3, 7], [13.8, 8], [14.4, 22], [15.2, 30], [16.2, 34], [16.75, 37]]),
  footF: (t) => kf(t, [[0, -9], [7.45, -9], [7.95, -4], [8.4, -8], [13.8, -7], [14.6, 10], [15.4, 22], [16.4, 30], [16.75, 32]]),
  footNLift: (t) => Math.max(0, kf(t, [[7.45, 0], [7.55, 3], [7.65, 0], [14.0, 0], [14.6, 6], [15.2, 2], [16.2, 6], [16.75, 0]])),
  footFLift: (t) => Math.max(0, kf(t, [[7.8, 0], [7.9, 3], [7.95, 0], [8.25, 0], [8.33, 3], [8.4, 0], [14.2, 0], [14.9, 8], [15.6, 3], [16.4, 4], [16.75, 0]])),
};

// Ball dribble events, side view. hand 'F' = far (left) hand, 'N' = near (right) hand.
const dribA = [];
(function build() {
  let t = 0.15;
  while (t < 12.3) {
    const per = t < 6.5 ? 0.56 : t < 10.3 ? 0.5 : 0.95;
    dribA.push({ t, kind: 'catch', hand: 'F', dx: 24 });
    dribA.push({ t: t + per / 2, kind: 'floor', hand: 'F', dx: 27 });
    t += per;
  }
  dribA.push({ t: 12.45, kind: 'catch', hand: 'F', dx: 23 });
  dribA.push({ t: 12.95, kind: 'floor', hand: 'X', dx: 17, cross: true });
  dribA.push({ t: 13.45, kind: 'catch', hand: 'N', dx: 16 });
  dribA.push({ t: 14.45, kind: 'floor', hand: 'N', dx: 20 });
  dribA.push({ t: 15.45, kind: 'catch', hand: 'N', dx: 17 });
  dribA.push({ t: 16.45, kind: 'floor', hand: 'N', dx: 21 });
  dribA.push({ t: 17.45, kind: 'catch', hand: 'N', dx: 18 });
  let u = 17.45;
  while (u < 20) {
    dribA.push({ t: u + 0.22, kind: 'floor', hand: 'N', dx: 22 });
    dribA.push({ t: u + 0.44, kind: 'catch', hand: 'N', dx: 18 });
    u += 0.44;
  }
})();
export const DRIBBLE_A = dribA;

// returns ball position in world + its depth side
export function ballA(t) {
  const ev = DRIBBLE_A;
  let i = 0;
  while (i < ev.length - 2 && ev[i + 1].t < t) i++;
  const a = ev[i], b = ev[i + 1];
  const zOf = (e) => P.z(e.t) + (e.hand === 'F' ? -0.28 : e.hand === 'N' ? 0.28 : 0);
  const pos = (e) => {
    const k = depthK(zOf(e));
    const g = depthY(zOf(e));
    return { x: P.hipX(e.t) + e.dx * P_S * k, y: e.kind === 'floor' ? g - 5.6 * P_S * k : g - 26 * P_S * k, z: zOf(e) };
  };
  const pa = pos(a), pb = pos(b);
  const u = clamp((t - a.t) / (b.t - a.t), 0, 1);
  const yu = a.kind === 'catch' ? Math.pow(u, 1.5) : 1 - Math.pow(1 - u, 1.5);
  const near = Math.min(Math.abs(t - a.t) * (a.kind === 'floor' ? 1 : 99), Math.abs(t - b.t) * (b.kind === 'floor' ? 1 : 99));
  const hand = a.kind === 'catch' ? a.hand : b.hand;
  return {
    x: lerp(pa.x, pb.x, u), y: lerp(pa.y, pb.y, yu), z: lerp(pa.z, pb.z, u),
    squash: near < 0.04 ? 1 - (0.04 - near) * 3 : 1, hand, crossing: !!(a.cross || b.cross),
  };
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
  [[2.3, 0.35], [4.6, 0.3], [6.95, 0.9], [7.15, 0.6], [7.6, 0.85], [8.3, 0.75], [12.35, 1.0], [13.3, 1.0], [13.9, 0.9], [14.3, 1.0], [17.55, 0.9], [18.05, 0.7], [23.42, 0.85], [23.78, 1.0], [25.0, 0.5]]
    .forEach(([t, g]) => add(t, 'squeak', g));
  // jersey rustle
  [[1.2, 0.3], [3.4, 0.3], [6.8, 0.6], [7.3, 0.5], [7.7, 0.5], [12.8, 0.7], [14.5, 0.8], [15.8, 0.8], [17.5, 0.6], [21.0, 0.4], [23.9, 0.7], [24.9, 0.5]]
    .forEach(([t, g]) => add(t, 'rustle', g));
  // footsteps (light) during drive
  for (const t of STEP_C) add(t, 'step', 0.35);
  [17.75, 18.15, 18.55, 18.95, 19.35].forEach((t) => add(t, 'step', 0.45));
  // stumble
  // stumble: feet slip, scramble, falls backward and slides on the hardwood
  add(14.9, 'thud', 0.7); add(15.6, 'thud', 0.6); add(16.75, 'bodyfall', 1.1); add(16.8, 'slide', 1.0, { len: 2.0 });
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
  { start: 21.4, text: 'and the lane is wide open.' },
];
