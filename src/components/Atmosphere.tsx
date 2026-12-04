import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { bg, fg, amber } from "../theme";

/** deterministic hash -> 0..1 */
export const rnd = (i: number, seed = 0) => {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** falling rain streaks inside a box; `dir` -1 makes it run upward (rewind); `freeze` stops time */
export const Rain: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  count?: number;
  speed?: number;
  dir?: number;
  color?: string;
  len?: number;
  slant?: number;
  freezeAt?: number;
  seed?: number;
  width?: number;
}> = ({ x, y, w, h, count = 90, speed = 38, dir = 1, color = fg(0.28), len = 70, slant = 0.12, freezeAt, seed = 1, width = 2 }) => {
  const f0 = useCurrentFrame();
  const f = freezeAt !== undefined ? Math.min(f0, freezeAt) : f0;
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const sp = speed * (0.7 + rnd(i, seed) * 0.6);
        const py = ((rnd(i, seed + 2) * (h + len) + dir * f * sp) % (h + len) + (h + len)) % (h + len) - len;
        const px = x + rnd(i, seed + 4) * w + py * slant;
        const l = len * (0.6 + rnd(i, seed + 6) * 0.7);
        return (
          <line key={i} x1={px} y1={y + py} x2={px - l * slant} y2={y + py - l * dir}
            stroke={color} strokeWidth={width * (0.6 + rnd(i, seed + 8))} strokeLinecap="round" />
        );
      })}
    </g>
  );
};

/** droplets on glass that sometimes slide down leaving a trail */
export const GlassDrops: React.FC<{ x: number; y: number; w: number; h: number; count?: number; seed?: number; color?: string }> = ({
  x, y, w, h, count = 60, seed = 3, color = fg(0.5),
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const r = 2 + rnd(i, seed) * 6;
        const slides = rnd(i, seed + 1) > 0.65;
        const t0 = rnd(i, seed + 2) * 200;
        const dy = slides ? Math.max(0, f - t0) * (1.5 + rnd(i, seed + 3) * 4) : 0;
        const py = y + ((rnd(i, seed + 4) * h + dy) % h);
        const px = x + rnd(i, seed + 5) * w;
        return (
          <g key={i}>
            {slides && dy > 0 && <line x1={px} y1={py - Math.min(dy, 120)} x2={px} y2={py} stroke={color} strokeOpacity={0.25} strokeWidth={r * 0.6} />}
            <ellipse cx={px} cy={py} rx={r * 0.8} ry={r} fill={bg(0.35)} stroke={color} strokeWidth={1.4} />
            <circle cx={px - r * 0.25} cy={py - r * 0.35} r={r * 0.28} fill={fg(0.8)} />
          </g>
        );
      })}
    </g>
  );
};

/** dust motes drifting slowly in a light cone (triangle apex ax,ay; base y from x0..x1 at by) */
export const Dust: React.FC<{ ax: number; ay: number; x0: number; x1: number; by: number; count?: number; color?: string }> = ({
  ax, ay, x0, x1, by, count = 60, color = amber(0.9),
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const t = rnd(i, 9);
        const yy = ay + (by - ay) * (0.08 + 0.9 * ((t + f * 0.0016 * (0.5 + rnd(i, 3))) % 1));
        const k = (yy - ay) / (by - ay);
        const half = ((x1 - x0) / 2) * k;
        const cx = ax + (x0 + x1 - 2 * ax) / 2 * k;
        const xx = cx + (rnd(i, 4) * 2 - 1) * half * 0.9 + Math.sin(f * 0.03 + i) * 8;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f * 0.05 + i * 1.3));
        return <circle key={i} cx={xx} cy={yy} r={1.2 + rnd(i, 5) * 2.6} fill={color} opacity={tw * (1 - k * 0.5) * 0.8} />;
      })}
    </g>
  );
};

/** screen-space vignette + gentle film grain */
export const Finish: React.FC<{ vignette?: number }> = ({ vignette = 0.75 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{ background: `radial-gradient(ellipse 85% 70% at 50% 55%, ${bg(0)} 45%, ${bg(vignette)} 100%)` }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "screen" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={1080} height={1920} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};
