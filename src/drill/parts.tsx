import React from 'react';
import {FACE_PATH} from '../components/ProfileHead';
import {D} from './scenes';

const HEAD =
  'M428 704 C426 606 478 548 540 546 C602 548 654 606 652 704 C654 768 646 818 630 858 C614 906 580 936 540 938 C500 936 466 906 450 858 C434 818 426 768 428 704 Z';

/** Black ski mask, front view, centered on x=540 (head ≈ y 546..938). */
export const MaskedFront: React.FC<{
  id: string;
  key1: string; // key light colour (top)
  light: number; // 0..1
  lookY?: number; // -1 up .. 1 down
  lookX?: number; // -1 left .. 1 right
  glint?: number;
}> = ({id, key1, light, lookY = 0, lookX = 0, glint = 0.6}) => {
  const ix = lookX * 6;
  const iy = lookY * 4;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-knit`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#262a2d" />
          <stop offset="0.35" stopColor={D.knit} />
          <stop offset="1" stopColor="#060708" />
        </linearGradient>
        <clipPath id={`${id}-head`}>
          <path d={HEAD} />
        </clipPath>
        <clipPath id={`${id}-slit`}>
          <rect x={462} y={726} width={156} height={50} rx={24} />
        </clipPath>
      </defs>
      {/* neck of the mask tucks into the collar */}
      <path d="M476 880 L604 880 L616 960 L464 960 Z" fill={D.knit} />
      <path d={HEAD} fill={`url(#${id}-knit)`} />
      <g clipPath={`url(#${id}-head)`}>
        {/* knit ribs */}
        {[...Array(26)].map((_, i) => (
          <line key={i} x1={430 + i * 9} y1={540} x2={430 + i * 9} y2={940} stroke="#000" strokeOpacity={0.22} strokeWidth={2} />
        ))}
        {[...Array(26)].map((_, i) => (
          <line key={`h${i}`} x1={434 + i * 9} y1={540} x2={434 + i * 9} y2={940} stroke="#3a4044" strokeOpacity={0.1} strokeWidth={1} />
        ))}
        {/* top light on the crown, cheekbones, nose bridge under the fabric */}
        <ellipse cx={540} cy={570} rx={130} ry={60} fill={key1} opacity={0.12 + light * 0.22} style={{filter: 'blur(18px)'}} />
        <ellipse cx={540} cy={820} rx={14} ry={46} fill={key1} opacity={0.05 + light * 0.1} style={{filter: 'blur(6px)'}} />
        <ellipse cx={470} cy={800} rx={30} ry={50} fill={key1} opacity={0.03 + light * 0.05} style={{filter: 'blur(16px)'}} />
        {/* mouth area: fabric slightly tighter */}
        <path d="M500 880 Q540 896 580 880" stroke="#000" strokeOpacity={0.5} strokeWidth={6} fill="none" />
      </g>
      {/* rim from the overhead tube */}
      <path d="M428 704 C426 606 478 548 540 546 C602 548 654 606 652 704" fill="none" stroke={key1} strokeOpacity={0.25 + light * 0.55} strokeWidth={4} />
      {/* eye slit */}
      <rect x={462} y={726} width={156} height={50} rx={24} fill="#2a1d16" />
      <g clipPath={`url(#${id}-slit)`}>
        <rect x={462} y={726} width={156} height={50} fill={D.skin} />
        <rect x={462} y={726} width={156} height={20} fill="#000" opacity={0.55} />
        {[505, 575].map((cx) => (
          <g key={cx}>
            <path d={`M${cx - 24} 752 Q${cx} 738 ${cx + 24} 752 Q${cx} 764 ${cx - 24} 752 Z`} fill="#c9d1cf" opacity={0.9} />
            <circle cx={cx + ix} cy={752 + iy} r={8.5} fill="#1c120c" />
            <circle cx={cx + ix} cy={752 + iy} r={4} fill="#000" />
            <circle cx={cx + ix + 3} cy={749 + iy} r={2.2} fill={key1} opacity={glint} />
            <path d={`M${cx - 25} 751 Q${cx} 734 ${cx + 25} 751`} stroke="#000" strokeWidth={4} fill="none" />
          </g>
        ))}
      </g>
      {/* knit rim around the opening */}
      <rect x={460} y={724} width={160} height={54} rx={26} fill="none" stroke="#1d2124" strokeWidth={6} />
      <rect x={460} y={724} width={160} height={54} rx={26} fill="none" stroke={key1} strokeOpacity={0.1 + light * 0.2} strokeWidth={1.5} />
    </g>
  );
};

/** Black ski mask, profile facing right (shared outline). */
export const MaskedProfile: React.FC<{id: string; rim: string; rimStrength: number; lookBack?: number}> = ({id, rim, rimStrength, lookBack = 0}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-knit`} x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor="#24282b" />
        <stop offset="0.5" stopColor={D.knit} />
        <stop offset="1" stopColor="#050607" />
      </linearGradient>
      <clipPath id={`${id}-face`}>
        <path d={FACE_PATH} />
      </clipPath>
      <clipPath id={`${id}-front`}>
        <rect x={300} y={0} width={200} height={720} />
      </clipPath>
    </defs>
    <path d={FACE_PATH} fill={`url(#${id}-knit)`} />
    <g clipPath={`url(#${id}-face)`}>
      {[...Array(30)].map((_, i) => (
        <path key={i} d={`M${20 + i * 15} 0 Q${30 + i * 15} 360 ${20 + i * 15} 720`} stroke="#000" strokeOpacity={0.3} strokeWidth={2} fill="none" />
      ))}
      {/* eye opening */}
      <path d="M296 236 Q340 222 392 238 L398 270 Q344 284 296 268 Z" fill={D.skin} />
      <path d="M296 236 Q340 222 392 238 L394 248 Q344 238 296 248 Z" fill="#000" opacity={0.5} />
      <path d={`M332 254 Q352 246 372 252 Q352 262 332 254 Z`} fill="#c9d1cf" opacity={0.9} />
      <ellipse cx={362 - lookBack * 14} cy={253} rx={5.5} ry={4.5} fill="#000" />
      <circle cx={364 - lookBack * 14} cy={251.5} r={1.8} fill={rim} opacity={0.8} />
      <path d="M330 252 Q352 240 374 250" stroke="#000" strokeWidth={3.5} fill="none" />
    </g>
    <path d="M296 236 Q340 222 392 238 L398 270 Q344 284 296 268 Z" fill="none" stroke="#1d2124" strokeWidth={5} />
    {/* hood behind the head */}
    <path d="M30 140 C60 30 200 -20 300 10 C250 40 120 80 70 220 C50 300 60 420 110 520 L40 560 C0 420 0 260 30 140 Z" fill="#0c0e10" />
    <g clipPath={`url(#${id}-front)`}>
      <path d={FACE_PATH} fill="none" stroke={rim} strokeWidth={4} strokeOpacity={rimStrength} />
    </g>
  </g>
);

/** Quilted puffer jacket, front, high collar. Covers x≈150..930, y≈930..1920. */
export const PufferFront: React.FC<{id: string; key1: string; light: number}> = ({id, key1, light}) => {
  const body = 'M190 1920 C186 1400 200 1170 280 1090 C340 1040 420 1012 470 1002 L610 1002 C660 1012 740 1040 800 1090 C880 1170 894 1400 890 1920 Z';
  return (
    <g>
      <defs>
        <clipPath id={`${id}-body`}>
          <path d={body} />
        </clipPath>
        <linearGradient id={`${id}-baffle`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2f33" />
          <stop offset="0.45" stopColor={D.puffer} />
          <stop offset="1" stopColor="#030404" />
        </linearGradient>
      </defs>
      <path d={body} fill={D.puffer} />
      <g clipPath={`url(#${id}-body)`}>
        {[...Array(10)].map((_, i) => {
          const y = 1040 + i * 96;
          return (
            <g key={i}>
              <path d={`M100 ${y} Q540 ${y - 30} 980 ${y} L980 ${y + 96} Q540 ${y + 66} 100 ${y + 96} Z`} fill={`url(#${id}-baffle)`} />
              <path d={`M330 ${y + 18} Q540 ${y - 4} 750 ${y + 18}`} stroke={key1} strokeOpacity={(0.06 + light * 0.16) * Math.max(0.2, 1 - i * 0.1)} strokeWidth={8} fill="none" style={{filter: 'blur(5px)'}} />
            </g>
          );
        })}
        {/* sleeves seams */}
        <path d="M320 1100 C292 1300 284 1600 292 1920" stroke="#000" strokeOpacity={0.6} strokeWidth={8} fill="none" />
        <path d="M760 1100 C788 1300 796 1600 788 1920" stroke="#000" strokeOpacity={0.6} strokeWidth={8} fill="none" />
      </g>
      <path d="M190 1920 C186 1400 200 1170 280 1090 C340 1040 420 1012 470 1002" fill="none" stroke={key1} strokeOpacity={0.2 + light * 0.4} strokeWidth={4} />
      <path d="M890 1920 C894 1400 880 1170 800 1090 C740 1040 660 1012 610 1002" fill="none" stroke={key1} strokeOpacity={0.12 + light * 0.25} strokeWidth={4} />
      {/* zipper */}
      <line x1={540} y1={1072} x2={540} y2={1920} stroke="#8a9296" strokeWidth={4} strokeDasharray="3 3" opacity={0.6} />
    </g>
  );
};

/** Stand-up puffer collar — draw after the head so it covers the mask's neck. */
export const PufferCollar: React.FC<{key1: string; light: number}> = ({key1, light}) => (
  <g>
    {/* high collar */}
    <path d="M430 1010 C430 950 460 920 540 918 C620 920 650 950 650 1010 C650 1050 620 1070 540 1072 C460 1070 430 1050 430 1010 Z" fill="#1a1d20" />
    <path d="M440 990 C470 950 610 950 640 990" stroke={key1} strokeOpacity={0.15 + light * 0.3} strokeWidth={3} fill="none" />
  </g>
);

/** Matte pistol with an extended magazine, side view, muzzle right. `magOut` 0..1 drops the mag out of the grip. */
export const ExtPistol: React.FC<{magOut: number; light: number; rim: string}> = ({magOut, light, rim}) => {
  const body = '#0c0e10';
  return (
    <g>
      {/* extended magazine (slides along the grip axis) */}
      <g transform={`translate(${-magOut * 14} ${magOut * 150})`}>
        <path d="M40 110 L92 112 L74 360 Q72 372 60 372 L28 370 Q18 368 20 356 Z" fill="#141719" />
        <path d="M40 110 L20 356" stroke={rim} strokeOpacity={0.2 + light * 0.4} strokeWidth={3} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={36 - i * 3} y1={230 + i * 30} x2={80 - i * 3} y2={232 + i * 30} stroke="#000" strokeWidth={2} opacity={0.6} />
        ))}
        {magOut > 0.3 && <rect x={46} y={104} width={36} height={10} rx={3} fill="#b59a52" opacity={0.85} />}
      </g>
      {/* frame + trigger guard */}
      <path d="M40 62 L270 62 L270 78 L160 80 Q150 120 118 120 L104 120 L110 84 L52 84 Z" fill={body} />
      <path d="M118 84 Q140 84 142 100 Q140 112 124 112" fill="none" stroke="#000" strokeWidth={6} />
      {/* grip */}
      <path d="M14 58 L92 70 L112 84 L84 186 Q80 194 70 194 L18 194 Q8 194 10 184 L34 92 Z" fill={body} />
      <path d="M34 110 L72 112 L58 178 L22 176 Z" fill="#000" opacity={0.5} />
      {/* slide */}
      <path d="M10 18 L292 18 Q300 18 300 26 L300 62 L40 62 L10 58 Z" fill="#111416" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={30 + i * 8} y1={24} x2={30 + i * 8} y2={54} stroke="#000" strokeWidth={3} opacity={0.6} />
      ))}
      <path d="M12 18 L292 18 Q300 18 300 26" fill="none" stroke={rim} strokeWidth={3} strokeOpacity={0.25 + light * 0.65} />
      <path d="M14 58 L34 92 L10 184" fill="none" stroke={rim} strokeWidth={2} strokeOpacity={0.15 + light * 0.4} />
      <circle cx={292} cy={40} r={5} fill="#000" />
    </g>
  );
};

/** Brick wall pattern rectangle. */
export const BrickWall: React.FC<{x: number; y: number; w: number; h: number; id: string}> = ({x, y, w, h, id}) => (
  <g>
    <defs>
      <pattern id={id} width="120" height="56" patternUnits="userSpaceOnUse">
        <rect width="120" height="56" fill={D.brickDark} />
        <rect x="2" y="2" width="56" height="24" fill={D.brick} />
        <rect x="62" y="2" width="56" height="24" fill="#352a27" />
        <rect x="-28" y="30" width="56" height="24" fill="#33292600" />
        <rect x="32" y="30" width="56" height="24" fill={D.brick} />
        <rect x="92" y="30" width="56" height="24" fill="#352a27" />
        <rect x="-28" y="30" width="56" height="24" fill="#352a27" />
      </pattern>
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
  </g>
);
