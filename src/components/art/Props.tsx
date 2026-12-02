import React from "react";
import { useCurrentFrame } from "remotion";
import { tone } from "./tone";
import { C, fgA } from "../../theme";

type P = { x: number; y: number; s?: number; t?: number };

/** Paper coffee cup with lid; optional rising steam (eerie: still warm). */
export const CoffeeCup: React.FC<P & { steam?: boolean; tipped?: boolean }> = ({ x, y, s = 1, t = 0.7, steam, tipped }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) ${tipped ? "rotate(88)" : ""}`}>
      <path d="M-9,0 L-11,-26 L11,-26 L9,0 Z" fill={tone(t)} />
      <rect x={-10.4} y={-18} width={20.8} height={8} fill={tone(t - 0.35)} />
      <rect x={-12.5} y={-31} width={25} height={6} rx={2} fill={tone(t + 0.1)} />
      {steam && !tipped && [0, 1, 2].map((i) => {
        const ph = (frame / 40 + i / 3) % 1;
        return <path key={i} d={`M${-4 + i * 4},${-34 - ph * 30} q4,-6 0,-12 q-4,-6 0,-12`} stroke={fgA(0.35 * (1 - ph))} strokeWidth={1.6} fill="none" />;
      })}
    </g>
  );
};

export const Handbag: React.FC<P> = ({ x, y, s = 1, t = 0.3 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-14,-24 Q0,-44 14,-24" stroke={tone(t + 0.15)} strokeWidth={3} fill="none" />
    <path d="M-20,0 L-16,-26 L16,-26 L20,0 Z" fill={tone(t)} />
    <rect x={-16} y={-21} width={32} height={3} fill={tone(t + 0.15)} />
  </g>
);

export const Backpack: React.FC<P> = ({ x, y, s = 1, t = 0.26 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-22} y={-26} width={44} height={26} rx={9} fill={tone(t)} />
    <rect x={-14} y={-14} width={28} height={12} rx={4} fill={tone(t + 0.1)} />
    <path d="M-10,-26 Q0,-36 10,-26" stroke={tone(t + 0.12)} strokeWidth={3} fill="none" />
  </g>
);

export const Briefcase: React.FC<P> = ({ x, y, s = 1, t = 0.28 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-20} y={-24} width={40} height={24} rx={2} fill={tone(t)} />
    <rect x={-7} y={-29} width={14} height={6} rx={2} fill="none" stroke={tone(t + 0.15)} strokeWidth={2.5} />
  </g>
);

/** Phone lying face-up on the floor/seat, screen still on. */
export const DroppedPhone: React.FC<P & { glow?: number }> = ({ x, y, s = 1, glow = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-2} rx={28} ry={7} fill={fgA(0.1 * glow)} />
    <path d="M-12,-1 L-8,-5 L12,-5 L8,-1 Z" fill={C.fg} opacity={0.6 + 0.4 * glow} />
  </g>
);

/** Long coat draped over a bench seat edge (seat top at y). */
export const DrapedCoat: React.FC<P> = ({ x, y, s = 1, t = 0.3 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-60,0 C-40,-8 10,-8 40,-2 L46,6 C50,30 44,62 30,84 L10,84 C14,60 14,30 4,8 C-20,8 -44,10 -60,8 Z" fill={tone(t)} />
    <path d="M-30,2 C-26,22 -32,40 -40,54 L-28,58 C-18,42 -14,22 -16,4 Z" fill={tone(t + 0.07)} />
    <path d="M4,8 C14,30 14,60 10,84" stroke={tone(t + 0.18)} strokeWidth={2} fill="none" />
  </g>
);

/** Flashlight on the floor with its beam still lit. */
export const DroppedFlashlight: React.FC<P> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M14,-5 L190,-30 L200,6 Z" fill={fgA(0.07)} />
    <rect x={-16} y={-9} width={30} height={8} rx={2} fill={tone(0.55)} />
    <rect x={12} y={-11} width={6} height={12} rx={1} fill={tone(0.8)} />
  </g>
);

export const DroppedCap: React.FC<P> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-14,0 Q-12,-14 2,-14 Q14,-14 14,-2 L26,0 Z" fill={tone(0.3)} />
  </g>
);

export const FlatNewspaper: React.FC<P> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34,0 L-26,-10 L34,-10 L28,0 Z" fill={tone(0.72)} />
    <line x1={-22} x2={24} y1={-6} y2={-6} stroke={tone(0.4)} strokeWidth={1.5} />
  </g>
);

/** Side-view bench. y = floor. */
export const Bench: React.FC<{ x: number; y: number; w: number; seat: number; t?: number }> = ({ x, y, w, seat, t = 0.2 }) => (
  <g>
    <rect x={x} y={y - seat} width={w} height={seat * 0.12} rx={3} fill={tone(t + 0.08)} />
    <rect x={x + 6} y={y - seat * 1.9} width={w - 12} height={seat * 0.1} rx={3} fill={tone(t)} />
    <rect x={x + 6} y={y - seat * 1.55} width={w - 12} height={seat * 0.1} rx={3} fill={tone(t)} />
    {[x + 18, x + w - 26].map((lx) => <rect key={lx} x={lx} y={y - seat * 1.9} width={8} height={seat * 1.9} fill={tone(t - 0.04)} />)}
  </g>
);

/** Fluorescent ceiling tube with light cone. */
export const Lamp: React.FC<{ x: number; y: number; w: number; on: number; drop?: number }> = ({ x, y, w, on, drop = 600 }) => (
  <g>
    <path d={`M${x - w / 2},${y} L${x + w / 2},${y} L${x + w * 0.75},${y + drop} L${x - w * 0.75},${y + drop} Z`} fill={fgA(0.022 * on)} />
    <rect x={x - w / 2 - 6} y={y - 10} width={w + 12} height={12} rx={3} fill={tone(0.2)} />
    <rect x={x - w / 2} y={y} width={w} height={8} rx={4} fill={tone(0.25 + 0.7 * on)} />
  </g>
);
