import {Pose} from './Character';
import {V3, track, trackV, deg, out, inn, inOut, linear, clamp, lerp} from './math';

/** Action-time (seconds of "real" action) choreography for both players + ball. */

export const RIM: V3 = [0, 3.05, 0];
export const BALL_R = 0.125;
export const RELEASE = 7.15;
export const FLIGHT = 1.25;
export const SWISH = RELEASE + FLIGHT;

const DRIB_P = 5.1 / 9;

// ---------------- Player (red, #10) ----------------
function playerBase(a: number) {
  const x = track(a, [
    [0, 0.6],
    [4, 0.6],
    [5.2, 0.62, out],
    [6.25, 0.6],
  ]) + (a < 4 ? Math.sin(a * Math.PI * 1.1) * 0.06 : 0);
  const z = track(a, [
    [0, 7.3],
    [4, 7.3],
    [5.2, 6.05, out],
    [5.75, 6.15],
    [6.25, 7.7],
  ]);
  const hipY = track(a, [
    [0, 0.86],
    [4, 0.86],
    [4.5, 0.8],
    [5.1, 0.76],
    [5.5, 0.8],
    [5.78, 0.8],
    [6.0, 1.1, out],
    [6.25, 0.93, inn],
    [6.45, 0.82, out],
    [6.65, 0.84],
    [6.85, 1.0],
    [7.15, 1.55, out],
    [7.48, 1.2, inn],
    [7.6, 0.96, linear],
    [7.85, 1.0],
  ]);
  return {x, z, hipY};
}

function dribbleBall(a: number, bx: number, bz: number): V3 {
  const ph = (a / DRIB_P) % 1;
  const top = 0.74;
  const k = Math.abs(2 * ph - 1); // 1 at top, 0 at floor
  const y = BALL_R + (top - BALL_R) * (1 - Math.pow(1 - k, 1.6));
  return [bx, y, bz];
}

function heldBall(a: number, b: ReturnType<typeof playerBase>): V3 {
  // chest pocket -> set point -> release
  const chest: V3 = [b.x + 0.06, b.hipY + 0.5, b.z - 0.3];
  const set: V3 = [b.x + 0.1, b.hipY + 1.02, b.z - 0.12];
  const rel: V3 = [b.x + 0.12, b.hipY + 1.22, b.z - 0.22];
  if (a < 6.62) return chest;
  if (a < 6.98) {
    const k = inOut(clamp((a - 6.62) / 0.36));
    return chest.map((c, i) => lerp(c, set[i], k)) as V3;
  }
  const k = inOut(clamp((a - 6.98) / (RELEASE - 6.98)));
  return set.map((c, i) => lerp(c, rel[i], k)) as V3;
}

export const RELEASE_POINT: V3 = heldBall(RELEASE, playerBase(RELEASE));
const vel: V3 = [
  (RIM[0] - RELEASE_POINT[0]) / FLIGHT,
  (RIM[1] - RELEASE_POINT[1] + 4.9 * FLIGHT * FLIGHT) / FLIGHT,
  (RIM[2] - RELEASE_POINT[2]) / FLIGHT,
];

export function ballPos(a: number): V3 {
  const b = playerBase(a);
  if (a < 5.1) {
    const fwd = track(a, [
      [4, 0.3],
      [5.1, 0.55],
    ]);
    return dribbleBall(a, b.x + 0.42, b.z - fwd);
  }
  if (a < 5.45) {
    const from = dribbleBall(5.1, b.x + 0.42, b.z - 0.55);
    const to = heldBall(a, b);
    const k = out(clamp((a - 5.1) / 0.35));
    return from.map((c, i) => lerp(c, to[i], k)) as V3;
  }
  if (a < RELEASE) return heldBall(a, b);
  if (a < SWISH) {
    const t = a - RELEASE;
    return [RELEASE_POINT[0] + vel[0] * t, RELEASE_POINT[1] + vel[1] * t - 4.9 * t * t, RELEASE_POINT[2] + vel[2] * t];
  }
  // through the net, then bounce under the hoop
  const t = a - SWISH;
  const hx = RIM[0] + 0.0;
  const hz = RIM[2] - 0.08 * (1 - Math.exp(-t * 14));
  let y = RIM[1] - 4.0 * t - 4.9 * t * t;
  if (y > BALL_R) return [hx, y, hz];
  // first impact
  const tImp = (-4.0 + Math.sqrt(16 + 4 * 4.9 * (RIM[1] - BALL_R))) / 9.8;
  let vUp = (4.0 + 9.8 * tImp) * 0.58;
  let tt = t - tImp;
  while (tt > 2 * vUp / 9.8 && vUp > 0.3) {
    tt -= (2 * vUp) / 9.8;
    vUp *= 0.58;
  }
  y = BALL_R + Math.max(0, vUp * tt - 4.9 * tt * tt);
  return [hx + (t - tImp) * 0.5, y, hz + (t - tImp) * 0.9];
}

export function ballSpin(a: number): number {
  if (a < 5.45) return a * 9;
  if (a < RELEASE) return 5.45 * 9;
  return 5.45 * 9 - (a - RELEASE) * 14; // backspin
}

export function playerPose(a: number): Pose {
  const b = playerBase(a);
  const ball = ballPos(a);
  // ---------- celebration jog ----------
  const jogW = clamp((a - 8.9) / 0.5);
  const jogT = Math.max(0, a - 8.9);
  const yaw = track(a, [
    [8.5, Math.PI],
    [9.3, Math.PI * 2 - 0.05],
  ]);
  let x = b.x;
  let z = b.z;
  if (a > 8.9) {
    z = 7.7 + jogT * 1.05 * jogW;
    x = 0.6 + jogT * 0.06;
  }
  const fwd: V3 = [Math.sin(yaw), 0, Math.cos(yaw)];
  const right: V3 = [-Math.cos(yaw), 0, Math.sin(yaw)];
  const phase = (jogT / 0.6) * Math.PI * 2;

  const footR = trackV(a, [
    [0, [0.88, 0.09, 7.45]],
    [4.0, [0.88, 0.09, 7.45]],
    [4.55, [0.86, 0.38, 6.55]],
    [5.1, [0.84, 0.09, 5.78], inn],
    [5.78, [0.84, 0.09, 5.78]],
    [6.02, [0.8, 0.42, 6.7], out],
    [6.25, [0.84, 0.09, 7.58], inn],
    [6.88, [0.84, 0.09, 7.58]],
    [7.15, [0.84, 0.55, 7.6], out],
    [7.58, [0.84, 0.09, 7.58], inn],
  ]);
  const footL = trackV(a, [
    [0, [0.32, 0.09, 7.12]],
    [4.0, [0.32, 0.09, 7.12]],
    [4.65, [0.34, 0.09, 6.72]],
    [5.2, [0.36, 0.09, 6.5]],
    [5.78, [0.36, 0.09, 6.5]],
    [6.02, [0.38, 0.38, 7.25], out],
    [6.25, [0.38, 0.09, 7.82], inn],
    [6.88, [0.38, 0.09, 7.82]],
    [7.15, [0.38, 0.52, 7.84], out],
    [7.58, [0.38, 0.09, 7.82], inn],
  ]);
  // dribble bounce on toes
  const bounce = a < 4 ? Math.abs(Math.sin((a / DRIB_P) * Math.PI)) * 0.02 : 0;

  let lean = deg(
    track(a, [
      [0, 24],
      [4, 24],
      [4.6, 38],
      [5.1, 40],
      [5.45, 16],
      [5.78, 6],
      [6.0, -6],
      [6.25, 10],
      [6.5, 14],
      [6.88, 2],
      [7.15, -5],
      [7.6, 2],
      [8.5, 0],
    ]),
  );
  let hipY = b.hipY + bounce;

  // ---------- hands ----------
  let handR: V3;
  let handL: V3;
  if (a < 5.1) {
    const top = ball[1] + BALL_R * 0.9;
    const handY = Math.max(top, 0.66 + Math.sin((a / DRIB_P) * Math.PI * 2) * 0.02);
    handR = [ball[0] + 0.03, handY, ball[2] + 0.02];
    handL = [b.x - 0.38, hipY + track(a, [[0, 0.22], [4, 0.22], [4.6, 0.1], [5.1, 0.05]]), b.z - 0.32];
  } else if (a < RELEASE) {
    const grip = clamp((a - 5.1) / 0.3);
    const behind = a > 6.62 ? 0.09 : 0;
    handR = [lerp(ball[0] + 0.03, ball[0] + 0.12, grip), ball[1] - 0.02 - behind * 0.6, ball[2] + 0.02 + behind];
    const lh: V3 = [ball[0] - 0.13, ball[1], ball[2] + 0.02];
    const fromL: V3 = [b.x - 0.38, hipY + 0.05, b.z - 0.32];
    handL = fromL.map((c, i) => lerp(c, lh[i], out(clamp((a - 5.12) / 0.3)))) as V3;
  } else {
    // follow through (goose neck), held, then relax
    const relax = clamp((a - 8.3) / 0.5);
    const ft: V3 = [b.x + 0.12, hipY + 1.18, b.z - 0.32];
    const lf: V3 = [b.x - 0.12, hipY + 1.0, b.z - 0.2];
    handR = ft.map((c, i) => lerp(c, [x + 0.3, hipY - 0.05, z - 0.05][i], relax)) as V3;
    handL = lf.map((c, i) => lerp(c, [x - 0.3, hipY - 0.05, z - 0.05][i], relax)) as V3;
  }

  let fR = footR;
  let fL = footL;
  if (a > 8.6) {
    // turn + jog
    const side = (s: number): V3 => {
      const off = jogW * 0.24 * Math.sin(phase + (s > 0 ? 0 : Math.PI));
      const lift = jogW * Math.max(0, Math.cos(phase + (s > 0 ? 0 : Math.PI))) * 0.14;
      return [x + fwd[0] * off + right[0] * s * 0.15, 0.09 + lift, z + fwd[2] * off + right[2] * s * 0.15];
    };
    const w = clamp((a - 8.6) / 0.35);
    fR = footR.map((c, i) => lerp(c, side(1)[i], w)) as V3;
    fL = footL.map((c, i) => lerp(c, side(-1)[i], w)) as V3;
    hipY = lerp(hipY, 0.95 + Math.abs(Math.sin(phase)) * 0.035 * jogW, w);
    lean = lerp(lean, deg(9), w);
    const arm = (s: number): V3 => {
      const sw = jogW * 0.22 * Math.sin(phase + (s > 0 ? Math.PI : 0));
      return [x + fwd[0] * (sw + 0.12) + right[0] * s * 0.27, hipY + 0.2 + Math.abs(sw) * 0.4, z + fwd[2] * (sw + 0.12) + right[2] * s * 0.27];
    };
    handR = handR.map((c, i) => lerp(c, arm(1)[i], w)) as V3;
    handL = handL.map((c, i) => lerp(c, arm(-1)[i], w)) as V3;
  }

  const grin = clamp((a - 8.7) / 0.4);
  return {
    root: [x, hipY, z],
    yaw,
    lean,
    side: a < 4 ? Math.sin(a * Math.PI * 1.1) * 0.05 : 0,
    twist: a < 5.1 ? deg(-14) : a < RELEASE ? deg(track(a, [[5.1, -14], [5.5, -6], [6.9, 0]])) : 0,
    footL: fL,
    footR: fR,
    toeL: a > 5.15 && a < 5.75 ? deg(-12) : 0,
    toeR: a > 4.3 && a < 5.1 ? deg(track(a, [[4.3, 0], [4.8, 18], [5.1, 0]])) : 0,
    handL,
    handR,
    headPitch: a > 6.7 && a < 8.4 ? deg(-12) : a > 8.8 ? deg(-6 + Math.sin(phase) * 2) : deg(-4),
    headYaw: a > 8.9 ? deg(-8) : 0,
    face: {
      brows: grin,
      grin: grin,
      mouthO: 0,
      frown: (1 - grin) * (a > 4 && a < 7.3 ? 1 : 0.55),
      lookX: 0,
    },
  };
}

// ---------------- Defender (blue) ----------------
export function defenderPose(a: number): Pose {
  const sway = a < 4 ? Math.sin(a * Math.PI * 1.1) * 0.05 : 0;
  const x = track(a, [
    [0, 0.52],
    [4, 0.52],
    [5.1, 0.54],
    [6.1, 0.5],
    [6.6, 0.55],
  ]) + sway;
  const z = track(a, [
    [0, 5.35],
    [4.0, 5.35],
    [5.1, 4.25, out],
    [5.45, 4.35],
    [6.15, 5.05, inOut],
    [6.6, 5.25],
    [7.35, 5.45],
    [7.8, 5.5],
  ]);
  const hipY = track(a, [
    [0, 0.97],
    [4, 0.97],
    [4.55, 1.02],
    [5.1, 1.0],
    [5.5, 0.9],
    [6.1, 0.86],
    [6.55, 0.93],
    [6.85, 0.96],
    [7.35, 1.5, out],
    [7.62, 1.25, inn],
    [7.75, 1.08, linear],
    [8.1, 1.12],
  ]);
  const lean = deg(
    track(a, [
      [0, 16],
      [4, 16],
      [4.5, -16],
      [5.1, -22],
      [5.5, 6],
      [6.0, 36],
      [6.4, 30],
      [6.8, 10],
      [7.3, -6],
      [7.8, 4],
      [8.6, 10],
    ]),
  );
  const footR = trackV(a, [
    [0, [0.2, 0.1, 5.35]],
    [4.0, [0.2, 0.1, 5.35]],
    [4.35, [0.22, 0.28, 4.9]],
    [4.62, [0.22, 0.1, 4.42], inn],
    [5.5, [0.22, 0.1, 4.42]],
    [6.15, [0.24, 0.1, 5.5], inOut],
    [6.85, [0.3, 0.1, 5.5]],
    [7.35, [0.32, 0.55, 5.6], out],
    [7.75, [0.32, 0.1, 5.58], inn],
  ]);
  const footL = trackV(a, [
    [0, [0.85, 0.1, 5.32]],
    [4.0, [0.85, 0.1, 5.32]],
    [4.55, [0.85, 0.1, 5.3]],
    [4.82, [0.83, 0.3, 4.6]],
    [5.08, [0.82, 0.1, 4.08], inn],
    [5.72, [0.82, 0.1, 4.08]],
    [6.2, [0.82, 0.32, 4.8]],
    [6.5, [0.8, 0.1, 5.1], inn],
    [6.85, [0.8, 0.1, 5.15]],
    [7.35, [0.8, 0.5, 5.3], out],
    [7.75, [0.8, 0.1, 5.32], inn],
  ]);
  const flail = a > 4.3 && a < 6.6 ? Math.sin(a * 11) : 0;
  // his right hand = -x side
  let handR: V3 = [x - 0.62, hipY + 0.42 + flail * 0.18 * (a > 5.5 ? 1 : 0.4), z + 0.28];
  let handL: V3 = [x + 0.62, hipY + 0.42 - flail * 0.18 * (a > 5.5 ? 1 : 0.4), z + 0.28];
  if (a > 4.3 && a < 5.3) {
    // thrown back on heels: arms go up and back
    handR = [x - 0.55, hipY + 0.75, z - 0.05];
    handL = [x + 0.6, hipY + 0.6, z - 0.0];
  }
  if (a > 6.55) {
    const w = clamp((a - 6.55) / 0.5);
    const up: V3 = [0.42, hipY + 1.5, z + 0.32];
    handR = handR.map((c, i) => lerp(c, up[i], w)) as V3;
    handL = handL.map((c, i) => lerp(c, [x + 0.45, hipY + 0.5, z + 0.1][i], w)) as V3;
  }
  if (a > 7.9) {
    // hands on hips, dejected
    const w = clamp((a - 7.9) / 0.6);
    handR = handR.map((c, i) => lerp(c, [x - 0.25, hipY + 0.08, z + 0.02][i], w)) as V3;
    handL = handL.map((c, i) => lerp(c, [x + 0.25, hipY + 0.08, z + 0.02][i], w)) as V3;
  }
  const shocked = clamp((a - 5.15) / 0.3) * (1 - clamp((a - 6.9) / 0.3));
  return {
    root: [x, hipY, z],
    yaw: a > 7.9 ? track(a, [[7.9, 0], [8.6, deg(-150)]]) : 0,
    lean,
    side: 0,
    twist: 0,
    footL,
    footR,
    toeL: a > 4.4 && a < 5.3 ? deg(22) : 0,
    toeR: a > 4.3 && a < 5.5 ? deg(24) : 0,
    handL,
    handR,
    headPitch: a > 7.0 && a < 8 ? deg(-25) : deg(-2),
    headYaw: 0,
    face: {brows: shocked * 0.8, grin: 0, mouthO: shocked + (a > 7.9 ? 0.3 : 0), frown: a < 4.2 ? 0.7 : 0, lookX: 0},
  };
}

/** Horizontal gap between defender's leading foot and shooter's front foot */
export function gapAt(a: number) {
  const p = playerPose(a);
  const d = defenderPose(a);
  const pz = Math.min(p.footL[2], p.footR[2]);
  const dz = Math.max(d.footL[2], d.footR[2]);
  return {pz, dz, gap: pz - dz};
}
