import React from 'react';
import {tone} from './color';

// Fridge contents. Origin = bottom centre of each item. `k` = how much fridge light hits it.
type P = {x?: number; y?: number; s?: number; k?: number; r?: number};
const T: React.FC<P & {children: React.ReactNode}> = ({x = 0, y = 0, s = 1, r = 0, children}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>{children}</g>
);

export const Milk: React.FC<P> = (p) => {
  const k = p.k ?? 1;
  return (
    <T {...p}>
      <path d="M-60,0 L-60,-200 L60,-200 L60,0 Z" fill={tone('#F4F4F0', k)} />
      <path d="M20,0 L20,-200 L60,-200 L60,0 Z" fill={tone('#D9DDE2', k)} />
      <path d="M-60,-200 L-40,-250 L40,-250 L60,-200 Z" fill={tone('#E6E8EA', k)} />
      <rect x={-46} y={-262} width={92} height={14} rx={3} fill={tone('#DADDE0', k)} />
      <rect x={-60} y={-150} width={80} height={70} fill={tone('#3B7FD9', k)} />
      <path d="M-40,-110 C-30,-130 -10,-130 0,-110 C-10,-96 -30,-96 -40,-110 Z" fill={tone('#FFFFFF', k)} />
      <rect x={20} y={-150} width={40} height={70} fill={tone('#2C63AE', k)} />
      <rect x={-50} y={-188} width={60} height={12} rx={4} fill={tone('#3B7FD9', k)} opacity={0.6} />
    </T>
  );
};

export const Container: React.FC<P> = (p) => {
  const k = p.k ?? 1;
  return (
    <T {...p}>
      <rect x={-110} y={-96} width={220} height={96} rx={16} fill={tone('#DCE7EC', k)} opacity={0.85} />
      <path d="M-96,-60 C-60,-80 -20,-50 20,-70 C50,-84 80,-60 96,-66 L96,-14 L-96,-14 Z" fill={tone('#B8935A', k)} opacity={0.9} />
      <rect x={-120} y={-120} width={240} height={32} rx={12} fill={tone('#4C9BD6', k)} />
      <rect x={-104} y={-116} width={120} height={8} rx={4} fill="rgba(255,255,255,0.35)" />
    </T>
  );
};

export const Mustard: React.FC<P> = (p) => {
  const k = p.k ?? 1;
  return (
    <T {...p}>
      <path d="M-44,0 L-48,-150 C-48,-180 -30,-196 0,-196 C30,-196 48,-180 48,-150 L44,0 Z" fill={tone('#F2C230', k)} />
      <path d="M14,-10 L18,-170 C30,-160 36,-150 36,-140 L32,-10 Z" fill="rgba(255,255,255,0.25)" />
      <rect x={-20} y={-236} width={40} height={44} rx={8} fill={tone('#E04A3A', k)} />
      <path d="M-6,-236 L0,-262 L6,-236 Z" fill={tone('#E04A3A', k)} />
      <rect x={-34} y={-120} width={68} height={50} rx={8} fill={tone('#FFFFFF', k)} opacity={0.85} />
    </T>
  );
};

export const Egg: React.FC<P> = (p) => {
  const k = p.k ?? 1;
  return (
    <T {...p}>
      <path d="M-70,0 L-80,-36 L80,-36 L70,0 Z" fill={tone('#C7B9A1', k)} />
      <path d="M-34,-30 C-36,-74 -18,-104 0,-104 C18,-104 36,-74 34,-30 C30,-16 -30,-16 -34,-30 Z" fill={tone('#F8EEDC', k)} />
      <ellipse cx={-12} cy={-72} rx={8} ry={14} fill="rgba(255,255,255,0.6)" />
      <circle cx={-48} cy={-40} r={18} fill={tone('#B3A58C', k)} />
      <circle cx={48} cy={-40} r={18} fill={tone('#B3A58C', k)} />
    </T>
  );
};

export const Jar: React.FC<P> = (p) => {
  const k = p.k ?? 1;
  return (
    <T {...p}>
      <rect x={-62} y={-170} width={124} height={170} rx={22} fill={tone('#9FD08A', k)} opacity={0.55} />
      <rect x={-40} y={-150} width={22} height={120} rx={11} fill={tone('#5F8C3A', k)} />
      <rect x={-8} y={-140} width={24} height={110} rx={12} fill={tone('#6E9C45', k)} transform="rotate(8)" />
      <rect x={22} y={-150} width={20} height={118} rx={10} fill={tone('#5F8C3A', k)} />
      <rect x={-66} y={-196} width={132} height={34} rx={8} fill={tone('#D8D2C4', k)} />
      <rect x={-50} y={-150} width={14} height={120} rx={7} fill="rgba(255,255,255,0.35)" />
    </T>
  );
};

export const Lemon: React.FC<P> = (p) => {
  const k = p.k ?? 1;
  return (
    <T {...p}>
      <path d="M-54,0 C-60,-50 -30,-74 0,-74 C30,-74 60,-50 54,0 Z" fill={tone('#F5D547', k)} />
      <path d="M-44,0 C-48,-40 -24,-60 0,-60 C24,-60 48,-40 44,0 Z" fill={tone('#FFF1A6', k)} />
      <path d="M0,0 L0,-56 M0,0 L-34,-40 M0,0 L34,-40" stroke={tone('#F5D547', k)} strokeWidth={5} />
    </T>
  );
};

export const Ketchup: React.FC<P> = (p) => {
  const k = p.k ?? 1;
  return (
    <T {...p}>
      <path d="M-40,0 L-46,-150 C-46,-176 -26,-188 0,-188 C26,-188 46,-176 46,-150 L40,0 Z" fill={tone('#D3322B', k)} />
      <path d="M14,-12 L18,-160 C30,-150 34,-140 34,-130 L30,-12 Z" fill="rgba(255,255,255,0.22)" />
      <rect x={-22} y={-222} width={44} height={38} rx={8} fill={tone('#F1EDE4', k)} />
      <rect x={-30} y={-110} width={60} height={46} rx={8} fill={tone('#F1EDE4', k)} opacity={0.85} />
    </T>
  );
};
