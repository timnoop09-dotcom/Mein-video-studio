import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing} from 'remotion';
import {C} from '../theme';
import {Palm} from '../components/Props';
import {AndreHeadSide} from '../components/Andre';

const Cruiser: React.FC<{x: number; f: number}> = ({x, f}) => {
  const red = Math.floor(f / 4) % 2 === 0;
  const wheelRot = x * 0.8;
  return (
    <g transform={`translate(${x} 0)`}>
      {/* body: 80s sedan, black & white */}
      <path d="M -330 1010 L -320 940 L -200 930 L -130 860 L 120 860 L 200 930 L 320 945 L 340 1010 Z" fill="#f2efe8" />
      <path d="M -330 975 L 340 975 L 340 1040 L -330 1040 Z" fill="#141216" />
      <path d="M -120 870 L 110 870 L 175 932 L -185 932 Z" fill="#26323f" />
      <rect x={-8} y={870} width={14} height={62} fill="#f2efe8" />
      <rect x={-110} y={952} width={210} height={18} fill="#141216" opacity={0.85} />
      {/* light bar */}
      <rect x={-90} y={838} width={180} height={24} rx={6} fill="#222" />
      <rect x={-86} y={840} width={84} height={20} rx={5} fill={red ? '#ff2b3a' : '#4a1016'} />
      <rect x={2} y={840} width={84} height={20} rx={5} fill={red ? '#10204a' : '#2f6bff'} />
      <circle cx={red ? -44 : 44} cy={850} r={red ? 90 : 90} fill={red ? '#ff2b3a' : '#2f6bff'} opacity={0.25} />
      {/* wheels */}
      {[-210, 210].map((wx) => (
        <g key={wx} transform={`rotate(${wheelRot} ${wx} 1040)`}>
          <circle cx={wx} cy={1040} r={48} fill="#0d0b0e" />
          <circle cx={wx} cy={1040} r={22} fill="#8d8a86" />
          <rect x={wx - 3} y={1020} width={6} height={40} fill="#333" />
        </g>
      ))}
      <rect x={300} y={958} width={36} height={16} rx={4} fill="#ffe7a0" />
    </g>
  );
};

export const Scene3Fence: React.FC = () => {
  const f = useCurrentFrame();
  const carX = interpolate(f, [35, 235], [-450, 1550], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const duck = interpolate(f, [8, 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.3))});
  const proximity = Math.max(0, 1 - Math.abs(carX - 540) / 900);
  const red = Math.floor(f / 4) % 2 === 0;
  const breathe = Math.sin(f / 6) * 3;
  const look = interpolate(carX, [-200, 1300], [1, -1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#241d47" />
            <stop offset="0.55" stopColor="#6b3a6a" />
            <stop offset="1" stopColor="#d4706a" />
          </linearGradient>
          <filter id="dof3" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.2" /></filter>
        </defs>
        <g filter="url(#dof3)">
        <rect width="1080" height="1100" fill="url(#sky3)" />
        <circle cx={820} cy={300} r={6} fill="#fff" opacity={0.6} />
        <circle cx={230} cy={180} r={4} fill="#fff" opacity={0.5} />
        <Palm x={160} y={1000} h={700} lean={40} color="#1a1228" sway={4} />
        <Palm x={880} y={1000} h={600} lean={-30} color="#1a1228" sway={5} />
        <path d="M 0 900 L 140 900 L 140 860 L 330 860 L 330 905 L 620 905 L 620 850 L 840 850 L 840 900 L 1080 900 L 1080 1010 L 0 1010 Z" fill="#2a1a33" />
        <rect y={1000} width="1080" height="110" fill="#2d2530" />
        <Cruiser x={carX} f={f} />
        </g>
        {/* fence (foreground), with gaps */}
        {Array.from({length: 15}, (_, i) => {
          const x = i * 74 - 10;
          return (
            <g key={i}>
              <path d={`M ${x} 1940 L ${x} 1000 L ${x + 33} 972 L ${x + 66} 1000 L ${x + 66} 1940 Z`} fill={i % 2 ? '#6a4532' : '#634030'} />
              <line x1={x + 20} y1={1050} x2={x + 22} y2={1900} stroke="#4c2f22" strokeWidth={3} opacity={0.6} />
            </g>
          );
        })}
        <rect y={1120} width="1080" height="26" fill="#4f3324" />
        <rect y={1620} width="1080" height="26" fill="#4f3324" />
        {/* yard on our side */}
        <rect y={1680} width="1080" height="260" fill="#1d1418" />
        {/* Andre crouched with his back to the fence */}
        <g transform={`translate(0 ${(1 - duck) * -330 + breathe})`}>
          <ellipse cx={470} cy={1700} rx={200} ry={20} fill="#000" opacity={0.45} />
          <path d="M 380 1560 L 560 1480 L 600 1690" stroke={C.denim} strokeWidth={70} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={620} cy={1695} rx={46} ry={20} fill="#f4efe4" />
          <path d="M 360 1560 Q 330 1420 400 1300" stroke={C.tan} strokeWidth={150} fill="none" strokeLinecap="round" />
          <path d="M 420 1330 Q 520 1380 560 1470" stroke={C.tanDark} strokeWidth={46} fill="none" strokeLinecap="round" />
          <circle cx={572} cy={1480} r={28} fill={C.skin} />
          <AndreHeadSide cx={440} cy={1180} r={80} look={look} tilt={-8} />
        </g>
      </svg>
      {/* red / blue wash */}
      <AbsoluteFill style={{
        background: red
          ? 'radial-gradient(circle at 20% 45%, rgba(255,40,60,0.9), rgba(255,40,60,0) 70%)'
          : 'radial-gradient(circle at 80% 45%, rgba(50,110,255,0.9), rgba(50,110,255,0) 70%)',
        opacity: proximity * 0.55, mixBlendMode: 'screen',
      }} />
      <AbsoluteFill style={{background: 'rgba(20,10,40,0.25)'}} />
    </AbsoluteFill>
  );
};
