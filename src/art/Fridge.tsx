import React from 'react';
import {tone} from './color';
import {Pizza} from './Boy';
import {Container, Egg, Jar, Ketchup, Lemon, Milk, Mustard} from './Items';

// Retro rounded fridge seen from the front. Local: x 0..400, y -980..0 (floor at y=0).
// open: 0 closed .. 1 wide open (door hinged on the right edge, swings toward the camera).
type Props = {x: number; y: number; s?: number; open: number; pizza?: boolean; amb?: number; update?: number; uid: string};

const BODY = '#CFE3DD';

export const Fridge: React.FC<Props> = ({x, y, s = 1, open, pizza = false, amb = 0, update = 0, uid}) => {
  const th = Math.min(1, Math.max(0, open)) * 118 * (Math.PI / 180);
  const cos = Math.cos(th);
  const sin = Math.sin(th);
  const light = Math.min(1, open * 3);
  const k = amb + light * 0.45; // fridge light reflected on its own front
  const W = 400;
  const top = -690;
  const bot = -22;
  const per = 46 * sin; // perspective growth of the free edge
  // door face (front visible while < 90°) or inner side (after 90°)
  const freeX = W - W * cos;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`${uid}-body`} x1="0" x2="1">
          <stop offset="0" stopColor={tone(BODY, amb + 0.05)} />
          <stop offset="0.8" stopColor={tone(BODY, amb + 0.16)} />
          <stop offset="1" stopColor={tone(BODY, amb)} />
        </linearGradient>
        <linearGradient id={`${uid}-in`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFBEF" />
          <stop offset="1" stopColor="#F2E3C4" />
        </linearGradient>
        <radialGradient id={`${uid}-spill`} cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#FFE7B0" stopOpacity={0.75} />
          <stop offset="1" stopColor="#FFE7B0" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* floor light spill */}
      {light > 0 && (
        <path d={`M8,0 L392,0 L${520},${330} L${-420},${330} Z`} fill={`url(#${uid}-spill)`} opacity={light} style={{mixBlendMode: 'screen'}} />
      )}
      <ellipse cx={200} cy={6} rx={240} ry={26} fill="rgba(0,0,0,0.5)" />
      {/* body */}
      <rect x={0} y={-980} width={W} height={962} rx={56} fill={`url(#${uid}-body)`} />
      <rect x={14} y={-972} width={20} height={940} rx={10} fill="rgba(255,255,255,0.12)" />
      <rect x={40} y={-18} width={40} height={18} rx={4} fill="#1C2236" />
      <rect x={320} y={-18} width={40} height={18} rx={4} fill="#1C2236" />
      {/* freezer door */}
      <path d={`M0,-924 Q0,-980 56,-980 L344,-980 Q400,-980 400,-924 L400,-706 L0,-706 Z`} fill={`url(#${uid}-body)`} />
      <rect x={0} y={-708} width={W} height={10} fill="rgba(10,20,40,0.35)" />
      <rect x={28} y={-930} width={18} height={150} rx={9} fill={tone('#B9C3CC', k + 0.2)} />
      <rect x={32} y={-924} width={6} height={130} rx={3} fill="rgba(255,255,255,0.5)" />
      {/* cavity */}
      {open > 0.001 && (
        <g>
          <rect x={14} y={top + 6} width={W - 28} height={bot - top - 8} rx={14} fill={`url(#${uid}-in)`} />
          <rect x={14} y={top + 6} width={W - 28} height={20} fill="#FFFFFF" opacity={0.9} />
          {[-520, -380, -240].map((sy) => (
            <g key={sy}>
              <rect x={14} y={sy} width={W - 28} height={10} fill="rgba(160,190,200,0.65)" />
              <rect x={14} y={sy} width={W - 28} height={3} fill="#FFFFFF" />
            </g>
          ))}
          <rect x={30} y={-200} width={W - 60} height={160} rx={14} fill="rgba(190,215,220,0.55)" />
          <Milk x={90} y={-520} s={0.62} />
          <Container x={270} y={-520} s={0.5} />
          <Mustard x={110} y={-380} s={0.56} />
          <Egg x={280} y={-380} s={0.6} />
          <Jar x={300} y={-240} s={0.58} />
          {pizza ? (
            <g transform="translate(120,-262)">
              <ellipse rx={84} ry={20} fill="#F4F1EA" />
              <g transform="rotate(-80) scale(0.62)"><Pizza /></g>
            </g>
          ) : (
            <Lemon x={110} y={-240} s={0.7} />
          )}
          <Ketchup x={200} y={-90} s={0.4} />
        </g>
      )}
      {/* main door */}
      {cos > 0 ? (
        <g>
          <path d={`M${freeX},${top - per} L${W},${top} L${W},${bot} L${freeX},${bot + per} Z`} fill={tone(BODY, amb + 0.1 + light * 0.1)} />
          <path d={`M${freeX},${top - per} L${W},${top} L${W},${top + 30} L${freeX},${top - per + 30} Z`} fill="rgba(255,255,255,0.08)" />
          {/* handle */}
          <rect x={freeX + 26 * cos} y={top + 40 - per * 0.9} width={18 * Math.max(0.3, cos)} height={300} rx={9} fill={tone('#B9C3CC', k + 0.2)} />
        </g>
      ) : (
        <g>
          <path d={`M${W},${top} L${W - W * cos},${top - per} L${W - W * cos},${bot + per} L${W},${bot} Z`} fill={tone('#E8E2D4', amb + light * 0.85)} />
          {[0.25, 0.5, 0.75].map((f) => (
            <path key={f} d={`M${W},${top + (bot - top) * f} L${W - W * cos},${top - per + (bot - top + 2 * per) * f}`} stroke="rgba(120,140,150,0.7)" strokeWidth={10} />
          ))}
          <rect x={W - W * cos * 0.55} y={top + (bot - top) * 0.25 - 70} width={22} height={64} rx={6} fill="#D3322B" opacity={0.85} />
          <rect x={W - W * cos * 0.3} y={top + (bot - top) * 0.5 - 80} width={24} height={74} rx={6} fill="#6FAE5A" opacity={0.85} />
        </g>
      )}
      {/* little smart display on the main door */}
      {open < 0.02 && (<>
      <rect x={250} y={-640} width={110} height={70} rx={14} fill="#0E1426" />
      {update > 0 ? (
        <g transform="translate(305,-605)">
          <circle r={20} stroke="#2A3550" strokeWidth={7} fill="none" />
          <circle r={20} stroke="#FFC23D" strokeWidth={7} fill="none" strokeDasharray={`${update * 125.6} 200`} transform="rotate(-90)" strokeLinecap="round" />
        </g>
      ) : (
        <text x={305} y={-593} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={30} fill="#5D7BA8">4°C</text>
      )}
      </>)}
      {/* interior glow bloom */}
      {light > 0 && <circle cx={200} cy={-360} r={600} fill="url(#fridgeBloom)" opacity={light} style={{mixBlendMode: 'screen'}} />}
    </g>
  );
};
