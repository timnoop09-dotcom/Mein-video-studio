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
export const AndreHeadSide: React.FC<{cx: number; cy: number; r: number; look?: number; tilt?: number; smile?: boolean}> = ({cx, cy, r, look = 0, tilt = 0, smile}) => (
  <g transform={`rotate(${tilt} ${cx} ${cy + r})`}>
    {/* neck */}
    <rect x={cx - r * 0.35} y={cy + r * 0.6} width={r * 0.6} height={r * 1.3} fill={C.skin} />
    {/* high-top fade: tall flat-topped block, faded sides */}
    <path d={`M ${cx - r * 0.86} ${cy - r * 0.35} L ${cx - r * 0.78} ${cy - r * 1.55} Q ${cx} ${cy - r * 1.68} ${cx + r * 0.72} ${cy - r * 1.5} L ${cx + r * 0.78} ${cy - r * 0.45} Z`} fill={C.hair} />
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
    {/* warm rim light */}
    <path d={`M ${cx - r * 0.2} ${cy + r * 0.98} Q ${cx + r * 0.9} ${cy + r * 1.0} ${cx + r * 1.08} ${cy + r * 0.45}`} stroke="#ffb36b" strokeWidth={r * 0.05} fill="none" opacity={0.6} />
  </g>
);
