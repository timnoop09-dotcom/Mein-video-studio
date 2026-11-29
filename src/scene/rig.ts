import * as THREE from 'three';
import {T, clamp, lerp, range, smooth, smoother, easeIn, easeOut, story, noise1} from '../timeline';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mix = (a: THREE.Vector3, b: THREE.Vector3, u: number) => a.clone().lerp(b, u);

export const BALL_R = 0.12;
export const RIM = V(0, 3.05, -4.225);
export const RIM_R = 0.229;

// Ball-Schlüsselpositionen (Spieler steht an der Linie bei z≈0 und blickt nach -z)
const P0 = V(0.2, 2.4, -0.38); // Abwurfpunkt
const HOLD = V(0.0, 1.08, -0.3);
const DRIB_TOP = V(0.17, 0.93, -0.42);
const FLOOR_PT = V(0.17, BALL_R, -0.45);
const SET = V(0.05, 1.14, -0.32);
const DIP = V(0.08, 1.04, -0.3);
const SETPOINT = V(0.17, 1.92, -0.2);
const FLIGHT_VY = RIM.y - P0.y + 4.905; // Ball erreicht Ringhöhe nach genau 1 s Story-Zeit

// ---------------- Gehen zur Linie ----------------
type Step = {foot: 'L' | 'R'; t0: number; t1: number; from: number; to: number};
const STEPS: Step[] = [
  {foot: 'R', t0: 0.1, t1: 0.45, from: 2.12, to: 1.6},
  {foot: 'L', t0: 0.6, t1: 0.95, from: 2.25, to: 1.1},
  {foot: 'R', t0: 1.1, t1: 1.45, from: 1.6, to: 0.55},
  {foot: 'L', t0: 1.6, t1: 1.95, from: 1.1, to: 0.05},
  {foot: 'R', t0: 2.1, t1: 2.45, from: 0.55, to: -0.08},
];
function footZ(foot: 'L' | 'R', t: number) {
  let z = foot === 'L' ? 2.25 : 2.12;
  let lift = 0;
  for (const s of STEPS) {
    if (s.foot !== foot) continue;
    if (t >= s.t1) z = s.to;
    else if (t > s.t0) {
      const u = (t - s.t0) / (s.t1 - s.t0);
      z = lerp(s.from, s.to, smooth(u));
      lift = Math.sin(Math.PI * u) * 0.11;
    }
  }
  return {z, lift};
}

// ---------------- Atmung ----------------
export function breath(t: number) {
  // ruhige Grundatmung + gezieltes Ein-/Ausatmen
  let b = 0.35 * Math.sin(((t - 3.8) / 3.6) * Math.PI * 2);
  const inh = smooth(range(t, T.inhale[0], T.inhale[1]));
  const exh = smooth(range(t, T.exhale[0], T.exhale[1]));
  const w = clamp(range(t, T.inhale[0] - 0.6, T.inhale[0]));
  b = lerp(b, inh * 1.0 - exh * 1.25 + 0.0, w);
  if (t > T.exhale[1]) b = lerp(-0.25, 0, range(t, T.exhale[1], T.exhale[1] + 1.5));
  return b;
}

// ---------------- Ball ----------------
export type BallState = {pos: THREE.Vector3; rot: THREE.Euler; squash: number; flying: boolean};

export function ballState(t: number): BallState {
  const rot = new THREE.Euler(0.3, 0.6, 0);
  let squash = 1;
  let flying = false;
  let pos: THREE.Vector3;
  const pz = pelvisZ(t);
  if (t < 11.8) {
    const b = breath(t);
    pos = V(HOLD.x, HOLD.y + 0.01 * b + walkBob(t) * 0.6, pz + HOLD.z);
  } else if (t < 11.95) {
    pos = mix(V(HOLD.x, HOLD.y, pz + HOLD.z), DRIB_TOP, smooth(range(t, 11.8, 11.95)));
  } else if (t < 13.4) {
    const seg = t < 12.75 ? 0 : 1;
    const tc = T.bounces[seg];
    const tDown = seg === 0 ? 11.95 : 12.75;
    const tUp = seg === 0 ? 12.6 : 13.4;
    if (t < tc) {
      const u = range(t, tDown, tc);
      pos = mix(DRIB_TOP, FLOOR_PT, u * 0.35 + 0.65 * u * u);
    } else if (t < tUp) {
      const u = range(t, tc, tUp);
      pos = mix(FLOOR_PT, DRIB_TOP, easeOut(u));
    } else pos = DRIB_TOP.clone();
    const dc = Math.abs(t - tc);
    squash = 1 - 0.1 * Math.max(0, 1 - dc / 0.03);
    rot.x += (t - 11.95) * 6;
  } else if (t < 13.75) {
    pos = mix(DRIB_TOP, SET, smooth(range(t, 13.4, 13.75)));
    rot.x += (13.4 - 11.95) * 6;
  } else if (t < T.kneeBend) {
    pos = SET.clone();
    pos.y += 0.01 * breath(t);
    rot.x += (13.4 - 11.95) * 6;
    // kleines Drehen des Balls in den Händen (Routine)
    rot.y += smoother(range(t, 14.3, 15.0)) * Math.PI * 1.0;
  } else if (t < T.release) {
    rot.x += (13.4 - 11.95) * 6;
    rot.y += Math.PI;
    if (t < 20.55) pos = mix(SET, DIP, smooth(range(t, T.kneeBend, 20.55)));
    else if (t < 20.85) pos = mix(DIP, SETPOINT, smooth(range(t, 20.55, 20.85)));
    else pos = mix(SETPOINT, P0, easeIn(range(t, 20.85, T.release)) * 0.6 + range(t, 20.85, T.release) * 0.4);
  } else {
    flying = true;
    const tau = story(t) - T.release;
    rot.x = (13.4 - 11.95) * 6 + tau * Math.PI * 2 * 1.7; // Rückwärtsdrall
    rot.y = Math.PI;
    if (tau <= 1) {
      pos = V(lerp(P0.x, RIM.x, tau), P0.y + FLIGHT_VY * tau - 4.905 * tau * tau, lerp(P0.z, RIM.z, tau));
    } else {
      const u = tau - 1;
      const vy = FLIGHT_VY - 9.81;
      // durchs Netz (bremst), dann Boden
      const netDrag = Math.min(u, 0.12) * 0.55 + Math.max(0, u - 0.12);
      let y = RIM.y + vy * netDrag - 4.905 * netDrag * netDrag;
      const z = RIM.z - 0.25 * (1 - Math.exp(-u * 3));
      if (y < BALL_R) {
        // Bodenkontakt + abklingendes Springen
        const tFall = solveFall(vy);
        const after = netDragInverse(tFall);
        const tb = u - after;
        const bh = 0.9 * Math.exp(-tb * 1.2);
        y = BALL_R + Math.abs(Math.sin(tb * 4.2)) * bh;
      }
      pos = V(0.02, y, z);
    }
  }
  return {pos, rot, squash, flying};
}
function solveFall(vy: number) {
  // netDrag-Zeit d, bei der y = BALL_R
  const a = -4.905;
  const b = vy;
  const c = RIM.y - BALL_R;
  return (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
}
function netDragInverse(d: number) {
  if (d <= 0.12 * 0.55) return d / 0.55;
  return 0.12 + (d - 0.066);
}

// ---------------- Körperhaltung ----------------
function walkBob(t: number) {
  if (t > 2.6) return 0;
  return -0.02 * Math.abs(Math.sin((t - 0.1) * Math.PI * 2)) * (1 - range(t, 2.2, 2.6));
}
export function pelvisZ(t: number) {
  const l = footZ('L', t).z;
  const r = footZ('R', t).z;
  return (l + r) / 2 - 0.02;
}

export type Pose = {
  pelvis: THREE.Vector3;
  chest: THREE.Vector3;
  neck: THREE.Vector3;
  head: THREE.Vector3;
  headPitch: number;
  headRoll: number;
  shoulderL: THREE.Vector3;
  shoulderR: THREE.Vector3;
  elbowL: THREE.Vector3;
  elbowR: THREE.Vector3;
  handL: THREE.Vector3;
  handR: THREE.Vector3;
  flick: number;
  hipL: THREE.Vector3;
  hipR: THREE.Vector3;
  kneeL: THREE.Vector3;
  kneeR: THREE.Vector3;
  ankleL: THREE.Vector3;
  ankleR: THREE.Vector3;
  footPitch: number;
  breath: number;
  lidUpper: number;
  lidLower: number;
  fist: number;
};

export const L_THIGH = 0.5;
export const L_SHIN = 0.5;
export const L_UPPER = 0.36;
export const L_FORE = 0.34;

/** analytische 2-Knochen-IK */
export function ik(a: THREE.Vector3, target: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3) {
  const d0 = a.distanceTo(target);
  const d = clamp(d0, Math.abs(l1 - l2) + 1e-3, (l1 + l2) * 0.9995);
  const dir = target.clone().sub(a).normalize();
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(l1 * l1 - along * along, 0));
  const p = pole.clone().sub(a);
  const bend = p.sub(dir.clone().multiplyScalar(p.dot(dir))).normalize();
  const mid = a.clone().add(dir.clone().multiplyScalar(along)).add(bend.multiplyScalar(h));
  const end = a.clone().add(dir.multiplyScalar(d));
  return {mid, end};
}

function hipHeight(t: number) {
  const s = story(t);
  if (t < 2.6) return 1.04 + walkBob(t);
  if (t < 11.8) return 1.05 - 0.006 * breath(t);
  if (t < 13.75) {
    const into = smooth(range(t, 11.75, 12.0));
    const out = smooth(range(t, 13.4, 13.8));
    return 1.05 - 0.08 * into * (1 - out) - 0.012 * Math.max(0, 1 - Math.abs(t - T.bounces[0]) / 0.25) - 0.012 * Math.max(0, 1 - Math.abs(t - T.bounces[1]) / 0.25);
  }
  if (t < T.kneeBend) return 1.05 - 0.006 * breath(t);
  if (t < 20.55) return lerp(1.05, 0.87, smooth(range(t, T.kneeBend, 20.55)));
  if (t < T.release) return lerp(0.87, 1.13, smoother(range(t, 20.55, 20.98)));
  if (s < 21.35) return 1.13;
  if (s < 21.8) return lerp(1.13, 1.05, smooth(range(s, 21.35, 21.8)));
  // kleiner Wipp-Moment bei der Faust
  return 1.05 - 0.03 * Math.max(0, Math.sin(range(t, 27.25, 27.85) * Math.PI));
}
function toeRaise(t: number) {
  const s = story(t);
  if (t < 20.75) return 0;
  if (t < T.release) return 0.06 * smooth(range(t, 20.75, 20.98));
  if (s < 21.35) return 0.06;
  return 0.06 * (1 - smooth(range(s, 21.35, 21.7)));
}
function chestLean(t: number) {
  // z-Versatz der Brust relativ zum Becken (negativ = nach vorn)
  if (t < 11.8) return -0.03;
  if (t < 13.75) return lerp(-0.03, -0.14, smooth(range(t, 11.8, 12.0)) * (1 - smooth(range(t, 13.4, 13.8))));
  if (t < T.kneeBend) return -0.03;
  if (t < 20.55) return lerp(-0.03, -0.1, smooth(range(t, T.kneeBend, 20.55)));
  if (t < T.release) return lerp(-0.1, 0.02, smooth(range(t, 20.55, 20.98)));
  return 0.0;
}
function headPitch(t: number) {
  // positiv = Blick nach oben
  const rimPitch = 0.25;
  if (t < 11.7) return rimPitch + 0.01 * noise1(t * 0.7, 3);
  if (t < 13.9) {
    const down = smooth(range(t, 11.7, 12.0)) * (1 - smooth(range(t, 13.35, 13.9)));
    return lerp(rimPitch, -0.32, down);
  }
  if (t < T.roar + 0.8) return rimPitch + 0.008 * noise1(t * 0.6, 5);
  // Nicken nach dem Treffer
  const nod = Math.sin(range(t, 27.0, 27.6) * Math.PI) * 0.18;
  return lerp(rimPitch, 0.05, smooth(range(t, 26.9, 27.4))) - nod;
}
function lids(t: number) {
  let up = 0.16; // ruhig, leicht gesenkte Lider
  let lo = 0.42;
  const blinks = [4.1, 6.7, 9.9, 15.3, 17.6, 23.0, 28.4];
  for (const b of blinks) {
    const k = Math.max(0, 1 - Math.abs(t - b) / 0.09);
    up = lerp(up, -0.08, k);
    lo = lerp(lo, 0.08, k);
  }
  // langes, ruhiges Schließen beim "breathe out"
  const close = smooth(range(t, 18.55, 18.95)) * (1 - smooth(range(t, 19.35, 19.8)));
  up = lerp(up, -0.08, close);
  lo = lerp(lo, 0.08, close);
  return {up, lo};
}

export function pose(t: number): Pose {
  const s = story(t);
  const b = breath(t);
  const ball = ballState(t);
  const pz = pelvisZ(t);
  const raise = toeRaise(t);
  const H = hipHeight(t);
  const pelvis = V(0, H, pz);
  const lean = chestLean(t);
  const chest = V(0, H + 0.6 + 0.012 * b + raise * 0.3, pz + lean);
  const neck = chest.clone().add(V(0, 0.06, 0.005));
  const head = neck.clone().add(V(0, 0.22, -0.02 - lean * 0.2));
  const shY = chest.y - 0.05 + 0.018 * b;
  const shoulderL = V(-0.235, shY, chest.z + 0.01);
  const shoulderR = V(0.235, shY, chest.z + 0.01);

  // Füße
  const fl = footZ('L', t);
  const fr = footZ('R', t);
  const ankleL = V(-0.15, 0.1 + fl.lift + raise, fl.z + 0.02);
  const ankleR = V(0.16, 0.1 + fr.lift + raise, fr.z + 0.02);
  const hipL = V(-0.11, H - 0.06, pz);
  const hipR = V(0.11, H - 0.06, pz);
  const legL = ik(hipL, ankleL, L_THIGH, L_SHIN, hipL.clone().add(V(-0.05, 0, -1)));
  const legR = ik(hipR, ankleR, L_THIGH, L_SHIN, hipR.clone().add(V(0.05, 0, -1)));

  // Hände
  const R = BALL_R;
  const holdR = ball.pos.clone().add(V(R + 0.015, 0, 0.03));
  const holdL = ball.pos.clone().add(V(-(R + 0.015), 0, 0.03));
  const shootR = ball.pos.clone().add(V(0.03, -0.05, R * 0.85));
  const shootL = ball.pos.clone().add(V(-(R + 0.012), 0.01, 0.0));
  let handR: THREE.Vector3;
  let handL: THREE.Vector3;
  let poleR = V(0.6, -1, 0.35);
  let poleL = V(-0.6, -1, 0.35);
  let flick = 0;
  let fist = 0;
  if (t < 11.8) {
    handR = holdR;
    handL = holdL;
  } else if (t < 13.75) {
    const restL = V(-0.34, 0.98, pz - 0.12);
    const topR = ball.pos.clone().add(V(0.01, R + 0.012, 0.02));
    topR.y = Math.max(topR.y, 0.8);
    const kIn = smooth(range(t, 11.8, 11.95));
    const kOut = smooth(range(t, 13.4, 13.75));
    handR = mix(mix(holdR, topR, kIn), shootR, kOut);
    handL = mix(mix(holdL, restL, kIn), shootL, kOut);
    poleR = V(0.7, -0.4, 0.5);
  } else if (t < T.release) {
    handR = shootR;
    handL = shootL;
    poleR = V(0.15, -1, -0.25);
    poleL = V(-0.7, -0.6, 0.2);
    // Führhand löst sich kurz vor dem Abwurf
    const off = smooth(range(t, 20.88, T.release));
    handL = handL.add(V(-0.05 * off, 0, 0.03 * off));
  } else {
    // Follow-through: Arm gestreckt, Handgelenk abgeklappt ("Schwanenhals")
    const u = smooth(range(s, 21.0, 21.25));
    handR = P0.clone().add(V(0.0, -0.06 - 0.02 * u, R * 0.75 - 0.08 * u));
    handL = P0.clone().add(V(-0.36, -0.28, 0.1));
    flick = u;
    poleR = V(0.2, -1, -0.2);
    poleL = V(-0.8, -0.6, 0.1);
    // nach dem Treffer: Arm runter, ruhige Faust
    const down = smoother(range(t, 26.55, 27.15));
    const relax = smoother(range(t, 28.0, 28.9));
    const fistPos = V(0.3, 1.5 - 0.06 * Math.sin(range(t, 27.25, 27.85) * Math.PI), pz - 0.24);
    const side = V(0.34, 0.96, pz - 0.04);
    if (down > 0) {
      handR = mix(handR, mix(fistPos, side, relax), down);
      handL = mix(handL, V(-0.34, 0.96, pz - 0.04), smoother(range(t, 26.4, 27.2)));
      flick = flick * (1 - down);
      fist = down * (1 - relax * 0.6);
      poleR = mix(poleR, V(0.9, -0.5, 0.4), down);
    }
  }
  const armR = ik(shoulderR, handR, L_UPPER, L_FORE, shoulderR.clone().add(poleR));
  const armL = ik(shoulderL, handL, L_UPPER, L_FORE, shoulderL.clone().add(poleL));
  const lid = lids(t);
  return {
    pelvis,
    chest,
    neck,
    head,
    headPitch: headPitch(t),
    headRoll: 0.02 * noise1(t * 0.4, 9),
    shoulderL,
    shoulderR,
    elbowL: armL.mid,
    elbowR: armR.mid,
    handL: armL.end,
    handR: armR.end,
    flick,
    hipL,
    hipR,
    kneeL: legL.mid,
    kneeR: legR.mid,
    ankleL: legL.end,
    ankleR: legR.end,
    footPitch: Math.asin(clamp(raise / 0.2, 0, 1)),
    breath: b,
    lidUpper: lid.up,
    lidLower: lid.lo,
    fist,
  };
}

// ---------------- Kamera ----------------
export type Cam = {pos: THREE.Vector3; look: THREE.Vector3; fov: number; blur: number; shot: string};
type Shot = {name: string; t0: number; t1: number; p0: number[]; p1: number[]; l0: number[]; l1: number[]; f0: number; f1: number; blur: number};
const SHOTS: Shot[] = [
  {name: 'A', t0: 0, t1: 3.0, p0: [3.5, 2.4, 6.4], p1: [2.5, 2.05, 4.5], l0: [0, 1.8, -2.4], l1: [0, 1.85, -1.8], f0: 42, f1: 40, blur: 4},
  {name: 'B', t0: 3.0, t1: 7.6, p0: [0.06, 1.97, -2.6], p1: [0.02, 1.99, -1.05], l0: [0, 1.96, 0], l1: [0, 1.97, 0], f0: 32, f1: 25, blur: 6},
  {name: 'C', t0: 7.6, t1: 11.8, p0: [0.58, 2.0, 1.05], p1: [0.4, 2.06, 0.6], l0: [0, 3.0, -4.225], l1: [0, 3.03, -4.225], f0: 34, f1: 25, blur: 2},
  {name: 'D', t0: 11.8, t1: 14.0, p0: [1.55, 0.3, -1.55], p1: [1.3, 0.33, -1.35], l0: [0.1, 0.55, -0.3], l1: [0.1, 0.6, -0.3], f0: 40, f1: 38, blur: 4},
  {name: 'E1', t0: 14.0, t1: 18.4, p0: [-0.85, 1.93, -1.8], p1: [-0.55, 1.95, -1.15], l0: [0, 1.9, 0], l1: [0, 1.93, 0], f0: 30, f1: 26, blur: 7},
  {name: 'E2', t0: 18.4, t1: 20.95, p0: [3.1, 1.35, -0.75], p1: [2.7, 1.42, -0.7], l0: [0, 1.32, -0.25], l1: [0, 1.45, -0.25], f0: 38, f1: 37, blur: 4},
  {name: 'F1', t0: 20.95, t1: 25.2, p0: [0.6, 1.55, 2.5], p1: [0.45, 2.7, -0.7], l0: [0, 0, 0], l1: [0, 0, 0], f0: 38, f1: 36, blur: 3},
  {name: 'F2', t0: 25.2, t1: 26.35, p0: [1.75, 2.7, -2.85], p1: [1.6, 2.62, -3.0], l0: [0, 2.98, -4.225], l1: [0, 2.9, -4.225], f0: 30, f1: 29, blur: 3},
  {name: 'G', t0: 26.35, t1: 30.01, p0: [1.45, 1.15, -2.75], p1: [1.95, 1.0, -3.7], l0: [0, 1.65, 0], l1: [0, 1.75, 0.4], f0: 36, f1: 41, blur: 3.5},
];
const vec = (a: number[]) => V(a[0], a[1], a[2]);

export function camera(t: number): Cam {
  const sh = SHOTS.find((s) => t >= s.t0 && t < s.t1) ?? SHOTS[SHOTS.length - 1];
  const u = smooth(range(t, sh.t0, sh.t1)) * 0.5 + range(t, sh.t0, sh.t1) * 0.5;
  const pos = mix(vec(sh.p0), vec(sh.p1), u);
  let look = mix(vec(sh.l0), vec(sh.l1), u);
  if (sh.name === 'F1') {
    const b = ballState(t).pos;
    const w = smooth(range(t, 22.5, 25.2));
    look = mix(b, RIM.clone().add(V(0, 0.1, 0)), 0.45 + 0.3 * w);
  }
  // leichte Handkamera
  const amp = sh.name === 'F1' || sh.name === 'F2' ? 0.004 : 0.008;
  pos.x += noise1(t * 0.9, 1) * amp;
  pos.y += noise1(t * 0.8, 2) * amp;
  look.x += noise1(t * 0.6, 4) * amp * 2;
  look.y += noise1(t * 0.7, 6) * amp * 2;
  // Stoß, wenn der Jubel einsetzt
  if (t > T.roar) {
    const k = Math.exp(-(t - T.roar) * 3) * 0.03;
    pos.x += noise1(t * 14, 7) * k;
    pos.y += noise1(t * 15, 8) * k;
  }
  return {pos, look, fov: lerp(sh.f0, sh.f1, u), blur: sh.blur, shot: sh.name};
}
