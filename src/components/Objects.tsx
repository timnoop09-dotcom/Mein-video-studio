import React from "react";
import { useCurrentFrame } from "remotion";
import { C, N, amber, bg, cool, fg } from "../theme";

/**
 * Antique tarnished pocket watch with a glass lid. `angle(f)` gives the minute hand angle in degrees
 * so a scene can spin it backward. `squash` < 1 tilts it as if lying on the table.
 */
export const PocketWatch: React.FC<{
  cx: number;
  cy: number;
  r: number;
  minuteAngle: number;
  glow?: number;
  squash?: number;
  chain?: boolean;
}> = ({ cx, cy, r, minuteAngle, glow = 0.5, squash = 0.86, chain = true }) => {
  const f = useCurrentFrame();
  const hourAngle = minuteAngle / 12 + 300;
  const sec = (f * 6) % 360;
  const id = `w${Math.round(cx)}${Math.round(cy)}`;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}case`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor={C.amber} stopOpacity={1} />
          <stop offset="45%" stopColor={C.amber} stopOpacity={0.62} />
          <stop offset="100%" stopColor={C.amber} stopOpacity={0.18} />
        </radialGradient>
        <radialGradient id={`${id}dial`} cx="45%" cy="40%" r="70%">
          <stop offset="0%" stopColor={C.fg} stopOpacity={0.92} />
          <stop offset="100%" stopColor={C.fg} stopOpacity={0.6} />
        </radialGradient>
        <radialGradient id={`${id}glow`}>
          <stop offset="0%" stopColor={C.amber} stopOpacity={0.55} />
          <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* warm halo on the table */}
      <ellipse cx={cx} cy={cy + r * 0.15} rx={r * 2.4} ry={r * 1.5} fill={`url(#${id}glow)`} opacity={glow} />
      <ellipse cx={cx + r * 0.12} cy={cy + r * squash + r * 0.1} rx={r * 1.05} ry={r * 0.22} fill={bg(0.7)} />
      {chain && (
        <path
          d={`M ${cx} ${cy - r * squash - r * 0.32} C ${cx - r * 0.6} ${cy - r * 1.6} ${cx - r * 1.9} ${cy - r * 0.4} ${cx - r * 2.6} ${cy + r * 0.55}`}
          fill="none" stroke={amber(0.75)} strokeWidth={r * 0.06} strokeDasharray={`${r * 0.09} ${r * 0.05}`} strokeLinecap="round"
        />
      )}
      <g transform={`translate(${cx} ${cy}) scale(1 ${squash})`}>
        {/* bow + crown */}
        <circle cx={0} cy={-r * 1.17} r={r * 0.16} fill="none" stroke={amber(0.85)} strokeWidth={r * 0.05} />
        <rect x={-r * 0.1} y={-r * 1.1} width={r * 0.2} height={r * 0.16} rx={r * 0.03} fill={amber(0.8)} />
        {/* case */}
        <circle r={r} fill={`url(#${id}case)`} />
        <circle r={r} fill="none" stroke={amber(0.9)} strokeWidth={r * 0.03} />
        {/* tarnish blotches */}
        {[[-0.55, 0.5, 0.22], [0.62, -0.35, 0.16], [0.3, 0.72, 0.18], [-0.7, -0.2, 0.12]].map(([x, y, s], i) => (
          <ellipse key={i} cx={x * r} cy={y * r} rx={s * r} ry={s * r * 0.6} fill={bg(0.35)} transform={`rotate(${i * 40} ${x * r} ${y * r})`} />
        ))}
        <circle r={r * 0.84} fill={bg(0.75)} />
        <circle r={r * 0.8} fill={`url(#${id}dial)`} />
        {/* ticks */}
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * Math.PI * 2;
          const big = i % 5 === 0;
          const r0 = r * (big ? 0.62 : 0.7);
          return (
            <line key={i} x1={Math.sin(a) * r0} y1={-Math.cos(a) * r0} x2={Math.sin(a) * r * 0.75} y2={-Math.cos(a) * r * 0.75}
              stroke={C.bg} strokeWidth={big ? r * 0.035 : r * 0.012} />
          );
        })}
        <circle r={r * 0.2} cy={r * 0.38} fill="none" stroke={bg(0.6)} strokeWidth={r * 0.012} />
        <line x1={0} y1={r * 0.38} x2={Math.sin((sec * Math.PI) / 180) * r * 0.17} y2={r * 0.38 - Math.cos((sec * Math.PI) / 180) * r * 0.17}
          stroke={C.bg} strokeWidth={r * 0.012} />
        {/* hands */}
        <g transform={`rotate(${hourAngle})`}>
          <path d={`M ${-r * 0.035} 0 L 0 ${-r * 0.42} L ${r * 0.035} 0 Z`} fill={C.bg} />
        </g>
        <g transform={`rotate(${minuteAngle})`}>
          <path d={`M ${-r * 0.025} ${r * 0.08} L 0 ${-r * 0.64} L ${r * 0.025} ${r * 0.08} Z`} fill={C.bg} />
        </g>
        <circle r={r * 0.05} fill={C.amber} stroke={C.bg} strokeWidth={r * 0.015} />
        {/* glass lid: sheen + reflection arc */}
        <circle r={r * 0.8} fill={fg(0.06)} />
        <path d={`M ${-r * 0.62} ${-r * 0.3} A ${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.2} ${-r * 0.68}`} fill="none" stroke={fg(0.55)}
          strokeWidth={r * 0.05} strokeLinecap="round" />
        <path d={`M ${r * 0.5} ${r * 0.45} A ${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.1} ${r * 0.7}`} fill="none" stroke={fg(0.25)}
          strokeWidth={r * 0.03} strokeLinecap="round" />
      </g>
    </g>
  );
};

/**
 * Flat dark glass mirror standing on a thin base. Its edge glow breathes between the cool
 * (background-hue) light and amber. Children are drawn inside the glass (clipped).
 */
export const GlassMirror: React.FC<{
  cx: number;
  cy: number;
  w: number;
  h: number;
  pulse?: number;
  intensity?: number;
  children?: React.ReactNode;
  base?: boolean;
}> = ({ cx, cy, w, h, pulse, intensity = 1, children, base = true }) => {
  const f = useCurrentFrame();
  const p = pulse ?? 0.5 + 0.5 * Math.sin(f * 0.09);
  const id = `m${Math.round(cx)}${Math.round(cy)}${Math.round(w)}`;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const rr = Math.min(w, h) * 0.06;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor={N.n3} />
          <stop offset="55%" stopColor={N.n1} />
          <stop offset="100%" stopColor={N.n0} />
        </linearGradient>
        <radialGradient id={`${id}halo`}>
          <stop offset="0%" stopColor={N.n6} stopOpacity={0.45} />
          <stop offset="60%" stopColor={N.n5} stopOpacity={0.12} />
          <stop offset="100%" stopColor={N.n5} stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${id}clip`}>
          <rect x={x} y={y} width={w} height={h} rx={rr} />
        </clipPath>
        <filter id={`${id}blur`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={w * 0.04} />
        </filter>
      </defs>
      <ellipse cx={cx} cy={cy} rx={w * 1.25} ry={h * 0.9} fill={`url(#${id}halo)`} opacity={(0.55 + 0.45 * (1 - p)) * intensity} />
      {/* glow rim (blurred) */}
      <rect x={x} y={y} width={w} height={h} rx={rr} fill="none" stroke={N.n6} strokeWidth={w * 0.05} filter={`url(#${id}blur)`}
        opacity={(0.35 + 0.5 * (1 - p)) * intensity} />
      <rect x={x} y={y} width={w} height={h} rx={rr} fill="none" stroke={C.amber} strokeWidth={w * 0.04} filter={`url(#${id}blur)`}
        opacity={0.55 * p * intensity} />
      {base && (
        <>
          <ellipse cx={cx} cy={y + h + h * 0.06} rx={w * 0.62} ry={h * 0.035} fill={bg(0.8)} />
          <rect x={cx - w * 0.3} y={y + h - 4} width={w * 0.6} height={h * 0.05} rx={6} fill={N.n2} stroke={N.n4} strokeWidth={2} />
        </>
      )}
      <rect x={x} y={y} width={w} height={h} rx={rr} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}clip)`}>
        {children}
        {/* diagonal sheen */}
        <path d={`M ${x - w * 0.2} ${y + h * 0.55} L ${x + w * 0.55} ${y - h * 0.1} L ${x + w * 0.75} ${y - h * 0.1} L ${x} ${y + h * 0.72} Z`}
          fill={fg(0.06)} />
      </g>
      <rect x={x} y={y} width={w} height={h} rx={rr} fill="none" stroke={N.n5} strokeWidth={Math.max(2, w * 0.012)} opacity={0.7} />
      <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx={rr} fill="none" stroke={amber(0.6 * p)} strokeWidth={Math.max(1.5, w * 0.006)} />
    </g>
  );
};

/** simple padlock icon (amber) */
export const Padlock: React.FC<{ x: number; y: number; s: number; shut: number; color?: string }> = ({ x, y, s, shut, color = C.amber }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M -32 0 L -32 ${-38 + 0} A 32 32 0 0 1 32 -38 L 32 ${-18 - (1 - shut) * 26}`} fill="none" stroke={color} strokeWidth={12}
      strokeLinecap="round" transform={`translate(0 ${-(1 - shut) * 22})`} />
    <rect x={-48} y={-6} width={96} height={78} rx={12} fill={color} />
    <circle cx={0} cy={26} r={10} fill={C.bg} />
    <rect x={-4} y={28} width={8} height={22} rx={3} fill={C.bg} />
  </g>
);

export const coolGlow = cool;
