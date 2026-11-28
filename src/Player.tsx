import React from 'react';

export type Pose = {
  lean: number; // torso lean, + = forward
  head: number;
  fs: number; // front shoulder (absolute to torso), 0 = arm hanging
  fe: number; // front elbow (relative)
  bs: number; // back shoulder
  be: number; // back elbow
  fh: number; // front hip, - = thigh forward
  fk: number; // front knee, + = bend
  bh: number;
  bk: number;
};

export const UA = 82;
export const FA = 76;
const TH = 92;
const SH = 92;
const FSH = {x: 40, y: -150};
const BSH = {x: -36, y: -150};
const FHIP = {x: 18, y: 4};
const BHIP = {x: -18, y: 4};

const rad = (d: number) => (d * Math.PI) / 180;
export const rot = (x: number, y: number, a: number) => {
  const r = rad(a);
  return {x: x * Math.cos(r) - y * Math.sin(r), y: x * Math.sin(r) + y * Math.cos(r)};
};

const hand = (sh: {x: number; y: number}, lean: number, s: number, e: number) => {
  const a = rot(sh.x, sh.y, lean);
  const u = rot(0, UA, lean + s);
  const f = rot(0, FA + 4, lean + s + e);
  return {x: a.x + u.x + f.x, y: a.y + u.y + f.y};
};
export const frontHand = (p: Pose) => hand(FSH, p.lean, p.fs, p.fe);
export const backHand = (p: Pose) => hand(BSH, p.lean, p.bs, p.be);

const foot = (hip: {x: number; y: number}, h: number, k: number) => {
  const u = rot(0, TH, h);
  const s = rot(0, SH, h + k);
  return {x: hip.x + u.x + s.x, y: hip.y + u.y + s.y};
};
// distance from hip to the floor for this pose
export const groundOffset = (p: Pose) =>
  Math.max(foot(FHIP, p.fh, p.fk).y, foot(BHIP, p.bh, p.bk).y) + 14;

// convert a point in player space to screen space
export const toScreen = (
  pt: {x: number; y: number},
  pose: Pose,
  x: number,
  groundY: number,
  scale: number,
  lift: number
) => ({
  x: x + pt.x * scale,
  y: groundY - (groundOffset(pose) + lift) * scale + pt.y * scale,
});

export const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
  const o = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => {
    o[k] = a[k] + (b[k] - a[k]) * t;
  });
  return o;
};

const SKIN = '#8a5a3b';
const SKIN_BACK = '#6e4429';
const RED = '#c8102e';
const RED_BACK = '#9c0c24';
const WHITE = '#f6f1e7';

const Arm: React.FC<{sx: number; sy: number; s: number; e: number; back?: boolean}> = ({
  sx,
  sy,
  s,
  e,
  back,
}) => {
  const skin = back ? SKIN_BACK : SKIN;
  return (
    <g transform={`translate(${sx},${sy}) rotate(${s})`}>
      <rect x={-16} y={-12} width={32} height={UA + 22} rx={16} fill={skin} />
      <g transform={`translate(0,${UA}) rotate(${e})`}>
        <rect x={-13} y={-10} width={26} height={FA + 10} rx={13} fill={skin} />
        <rect x={-14.5} y={FA - 26} width={29} height={14} rx={5} fill={back ? '#d8d0c2' : WHITE} />
        <ellipse cx={0} cy={FA + 6} rx={15} ry={17} fill={skin} />
      </g>
    </g>
  );
};

const Leg: React.FC<{hx: number; hy: number; h: number; k: number; back?: boolean}> = ({
  hx,
  hy,
  h,
  k,
  back,
}) => {
  const skin = back ? SKIN_BACK : SKIN;
  const red = back ? RED_BACK : RED;
  return (
    <g transform={`translate(${hx},${hy}) rotate(${h})`}>
      <rect x={-17} y={-6} width={34} height={TH + 14} rx={17} fill={skin} />
      <g transform={`translate(0,${TH}) rotate(${k})`}>
        <rect x={-14} y={-10} width={28} height={SH + 8} rx={14} fill={skin} />
        <rect x={-15} y={SH - 40} width={30} height={30} rx={6} fill={back ? '#ddd5c8' : WHITE} />
        <rect x={-15} y={SH - 34} width={30} height={5} fill={red} />
        <g transform={`translate(0,${SH}) rotate(${-(h + k)})`}>
          <path
            d="M -20 -12 Q -24 13 -4 14 L 42 14 Q 54 12 50 1 Q 44 -9 22 -12 Z"
            fill={back ? '#ddd5c8' : '#fbf8f2'}
            stroke="#2a1a12"
            strokeWidth={2}
          />
          <path d="M -2 2 Q 18 -6 40 4" stroke={red} strokeWidth={5} fill="none" strokeLinecap="round" />
          <rect x={-22} y={10} width={74} height={5} rx={2} fill="#3a2a22" />
        </g>
      </g>
      {/* shorts leg */}
      <rect x={-29} y={-24} width={58} height={74} rx={14} fill={red} />
      <rect x={18} y={-22} width={7} height={70} fill={WHITE} opacity={back ? 0.7 : 1} />
      <rect x={-29} y={42} width={58} height={7} fill={WHITE} opacity={back ? 0.7 : 1} />
    </g>
  );
};

const Head: React.FC<{expression: 'focus' | 'smile'; tilt: number}> = ({expression, tilt}) => {
  const smile = expression === 'smile';
  const hair = '#1a100a';
  return (
    <g transform={`translate(6,-238) rotate(${tilt})`}>
      {/* afro */}
      <ellipse cx={-6} cy={-24} rx={66} ry={54} fill={hair} />
      {[
        [-58, -20, 22],
        [-46, -56, 24],
        [-12, -74, 26],
        [24, -66, 24],
        [50, -44, 20],
        [-64, 8, 16],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={hair} />
      ))}
      <ellipse cx={-36} cy={8} rx={12} ry={16} fill={SKIN_BACK} />
      <ellipse cx={6} cy={6} rx={54} ry={60} fill="url(#skinGrad)" />
      {/* hairline */}
      <path d="M -50 -6 Q -50 -64 8 -68 Q 58 -64 60 -14 Q 44 -38 8 -38 Q -30 -38 -50 -6 Z" fill={hair} />
      <path d="M -48 -8 L -40 24 L -34 -6 Z" fill={hair} />
      {/* eyes */}
      {[16, 44].map((ex, i) => (
        <g key={ex}>
          <ellipse cx={ex} cy={-2} rx={i ? 10 : 11} ry={smile ? 8 : 13} fill="#fffaf2" />
          <circle cx={ex + 4} cy={smile ? 0 : -1} r={smile ? 5 : 6.5} fill="#2a160c" />
          <circle cx={ex + 6} cy={-4} r={2.2} fill="#fff" />
          {smile && <path d={`M ${ex - 12} 6 Q ${ex} 12 ${ex + 12} 6`} stroke={SKIN_BACK} strokeWidth={3} fill="none" />}
        </g>
      ))}
      {/* brows */}
      {smile ? (
        <>
          <path d="M 4 -24 Q 16 -32 28 -24" stroke={hair} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M 36 -24 Q 46 -32 56 -22" stroke={hair} strokeWidth={6} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M 4 -24 L 28 -14" stroke={hair} strokeWidth={7} strokeLinecap="round" />
          <path d="M 36 -14 L 56 -22" stroke={hair} strokeWidth={7} strokeLinecap="round" />
        </>
      )}
      {/* nose */}
      <path d="M 50 4 Q 62 18 50 22" stroke={SKIN_BACK} strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* mouth */}
      {smile ? (
        <>
          <path d="M 18 34 Q 40 66 62 32 Q 40 40 18 34 Z" fill="#4a1410" />
          <path d="M 22 36 Q 40 41 58 35 L 56 41 Q 40 46 24 42 Z" fill="#fff" />
        </>
      ) : (
        <path d="M 26 44 Q 40 41 56 43" stroke="#3a1a10" strokeWidth={4} fill="none" strokeLinecap="round" />
      )}
      {/* mustache */}
      <path
        d={smile ? 'M 20 30 Q 40 18 62 28 Q 52 33 41 28 Q 30 34 20 30 Z' : 'M 22 36 Q 40 24 60 34 Q 50 38 41 33 Q 32 39 22 36 Z'}
        fill={hair}
      />
      {/* cheek light */}
      <ellipse cx={40} cy={18} rx={10} ry={6} fill="#ffb27a" opacity={0.18} />
    </g>
  );
};

export const PlayerDefs: React.FC = () => (
  <defs>
    <radialGradient id="skinGrad" cx="0.65" cy="0.35" r="0.8">
      <stop offset="0" stopColor="#b07a52" />
      <stop offset="0.55" stopColor={SKIN} />
      <stop offset="1" stopColor="#5e3923" />
    </radialGradient>
    <linearGradient id="jerseyGrad" x1="0" y1="0" x2="1" y2="0.2">
      <stop offset="0" stopColor="#8f0b22" />
      <stop offset="0.45" stopColor={RED} />
      <stop offset="0.85" stopColor="#e2324a" />
      <stop offset="1" stopColor="#ffb38a" />
    </linearGradient>
  </defs>
);

export const Player: React.FC<{
  pose: Pose;
  x: number;
  groundY: number;
  scale: number;
  lift?: number;
  expression?: 'focus' | 'smile';
}> = ({pose: p, x, groundY, scale, lift = 0, expression = 'focus'}) => {
  const y = groundY - (groundOffset(p) + lift) * scale;
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`} style={{filter: 'drop-shadow(5px -3px 7px rgba(255,190,110,0.55))'}}>
      <Leg hx={BHIP.x} hy={BHIP.y} h={p.bh} k={p.bk} back />
      <Leg hx={FHIP.x} hy={FHIP.y} h={p.fh} k={p.fk} />
      <g transform={`rotate(${p.lean})`}>
        <Arm sx={BSH.x} sy={BSH.y} s={p.bs} e={p.be} back />
        <rect x={-14} y={-200} width={28} height={36} rx={8} fill={SKIN_BACK} />
        <path
          d="M -46 8 C -52 -60 -62 -118 -58 -150 Q -44 -178 0 -178 Q 44 -178 58 -150 C 62 -118 52 -60 46 8 Z"
          fill="url(#jerseyGrad)"
        />
        <path d="M -24 -176 L 0 -138 L 24 -176 Z" fill={SKIN_BACK} />
        <path d="M -26 -177 L 0 -136 L 26 -177" stroke={WHITE} strokeWidth={7} fill="none" strokeLinejoin="round" />
        <path d="M -58 -150 Q -38 -124 -50 -92" stroke={WHITE} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M 58 -150 Q 38 -124 50 -92" stroke={WHITE} strokeWidth={7} fill="none" strokeLinecap="round" />
        <text
          x={2}
          y={-102}
          fontSize={27}
          fontWeight={900}
          fontStyle="italic"
          fontFamily="Georgia, 'DejaVu Serif', serif"
          textAnchor="middle"
          fill={WHITE}
          stroke="#5e0716"
          strokeWidth={1.5}
          paintOrder="stroke"
        >
          Chicago
        </text>
        <text
          x={2}
          y={-34}
          fontSize={68}
          fontWeight={900}
          fontFamily="'DejaVu Sans', Arial, sans-serif"
          textAnchor="middle"
          fill={WHITE}
          stroke="#5e0716"
          strokeWidth={4}
          paintOrder="stroke"
        >
          10
        </text>
        <rect x={-50} y={-10} width={100} height={20} rx={8} fill={WHITE} />
        <rect x={-50} y={-2} width={100} height={4} fill={RED} />
        <Head expression={expression} tilt={p.head} />
        <Arm sx={FSH.x} sy={FSH.y} s={p.fs} e={p.fe} />
      </g>
    </g>
  );
};
