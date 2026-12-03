import React from 'react';
import {interpolate, random} from 'remotion';

/** Flash envelope for a strike starting at `at` (double pulse, slow decay). */
export const flashAt = (frame: number, at: number, strength = 1) =>
  strength *
  interpolate(frame - at, [-1, 0, 1, 2, 3, 5, 8, 14, 24], [0, 1, 0.25, 0.95, 0.55, 0.7, 0.3, 0.1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** Jagged bolt with forks, deterministic per seed. */
export const Bolt: React.FC<{seed: string; x: number; y0: number; y1: number; opacity: number}> = ({
  seed,
  x,
  y0,
  y1,
  opacity,
}) => {
  const segs = 14;
  const main: [number, number][] = [];
  let cx = x;
  for (let i = 0; i <= segs; i++) {
    const y = y0 + ((y1 - y0) * i) / segs;
    cx += (random(`${seed}${i}`) - 0.5) * 70;
    main.push([cx, y]);
  }
  const d = main.map(([px, py], i) => `${i ? 'L' : 'M'} ${px} ${py}`).join(' ');
  const forks = [4, 8, 11].map((i, k) => {
    const [fx, fy] = main[i];
    let xx = fx;
    const pts: string[] = [`M ${fx} ${fy}`];
    for (let j = 1; j < 5; j++) {
      xx += (random(`${seed}f${k}${j}`) - 0.3) * 50 * (k % 2 ? -1 : 1);
      pts.push(`L ${xx} ${fy + j * 40}`);
    }
    return pts.join(' ');
  });
  return (
    <g opacity={opacity}>
      <path d={d} stroke="#9fc0ff" strokeWidth={22} fill="none" opacity={0.35} filter="url(#bolt-glow)" />
      <path d={d} stroke="#f3f7ff" strokeWidth={4} fill="none" strokeLinejoin="round" />
      {forks.map((fd, i) => (
        <path key={i} d={fd} stroke="#e5eeff" strokeWidth={2} fill="none" opacity={0.8} />
      ))}
      <defs>
        <filter id="bolt-glow" x="-50%" y="-10%" width="200%" height="120%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>
    </g>
  );
};
