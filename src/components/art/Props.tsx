import React from "react";
import { useCurrentFrame } from "remotion";
import { PAL, mixHex } from "../../theme";

type P = { x: number; y: number; s?: number; t?: number; color?: string };

/** Kraft-paper coffee cup with white lid; optional rising steam (eerie: still warm). */
export const CoffeeCup: React.FC<P & { steam?: boolean; tipped?: boolean }> = ({ x, y, s = 1, steam, tipped }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) ${tipped ? "rotate(88)" : ""}`}>
      <path d="M-9,0 L-11,-26 L11,-26 L9,0 Z" fill="#B98A5A" />
      <rect x={-10.4} y={-18} width={20.8} height={8} fill="#6B4A2B" />
      <rect x={-12.5} y={-31} width={25} height={6} rx={2} fill="#EDE6DA" />
      {tipped && <path d="M14,-2 Q40,6 70,2 Q50,10 14,6 Z" fill="#4A2E1C" opacity={0.85} />}
      {steam && !tipped && [0, 1, 2].map((i) => {
        const ph = (frame / 40 + i / 3) % 1;
        return <path key={i} d={`M${-4 + i * 4},${-34 - ph * 30} q4,-6 0,-12 q-4,-6 0,-12`} stroke={`rgba(240,240,240,${0.5 * (1 - ph)})`} strokeWidth={1.6} fill="none" />;
      })}
    </g>
  );
};

export const Handbag: React.FC<P> = ({ x, y, s = 1, color = "#8C2F39" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-14,-24 Q0,-44 14,-24" stroke={mixHex(color, "#000000", 0.3)} strokeWidth={3} fill="none" />
    <path d="M-20,0 L-16,-26 L16,-26 L20,0 Z" fill={color} />
    <rect x={-16} y={-21} width={32} height={3} fill={mixHex(color, "#000000", 0.3)} />
    <circle cx={0} cy={-15} r={2} fill={PAL.yellow} />
  </g>
);

export const Backpack: React.FC<P> = ({ x, y, s = 1, color = "#3E6B4A" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-22} y={-26} width={44} height={26} rx={9} fill={color} />
    <rect x={-14} y={-14} width={28} height={12} rx={4} fill={mixHex(color, "#FFFFFF", 0.15)} />
    <path d="M-10,-26 Q0,-36 10,-26" stroke={mixHex(color, "#000000", 0.3)} strokeWidth={3} fill="none" />
  </g>
);

export const Briefcase: React.FC<P> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-20} y={-24} width={40} height={24} rx={2} fill="#5A3E2A" />
    <rect x={-7} y={-29} width={14} height={6} rx={2} fill="none" stroke="#2E2018" strokeWidth={2.5} />
    <rect x={-3} y={-15} width={6} height={4} fill={PAL.yellow} />
  </g>
);

/** Phone lying face-up, screen still on (cool blue glow). */
export const DroppedPhone: React.FC<P & { glow?: number }> = ({ x, y, s = 1, glow = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-2} rx={30} ry={8} fill={`rgba(143,208,255,${0.28 * glow})`} />
    <path d="M-13,-1 L-9,-6 L13,-6 L9,-1 Z" fill="#111" />
    <path d="M-11,-1.8 L-8,-5.2 L11,-5.2 L8,-1.8 Z" fill={PAL.phone} opacity={0.5 + 0.5 * glow} />
  </g>
);

/** Long camel coat draped over a bench seat edge (seat top at y). */
export const DrapedCoat: React.FC<P> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-60,0 C-40,-8 10,-8 40,-2 L46,6 C50,30 44,62 30,84 L10,84 C14,60 14,30 4,8 C-20,8 -44,10 -60,8 Z" fill="#B08A5A" />
    <path d="M-30,2 C-26,22 -32,40 -40,54 L-28,58 C-18,42 -14,22 -16,4 Z" fill="#9A774B" />
    <path d="M4,8 C14,30 14,60 10,84" stroke="#7A5C38" strokeWidth={2} fill="none" />
    <path d="M30,-4 L44,-10 L48,0 Z" fill="#7A5C38" />
    {[20, 40, 60].map((yy) => <circle key={yy} cx={12} cy={yy} r={2.2} fill="#4A3622" />)}
  </g>
);

/** Flashlight on the floor with its warm beam still lit. */
export const DroppedFlashlight: React.FC<P> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M14,-5 L190,-30 L200,6 Z" fill="rgba(255,214,120,0.2)" />
    <rect x={-16} y={-9} width={30} height={8} rx={2} fill="#2B2F3A" />
    <rect x={12} y={-11} width={6} height={12} rx={1} fill={PAL.amber} />
  </g>
);

export const DroppedCap: React.FC<P> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-14,0 Q-12,-14 2,-14 Q14,-14 14,-2 L26,0 Z" fill="#1F2E55" />
    <rect x={-4} y={-10} width={6} height={4} fill={PAL.yellow} />
  </g>
);

export const FlatNewspaper: React.FC<P> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34,0 L-26,-10 L34,-10 L28,0 Z" fill={PAL.cream} />
    <line x1={-22} x2={24} y1={-6} y2={-6} stroke="#8A8172" strokeWidth={1.5} />
  </g>
);

/** Side-view wooden bench. y = floor. */
export const Bench: React.FC<{ x: number; y: number; w: number; seat: number; t?: number }> = ({ x, y, w, seat }) => (
  <g>
    <rect x={x} y={y - seat} width={w} height={seat * 0.12} rx={3} fill={PAL.wood} />
    <rect x={x + 6} y={y - seat * 1.9} width={w - 12} height={seat * 0.1} rx={3} fill="#7A4E32" />
    <rect x={x + 6} y={y - seat * 1.55} width={w - 12} height={seat * 0.1} rx={3} fill="#7A4E32" />
    {[x + 18, x + w - 26].map((lx) => <rect key={lx} x={lx} y={y - seat * 1.9} width={8} height={seat * 1.9} fill="#2B2F3A" />)}
  </g>
);

/** Warm ceiling tube with an amber light cone. */
export const Lamp: React.FC<{ x: number; y: number; w: number; on: number; drop?: number; color?: string }> = ({ x, y, w, on, drop = 600, color = PAL.amber }) => {
  const id = `lc${Math.round(x)}${Math.round(y)}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.22 * on} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`M${x - w / 2},${y} L${x + w / 2},${y} L${x + w * 0.8},${y + drop} L${x - w * 0.8},${y + drop} Z`} fill={`url(#${id})`} />
      <rect x={x - w / 2 - 6} y={y - 10} width={w + 12} height={12} rx={3} fill="#2A2E36" />
      <rect x={x - w / 2} y={y} width={w} height={8} rx={4} fill={mixHex("#3A3E48", "#FFF4D6", on)} />
    </g>
  );
};
