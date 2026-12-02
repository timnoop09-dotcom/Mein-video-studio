import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, bg, fg } from "../theme";

const PALETTE = ["#F3E6CC", "#F5A524", "#A855F7", "#EC4899", "#22D3EE"];

/** A single moth, flapping. Origin at its body centre, size ≈ 40*scale. */
export const Moth: React.FC<{ x: number; y: number; scale?: number; rot?: number; color?: string; phase?: number; rest?: boolean }> = ({
  x, y, scale = 1, rot = 0, color = "#F3E6CC", phase = 0, rest,
}) => {
  const f = useCurrentFrame();
  const flap = rest ? 0.85 + 0.15 * Math.sin(f * 0.15 + phase) : 0.25 + 0.75 * Math.abs(Math.cos(f * 0.9 + phase));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <g transform={`scale(${flap} 1)`}>
        <path d="M 0 -4 C -14 -24 -34 -22 -30 -6 C -34 6 -18 10 0 2 Z" fill={color} stroke={bg(0.6)} strokeWidth={1.5} />
        <path d="M 0 -4 C 14 -24 34 -22 30 -6 C 34 6 18 10 0 2 Z" fill={color} stroke={bg(0.6)} strokeWidth={1.5} />
        <path d="M 0 2 C -12 8 -20 20 -10 22 C -4 20 -2 12 0 6 Z" fill={color} opacity={0.85} />
        <path d="M 0 2 C 12 8 20 20 10 22 C 4 20 2 12 0 6 Z" fill={color} opacity={0.85} />
        <circle cx={-18} cy={-10} r={3} fill={C.bg} opacity={0.6} />
        <circle cx={18} cy={-10} r={3} fill={C.bg} opacity={0.6} />
      </g>
      <ellipse cx={0} cy={4} rx={3.5} ry={12} fill={bg(0.85)} />
      <path d="M -1 -6 q -6 -10 -12 -12 M 1 -6 q 6 -10 12 -12" stroke={fg(0.6)} strokeWidth={1.2} fill="none" />
    </g>
  );
};

/** A swarm spiralling around a light source. */
export const Swarm: React.FC<{ cx: number; cy: number; r?: number; n?: number; seed?: string; scale?: number; colorful?: boolean }> = ({
  cx, cy, r = 160, n = 18, seed = "s", scale = 0.7, colorful = true,
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const a0 = random(`${seed}a${i}`) * Math.PI * 2;
        const sp = 0.02 + random(`${seed}s${i}`) * 0.05;
        const rr = r * (0.35 + random(`${seed}r${i}`) * 0.75);
        const a = a0 + f * sp * (i % 2 ? 1 : -1);
        const x = cx + Math.cos(a) * rr + Math.sin(f * 0.13 + i) * 12;
        const y = cy + Math.sin(a) * rr * 0.6 + Math.cos(f * 0.17 + i) * 10;
        const col = colorful ? PALETTE[i % PALETTE.length] : "#F3E6CC";
        return <Moth key={i} x={x} y={y} scale={scale * (0.6 + random(`${seed}z${i}`) * 0.6)} rot={(a * 180) / Math.PI + 90} color={col} phase={i} />;
      })}
    </g>
  );
};

/** Moths settled on a pane (x0..x1, y0..y1); `count` of them visible, landing one after another. */
export const MothsOnGlass: React.FC<{ x0: number; y0: number; x1: number; y1: number; count: number; total?: number; seed?: string }> = ({
  x0, y0, x1, y1, count, total = 90, seed = "g",
}) => (
  <g>
    {Array.from({ length: Math.min(total, Math.floor(count)) }).map((_, i) => {
      const x = x0 + random(`${seed}x${i}`) * (x1 - x0);
      const y = y0 + random(`${seed}y${i}`) * (y1 - y0);
      return <Moth key={i} x={x} y={y} scale={0.7 + random(`${seed}k${i}`) * 0.7} rot={random(`${seed}r${i}`) * 360} color={PALETTE[i % PALETTE.length]} phase={i} rest />;
    })}
  </g>
);
