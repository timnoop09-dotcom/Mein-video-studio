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
  hoodie: { top: '#5a6170', sleeve: '#555c6a', pants: '#2f3a52', shoe: '#b5aea2' },
  training: { top: '#f4f1ea', sleeve: '#2a5bd7', pants: '#1f3f9c', shoe: '#ffffff', trim: '#f2b632' },
  jacket: { top: '#1e3a78', sleeve: '#1e3a78', pants: '#3b3f4a', shoe: '#f2eee6', trim: '#f2b632' },
  defender: { top: '#c8323e', sleeve: '#c8323e', pants: '#9c2430', shoe: '#2a2a2a', trim: '#ffffff' },
  coach: { top: '#3f7a4f', sleeve: '#3f7a4f', pants: '#34373f', shoe: '#5a4a3a' },
  mother: { top: '#b46a7c', sleeve: '#b46a7c', pants: '#6b5a7a', shoe: '#5a4a3a' },
};
const SKIN = '#8a5636';
const rad = (d: number) => (d * Math.PI) / 180;
const step = (p: [number, number], a: number, L: number): [number, number] => [p[0] + Math.sin(rad(a)) * L, p[1] + Math.cos(rad(a)) * L];
/** lighten (f>0) / darken (f<0) a hex colour */
export const tone = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(f >= 0 ? c + (255 - c) * f : c * (1 + f)));
  return `rgb(${ch[0]},${ch[1]},${ch[2]})`;
};

type Props = { pose: Pose; outfit: Outfit; mono?: string; hood?: boolean; female?: boolean; scale?: number; ball?: [number, number] | null; eyesClosed?: boolean; gaze?: number; brow?: number };

/** Pixar-style rounded figure, origin at the feet, facing +x. Height ~400 units, big expressive head. */
const Body: React.FC<Props> = ({ pose, outfit, mono, hood, female, eyesClosed, gaze = 0, brow = 0.5 }) => {
  const c = PAL[outfit];
  const col = (x: string) => mono ?? x;
  const hip: [number, number] = [0, -178 + (pose.hipY ?? 0)];
  const sh = step(hip, 180 - pose.lean, 108);
  const neck = step(hip, 180 - pose.lean, 118);
  const headC = step(neck, 180 - pose.lean - pose.head, 46);
  const arm = (s: number, e: number, off: number) => {
    const S: [number, number] = [sh[0] + off, sh[1] + 6];
    const E = step(S, s, 60);
    const Hd = step(E, e, 56);
    return { S, E, H: Hd };
  };
  const leg = (h: number, k: number, off: number) => {
    const Hp: [number, number] = [hip[0] + off, hip[1]];
    const K = step(Hp, h, 90);
    const A = step(K, k, 88);
    return { Hp, K, A };
  };
  const ba = arm(pose.bs, pose.be, -8), fa = arm(pose.fs, pose.fe, 8);
  const bl = leg(pose.bh, pose.bk, -8), fl = leg(pose.fh, pose.fk, 8);
  /** cylinder-shaded limb: shadow edge, body, soft specular highlight (light from upper-left) */
  const limb = (a: [number, number], b: [number, number], w: number, color: string, key: string) => {
    if (mono) return <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={mono} strokeWidth={w} strokeLinecap="round" />;
    const o = w * 0.12;
    return (
      <g key={key}>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={tone(color, -0.35)} strokeWidth={w} strokeLinecap="round" />
        <line x1={a[0] - o} y1={a[1] - o} x2={b[0] - o} y2={b[1] - o} stroke={color} strokeWidth={w * 0.78} strokeLinecap="round" />
        <line x1={a[0] - o * 2.2} y1={a[1] - o * 2} x2={b[0] - o * 2.2} y2={b[1] - o * 2} stroke={tone(color, 0.35)} strokeWidth={w * 0.26} strokeLinecap="round" opacity={0.6} style={{ filter: 'blur(1.5px)' }} />
      </g>
    );
  };
  const hand = (Hd: [number, number], key: string) => (
    <g key={key}>
      <circle cx={Hd[0]} cy={Hd[1]} r={14} fill={col(tone(SKIN, -0.3))} />
      {!mono && <circle cx={Hd[0] - 2} cy={Hd[1] - 2} r={11.5} fill={SKIN} />}
      {!mono && <circle cx={Hd[0] - 5} cy={Hd[1] - 5} r={4} fill={tone(SKIN, 0.4)} opacity={0.6} />}
    </g>
  );
  const shoe = (A: [number, number], key: string) => (
    <g key={key} transform={`translate(${A[0]},${A[1]})`}>
      <path d="M-18,-12 Q-22,14 -8,16 L40,16 Q50,12 44,-2 Q32,-12 12,-16 Z" fill={col(tone(c.shoe, -0.2))} />
      {!mono && <path d="M-15,-12 Q-18,6 -6,8 L36,8 Q44,4 38,-4 Q28,-10 12,-14 Z" fill={c.shoe} />}
      {!mono && <ellipse cx={6} cy={-6} rx={10} ry={4} fill="#fff" opacity={0.35} />}
      <rect x={-16} y={11} width={60} height={8} rx={4} fill={col('#f2efe8')} />
    </g>
  );
  const B = { leg: <g>{limb(bl.Hp, bl.K, 36, tone(c.pants, -0.15), 't')}{limb(bl.K, bl.A, 30, tone(c.pants, -0.15), 's')}{shoe(bl.A, 'f')}</g>,
    arm: <g>{limb(ba.S, ba.E, 27, tone(c.sleeve, -0.15), 'u')}{limb(ba.E, ba.H, outfit === 'training' ? 20 : 24, outfit === 'training' ? tone(SKIN, -0.15) : tone(c.sleeve, -0.15), 'l')}{hand(ba.H, 'h')}</g> };
  const F = { leg: <g>{limb(fl.Hp, fl.K, 36, c.pants, 't')}{limb(fl.K, fl.A, 30, c.pants, 's')}{shoe(fl.A, 'f')}</g>,
    arm: <g>{limb(fa.S, fa.E, 27, c.sleeve, 'u')}{limb(fa.E, fa.H, outfit === 'training' ? 20 : 24, outfit === 'training' ? SKIN : c.sleeve, 'l')}{hand(fa.H, 'h')}</g> };
  const ang = rad(180 - pose.lean);
  const nx = Math.cos(ang), ny = -Math.sin(ang);
  const wS = female ? 30 : 36, wH = female ? 34 : 28;
  const torso = `M${hip[0] - nx * wH},${hip[1] - ny * wH} Q${hip[0]},${hip[1] + 10} ${hip[0] + nx * wH},${hip[1] + ny * wH} L${sh[0] + nx * wS},${sh[1] + ny * wS} Q${sh[0]},${sh[1] - 20} ${sh[0] - nx * wS},${sh[1] - ny * wS} Z`;
  const gid = `tg_${outfit}`;
  const skinId = 'skinHead';
  // eyes (3/4 view facing +x)
  const lid = eyesClosed ? 1 : 0.14;
  const eye = (cx: number, cy: number, rx: number, ry: number, k: string) => (
    <g key={k}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fbf8f2" />
      {!eyesClosed && <circle cx={cx + 2 + gaze * 2} cy={cy + 2} r={rx * 0.62} fill="#4a2a16" />}
      {!eyesClosed && <circle cx={cx + 2 + gaze * 2} cy={cy + 2} r={rx * 0.34} fill="#120804" />}
      {!eyesClosed && <circle cx={cx - 1 + gaze * 2} cy={cy - 2} r={rx * 0.2} fill="#fff" />}
      <path d={`M${cx - rx - 2},${cy - ry - 2} L${cx + rx + 2},${cy - ry - 2} L${cx + rx + 2},${cy - ry + 2 * ry * lid} Q${cx},${cy - ry + 2 * ry * lid + 4} ${cx - rx - 2},${cy - ry + 2 * ry * lid} Z`} fill={tone(SKIN, -0.08)} />
      <path d={`M${cx - rx},${cy - ry + 2 * ry * lid} Q${cx},${cy - ry + 2 * ry * lid + 4} ${cx + rx},${cy - ry + 2 * ry * lid}`} stroke="#2a150c" strokeWidth={2.2} fill="none" />
    </g>
  );
  return (
    <g>
      {!mono && (
        <defs>
          <radialGradient id={gid} cx="35%" cy="25%" r="85%">
            <stop offset="0" stopColor={tone(c.top, 0.3)} /><stop offset="0.55" stopColor={c.top} /><stop offset="1" stopColor={tone(c.top, -0.45)} />
          </radialGradient>
          <radialGradient id={skinId} cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor={tone(SKIN, 0.32)} /><stop offset="0.55" stopColor={SKIN} /><stop offset="1" stopColor={tone(SKIN, -0.42)} />
          </radialGradient>
        </defs>
      )}
      {B.arm}
      {B.leg}
      {F.leg}
      <path d={torso} fill={mono ?? `url(#${gid})`} stroke={mono ?? tone(c.top, -0.1)} strokeWidth={16} strokeLinejoin="round" />
      {c.trim && !mono ? (
        <path d={`M${hip[0] + nx * 4},${hip[1] + ny * 4} L${sh[0] + nx * 8},${sh[1] + ny * 8}`} stroke={c.trim} strokeWidth={6} opacity={0.95} strokeLinecap="round" />
      ) : null}
      {limb(neck, step(neck, 180 - pose.lean - pose.head, 18), 24, SKIN, 'n')}
      <g transform={`translate(${headC[0]},${headC[1]}) rotate(${pose.lean + pose.head})`}>
        {hood && <ellipse cx={-8} cy={2} rx={60} ry={62} fill={mono ?? tone(c.top, -0.15)} />}
        {female && !mono && <circle cx={-40} cy={-30} r={22} fill="#24150e" />}
        <ellipse cx={0} cy={0} rx={46} ry={52} fill={mono ?? `url(#${skinId})`} />
        {!mono && (
          <>
            <ellipse cx={4} cy={30} rx={34} ry={20} fill={SKIN} opacity={0.5} />
            <ellipse cx={-20} cy={6} rx={9} ry={13} fill={tone(SKIN, -0.25)} />
            {/* hair */}
            {female
              ? <path d="M-48,10 Q-56,-50 0,-56 Q44,-56 46,-20 Q20,-38 -10,-30 Q-30,-20 -34,16 Z" fill="#24150e" />
              : <path d="M-46,-4 Q-50,-54 2,-56 Q42,-56 46,-22 Q30,-36 4,-36 Q-24,-34 -30,-8 Z" fill="#1c110b" />}
            {!female && <path d="M-26,-46 Q2,-56 30,-44" stroke="#4a3426" strokeWidth={4} fill="none" opacity={0.7} />}
            {eye(14, -6, 10, 13, 'e1')}
            {eye(36, -7, 7, 11.5, 'e2')}
            {/* brows: determined angle */}
            <path d={`M2,${-24 + brow * 2} Q14,${-30 + brow * 2} 24,${-26 + brow * 6}`} stroke="#1a0e08" strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d={`M30,${-26 + brow * 6} Q38,${-30 + brow * 2} 44,${-25}`} stroke="#1a0e08" strokeWidth={4} fill="none" strokeLinecap="round" />
            {/* nose + mouth */}
            <path d="M40,0 Q52,10 44,16 Q40,18 36,15" fill={tone(SKIN, -0.12)} stroke={tone(SKIN, -0.35)} strokeWidth={1.5} />
            <path d={female ? 'M22,30 Q32,34 40,29' : 'M22,31 Q31,29 40,30'} stroke="#3a1a10" strokeWidth={3} fill="none" strokeLinecap="round" />
            {female && <path d="M-48,10 Q-52,40 -30,52" stroke="#24150e" strokeWidth={14} fill="none" strokeLinecap="round" />}
          </>
        )}
        {hood && <path d="M-60,4 Q-58,-58 -4,-62 Q40,-62 52,-30 Q30,-48 -6,-46 Q-40,-40 -42,10 L-48,34 Z" fill={mono ?? c.top} />}
      </g>
      {F.arm}
      {outfit === 'jacket' && !mono && (
        <path d={`M${sh[0] + nx * 4},${sh[1] + ny * 4} L${hip[0] + nx * 6},${hip[1] + ny * 6}`} stroke={c.trim} strokeWidth={4} opacity={0.85} />
      )}
    </g>
  );
};

/** Figure with cinematic rim light: a blurred light-coloured copy offset towards the light source. */
export const Player: React.FC<Props & { x: number; y: number; rim?: string; rimDx?: number; rimDy?: number; flip?: boolean; shade?: number; rimBlur?: number }> = ({
  x, y, scale = 1, rim = '#ffb347', rimDx = 4, rimDy = -2, flip, shade = 0.55, rimBlur = 2.5, ...p
}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -scale : scale},${scale})`}>
    <ellipse cx={10} cy={4} rx={70} ry={10} fill="#000" opacity={0.25} style={{ filter: 'blur(4px)' }} />
    <g style={{ filter: `blur(${rimBlur}px)` }} transform={`translate(${rimDx},${rimDy})`} opacity={0.45}>
      <Body {...p} mono={rim} />
    </g>
    <g style={{ filter: `brightness(${0.72 + shade * 0.45}) saturate(1.1)` }}>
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
