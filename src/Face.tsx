import React from 'react';
import { tone } from './Player';
import { rnd } from './lib';

const SKIN = '#8a5636';
/** Pixar-style 3/4 close-up of the same character (facing right), drawn in 1080x1920 space. */
export const Face: React.FC<{ rim: string; collar: 'hood' | 'jacket'; t: number; under?: string; underOpacity?: number; gazeX?: number; gazeY?: number; sweat?: boolean; lid?: number }> = ({
  rim, collar, t, under, underOpacity = 0, gazeX = 0.4, gazeY = 0, sweat, lid = 0.16,
}) => {
  const blink = Math.abs(((t + 0.7) % 3.7) - 0.08) < 0.08 ? 1 : 0;
  const L = Math.max(lid, blink);
  const eye = (cx: number, cy: number, rx: number, ry: number, k: string) => {
    const ix = cx + gazeX * rx * 0.35, iy = cy + gazeY * ry * 0.3 + 6;
    const lidY = cy - ry + 2 * ry * L;
    return (
      <g key={k}>
        <ellipse cx={cx} cy={cy + 6} rx={rx + 10} ry={ry + 10} fill={tone(SKIN, -0.3)} opacity={0.5} />
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fbf8f2" />
        <ellipse cx={cx} cy={cy + ry * 0.3} rx={rx} ry={ry * 0.7} fill="#d9cfc2" opacity={0.35} />
        <circle cx={ix} cy={iy} r={rx * 0.6} fill="#5a3418" />
        <circle cx={ix} cy={iy} r={rx * 0.6} fill="none" stroke="#2a1408" strokeWidth={5} />
        <circle cx={ix} cy={iy} r={rx * 0.3} fill="#0d0603" />
        <circle cx={ix - rx * 0.22} cy={iy - rx * 0.24} r={rx * 0.16} fill="#fff" />
        <circle cx={ix + rx * 0.2} cy={iy + rx * 0.2} r={rx * 0.07} fill="#fff" opacity={0.8} />
        <path d={`M${cx - rx - 6},${cy - ry - 8} L${cx + rx + 6},${cy - ry - 8} L${cx + rx + 6},${lidY} Q${cx},${lidY + 14} ${cx - rx - 6},${lidY} Z`} fill={tone(SKIN, -0.05)} />
        <path d={`M${cx - rx - 2},${lidY} Q${cx},${lidY + 14} ${cx + rx + 2},${lidY}`} stroke="#2a150c" strokeWidth={7} fill="none" strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g>
      <defs>
        <radialGradient id="fskin" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor={tone(SKIN, 0.3)} /><stop offset="0.55" stopColor={SKIN} /><stop offset="1" stopColor={tone(SKIN, -0.45)} />
        </radialGradient>
        <radialGradient id="fcloth" cx="40%" cy="20%" r="90%">
          <stop offset="0" stopColor={collar === 'jacket' ? '#3a63b8' : '#7a8292'} /><stop offset="1" stopColor={collar === 'jacket' ? '#0f1f45' : '#2b303a'} />
        </radialGradient>
        <linearGradient id="funder" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={under ?? '#000'} /><stop offset="0.7" stopColor={under ?? '#000'} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* body / collar */}
      <path d="M120,1920 Q140,1300 380,1200 Q540,1150 720,1190 Q960,1260 990,1920 Z" fill="url(#fcloth)" />
      {collar === 'hood' && <path d="M170,1250 Q120,700 300,420 Q540,200 800,380 Q930,520 930,800 L860,820 Q860,520 560,470 Q300,520 280,900 L300,1260 Z" fill="#69707e" />}
      {collar === 'jacket' && (
        <g>
          <path d="M360,1190 L470,1380 L560,1180" stroke="#0f1f45" strokeWidth={36} fill="none" strokeLinejoin="round" />
          <path d="M380,1200 Q540,1150 720,1190" stroke="#f2b632" strokeWidth={12} fill="none" />
          <path d="M600,1190 L700,1380 L770,1210" stroke="#0f1f45" strokeWidth={36} fill="none" strokeLinejoin="round" />
        </g>
      )}
      {/* neck */}
      <path d="M420,1000 L430,1220 L660,1220 L680,1000 Z" fill={tone(SKIN, -0.3)} />
      {/* head */}
      <ellipse cx={560} cy={760} rx={300} ry={340} fill="url(#fskin)" />
      <ellipse cx={600} cy={960} rx={230} ry={150} fill={SKIN} opacity={0.55} />
      {under && <ellipse cx={560} cy={760} rx={300} ry={340} fill="url(#funder)" opacity={underOpacity} style={{ mixBlendMode: 'screen' }} />}
      {/* ear */}
      <ellipse cx={290} cy={800} rx={50} ry={78} fill={tone(SKIN, -0.2)} />
      <ellipse cx={298} cy={800} rx={26} ry={48} fill={tone(SKIN, -0.4)} />
      {/* hair: short crop with sheen */}
      <path d="M262,760 Q240,430 540,410 Q820,410 860,640 Q760,520 560,530 Q380,540 330,700 Z" fill="#1c110b" />
      <path d="M380,470 Q560,420 740,480" stroke="#5a4232" strokeWidth={14} fill="none" opacity={0.6} strokeLinecap="round" />
      {/* eyes */}
      {eye(565, 740, 64, 76, 'a')}
      {eye(735, 732, 44, 66, 'b')}
      {/* brows (determined) */}
      <path d="M480,628 Q560,586 640,622" stroke="#140b06" strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d="M700,620 Q745,598 790,616" stroke="#140b06" strokeWidth={20} fill="none" strokeLinecap="round" />
      {/* nose */}
      <path d="M770,790 Q850,860 818,900 Q790,918 740,898" fill={tone(SKIN, -0.08)} stroke={tone(SKIN, -0.35)} strokeWidth={5} />
      <ellipse cx={800} cy={858} rx={14} ry={10} fill={tone(SKIN, 0.4)} opacity={0.6} />
      {/* mouth — pressed, tense */}
      <path d="M610,992 Q680,982 750,990" stroke="#3a1a10" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M630,1014 Q680,1024 730,1012" stroke={tone(SKIN, -0.3)} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
      {/* rim light along the right edge */}
      <path d="M700,450 Q880,560 862,780 Q850,980 700,1090" stroke={rim} strokeWidth={14} fill="none" opacity={0.75} style={{ filter: 'blur(6px)' }} />
      {sweat && Array.from({ length: 12 }).map((_, i) => {
        const sx = 430 + rnd(`fx${i}`) * 360, sy0 = 560 + rnd(`fy${i}`) * 140 + (i > 7 ? 300 : 0);
        const slide = rnd(`fs${i}`) > 0.6 ? ((t * 40 + rnd(`fo${i}`) * 80) % 120) : 0;
        const tw = 0.5 + 0.5 * Math.sin(t * 9 + i * 1.7);
        return (
          <g key={i}>
            <ellipse cx={sx} cy={sy0 + slide} rx={9} ry={14} fill="#ffe8c8" opacity={0.35 + tw * 0.35} />
            <circle cx={sx - 2} cy={sy0 + slide - 5} r={4} fill="#fff" opacity={0.6 + tw * 0.4} />
          </g>
        );
      })}
    </g>
  );
};
