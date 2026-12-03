import React from 'react';
import {random} from 'remotion';

/** Deterministic rain streaks (SVG group). */
export const Rain: React.FC<{
  frame: number;
  seed: string;
  count: number;
  speed: number; // px per frame
  length: number;
  width: number;
  opacity: number;
  angle?: number; // degrees of slant (positive = to the right while falling)
  color?: string;
  area?: {x: number; y: number; w: number; h: number};
  blur?: number;
  flash?: number; // 0..1 lightning boost
}> = ({
  frame,
  seed,
  count,
  speed,
  length,
  width,
  opacity,
  angle = 10,
  color = '#b9cbe0',
  area = {x: -200, y: -200, w: 1480, h: 2320},
  blur = 0,
  flash = 0,
}) => {
  const rad = (angle * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = Math.cos(rad);
  const fid = `rb-${seed}`;
  return (
    <g filter={blur ? `url(#${fid})` : undefined} opacity={Math.min(1, opacity * (1 + flash * 2.2))}>
      {blur ? (
        <defs>
          <filter id={fid} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        </defs>
      ) : null}
      {Array.from({length: count}).map((_, i) => {
        const sp = speed * (0.75 + random(`${seed}s${i}`) * 0.5);
        const len = length * (0.6 + random(`${seed}l${i}`) * 0.8);
        const travel = area.h + len;
        const p = (random(`${seed}y${i}`) * travel + frame * sp) % travel;
        const x0 = area.x + random(`${seed}x${i}`) * area.w;
        const x = x0 + p * dx;
        const y = area.y + p * dy - len;
        const a = 0.4 + random(`${seed}a${i}`) * 0.6;
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x + dx * len}
            y2={y + dy * len}
            stroke={color}
            strokeWidth={width}
            strokeLinecap="round"
            opacity={a}
          />
        );
      })}
    </g>
  );
};

/** Little splash rings & spray where drops hit a surface. */
export const GroundSplashes: React.FC<{
  frame: number;
  seed: string;
  count: number;
  area: {x: number; y: number; w: number; h: number};
  size?: number;
  color?: string;
  period?: number;
  perspective?: boolean;
}> = ({frame, seed, count, area, size = 14, color = '#a9bfd6', period = 14, perspective = true}) => (
  <g>
    {Array.from({length: count}).map((_, i) => {
      const off = Math.floor(random(`${seed}o${i}`) * period);
      const cycle = Math.floor((frame + off) / period);
      const life = ((frame + off) % period) / period;
      const x = area.x + random(`${seed}x${i}-${cycle}`) * area.w;
      const yr = random(`${seed}y${i}-${cycle}`);
      const y = area.y + yr * area.h;
      const s = size * (perspective ? 0.35 + yr * 0.9 : 1);
      const r = s * (0.3 + life);
      return (
        <g key={i} opacity={(1 - life) * 0.7}>
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.28} fill="none" stroke={color} strokeWidth={1.2} />
          {life < 0.4 ? (
            <>
              <line x1={x} y1={y} x2={x - s * 0.5} y2={y - s * (0.6 + life)} stroke={color} strokeWidth={1.2} />
              <line x1={x} y1={y} x2={x + s * 0.5} y2={y - s * (0.6 + life)} stroke={color} strokeWidth={1.2} />
            </>
          ) : null}
        </g>
      );
    })}
  </g>
);
