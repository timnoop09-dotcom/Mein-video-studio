import TL from './timeline.json';
import {completeKeys, Joints, Key, Pose, sampleKeys, smooth, solve, V, lerp, clamp01} from './rig';

export const FLOOR = 1500;
export const DIR = -1; // both athletes face the centre divider (left)

// ---------- shared geometry ----------
export const HOOP = {boardX: 30, rimX: 118, rimY: 760, rimR: 52};
export const GOAL = {postX: 462, barY: 905};
export const BB_R = 30; // basketball radius (px)
export const SB_R = 27; // football radius

const C = TL.contact;

export type Mood = 'focus' | 'effort' | 'yell' | 'joy' | 'calm';
export type ActorState = {pose: Pose; j: Joints; ball: V; ballSpin: number; mood: Mood; gaze: V};

const base: Pose = {
  x: 0, y: 1290, rot: 0, ground: 1, t: 5, h: 0,
  nUA: 10, nFA: 30, fUA: -5, fFA: 15, nTH: 10, nSH: -5, fTH: 5, fSH: -8,
};

// =====================================================================
// BASKETBALL
// =====================================================================
const dribbleWindow = (t: number) => {
  const d = TL.bball.dribbles;
  for (let k = 0; k < d.length; k++) {
    const t0 = k === 0 ? d[0] - (d[1] - d[0]) : d[k - 1];
    const t1 = d[k];
    if (t < t1) return {u: clamp01((t - t0) / (t1 - t0)), k};
  }
  return {u: 1, k: d.length};
};

const bballProcedural = (t: number): Pose => {
  const s = clamp01((t - 1.2) / 4.0);
  const x = 452 - 112 * (0.55 * s + 0.45 * s * s);
  const r = smooth(1.0, 1.7, t);
  const phi = (Math.PI * (t - 1.5)) / 0.45;
  const sw = Math.sin(phi);
  const flexA = 18 + 70 * Math.pow(Math.max(0, Math.cos(phi - 0.4)), 1.5);
  const flexB = 18 + 70 * Math.pow(Math.max(0, Math.cos(phi + Math.PI - 0.4)), 1.5);
  const nTH = lerp(32, 14 + 40 * sw, r);
  const fTH = lerp(14, 14 - 40 * sw, r);
  const {u} = dribbleWindow(t);
  // u: 0 = ball leaves floor going up ... hand contact at ~0.5 ... floor at 1
  const drop = 0.5 - 0.5 * Math.cos(2 * Math.PI * u);
  return {
    ...base,
    x, ground: 1,
    t: 18 + 6 * r, h: -14,
    nUA: 22 + 10 * drop, nFA: 78 - 42 * drop,
    fUA: lerp(45, 35 - 30 * sw, r), fFA: lerp(95, 100 - 20 * sw, r),
    nTH, nSH: lerp(-14, nTH - flexA, r),
    fTH, fSH: lerp(-20, fTH - flexB, r),
  };
};

const bballKeysRaw: Key[] = [
  {time: 5.2, ...bballProcedural(5.2)},
  {time: 5.5, x: 336, t: 16, h: -12, nUA: 40, nFA: 85, fUA: 42, fFA: 88, nTH: 48, nSH: -6, fTH: -22, fSH: -45, ground: 1},
  {time: 5.85, x: 331, t: 32, h: -14, nUA: 12, nFA: 40, fUA: 8, fFA: 38, nTH: 66, nSH: -36, fTH: 56, fSH: -42},
  {time: 6.0, x: 330, t: 30, h: -14},
  {time: 7.2, x: 315, y: 1235, ground: 0, t: 8, h: -12, nUA: 120, nFA: 150, fUA: 90, fFA: 120, nTH: -8, nSH: -22, fTH: 72, fSH: -5},
  {time: 9.5, x: 296, y: 1110, t: 2, h: -14, nUA: 165, nFA: 182, fUA: 95, fFA: 115, nTH: -5, nSH: -48, fTH: 86, fSH: 5},
  {time: 12.5, x: 279, y: 1012, t: -6, h: -10, nUA: 195, nFA: 228, fUA: 100, fFA: 120, nTH: 5, nSH: -58, fTH: 56, fSH: -24},
  {time: 16.0, x: 267, y: 1004, t: -10, h: -6, nUA: 202, nFA: 224, fUA: 96, fFA: 110, nTH: 10, nSH: -52, fTH: 46, fSH: -30},
  {time: 19.0, x: 257, y: 1002, t: 6, h: 4, nUA: 180, nFA: 194, fUA: 80, fFA: 95, nTH: 24, nSH: -40, fTH: 40, fSH: -35},
  {time: C, x: 249, y: 1004, t: 20, h: 10, nUA: 150, nFA: 150, fUA: 60, fFA: 70, nTH: 40, nSH: -25, fTH: 35, fSH: -30},
  {time: C + 0.2, x: 209, y: 1070, t: 5, h: 2, nUA: 170, nFA: 172, fUA: 40, fFA: 60, nTH: 35, nSH: -55, fTH: 15, fSH: -70},
  {time: 21.6, x: 203, y: 1074, t: -3, h: 0, nTH: 28, nSH: -60, fTH: 10, fSH: -72},
  {time: 22.15, x: 199, y: 1125, t: 4, nUA: 150, nFA: 160, fUA: 60, fFA: 80, nTH: 20, nSH: -5, fTH: 25, fSH: -5},
  {time: TL.bball.land, x: 203, ground: 1, t: 26, h: -4, nUA: 40, nFA: 70, fUA: 30, fFA: 60, nTH: 62, nSH: -42, fTH: 52, fSH: -46},
  {time: 23.3, x: 214, ground: 1, t: -5, h: -10, nUA: 95, nFA: 176, fUA: 86, fFA: 170, nTH: 12, nSH: -5, fTH: -5, fSH: -10},
];
const bballKeys = completeKeys(bballKeysRaw, base);

const handBall = (j: Joints, elbow: V, hand: V, R: number): V => {
  const dx = hand[0] - elbow[0], dy = hand[1] - elbow[1];
  const L = Math.hypot(dx, dy) || 1;
  return [hand[0] + (dx / L) * (R * 0.75), hand[1] + (dy / L) * (R * 0.75)];
};

export const bballAt = (t: number): ActorState => {
  let pose: Pose;
  if (t < 5.2) pose = bballProcedural(t);
  else pose = sampleKeys(bballKeys, t);
  if (t > 23.3) {
    // celebration: pumping flex + bounce
    const w = Math.sin((t - 23.3) * 2 * Math.PI * 1.3);
    pose = {...pose, nFA: pose.nFA + 12 * w, fFA: pose.fFA + 12 * w, nUA: pose.nUA + 6 * w, t: pose.t - 3 * w, h: pose.h + 4 * w};
  }
  const j = solve(pose, DIR, FLOOR);

  // ball
  let ball: V;
  const slamPos = (): V => {
    const p = sampleKeys(bballKeys, C);
    const jj = solve(p, DIR, FLOOR);
    return handBall(jj, jj.nElbow, jj.nHand, BB_R);
  };
  if (t < 5.2) {
    const {u} = dribbleWindow(t);
    const top = j.nHand[1] + BB_R * 0.9;
    const bottom = FLOOR - BB_R;
    ball = [j.nHand[0] + DIR * 6, lerp(bottom, top, Math.sin(Math.PI * u))];
  } else if (t < C) {
    const held = handBall(j, j.nElbow, j.nHand, BB_R);
    const pre = bballAt(5.199).ball;
    const s = smooth(5.2, 5.4, t);
    ball = [lerp(pre[0], held[0], s), lerp(pre[1], held[1], s)];
  } else {
    const sp = slamPos();
    const td = t - C;
    if (td < 0.14) {
      const s = td / 0.14;
      ball = [lerp(sp[0], HOOP.rimX, s), lerp(sp[1], HOOP.rimY + 140, s * s)];
    } else {
      // falls to the floor, bounces and rolls out of frame (left)
      const t2 = td - 0.14;
      const g = 2390;
      const y0 = HOOP.rimY + 140;
      const v0 = 650;
      const tHit = (-v0 + Math.sqrt(v0 * v0 + 2 * g * (FLOOR - BB_R - y0))) / g;
      let y: number;
      if (t2 < tHit) y = y0 + v0 * t2 + 0.5 * g * t2 * t2;
      else {
        let tt = t2 - tHit;
        let v = (v0 + g * tHit) * 0.55;
        y = FLOOR - BB_R;
        for (let b = 0; b < 6; b++) {
          const dur = (2 * v) / g;
          if (tt < dur) { y = FLOOR - BB_R - (v * tt - 0.5 * g * tt * tt); break; }
          tt -= dur; v *= 0.55;
        }
      }
      const x = HOOP.rimX - Math.max(0, t2 - tHit) * 150;
      ball = [x, y];
    }
  }

  let mood: Mood = 'focus';
  if (t >= 5.85 && t < C) mood = 'effort';
  if (t >= C && t < TL.bball.land) mood = 'yell';
  if (t >= TL.bball.land) mood = 'joy';
  const gaze: V = t < C ? [HOOP.rimX, HOOP.rimY] : t < 23 ? ball : [270, 900];
  return {pose, j, ball, ballSpin: t * (t < C ? 220 : 520), mood, gaze};
};

// =====================================================================
// SOCCER (bicycle kick)
// =====================================================================
const liftAt = (t: number) => {
  let best = 0, idx = -1;
  TL.soccer.touches.forEach((tk, i) => {
    const v = Math.exp(-Math.pow((t - tk) / 0.14, 2));
    if (v > best) { best = v; idx = i; }
  });
  return {lift: best, thigh: idx === 3};
};

const soccerProcedural = (t: number): Pose => {
  const {lift, thigh} = liftAt(t);
  const sway = Math.sin(t * 2.2);
  const nTH = thigh ? 8 + 78 * lift : 8 + 52 * lift;
  const nSH = thigh ? nTH - 10 - 85 * lift : nTH - 14 - 48 * lift;
  return {
    ...base,
    x: 312 + 4 * sway, ground: 1,
    t: 10 + 4 * lift, h: 22,
    nUA: 32 + 8 * lift, nFA: 50 + 10 * lift, fUA: -22 - 10 * lift, fFA: 5,
    nTH, nSH, fTH: 6 - 6 * lift, fSH: -6,
  };
};

const soccerKeysRaw: Key[] = [
  {time: 5.0, ...soccerProcedural(5.0)},
  {time: TL.soccer.flick, x: 311, nTH: 78, nSH: 46, t: -4, h: -6, fUA: -30, nUA: 42, nFA: 60, ground: 1},
  {time: 5.5, x: 318, nTH: 22, nSH: -6, fTH: -10, fSH: -30, t: -8, h: -30, nUA: 50, nFA: 70, fUA: -20, fFA: 0},
  {time: 6.0, x: 322, t: -12, h: -35, nUA: -30, nFA: -10, fUA: -35, fFA: -15, nTH: 45, nSH: -25, fTH: 40, fSH: -35, rot: 0},
  {time: 7.0, x: 325, y: 1235, ground: 0, rot: -20, t: -10, h: -30, fTH: 80, fSH: 60, nTH: -5, nSH: -20, fUA: 100, fFA: 140, nUA: 40, nFA: 60},
  {time: 9.5, x: 328, y: 1130, rot: -55, t: -8, h: -28, fTH: 120, fSH: 110, nTH: 10, nSH: -10, fUA: 90, fFA: 100, nUA: 130, nFA: 150},
  {time: 13.0, x: 332, y: 1072, rot: -95, t: -4, h: -25, fTH: 95, fSH: 80, nTH: 30, nSH: 10, fUA: 180, fFA: 190, nUA: 100, nFA: 110},
  {time: 17.0, x: 336, y: 1058, rot: -125, h: -22, fTH: 10, fSH: 20, nTH: 10, nSH: -50, fUA: 190, fFA: 200, nUA: 170, nFA: 180},
  {time: 19.4, x: 338, y: 1055, rot: -140, h: -20, nTH: 25, nSH: 0, fTH: -40, fSH: -30, fUA: 195, fFA: 205, nUA: 180, nFA: 190},
  {time: C, x: 340, y: 1055, rot: -150, t: 0, h: -20, nTH: 35, nSH: 40, fTH: -80, fSH: -60, fUA: 190, fFA: 200, nUA: 170, nFA: 185},
  {time: C + 0.3, x: 345, y: 1110, rot: -165, nTH: 60, nSH: 65, fTH: -90, fSH: -80},
  {time: TL.soccer.land, x: 350, y: 1420, rot: -100, nTH: 70, nSH: 40, fTH: 40, fSH: 20, h: 0, fUA: 200, fFA: 210, nUA: 150, nFA: 160},
  {time: 22.0, x: 352, y: 1455, rot: -90, nTH: 60, nSH: 20, fTH: 70, fSH: 30, fUA: 170, nUA: 150},
  {time: 22.8, x: 345, rot: 0, ground: 1, t: 25, h: 0, nTH: 60, nSH: -40, fTH: 55, fSH: -45, nUA: 40, nFA: 70, fUA: 30, fFA: 60},
  {time: 23.5, x: 335, ground: 1, t: -12, h: -15, nUA: 150, nFA: 165, fUA: 140, fFA: 160, nTH: 10, nSH: -5, fTH: -8, fSH: -12},
];
const soccerKeys = completeKeys(soccerKeysRaw, base);

const footBall = (knee: V, ankle: V, toe: V): V => {
  const sx = ankle[0] - knee[0], sy = ankle[1] - knee[1];
  const sl = Math.hypot(sx, sy) || 1;
  const mx = (ankle[0] + toe[0]) / 2, my = (ankle[1] + toe[1]) / 2;
  return [mx + (sx / sl) * SB_R * 0.95, my + (sy / sl) * SB_R * 0.95];
};

const soccerPoseAt = (t: number): Pose => {
  let pose = t < 5.0 ? soccerProcedural(t) : sampleKeys(soccerKeys, t);
  if (t > 23.5) {
    const w = Math.sin((t - 23.5) * 2 * Math.PI * 1.1);
    pose = {...pose, nUA: pose.nUA + 10 * w, fUA: pose.fUA - 10 * w, t: pose.t + 3 * w, h: pose.h - 4 * w};
  }
  return pose;
};

// contact point on the foot during juggling: in front of the standing player
const juggleContact = (t: number): V => {
  const j = solve(soccerPoseAt(t), DIR, FLOOR);
  const {thigh} = liftAt(t);
  if (thigh) return [j.nKnee[0] + DIR * 6, j.nKnee[1] - SB_R - 8];
  return [(j.nAnkle[0] + j.nToe[0]) / 2, Math.min(j.nAnkle[1], j.nToe[1]) - SB_R + 2];
};

const contactBall = (): V => {
  const j = solve(sampleKeys(soccerKeys, C), DIR, FLOOR);
  return footBall(j.nKnee, j.nAnkle, j.nToe);
};

const hermite = (pts: {t: number; p: V}[], t: number): V => {
  if (t <= pts[0].t) return pts[0].p;
  const n = pts.length;
  if (t >= pts[n - 1].t) return pts[n - 1].p;
  let i = 0;
  while (i < n - 2 && t > pts[i + 1].t) i++;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
  const dt = p2.t - p1.t;
  const s = (t - p1.t) / dt, s2 = s * s, s3 = s2 * s;
  const out: V = [0, 0];
  for (const c of [0, 1]) {
    const m1 = i === 0 ? 0 : ((p2.p[c] - p0.p[c]) / (p2.t - p0.t)) * dt;
    const m2 = i + 2 > n - 1 ? 0 : ((p3.p[c] - p1.p[c]) / (p3.t - p1.t)) * dt;
    out[c] = (2 * s3 - 3 * s2 + 1) * p1.p[c] + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * p2.p[c] + (s3 - s2) * m2;
  }
  return out;
};

let cache: {flick: V; contact: V} | null = null;
const anchors = () => {
  if (!cache) cache = {flick: juggleContact(TL.soccer.flick), contact: contactBall()};
  return cache;
};

export const soccerAt = (t: number): ActorState => {
  const pose = soccerPoseAt(t);
  const j = solve(pose, DIR, FLOOR);
  const g = 2390;
  let ball: V;
  const touches = [-0.2, ...TL.soccer.touches, TL.soccer.flick];
  if (t < TL.soccer.flick) {
    let k = 0;
    while (k < touches.length - 2 && t > touches[k + 1]) k++;
    const t0 = touches[k], t1 = touches[k + 1];
    const p0 = k === 0 ? juggleContact(touches[1]) : juggleContact(t0);
    const p1 = k + 1 === touches.length - 1 ? anchors().flick : juggleContact(t1);
    const u = clamp01((t - t0) / (t1 - t0));
    ball = [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) - 0.5 * g * Math.max(0, t - t0) * Math.max(0, t1 - t)];
  } else if (t < C) {
    const {flick, contact} = anchors();
    ball = hermite([
      {t: TL.soccer.flick, p: flick},
      {t: 6.0, p: [282, 880]},
      {t: 9.0, p: [312, 725]},
      {t: 14.0, p: [334, 742]},
      {t: C, p: contact},
    ], t);
  } else {
    const {contact} = anchors();
    const target: V = [508, 1120];
    const td = t - C;
    if (td < 0.25) {
      const s = td / 0.25;
      ball = [lerp(contact[0], target[0], s), lerp(contact[1], target[1], s) - 30 * Math.sin(Math.PI * s)];
    } else {
      const t2 = td - 0.25;
      const fall = Math.min(FLOOR - SB_R, target[1] + 0.5 * g * t2 * t2);
      ball = [target[0] - 6 * Math.min(1, t2 * 3), fall];
    }
  }
  let mood: Mood = 'focus';
  if (t >= 5.9 && t < C) mood = 'effort';
  if (t >= C && t < 22.8) mood = 'calm';
  if (t >= 22.8) mood = 'joy';
  if (t >= C && t < 21.0) mood = 'effort';
  const gaze: V = t < 22.8 ? ball : [270, 900];
  return {pose, j, ball, ballSpin: t * (t < C ? -160 : -900), mood, gaze};
};
