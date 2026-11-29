// 2D character rig: pose keyframes -> world joint positions.
// Angle convention (canonical, character facing "forward"):
//   limb angle a: 0 = pointing down, 90 = forward, 180 = up, -90 = back
//   torso t: 0 = upright, + leans forward;  head h: + tilts forward (chin down)
//   rot: whole-body rotation, + = forward somersault, - = backward (bicycle kick)

export type Pose = {
  x: number; y: number; rot: number; ground: number;
  t: number; h: number;
  nUA: number; nFA: number; fUA: number; fFA: number; // near / far arm
  nTH: number; nSH: number; fTH: number; fSH: number; // near / far leg
};

export const POSE_KEYS: (keyof Pose)[] = [
  'x', 'y', 'rot', 'ground', 't', 'h',
  'nUA', 'nFA', 'fUA', 'fFA', 'nTH', 'nSH', 'fTH', 'fSH',
];

export type Key = {time: number} & Partial<Pose>;

export const DIM = {
  torso: 150, neck: 22, headR: 52, ua: 84, fa: 80, th: 106, sh: 104, ankle: 16,
};

/** Fill missing fields forward so every key is complete. */
export const completeKeys = (keys: Key[], base: Pose): (Pose & {time: number})[] => {
  let prev: Pose = base;
  return keys.map((k) => {
    const full = {...prev, ...k} as Pose & {time: number};
    prev = full;
    return full;
  });
};

/** Smooth (cubic Hermite, Catmull-Rom style tangents) interpolation over keys. */
export const sampleKeys = (keys: (Pose & {time: number})[], time: number): Pose => {
  if (time <= keys[0].time) return {...keys[0]};
  const last = keys[keys.length - 1];
  if (time >= last.time) return {...last};
  let i = 0;
  while (i < keys.length - 2 && time > keys[i + 1].time) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const dt = k2.time - k1.time;
  const s = (time - k1.time) / dt;
  const s2 = s * s, s3 = s2 * s;
  const out = {} as Pose;
  for (const f of POSE_KEYS) {
    const p1 = k1[f], p2 = k2[f];
    const m1 = i === 0 ? 0 : ((p2 - k0[f]) / (k2.time - k0.time)) * dt;
    const m2 = i + 2 > keys.length - 1 ? 0 : ((k3[f] - p1) / (k3.time - k1.time)) * dt;
    out[f] = (2 * s3 - 3 * s2 + 1) * p1 + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * p2 + (s3 - s2) * m2;
  }
  return out;
};

export type V = [number, number];
export type Joints = {
  hip: V; shoulder: V; neck: V; head: V; headAngle: number; torsoAngle: number;
  nElbow: V; nHand: V; fElbow: V; fHand: V;
  nKnee: V; nAnkle: V; nToe: V; fKnee: V; fAnkle: V; fToe: V;
  dir: number;
};

const rad = (d: number) => (d * Math.PI) / 180;

/** Forward kinematics. dir = 1 facing right, -1 facing left. floorY used for grounding. */
export const solve = (p: Pose, dir: number, floorY: number): Joints => {
  const vec = (a: number, len: number): V => {
    const w = rad(a - p.rot);
    return [dir * Math.sin(w) * len, Math.cos(w) * len];
  };
  const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];

  const build = (hip: V) => {
    const shoulder = add(hip, vec(180 - p.t, DIM.torso));
    const neck = add(shoulder, vec(180 - p.t - p.h, DIM.neck));
    const head = add(neck, vec(180 - p.t - p.h, DIM.headR * 0.92));
    const nElbow = add(shoulder, vec(p.nUA, DIM.ua));
    const nHand = add(nElbow, vec(p.nFA, DIM.fa));
    const fElbow = add(shoulder, vec(p.fUA, DIM.ua));
    const fHand = add(fElbow, vec(p.fFA, DIM.fa));
    const nKnee = add(hip, vec(p.nTH, DIM.th));
    const nAnkle = add(nKnee, vec(p.nSH, DIM.sh));
    const nToe = add(nAnkle, vec(p.nSH + 95, 34));
    const fKnee = add(hip, vec(p.fTH, DIM.th));
    const fAnkle = add(fKnee, vec(p.fSH, DIM.sh));
    const fToe = add(fAnkle, vec(p.fSH + 95, 34));
    // screen rotation (deg, clockwise) that maps "up" onto limb angle a
    const screenRot = (a: number) => dir * (180 - (a - p.rot));
    return {
      hip, shoulder, neck, head, nElbow, nHand, fElbow, fHand, nKnee, nAnkle, nToe, fKnee, fAnkle, fToe,
      headAngle: screenRot(180 - p.t - p.h), torsoAngle: screenRot(180 - p.t), dir,
    };
  };

  let j = build([p.x, p.y]);
  if (p.ground > 0) {
    const lowest = Math.max(j.nAnkle[1], j.fAnkle[1]);
    const dy = floorY - DIM.ankle - lowest;
    j = build([p.x, p.y + dy * p.ground]);
  }
  return j;
};

export const lerp = (a: number, b: number, s: number) => a + (b - a) * s;
export const clamp01 = (s: number) => Math.max(0, Math.min(1, s));
export const smooth = (a: number, b: number, t: number) => {
  const s = clamp01((t - a) / (b - a));
  return s * s * (3 - 2 * s);
};
