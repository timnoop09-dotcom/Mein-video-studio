import React from 'react';
import {tone} from './color';

// Shared gradients for every stage.
export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="fridgeBloom">
      <stop offset="0" stopColor="#FFE3A6" stopOpacity={0.55} />
      <stop offset="0.45" stopColor="#FFC977" stopOpacity={0.16} />
      <stop offset="1" stopColor="#FFC977" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="pizzaGlow">
      <stop offset="0" stopColor="#FFE38A" stopOpacity={0.9} />
      <stop offset="0.5" stopColor="#FFC23D" stopOpacity={0.3} />
      <stop offset="1" stopColor="#FFC23D" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="moonBeam" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stopColor="#9DB8FF" stopOpacity={0.22} />
      <stop offset="1" stopColor="#9DB8FF" stopOpacity={0} />
    </linearGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#141C33" />
      <stop offset="1" stopColor="#1E2A48" />
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1A2238" />
      <stop offset="1" stopColor="#0C1122" />
    </linearGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="10" />
    </filter>
    <filter id="blur4" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="3.5" />
    </filter>
    <filter id="softer" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="22" />
    </filter>
  </defs>
);

// Night kitchen, wide. Floor line at y=1430. Fridge sits at x 600..1000 (drawn separately).
export const Kitchen: React.FC<{glow?: number; clock?: string}> = ({glow = 0, clock = '2:47'}) => {
  const w = (c: string, k = 0) => tone(c, k + glow * 0.25);
  return (
    <g>
      <rect x={-400} y={-200} width={1880} height={1640} fill="url(#wall)" />
      {/* wall tiles behind counter */}
      {Array.from({length: 4}).map((_, r) =>
        Array.from({length: 14}).map((_, c) => (
          <rect key={`t${r}-${c}`} x={-380 + c * 74 + (r % 2) * 37} y={1110 - r * 0 - 160 + r * 40} width={70} height={36} rx={4} fill={w('#26355A')} opacity={0.55} />
        )),
      )}
      {/* window with moon + blinds */}
      <g>
        <rect x={40} y={560} width={420} height={360} rx={14} fill="#0A1330" />
        <circle cx={330} cy={660} r={56} fill="#F3F0DC" />
        <circle cx={350} cy={648} r={56} fill="#0A1330" opacity={0.0} />
        <circle cx={310} cy={650} r={10} fill="#DCD8C2" />
        <circle cx={345} cy={685} r={7} fill="#DCD8C2" />
        {[[110, 610], [200, 700], [90, 800], [420, 790], [250, 610]].map(([sx, sy]) => (
          <circle key={`${sx}`} cx={sx} cy={sy} r={3} fill="#C9D4FF" opacity={0.8} />
        ))}
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={40} y={560 + i * 22} width={420} height={12} fill="#2A3A66" opacity={0.95} />
        ))}
        <rect x={40} y={560} width={420} height={360} rx={14} fill="none" stroke="#33446E" strokeWidth={18} />
        <rect x={244} y={560} width={12} height={360} fill="#33446E" />
        <rect x={20} y={918} width={460} height={20} rx={6} fill="#33446E" />
      </g>
      {/* moonlight beam onto the floor */}
      <path d="M60,930 L460,930 L780,1920 L-120,1920 Z" fill="url(#moonBeam)" />
      {/* counter + cabinets */}
      <rect x={-400} y={1110} width={1000} height={34} rx={6} fill={w('#3A4A70')} />
      <rect x={-400} y={1144} width={980} height={290} fill={w('#22305A')} />
      {[-380, -150, 80, 310].map((cx) => (
        <g key={cx}>
          <rect x={cx} y={1166} width={210} height={250} rx={10} fill={w('#283868')} />
          <rect x={cx + 90} y={1190} width={30} height={10} rx={5} fill={w('#5A6A94')} />
        </g>
      ))}
      {/* microwave with clock */}
      <g transform="translate(250,980)">
        <rect width={240} height={132} rx={14} fill={w('#2E3B60')} />
        <rect x={16} y={16} width={150} height={100} rx={10} fill="#0C1226" />
        <text x={206} y={58} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={28} fill="#FFC23D" opacity={0.9}>{clock}</text>
        <rect x={186} y={76} width={40} height={10} rx={5} fill={w('#4A5A84')} />
        <rect x={186} y={94} width={40} height={10} rx={5} fill={w('#4A5A84')} />
      </g>
      {/* fruit bowl */}
      <g transform="translate(-20,1110)">
        <path d="M-90,-40 C-80,0 80,0 90,-40 Z" fill={w('#5B6E9E')} />
        <circle cx={-40} cy={-56} r={30} fill={w('#B0533F')} />
        <circle cx={14} cy={-62} r={32} fill={w('#C98A3A')} />
        <circle cx={56} cy={-50} r={24} fill={w('#7C9B4A')} />
      </g>
      {/* upper cabinet right of fridge */}
      <rect x={1010} y={420} width={420} height={330} rx={12} fill={w('#22305A')} />
      <rect x={1050} y={680} width={60} height={12} rx={6} fill={w('#5A6A94')} />
      {/* floor */}
      <rect x={-400} y={1430} width={1880} height={700} fill="url(#floor)" />
      {Array.from({length: 7}).map((_, i) => {
        const yy = 1430 + Math.pow(i / 6, 1.6) * 520;
        return <line key={`f${i}`} x1={-400} x2={1480} y1={yy} y2={yy} stroke="#2A3556" strokeWidth={3} opacity={0.6} />;
      })}
      {Array.from({length: 15}).map((_, i) => {
        const bx = -400 + i * 140;
        return <line key={`v${i}`} x1={bx} y1={1430} x2={540 + (bx - 540) * 2.2} y2={1990} stroke="#2A3556" strokeWidth={3} opacity={0.6} />;
      })}
      <rect x={-400} y={1424} width={1880} height={10} fill="#0B1020" />
    </g>
  );
};
