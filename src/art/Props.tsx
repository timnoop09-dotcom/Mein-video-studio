import React from 'react';
import {tone} from './color';
import {ACCENT, BG, FONT, INK} from '../theme';

// Props for the doorway episode: phone, charger, thought bubble, clapperboard, door leaf.

/** Phone with a nearly dead battery. Origin = centre. */
export const Phone: React.FC<{x: number; y: number; s?: number; r?: number; blink?: number; k?: number}> = ({x, y, s = 1, r = 0, blink = 1, k = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-120} y={-230} width={240} height={460} rx={40} fill={tone('#1E2233', k)} />
    <rect x={-106} y={-212} width={212} height={424} rx={28} fill="#0B0F1C" />
    <rect x={-30} y={-204} width={60} height={14} rx={7} fill="#1E2233" />
    {/* battery */}
    <g transform="translate(0,-20)" opacity={0.35 + 0.65 * blink}>
      <rect x={-70} y={-34} width={130} height={68} rx={12} fill="none" stroke={INK} strokeWidth={8} />
      <rect x={64} y={-14} width={12} height={28} rx={4} fill={INK} />
      <rect x={-60} y={-24} width={12} height={48} rx={4} fill={ACCENT} />
    </g>
    <text x={0} y={80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={ACCENT} opacity={0.35 + 0.65 * blink}>1%</text>
    <rect x={-106} y={-212} width={90} height={424} rx={28} fill="rgba(255,255,255,0.05)" />
  </g>
);

/** Phone charger: brick + coiled white cable. Origin = bottom centre. */
export const Charger: React.FC<{x: number; y: number; s?: number; k?: number; glow?: number}> = ({x, y, s = 1, k = 0.3, glow = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {glow > 0 && <circle cx={0} cy={-40} r={150} fill="url(#pizzaGlow)" opacity={glow} />}
    <path d="M-20,-30 C-90,-40 -110,-10 -70,-2 C-20,6 40,4 80,-6 C120,-16 100,-44 50,-40 C10,-36 -30,-20 -10,-10" stroke={tone('#F2F2EE', k)} strokeWidth={10} fill="none" strokeLinecap="round" />
    <rect x={-30} y={-80} width={60} height={60} rx={10} fill={tone('#F4F4F0', k)} />
    <rect x={-16} y={-98} width={8} height={20} rx={2} fill={tone('#C9CDD2', k)} />
    <rect x={8} y={-98} width={8} height={20} rx={2} fill={tone('#C9CDD2', k)} />
  </g>
);

/** Small charger icon for thought bubbles. */
export const ChargerIcon: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-34} y={-30} width={68} height={60} rx={12} fill="#F4F4F0" />
    <rect x={-18} y={-52} width={10} height={24} rx={3} fill="#C9CDD2" />
    <rect x={8} y={-52} width={10} height={24} rx={3} fill="#C9CDD2" />
    <path d="M0,30 C0,60 -50,56 -50,80" stroke="#F4F4F0" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d="M-4,-14 L-12,4 L2,4 L-6,22 L14,-2 L0,-2 L8,-14 Z" fill={ACCENT} />
  </g>
);

/**
 * Thought bubble above a head. pop: 0 = intact, 0..1 = bursting into dots.
 * content: 'charger' or '?' (blank mind). (x,y) = bubble centre, (hx,hy) = head top.
 */
export const ThoughtBubble: React.FC<{x: number; y: number; hx: number; hy: number; appear: number; pop?: number; content: 'charger' | '?'; s?: number}> = ({x, y, hx, hy, appear, pop = 0, content, s = 1}) => {
  if (appear <= 0.001) return null;
  const burst = pop > 0;
  const sc = appear * (burst ? 1 + pop * 0.5 : 1) * s;
  const op = burst ? 1 - pop : 1;
  const tail = [0.25, 0.5, 0.72].map((f, i) => ({cx: hx + (x - hx) * f, cy: hy + (y - hy) * f + 20, r: (8 + i * 6) * s}));
  return (
    <g>
      {!burst && tail.map((c, i) => <circle key={i} cx={c.cx} cy={c.cy} r={c.r * Math.min(1, appear * 1.5)} fill={INK} opacity={0.95} />)}
      <g transform={`translate(${x},${y}) scale(${sc})`} opacity={op}>
        {burst ? (
          Array.from({length: 12}).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const d = 90 + pop * 120;
            return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.8} r={18 * (1 - pop) + 4} fill={INK} />;
          })
        ) : (
          <>
            <path
              d="M-120,20 C-160,10 -150,-50 -110,-56 C-110,-100 -50,-112 -20,-84 C0,-118 70,-112 80,-70 C130,-80 160,-20 120,4 C150,40 110,84 70,66 C50,100 -20,100 -40,70 C-90,96 -150,66 -120,20 Z"
              fill={INK}
            />
            {content === 'charger' ? (
              <g transform="translate(0,-8)"><ChargerIcon s={0.95} /></g>
            ) : (
              <text x={0} y={36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill={BG}>?</text>
            )}
          </>
        )}
      </g>
    </g>
  );
};

/** Film clapperboard "SCENE 2". snap: 0 open .. 1 closed. Origin = centre. */
export const Clapper: React.FC<{x: number; y: number; s?: number; snap: number; r?: number}> = ({x, y, s = 1, snap, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-170} y={-60} width={340} height={200} rx={12} fill="#14182A" />
    <rect x={-170} y={-60} width={340} height={200} rx={12} fill="none" stroke={INK} strokeWidth={6} />
    <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={INK}>SCENE</text>
    <text x={0} y={112} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={76} fill={ACCENT}>2</text>
    <g transform={`translate(-170,-60) rotate(${-28 * (1 - snap)})`}>
      <rect x={0} y={-54} width={340} height={50} rx={6} fill={INK} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${20 + i * 68},-54 l40,0 l-30,50 l-40,0 Z`} fill="#14182A" />
      ))}
    </g>
  </g>
);

/** The door leaf seen face-on (for carrying). Origin = centre. */
export const DoorLeaf: React.FC<{w?: number; h?: number; k?: number}> = ({w = 300, h = 640, k = 0.3}) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={tone('#D9D4C8', k)} />
    <rect x={-w / 2 + 34} y={-h / 2 + 40} width={w - 68} height={h * 0.36} rx={6} fill="none" stroke={tone('#B7B1A3', k)} strokeWidth={8} />
    <rect x={-w / 2 + 34} y={-h / 2 + 60 + h * 0.36} width={w - 68} height={h * 0.44} rx={6} fill="none" stroke={tone('#B7B1A3', k)} strokeWidth={8} />
    <circle cx={w / 2 - 34} cy={h * 0.04} r={14} fill={tone('#E3B65A', k + 0.2)} />
    <rect x={-w / 2} y={-h / 2} width={14} height={h} fill="rgba(0,0,0,0.12)" />
  </g>
);
