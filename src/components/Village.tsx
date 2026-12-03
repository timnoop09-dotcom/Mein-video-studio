import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, amber, bg, dawn, fg, moss, violet } from "../theme";
import { flicker } from "../lib/anim";

/** Episode 6 (Gullet Tree) set pieces: dusk valley, cottages, hill, root tendrils, shadows. */

/** Dusk / dawn sky. warm 0..1 (sunset/sunrise band), night 0..1. */
export const ValleySky: React.FC<{ warm?: number; night?: number }> = ({ warm = 1, night = 0 }) => (
  <g>
    <rect x={-600} y={-300} width={2400} height={2600} fill={violet(0.18 - 0.1 * night)} />
    <rect x={-600} y={-300} width={2400} height={2600} fill="url(#sky)" />
    <ellipse cx={540} cy={1250} rx={1300} ry={420} fill={dawn(0.45 * warm)} filter="url(#blur30)" />
    <ellipse cx={540} cy={1300} rx={900} ry={200} fill={amber(0.35 * warm)} filter="url(#blur30)" />
    {night > 0 &&
      Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={-200 + random(`st${i}`) * 1500} cy={200 + random(`sy${i}`) * 800} r={1.5 + random(`sr${i}`) * 2} fill={fg(0.7 * night)} />)}
  </g>
);

/** Layered hills; the tree hill peaks at (hx, hy). */
export const Hills2: React.FC<{ y: number; hx?: number; hy?: number; tint?: number }> = ({ y, hx = 760, hy, tint = 0 }) => {
  const top = hy ?? y - 260;
  return (
    <g>
      <path d={`M -600 ${y} C -200 ${y - 140} 100 ${y - 80} 300 ${y - 120} C ${hx - 220} ${top + 60} ${hx - 80} ${top} ${hx} ${top} C ${hx + 120} ${top} ${hx + 240} ${top + 80} 1700 ${y - 60} L 1700 ${y + 1000} L -600 ${y + 1000} Z`} fill="#1A1C1A" />
      <path d={`M -600 ${y} C -200 ${y - 140} 100 ${y - 80} 300 ${y - 120} C ${hx - 220} ${top + 60} ${hx - 80} ${top} ${hx} ${top} C ${hx + 120} ${top} ${hx + 240} ${top + 80} 1700 ${y - 60} L 1700 ${y + 1000} L -600 ${y + 1000} Z`} fill={moss(0.08 + 0.08 * tint)} />
      <path d={`M -600 ${y + 140} C -100 ${y + 60} 400 ${y + 120} 800 ${y + 90} C 1100 ${y + 70} 1400 ${y + 120} 1700 ${y + 100} L 1700 ${y + 1000} L -600 ${y + 1000} Z`} fill="#121412" />
    </g>
  );
};

/** Thatched stone cottage. lit 0..1 window glow; lantern 0..1 hanging lantern by the door. */
export const Cottage: React.FC<{ x: number; y: number; scale?: number; lit?: number; lantern?: number; flip?: boolean }> = ({ x, y, scale = 1, lit = 1, lantern = 1, flip = false }) => {
  const f = useCurrentFrame();
  const fl = flicker(f, x);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      {lit > 0 && <ellipse cx={60} cy={-120} rx={200 * fl} ry={150 * fl} fill="url(#halo)" opacity={0.6 * lit} />}
      <g filter="url(#rim)">
        <rect x={-160} y={-220} width={320} height={220} fill="#2A2724" />
        <path d="M -200 -200 C -150 -330 150 -330 200 -200 L 160 -180 L -160 -180 Z" fill="#4A3A22" />
      </g>
      {Array.from({ length: 6 }).map((_, i) => (
        <path key={i} d={`M ${-180 + i * 64} -200 q 10 -50 30 -100`} stroke={bg(0.35)} strokeWidth={5} fill="none" />
      ))}
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={-150 + (i % 5) * 60 + (Math.floor(i / 5) % 2) * 30} y={-160 + Math.floor(i / 5) * 60} width={50} height={8} fill={bg(0.3)} />
      ))}
      <rect x={-120} y={-130} width={60} height={130} fill={bg(1)} stroke={fg(0.3)} strokeWidth={4} />
      <rect x={30} y={-150} width={80} height={70} fill={lit > 0 ? amber(0.25 + 0.55 * lit * fl) : bg(1)} stroke={fg(0.3)} strokeWidth={4} />
      <path d="M 70 -150 L 70 -80 M 30 -115 L 110 -115" stroke={fg(0.3)} strokeWidth={3} />
      {lantern > 0 && <circle cx={-30} cy={-120} r={40 * fl} fill="url(#halo)" opacity={lantern} />}
      <circle cx={-30} cy={-120} r={9} fill={lantern > 0.05 ? amber(0.4 + 0.6 * lantern) : fg(0.15)} />
      <rect x={-50} y={-270} width={30} height={60} fill="#2A2724" />
    </g>
  );
};

/** A crawling root tendril from (x0,y0) toward (x1,y1); grow 0..1. */
export const Tendril: React.FC<{ x0: number; y0: number; x1: number; y1: number; grow: number; w?: number; seed?: string }> = ({ x0, y0, x1, y1, grow, w = 22, seed = "t" }) => {
  const f = useCurrentFrame();
  if (grow <= 0) return null;
  const n = 14;
  const pts: string[] = [];
  for (let i = 0; i <= n * grow; i++) {
    const t = i / n;
    const px = x0 + (x1 - x0) * t + Math.sin(t * 9 + random(seed) * 6 + f * 0.04) * 40 * (1 - t * 0.5);
    const py = y0 + (y1 - y0) * t + Math.cos(t * 7 + random(seed + "y") * 6) * 20;
    pts.push(`${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  return (
    <g>
      <path d={pts.join(" ")} stroke="#2B2018" strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={pts.join(" ")} stroke={fg(0.18)} strokeWidth={3} fill="none" transform="translate(0 -6)" />
    </g>
  );
};

/** Ground shadow cast by a figure (sun behind → shadow stretches toward +x when dir=1). */
export const CastShadow: React.FC<{ x: number; y: number; len?: number; w?: number; dir?: number; opacity?: number }> = ({ x, y, len = 300, w = 50, dir = 1, opacity = 0.6 }) => (
  <path d={`M ${x - w * 0.6} ${y} L ${x + dir * len} ${y + 30} L ${x + dir * len} ${y + 70} L ${x + w * 0.6} ${y + 6} Z`} fill={bg(opacity)} />
);
