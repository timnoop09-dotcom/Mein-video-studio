import React from 'react';

export type Outfit = 'hoodie' | 'training' | 'jacket' | 'defender' | 'coach' | 'mother';
export type Pose = {
  lean: number; head: number;        // degrees, 0 = upright
  bs: number; be: number;            // back arm: shoulder->elbow angle, elbow->hand angle (0 = down, + = forward)
  fs: number; fe: number;            // front arm
  bh: number; bk: number;            // back leg: hip->knee, knee->ankle
  fh: number; fk: number;            // front leg
  hipY?: number;                     // extra hip drop (crouch)
};
export const POSES: Record<string, Pose> = {
  stand: { lean: 2, head: 0, bs: -8, be: -4, fs: 8, fe: 4, bh: -4, bk: -2, fh: 4, fk: 2 },
  dribble: { lean: 16, head: -10, bs: -20, be: 20, fs: 30, fe: 10, bh: -18, bk: 12, fh: 22, fk: -4, hipY: 22 },
  shootLoad: { lean: 6, head: -8, bs: 120, be: 170, fs: 110, fe: 175, bh: -10, bk: 18, fh: 14, fk: -6, hipY: 30 },
  shootRelease: { lean: 0, head: -16, bs: 160, be: 175, fs: 150, fe: 185, bh: -6, bk: -6, fh: 6, fk: -10, hipY: -14 },
  pull: { lean: 38, head: 22, bs: -40, be: 20, fs: 70, fe: 120, bh: -36, bk: -10, fh: 40, fk: 10, hipY: 14 },
  pull2: { lean: 40, head: 22, bs: 50, be: 110, fs: -30, fe: 20, bh: 32, bk: 6, fh: -34, fk: -12, hipY: 14 },
  sitHeadDown: { lean: 42, head: 38, bs: 40, be: 100, fs: 50, fe: 110, bh: 85, bk: 5, fh: 92, fk: 0, hipY: 95 },
  drive: { lean: 30, head: 0, bs: -40, be: -10, fs: 40, fe: 0, bh: -45, bk: 10, fh: 60, fk: 10, hipY: 28 },
  hover: { lean: 14, head: 22, bs: 4, be: 10, fs: 40, fe: 70, bh: -3, bk: -2, fh: 4, fk: 2 },
  warn: { lean: 4, head: -4, bs: 30, be: 70, fs: 60, fe: 140, bh: -5, bk: -2, fh: 5, fk: 2 },
  rest: { lean: -30, head: -10, bs: 30, be: 70, fs: 20, fe: 80, bh: 88, bk: 30, fh: 82, fk: 25, hipY: 95 },
  scoutSit: { lean: 6, head: 0, bs: 30, be: 85, fs: 40, fe: 95, bh: 88, bk: 0, fh: 90, fk: 0, hipY: 95 },
};
export const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const o: any = {};
  for (const key of Object.keys(a) as (keyof Pose)[]) o[key] = (a[key] ?? 0) + (((b[key] ?? 0) - (a[key] ?? 0)) * k);
  return o;
};

const PAL: Record<Outfit, { top: string; sleeve: string; pants: string; shoe: string; trim?: string }> = {
  hoodie: { top: '#3b3e44', sleeve: '#36393f', pants: '#23252a', shoe: '#8b8780' },
  training: { top: '#e9e6df', sleeve: '#1b1d22', pants: '#15171b', shoe: '#f1efe9', trim: '#d4a63a' },
  jacket: { top: '#14233f', sleeve: '#14233f', pants: '#2a2b30', shoe: '#e8e4dc', trim: '#d9ad45' },
  defender: { top: '#7e1d26', sleeve: '#7e1d26', pants: '#5e141b', shoe: '#222', trim: '#c9c3b8' },
  coach: { top: '#2d3a2e', sleeve: '#2d3a2e', pants: '#1f2124', shoe: '#3a3530' },
  mother: { top: '#7a5a63', sleeve: '#7a5a63', pants: '#4d4250', shoe: '#3a3530' },
};
const SKIN = '#5a3626';
const rad = (d: number) => (d * Math.PI) / 180;
const step = (p: [number, number], a: number, L: number): [number, number] => [p[0] + Math.sin(rad(a)) * L, p[1] + Math.cos(rad(a)) * L];

type Props = { pose: Pose; outfit: Outfit; mono?: string; hood?: boolean; female?: boolean; scale?: number; ball?: [number, number] | null };

/** Skeleton figure, origin at the feet, facing +x. Height ~400 units. */
const Body: React.FC<Props> = ({ pose, outfit, mono, hood, female }) => {
  const c = PAL[outfit];
  const col = (x: string) => mono ?? x;
  const hip: [number, number] = [0, -190 + (pose.hipY ?? 0)];
  const sh = step(hip, 180 - pose.lean, 128);
  const neck = step(hip, 180 - pose.lean, 146);
  const headC = step(neck, 180 - pose.lean - pose.head, 26);
  const arm = (s: number, e: number, off: number) => {
    const S: [number, number] = [sh[0] + off, sh[1]];
    const E = step(S, s, 68);
    const H = step(E, e, 62);
    return { S, E, H };
  };
  const leg = (h: number, k: number, off: number) => {
    const Hp: [number, number] = [hip[0] + off, hip[1]];
    const K = step(Hp, h, 96);
    const A = step(K, k, 94);
    return { Hp, K, A };
  };
  const ba = arm(pose.bs, pose.be, -6), fa = arm(pose.fs, pose.fe, 6);
  const bl = leg(pose.bh, pose.bk, -6), fl = leg(pose.fh, pose.fk, 6);
  const line = (a: [number, number], b: [number, number], w: number, color: string, key: string) => (
    <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col(color)} strokeWidth={w} strokeLinecap="round" />
  );
  const shoe = (A: [number, number], key: string) => (
    <g key={key} transform={`translate(${A[0]},${A[1]})`}>
      <path d="M-14,-10 Q-16,10 -6,12 L34,12 Q40,10 36,0 Q26,-6 10,-12 Z" fill={col(c.shoe)} />
      <rect x={-12} y={8} width={50} height={5} rx={2} fill={col('#d8d4cc')} opacity={mono ? 1 : 0.8} />
    </g>
  );
  const limbSet = (l: typeof bl, a: typeof ba, back: boolean) => {
    const dark = back ? 0.82 : 1;
    return {
      leg: (
        <g opacity={mono ? 1 : 1} style={{ filter: back && !mono ? `brightness(${dark})` : undefined }}>
          {line(l.Hp, l.K, 38, c.pants, 't')}
          {line(l.K, l.A, 31, c.pants, 's')}
          {shoe(l.A, 'f')}
        </g>
      ),
      arm: (
        <g style={{ filter: back && !mono ? `brightness(${dark})` : undefined }}>
          {line(a.S, a.E, 27, c.sleeve, 'u')}
          {line(a.E, a.H, outfit === 'training' ? 19 : 24, outfit === 'training' ? SKIN : c.sleeve, 'l')}
          <circle cx={a.H[0]} cy={a.H[1]} r={12} fill={col(SKIN)} />
        </g>
      ),
    };
  };
  const B = limbSet(bl, ba, true), F = limbSet(fl, fa, false);
  // torso quad
  const ang = rad(180 - pose.lean);
  const nx = Math.cos(ang), ny = -Math.sin(ang);
  const wS = female ? 30 : 36, wH = female ? 32 : 27;
  const torso = `M${hip[0] - nx * wH},${hip[1] - ny * wH} L${hip[0] + nx * wH},${hip[1] + ny * wH} L${sh[0] + nx * wS},${sh[1] + ny * wS} Q${sh[0]},${sh[1] - 14} ${sh[0] - nx * wS},${sh[1] - ny * wS} Z`;
  return (
    <g>
      {B.arm}
      {B.leg}
      {F.leg}
      <path d={torso} fill={col(c.top)} stroke={col(c.top)} strokeWidth={14} strokeLinejoin="round" />
      {c.trim && !mono ? (
        <line x1={hip[0] - nx * 2} y1={hip[1] - ny * 2} x2={sh[0] - nx * 2} y2={sh[1] - ny * 2} stroke={c.trim} strokeWidth={5} opacity={0.9} />
      ) : null}
      {/* neck + head */}
      {line(neck, headC, 18, SKIN, 'n')}
      {hood && <ellipse cx={headC[0] - 6} cy={headC[1] + 2} rx={34} ry={36} fill={col(c.top)} />}
      <g transform={`translate(${headC[0]},${headC[1]}) rotate(${pose.lean + pose.head})`}>
        <ellipse cx={0} cy={-4} rx={22} ry={27} fill={col(SKIN)} />
        <path d="M18,-6 L26,2 L18,6 Z" fill={col(SKIN)} />
        {!mono && <path d="M-22,-10 Q-20,-34 2,-32 Q20,-31 21,-14 Q8,-24 -22,-10 Z" fill={female ? '#1a1210' : '#120c0a'} />}
        {female && !mono && <ellipse cx={-14} cy={-14} rx={16} ry={18} fill="#1a1210" />}
        {hood && <path d="M-34,-6 Q-30,-44 4,-40 Q30,-36 30,-14 Q14,-30 -10,-20 L-24,14 Z" fill={col(c.top)} />}
      </g>
      {F.arm}
      {outfit === 'jacket' && !mono && (
        <path d={`M${sh[0] + nx * 4},${sh[1] + ny * 4} L${hip[0] + nx * 6},${hip[1] + ny * 6}`} stroke={c.trim} strokeWidth={3} opacity={0.7} />
      )}
    </g>
  );
};

/** Figure with cinematic rim light: a blurred light-coloured copy offset towards the light source. */
export const Player: React.FC<Props & { x: number; y: number; rim?: string; rimDx?: number; rimDy?: number; flip?: boolean; shade?: number; rimBlur?: number }> = ({
  x, y, scale = 1, rim = '#ffb347', rimDx = 4, rimDy = -2, flip, shade = 0.55, rimBlur = 2.5, ...p
}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -scale : scale},${scale})`}>
    <g style={{ filter: `blur(${rimBlur}px)` }} transform={`translate(${rimDx},${rimDy})`}>
      <Body {...p} mono={rim} />
    </g>
    <g style={{ filter: `brightness(${shade})` }}>
      <Body {...p} />
    </g>
  </g>
);

export const Ball: React.FC<{ x: number; y: number; r: number; rot?: number; light?: string; shade?: number }> = ({ x, y, r, rot = 0, light = '#ffb45a', shade = 1 }) => {
  const id = `ball${Math.round(r)}`;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`} style={{ filter: `brightness(${shade})` }}>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor={light} />
          <stop offset="45%" stopColor="#b5541f" />
          <stop offset="100%" stopColor="#2a0f06" />
        </radialGradient>
      </defs>
      <circle r={r} fill={`url(#${id})`} />
      <g stroke="#1a0b05" strokeWidth={Math.max(1.5, r * 0.035)} fill="none" opacity={0.85}>
        <line x1={-r} y1={0} x2={r} y2={0} />
        <line x1={0} y1={-r} x2={0} y2={r} />
        <path d={`M${-r * 0.7},${-r * 0.7} Q${-r * 0.15},0 ${-r * 0.7},${r * 0.7}`} />
        <path d={`M${r * 0.7},${-r * 0.7} Q${r * 0.15},0 ${r * 0.7},${r * 0.7}`} />
      </g>
      {/* worn leather scuffs */}
      <g fill="#e8c9a0" opacity={0.12}>
        <ellipse cx={-r * 0.3} cy={r * 0.35} rx={r * 0.18} ry={r * 0.08} />
        <ellipse cx={r * 0.4} cy={-r * 0.1} rx={r * 0.1} ry={r * 0.06} />
      </g>
    </g>
  );
};
