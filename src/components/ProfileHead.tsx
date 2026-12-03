import React from 'react';
import {random} from 'remotion';
import {PALETTE} from '../scenes';

// Side-profile head facing right. Local box roughly 0..460 x 0..720 (neck runs to y=720).
export const FACE_PATH =
  'M130 470 C60 420 30 320 50 220 C70 100 170 20 260 25 C330 30 365 90 372 150 C378 185 390 205 386 222 C382 238 372 244 378 258 C392 285 430 318 442 334 C446 345 432 356 412 358 C400 360 396 366 402 376 C408 384 404 394 398 402 C404 410 406 420 400 430 C392 440 386 444 390 456 C396 470 396 488 384 502 C370 516 340 518 310 512 C290 508 300 540 310 580 L318 720 L150 720 C150 640 140 540 130 470 Z';

// scalp anchor points for the locs / twists, from forehead to the back of the head
const ROOTS: [number, number][] = [
  [318, 58], [290, 40], [262, 30], [234, 30], [206, 36], [180, 46], [154, 60], [128, 80], [106, 104], [86, 132], [70, 164], [58, 198], [52, 234], [50, 270],
];

export const ProfileHead: React.FC<{
  id: string;
  frame: number;
  eyesOpen: number; // 0..1
  light: number; // rim light strength
  hair: 'float' | 'wet';
  wet?: boolean;
}> = ({id, frame, eyesOpen, light, hair, wet = false}) => {
  const f = frame;
  const locs = ROOTS.map(([x, y], i) => {
    const sway = Math.sin(f / 18 + i * 0.7) * 1;
    let d: string;
    if (hair === 'float') {
      // locs drift upward in the water
      const len = 150 + random(`${id}l${i}`) * 90;
      const ang = -Math.PI / 2 - 0.9 + (i / ROOTS.length) * 1.5 + sway * 0.18;
      const ex = x + Math.cos(ang) * len;
      const ey = y + Math.sin(ang) * len;
      const cx = x + Math.cos(ang + 0.5 * sway) * len * 0.5 + sway * 30;
      const cy = y + Math.sin(ang + 0.5 * sway) * len * 0.5;
      d = `M${x} ${y} Q${cx} ${cy} ${ex} ${ey}`;
    } else {
      // heavy wet locs fall back and down
      const len = 110 + random(`${id}l${i}`) * 70;
      const ex = x - 40 - (1 - i / ROOTS.length) * 60 + sway * 3;
      const ey = y + len;
      d = `M${x} ${y} Q${x - 50} ${y + len * 0.3} ${ex} ${ey}`;
    }
    return d;
  });
  const eyeH = 9 * eyesOpen;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-skin`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#36435e" />
          <stop offset="0.35" stopColor="#1b2335" />
          <stop offset="1" stopColor="#080c16" />
        </linearGradient>
        <clipPath id={`${id}-front`}>
          <rect x={300} y={0} width={200} height={720} />
        </clipPath>
        <clipPath id={`${id}-face`}>
          <path d={FACE_PATH} />
        </clipPath>
      </defs>
      {/* locs behind the head */}
      {locs.map((d, i) => (
        <path key={`b${i}`} d={d} fill="none" stroke="#070b14" strokeWidth={22} strokeLinecap="round" />
      ))}
      <path d={FACE_PATH} fill={`url(#${id}-skin)`} />
      {/* scalp / hairline */}
      <path d="M330 60 C300 28 230 18 170 40 C110 64 64 120 52 200 C48 240 50 270 56 290 L120 270 C150 160 230 90 340 100 Z" fill="#070b14" />
      {/* ear */}
      <path d="M196 270 C226 262 240 296 234 324 C230 344 214 352 200 346" fill="none" stroke="#04070d" strokeWidth={8} strokeLinecap="round" />
      <path d="M204 286 C220 290 222 312 214 326" fill="none" stroke="#3a4762" strokeWidth={3} />
      {/* brow */}
      <path d="M318 214 Q346 204 376 214" stroke="#04070d" strokeWidth={9} strokeLinecap="round" fill="none" />
      {/* eye */}
      {eyesOpen < 0.15 ? (
        <path d="M334 254 Q350 262 366 254" stroke="#04070d" strokeWidth={4} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <path d={`M330 254 Q350 ${254 - eyeH} 370 252 Q350 ${254 + eyeH * 0.8} 330 254 Z`} fill="#c9d5e6" opacity={0.9} />
          <ellipse cx={356} cy={254} rx={6} ry={Math.max(1, eyeH * 0.7)} fill="#04070d" />
          <circle cx={359} cy={251} r={2} fill={PALETTE.white} opacity={eyesOpen} />
          <path d={`M330 254 Q350 ${254 - eyeH - 2} 370 252`} stroke="#04070d" strokeWidth={3.5} fill="none" />
        </g>
      )}
      {/* lips + jaw shadow */}
      <path d="M380 404 L400 403" stroke="#04070d" strokeWidth={3.5} strokeLinecap="round" />
      <path d="M300 505 C330 470 360 470 386 500" stroke="#000" strokeOpacity={0.35} strokeWidth={10} fill="none" style={{filter: 'blur(4px)'}} />
      {/* rim light along the front of the profile */}
      <g clipPath={`url(#${id}-front)`}>
        <path d={FACE_PATH} fill="none" stroke="#d6e4fa" strokeWidth={5} strokeOpacity={0.35 + light * 0.6} />
      </g>
      {/* cheekbone sheen */}
      <g clipPath={`url(#${id}-face)`}>
        <ellipse cx={330} cy={320} rx={36} ry={22} fill="#9fb8e0" opacity={0.04 + light * 0.08} style={{filter: 'blur(8px)'}} />
      </g>
      {/* front locs (over the head) */}
      {locs.slice(0, 7).map((d, i) => (
        <g key={`f${i}`}>
          <path d={d} fill="none" stroke="#0b1120" strokeWidth={18} strokeLinecap="round" />
          <path d={d} fill="none" stroke="#a9bfe2" strokeOpacity={0.12 + light * 0.25} strokeWidth={3} strokeDasharray="10 9" strokeLinecap="round" />
        </g>
      ))}
      {/* beads of water on the skin */}
      {wet &&
        [...Array(16)].map((_, i) => {
          const x = 250 + random(`${id}wx${i}`) * 170;
          const slide = random(`${id}ws${i}`) > 0.5 ? (f * (0.6 + random(`${id}wv${i}`))) % 140 : 0;
          const y = 120 + random(`${id}wy${i}`) * 360 + slide;
          const r = 2.5 + random(`${id}wr${i}`) * 4;
          return (
            <g key={`w${i}`} clipPath={`url(#${id}-face)`}>
              <ellipse cx={x} cy={y} rx={r} ry={r * 1.3} fill="#1a2438" stroke="#c9d9f2" strokeOpacity={0.5} strokeWidth={1.2} />
              <circle cx={x - r * 0.3} cy={y - r * 0.4} r={r * 0.35} fill={PALETTE.white} opacity={0.8} />
            </g>
          );
        })}
    </g>
  );
};
