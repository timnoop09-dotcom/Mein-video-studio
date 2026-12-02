import React from 'react';
import {random} from 'remotion';
import {shadeC} from '../lib';

/** Kleines einstöckiges Haus. x = linke Kante, y = Bodenlinie */
export const House: React.FC<{x: number; y: number; w: number; h: number; color: string; roof: string; run?: boolean; boarded?: boolean; seed?: string; lit?: boolean}> = ({
  x, y, w, h, color, roof, run, boarded, seed = 'h', lit,
}) => {
  const win = (wx: number) => (
    <g>
      <rect x={wx} y={y - h * 0.72} width={w * 0.2} height={h * 0.34} fill={lit ? '#e7b765' : '#1d2125'} stroke={shadeC(color, 0.4)} strokeWidth={6} />
      {boarded && (
        <g>
          <rect x={wx - 6} y={y - h * 0.7} width={w * 0.2 + 12} height={14} fill="#6b5a44" transform={`rotate(8 ${wx} ${y - h * 0.6})`} />
          <rect x={wx - 6} y={y - h * 0.55} width={w * 0.2 + 12} height={14} fill="#5d4d39" transform={`rotate(-10 ${wx} ${y - h * 0.5})`} />
        </g>
      )}
      {run && !boarded && <path d={`M ${wx + 6} ${y - h * 0.7} l ${w * 0.08} ${h * 0.12} l -10 ${h * 0.1}`} stroke="#9aa3a8" strokeWidth={2} fill="none" />}
    </g>
  );
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={color} />
      <path d={`M ${x - 18} ${y - h} L ${x + w / 2} ${y - h - h * 0.38} L ${x + w + 18} ${y - h} Z`} fill={roof} />
      {/* Siding-Linien */}
      {Array.from({length: 7}).map((_, i) => (
        <line key={i} x1={x} x2={x + w} y1={y - h + (i + 1) * (h / 8)} y2={y - h + (i + 1) * (h / 8)} stroke={shadeC(color, 0.12)} strokeWidth={2} />
      ))}
      {win(x + w * 0.1)}
      {win(x + w * 0.7)}
      <rect x={x + w * 0.42} y={y - h * 0.68} width={w * 0.16} height={h * 0.68} fill={shadeC(color, 0.45)} />
      {run && Array.from({length: 6}).map((_, i) => (
        <path key={i} d={`M ${x + random(seed + i) * w} ${y - h + random(seed + 'y' + i) * h} l ${8 + random(seed + 'a' + i) * 20} ${10 + random(seed + 'b' + i) * 25} l ${-6} ${12}`} stroke={shadeC(color, 0.35)} strokeWidth={2} fill="none" />
      ))}
      <rect x={x - 10} y={y - 8} width={w + 20} height={8} fill={shadeC(color, 0.5)} />
    </g>
  );
};

/** Maschendrahtzaun */
export const Fence: React.FC<{x1: number; x2: number; y: number; h: number; color?: string}> = ({x1, x2, y, h, color = '#8c9296'}) => {
  const id = `fence${x1}${y}`;
  return (
    <g>
      <defs>
        <pattern id={id} width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M 0 0 L 0 22 M 0 0 L 22 0" stroke={color} strokeWidth={2} />
        </pattern>
      </defs>
      <rect x={x1} y={y - h} width={x2 - x1} height={h} fill={`url(#${id})`} opacity={0.75} />
      <line x1={x1} x2={x2} y1={y - h} y2={y - h} stroke={color} strokeWidth={6} />
      {Array.from({length: Math.ceil((x2 - x1) / 180) + 1}).map((_, i) => (
        <rect key={i} x={x1 + i * 180 - 4} y={y - h - 6} width={8} height={h + 6} fill={color} />
      ))}
    </g>
  );
};

export const Palm: React.FC<{x: number; y: number; h: number; color?: string; sway?: number}> = ({x, y, h, color = '#2c2a22', sway = 0}) => {
  const tx = x + h * 0.08 + sway;
  const ty = y - h;
  return (
    <g>
      <path d={`M ${x - 9} ${y} Q ${x + h * 0.05} ${y - h * 0.5} ${tx - 4} ${ty} L ${tx + 4} ${ty} Q ${x + h * 0.07} ${y - h * 0.5} ${x + 9} ${y} Z`} fill={color} />
      {Array.from({length: 9}).map((_, i) => {
        const a = (i / 9) * Math.PI * 2;
        const len = h * 0.2;
        const ex = tx + Math.cos(a) * len;
        const ey = ty + Math.sin(a) * len * 0.5 + len * 0.35;
        return <path key={i} d={`M ${tx} ${ty} Q ${tx + Math.cos(a) * len * 0.6} ${ty - len * 0.25} ${ex} ${ey}`} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Boxiges 70er/80er-Auto (Seitenansicht). x = linkes Ende, y = Boden */
export const Car: React.FC<{x: number; y: number; w: number; color: string; dark?: boolean}> = ({x, y, w, color}) => {
  const h = w * 0.27;
  return (
    <g>
      <path d={`M ${x} ${y - h * 0.3} L ${x} ${y - h * 0.62} L ${x + w * 0.22} ${y - h * 0.66} L ${x + w * 0.32} ${y - h} L ${x + w * 0.7} ${y - h} L ${x + w * 0.8} ${y - h * 0.66} L ${x + w} ${y - h * 0.6} L ${x + w} ${y - h * 0.3} Z`} fill={color} />
      <path d={`M ${x + w * 0.34} ${y - h * 0.93} L ${x + w * 0.5} ${y - h * 0.93} L ${x + w * 0.5} ${y - h * 0.68} L ${x + w * 0.27} ${y - h * 0.68} Z`} fill="#20262c" />
      <path d={`M ${x + w * 0.53} ${y - h * 0.93} L ${x + w * 0.68} ${y - h * 0.93} L ${x + w * 0.76} ${y - h * 0.68} L ${x + w * 0.53} ${y - h * 0.68} Z`} fill="#20262c" />
      <rect x={x - 4} y={y - h * 0.36} width={w + 8} height={h * 0.08} fill="#b9b6ae" />
      <circle cx={x + w * 0.2} cy={y - h * 0.22} r={h * 0.22} fill="#111" />
      <circle cx={x + w * 0.8} cy={y - h * 0.22} r={h * 0.22} fill="#111" />
      <circle cx={x + w * 0.2} cy={y - h * 0.22} r={h * 0.1} fill="#777" />
      <circle cx={x + w * 0.8} cy={y - h * 0.22} r={h * 0.1} fill="#777" />
    </g>
  );
};

/** Einfache Silhouette (Passanten im Hintergrund) */
export const Silhouette: React.FC<{x: number; y: number; h: number; color?: string; hunch?: number}> = ({x, y, h, color = '#14161a', hunch = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${h / 400})`}>
    <g transform={`rotate(${hunch})`}>
      <circle cx={0} cy={-360} r={28} fill={color} />
      <path d="M -30 -330 Q 0 -340 30 -330 L 34 -170 L -34 -170 Z" fill={color} />
    </g>
    <rect x={-30} y={-175} width={24} height={175} fill={color} />
    <rect x={6} y={-175} width={24} height={175} fill={color} />
  </g>
);

/** Papiertüte mit Flasche */
export const BagBottle = () => (
  <g transform="translate(-14 -40)">
    <rect x={6} y={-30} width={12} height={34} fill="#3b5a3a" />
    <path d="M 0 0 L 24 0 L 28 70 L -4 70 Z" fill="#a2774a" />
    <path d="M 0 0 l 4 10 l 4 -8 l 4 8 l 4 -8 l 4 8 l 4 -10" stroke="#7a5835" strokeWidth={2} fill="none" />
  </g>
);

export const Briefcase: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s}) translate(-50 0)`}>
    <path d="M 36 0 q 0 -16 14 -16 q 14 0 14 16" stroke="#111" strokeWidth={6} fill="none" />
    <rect x={0} y={0} width={100} height={70} rx={6} fill="#141110" />
    <rect x={0} y={28} width={100} height={4} fill="#2a2522" />
    <rect x={20} y={22} width={10} height={14} fill="#b89a52" />
    <rect x={70} y={22} width={10} height={14} fill="#b89a52" />
  </g>
);

export const Bill: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-20} y={-10} width={40} height={20} fill="#9bb38a" stroke="#56704a" strokeWidth={2} />
    <ellipse cx={0} cy={0} rx={6} ry={7} fill="#56704a" />
  </g>
);
