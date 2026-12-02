import React from 'react';
import {C} from '../theme';

type P = {x: number; y: number};
/** Two-bone IK: returns the joint position. dir=+1 bends one way, -1 the other. */
export const ik = (a: P, b: P, l1: number, l2: number, dir: 1 | -1): P => {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5);
  const base = Math.atan2(dy, dx);
  const cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const ang = base - dir * Math.acos(Math.max(-1, Math.min(1, cos)));
  return {x: a.x + l1 * Math.cos(ang), y: a.y + l1 * Math.sin(ang)};
};

/**
 * Andre's head in side profile, facing right. (cx, cy) = skull centre, r = radius.
 * High-top fade, round face, calm eye, mouth closed.
 * look: pupil offset (-1 = glance back, 0 = forward).
 */
export const AndreHeadSide: React.FC<{cx: number; cy: number; r: number; look?: number; tilt?: number; smile?: boolean; cap?: string}> = ({cx, cy, r, look = 0, tilt = 0, smile, cap}) => (
  <g transform={`rotate(${tilt} ${cx} ${cy + r})`}>
    {/* neck */}
    <rect x={cx - r * 0.35} y={cy + r * 0.6} width={r * 0.6} height={r * 1.3} fill={C.skin} />
    {/* high-top fade: tall flat-topped block, faded sides */}
    {!cap && <path d={`M ${cx - r * 0.86} ${cy - r * 0.35} L ${cx - r * 0.78} ${cy - r * 1.55} Q ${cx} ${cy - r * 1.68} ${cx + r * 0.72} ${cy - r * 1.5} L ${cx + r * 0.78} ${cy - r * 0.45} Z`} fill={C.hair} />}
    {/* skull + round face */}
    <circle cx={cx} cy={cy} r={r} fill={C.skin} />
    <ellipse cx={cx + r * 0.25} cy={cy + r * 0.3} rx={r * 0.85} ry={r * 0.72} fill={C.skin} />
    {/* faded side */}
    <path d={`M ${cx - r * 0.95} ${cy - r * 0.1} Q ${cx - r * 0.9} ${cy - r * 0.95} ${cx + r * 0.75} ${cy - r * 0.62} L ${cx + r * 0.8} ${cy - r * 0.45} Q ${cx - r * 0.1} ${cy - r * 0.6} ${cx - r * 0.6} ${cy + r * 0.25} Z`} fill={C.hair} opacity={0.55} />
    <defs>
      <radialGradient id={`hs${Math.round(cx)}${Math.round(cy)}`} cx="0.68" cy="0.32" r="0.85">
        <stop offset="0" stopColor="#ffd2a0" stopOpacity={0.32} />
        <stop offset="0.45" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={0.45} />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r} fill={`url(#hs${Math.round(cx)}${Math.round(cy)})`} />
    <ellipse cx={cx + r * 0.25} cy={cy + r * 0.3} rx={r * 0.85} ry={r * 0.72} fill={`url(#hs${Math.round(cx)}${Math.round(cy)})`} opacity={0.7} />
    {/* ear */}
    <ellipse cx={cx - r * 0.12} cy={cy + r * 0.12} rx={r * 0.14} ry={r * 0.2} fill={C.skinLight} />
    {/* nose */}
    <path d={`M ${cx + r * 0.95} ${cy + r * 0.05} Q ${cx + r * 1.22} ${cy + r * 0.3} ${cx + r * 1.02} ${cy + r * 0.4}`} fill={C.skin} stroke={C.skin} strokeWidth={r * 0.06} />
    {/* eye + brow */}
    <ellipse cx={cx + r * 0.68} cy={cy - r * 0.02} rx={r * 0.13} ry={r * 0.09} fill="#f3e6d0" />
    <circle cx={cx + r * 0.72 + look * r * 0.08} cy={cy - r * 0.02} r={r * 0.065} fill="#1a0e0a" />
    <path d={`M ${cx + r * 0.5} ${cy - r * 0.2} Q ${cx + r * 0.7} ${cy - r * 0.28} ${cx + r * 0.88} ${cy - r * 0.18}`} stroke={C.hair} strokeWidth={r * 0.07} fill="none" strokeLinecap="round" />
    {/* closed mouth */}
    <path d={smile
      ? `M ${cx + r * 0.72} ${cy + r * 0.6} Q ${cx + r * 0.85} ${cy + r * 0.66} ${cx + r * 0.98} ${cy + r * 0.55}`
      : `M ${cx + r * 0.74} ${cy + r * 0.62} L ${cx + r * 0.98} ${cy + r * 0.6}`}
      stroke="#2a150e" strokeWidth={r * 0.05} fill="none" strokeLinecap="round" />
    {cap && (
      <g>
        <path d={`M ${cx - r * 1.02} ${cy - r * 0.1} Q ${cx - r * 1.0} ${cy - r * 1.12} ${cx + r * 0.1} ${cy - r * 1.08} Q ${cx + r * 0.85} ${cy - r * 0.95} ${cx + r * 0.9} ${cy - r * 0.35} Z`} fill={cap} />
        <path d={`M ${cx - r * 0.95} ${cy - r * 0.25} L ${cx - r * 1.5} ${cy - r * 0.05} L ${cx - r * 1.45} ${cy + r * 0.08} L ${cx - r * 0.9} ${cy - r * 0.05} Z`} fill={cap} />
      </g>
    )}
    {/* warm rim light */}
    <path d={`M ${cx - r * 0.2} ${cy + r * 0.98} Q ${cx + r * 0.9} ${cy + r * 1.0} ${cx + r * 1.08} ${cy + r * 0.45}`} stroke="#ffb36b" strokeWidth={r * 0.05} fill="none" opacity={0.6} />
  </g>
);

/** Andre front view (head + shoulders). (cx, cy) = face centre, r = face radius. */
export const AndreFront: React.FC<{cx: number; cy: number; r: number; smile?: number; eyesDown?: boolean; wide?: number; look?: number; sweat?: number; jacket?: string; jacketDark?: string; cap?: string}> = ({cx, cy, r, smile = 0, eyesDown, wide = 0, look = 0, sweat = 0, jacket = C.tan, jacketDark = C.tanDark, cap}) => {
  const k = r / 100;
  const ey = eyesDown ? 4 * k : 0;
  return (
    <g>
      <path d={`M ${cx - 240 * k} ${cy + 580 * k} Q ${cx - 250 * k} ${cy + 190 * k} ${cx} ${cy + 170 * k} Q ${cx + 250 * k} ${cy + 190 * k} ${cx + 240 * k} ${cy + 580 * k} Z`} fill={jacket} />
      <path d={`M ${cx - 70 * k} ${cy + 180 * k} L ${cx} ${cy + 280 * k} L ${cx + 70 * k} ${cy + 180 * k}`} stroke={jacketDark} strokeWidth={20 * k} fill="none" strokeLinejoin="round" />
      <rect x={cx - 35 * k} y={cy + 80 * k} width={70 * k} height={110 * k} fill={C.skin} />
      {!cap && <path d={`M ${cx - 85 * k} ${cy - 40 * k} L ${cx - 78 * k} ${cy - 185 * k} Q ${cx} ${cy - 205 * k} ${cx + 78 * k} ${cy - 185 * k} L ${cx + 85 * k} ${cy - 40 * k} Z`} fill={C.hair} />}
      <ellipse cx={cx} cy={cy} rx={98 * k} ry={108 * k} fill={C.skin} />
      <ellipse cx={cx + 25 * k} cy={cy - 30 * k} rx={60 * k} ry={50 * k} fill="#ffd2a0" opacity={0.12} />
      <path d={`M ${cx - 94 * k} ${cy - 20 * k} Q ${cx - 90 * k} ${cy - 120 * k} ${cx} ${cy - 125 * k} Q ${cx + 90 * k} ${cy - 120 * k} ${cx + 94 * k} ${cy - 20 * k} L ${cx + 80 * k} ${cy - 40 * k} Q ${cx} ${cy - 90 * k} ${cx - 80 * k} ${cy - 40 * k} Z`} fill={C.hair} opacity={0.8} />
      {cap && <path d={`M ${cx - 104 * k} ${cy - 30 * k} Q ${cx - 108 * k} ${cy - 140 * k} ${cx} ${cy - 142 * k} Q ${cx + 108 * k} ${cy - 140 * k} ${cx + 104 * k} ${cy - 30 * k} Q ${cx} ${cy - 62 * k} ${cx - 104 * k} ${cy - 30 * k} Z`} fill={cap} />}
      {cap && <rect x={cx - 22 * k} y={cy - 96 * k} width={44 * k} height={22 * k} rx={8 * k} fill="#00000055" />}
      <ellipse cx={cx - 100 * k} cy={cy + 10 * k} rx={16 * k} ry={26 * k} fill={C.skinLight} />
      <ellipse cx={cx + 100 * k} cy={cy + 10 * k} rx={16 * k} ry={26 * k} fill={C.skinLight} />
      <ellipse cx={cx - 35 * k} cy={cy + 5 * k} rx={15 * k} ry={(8 + 6 * wide) * k} fill="#f3e6d0" />
      <ellipse cx={cx + 35 * k} cy={cy + 5 * k} rx={15 * k} ry={(8 + 6 * wide) * k} fill="#f3e6d0" />
      <circle cx={cx - 35 * k + look * 7 * k} cy={cy + 6 * k + ey} r={(6.5 - 1.5 * wide) * k} fill="#1a0e0a" />
      <circle cx={cx + 35 * k + look * 7 * k} cy={cy + 6 * k + ey} r={(6.5 - 1.5 * wide) * k} fill="#1a0e0a" />
      {sweat > 0 && <path d={`M ${cx + 75 * k} ${cy - 40 * k + sweat * 60 * k} q ${-9 * k} ${16 * k} 0 ${22 * k} q ${9 * k} ${-6 * k} 0 ${-22 * k} Z`} fill="#cfe8ff" opacity={0.85} />}
      <path d={`M ${cx - 55 * k} ${cy - 20 * k} Q ${cx - 35 * k} ${cy - 28 * k} ${cx - 17 * k} ${cy - 20 * k} M ${cx + 17 * k} ${cy - 20 * k} Q ${cx + 35 * k} ${cy - 28 * k} ${cx + 55 * k} ${cy - 20 * k}`} stroke={C.hair} strokeWidth={6 * k} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 8 * k} ${cy + 25 * k} Q ${cx} ${cy + 45 * k} ${cx + 8 * k} ${cy + 25 * k}`} stroke="#3e2216" strokeWidth={5 * k} fill="none" />
      <path d={`M ${cx - 32 * k} ${cy + 65 * k} Q ${cx} ${cy + (68 + 20 * smile) * k} ${cx + 32 * k} ${cy + 65 * k}`} stroke="#2a150e" strokeWidth={6 * k} fill="none" strokeLinecap="round" />
    </g>
  );
};
