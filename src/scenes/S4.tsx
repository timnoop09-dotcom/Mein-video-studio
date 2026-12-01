import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Player, POSES } from '../Player';
import { Rain, Glow, LightCone, W, H } from '../fx';
import { kf, prog, rnd, easeInOut } from '../lib';

export const Contract: React.FC<{ x: number; y: number; w: number; rot?: number }> = ({ x, y, w, rot = 0 }) => {
  const h = w * 1.36;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} fill="#000" opacity={0.35} style={{ filter: 'blur(6px)' }} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#f1ece2" />
      {/* clean emblem: crest shape, no lettering */}
      <path d={`M0,${-h / 2 + w * 0.08} l${w * 0.07},${w * 0.03} v${w * 0.07} q0,${w * 0.06} ${-w * 0.07},${w * 0.09} q${-w * 0.07},${-w * 0.03} ${-w * 0.07},${-w * 0.09} v${-w * 0.07} z`} fill="#14233f" />
      <path d={`M${-w * 0.03},${-h / 2 + w * 0.15} l${w * 0.03},${-w * 0.035} l${w * 0.03},${w * 0.035}`} stroke="#d9ad45" strokeWidth={w * 0.012} fill="none" />
      {Array.from({ length: 13 }).map((_, i) => (
        <rect key={i} x={-w * 0.38} y={-h / 2 + w * 0.32 + i * w * 0.06} width={w * (0.76 - (i % 4 === 3 ? 0.3 : (i * 7 % 5) * 0.02))} height={w * 0.012} fill="#b9b3a6" />
      ))}
      <line x1={w * 0.02} y1={h / 2 - w * 0.14} x2={w * 0.38} y2={h / 2 - w * 0.14} stroke="#3b3a36" strokeWidth={w * 0.006} />
      <line x1={-w * 0.38} y1={h / 2 - w * 0.14} x2={-w * 0.06} y2={h / 2 - w * 0.14} stroke="#3b3a36" strokeWidth={w * 0.006} />
    </g>
  );
};

/** 36.0-41.5 modest apartment: contract + packed bag, mother resting, friend waiting outside in the rain */
export const S4Apartment: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, 36, 41.5);
  const camX = kf(k, [[0, 40], [1, -50]], easeInOut);
  const zoom = 1.04 + k * 0.05;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#120d0a' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom}) translate(${camX}px,0)` }}>
        <AbsoluteFill style={{ background: 'linear-gradient(180deg,#1a1410 0%,#2c2018 55%,#1a120d 100%)' }} />
        <svg width={W} height={H} style={{ position: 'absolute' }}>
          {/* window with rainy night */}
          <rect x={660} y={360} width={360} height={620} fill="#0f1a26" stroke="#3a2d22" strokeWidth={18} />
          <line x1={840} y1={360} x2={840} y2={980} stroke="#3a2d22" strokeWidth={12} />
          <line x1={660} y1={660} x2={1020} y2={660} stroke="#3a2d22" strokeWidth={12} />
          <circle cx={930} cy={760} r={60} fill="#ffb257" opacity={0.25} style={{ filter: 'blur(14px)' }} />
          <rect x={926} y={740} width={5} height={220} fill="#0a0d12" />
          {/* tiny friend under the streetlamp outside */}
          <Player x={900} y={958} pose={POSES.stand} outfit="coach" hood scale={0.35} rim="#ffb257" rimDx={0} rimDy={-1} rimBlur={1} shade={0.5} />
          {Array.from({ length: 26 }).map((_, i) => {
            const x = 680 + rnd(`wx${i}`) * 320, y0 = 380 + rnd(`wy${i}`) * 560;
            const y = y0 + ((t * (40 + rnd(`wv${i}`) * 60)) % 120);
            return <path key={i} d={`M${x},${y} q2,14 0,26`} stroke="#9fc0dc" strokeWidth={3} opacity={0.5} fill="none" />;
          })}
          {/* couch + mother resting under soft lamp light */}
          <rect x={20} y={1000} width={520} height={200} rx={30} fill="#3b2b26" />
          <rect x={20} y={920} width={90} height={260} rx={30} fill="#33251f" />
          <rect x={60} y={900} width={460} height={140} rx={30} fill="#45332c" />
          <Player x={360} y={1190} pose={POSES.rest} outfit="mother" female eyesClosed scale={0.95} rim="#ffcf8a" rimDx={0} rimDy={-4} shade={0.55} />
          <path d="M140,1100 Q300,1040 470,1080 L480,1170 L130,1180 Z" fill="#6b5446" opacity={0.95} />
          {/* lamp */}
          <rect x={560} y={980} width={60} height={220} fill="#2a1f18" />
          <path d="M530,860 L650,860 L620,960 L560,960 Z" fill="#e8c48e" />
          {/* our player in his team jacket, looking down at the table */}
          <Player x={520} y={1520} pose={POSES.hover} outfit="jacket" scale={1.3} rim="#ffcf8a" rimDx={-5} rimDy={-3} shade={0.6} />
          {/* table */}
          <path d="M60,1420 L1020,1420 L1120,1920 L-40,1920 Z" fill="#4a3322" />
          <path d="M60,1420 L1020,1420 L1030,1440 L50,1440 Z" fill="#6b4a30" />
          <Contract x={430} y={1640} w={300} rot={-8} />
          {/* packed duffel bag */}
          <g transform="translate(830,1600)">
            <ellipse cx={0} cy={60} rx={210} ry={30} fill="#000" opacity={0.4} />
            <rect x={-200} y={-80} width={400} height={150} rx={70} fill="#1d2430" />
            <path d="M-120,-70 Q0,-190 120,-70" stroke="#141a22" strokeWidth={16} fill="none" />
            <line x1={-190} y1={-20} x2={190} y2={-20} stroke="#3c4656" strokeWidth={5} />
            <path d="M-200,-10 Q-120,-80 0,-70 Q120,-80 200,-10" stroke="#ffcf8a" strokeWidth={3} fill="none" opacity={0.4} />
          </g>
        </svg>
        <Glow x={590} y={900} r={520} color="rgba(255,196,120,0.85)" opacity={0.75} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 41.5-46.0 outside: childhood friend / coach waits in the rain with a local offer and a warning */
export const S4Street: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, 41.5, 46);
  const zoom = 1.0 + k * 0.06;
  const gesture = Math.sin(Math.max(0, t - 42.6) * 3) * 10;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#070b10' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '60% 55%' }}>
        <AbsoluteFill style={{ background: 'linear-gradient(180deg,#060a10 0%,#122033 50%,#0b1119 100%)' }} />
        <svg width={W} height={H} style={{ position: 'absolute' }}>
          {/* building facade with the apartment window glowing warm */}
          <rect x={300} y={0} width={780} height={1300} fill="#151b24" />
          {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={300} y1={i * 92} x2={1080} y2={i * 92} stroke="#10151c" strokeWidth={4} />)}
          <rect x={640} y={250} width={240} height={300} fill="#ffbf73" opacity={0.85} />
          <line x1={760} y1={250} x2={760} y2={550} stroke="#3a2d22" strokeWidth={10} />
          <rect x={360} y={260} width={200} height={280} fill="#0d131b" />
          {/* doorway light */}
          <rect x={560} y={860} width={300} height={440} fill="#0c1016" stroke="#2a2a2a" strokeWidth={10} />
          <rect x={690} y={820} width={44} height={20} rx={6} fill="#ffe1b0" />
          <rect x={-100} y={1300} width={W + 200} height={H} fill="#0d1218" />
          <rect x={560} y={1300} width={300} height={520} fill="#ffcf8a" opacity={0.18} style={{ filter: 'blur(26px)' }} />
          {[[700, 1520, 240, 34], [240, 1700, 300, 40]].map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#2c3d52" opacity={0.6} />)}
          {/* the friend/coach — hood up, holding a folder, raising a warning hand */}
          <ellipse cx={712} cy={1312} rx={110} ry={14} fill="#000" opacity={0.5} />
          <Player x={712} y={1300} pose={{ ...POSES.warn, fs: 60 + gesture, fe: 140 + gesture }} outfit="coach" hood scale={1.15} flip rim="#ffd7a0" rimDx={0} rimDy={-5} shade={0.55} />
          <g transform="translate(650,1060) rotate(8)">
            <rect x={-30} y={-42} width={60} height={84} rx={4} fill="#c9b48a" />
            <rect x={-26} y={-38} width={52} height={76} fill="none" stroke="#8a7550" strokeWidth={3} />
          </g>
          {/* our player foreground left, seen from behind in his team jacket */}
          <Player x={150} y={2140} pose={{ ...POSES.stand, head: 6 }} outfit="jacket" scale={2.7} rim="#7fa6c8" rimDx={6} rimDy={-4} shade={0.32} rimBlur={4} />
        </svg>
        <LightCone x={712} y={830} w={520} h={560} color="rgba(255,214,160,0.9)" opacity={0.3} />
        <Glow x={712} y={830} r={130} color="rgba(255,226,180,0.95)" />
        <Rain t={t} density={240} seed="st" opacity={0.42} speed={2900} len={95} angle={10} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
