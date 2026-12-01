import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Rain, Glow, W, H } from '../fx';
import { Face } from '../Face';
import { Contract } from './S4';
import { beats, kf, prog, easeInOut, rnd } from '../lib';

const buzzLevel = (t: number) => {
  for (let i = 0; i < 3; i++) {
    const s = beats.phoneBuzz + i * 1.3;
    if (t >= s && t < s + 0.9) return 0.75 + 0.25 * Math.sin((t - s) * 80);
  }
  return t >= beats.phoneBuzz ? 0.55 : 0;
};

/** 46.0-51.0 hand hovering over the contract, pen ready */
export const S5Contract: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, 46, 51);
  const zoom = 1 + easeInOut(k) * 0.16;
  const tremble = Math.sin(t * 23) * 3 + Math.sin(t * 37) * 2;
  const handIn = easeInOut(prog(t, 46.0, 47.4));
  const hx = kf(handIn, [[0, 1250], [1, 700]]) + tremble, hy = kf(handIn, [[0, 1380], [1, 1060]]) + tremble * 0.6;
  const clickK = Math.max(0, 1 - Math.abs(t - beats.penClick) / 0.08);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#1a120c' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '52% 50%' }}>
        <svg width={W} height={H} style={{ position: 'absolute' }}>
          <defs>
            <linearGradient id="tbl" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#5a3d26" /><stop offset="1" stopColor="#2a1a10" />
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#tbl)" />
          {Array.from({ length: 22 }).map((_, i) => <path key={i} d={`M0,${i * 92 + 20} Q540,${i * 92 + 40 + (i % 3) * 10} 1080,${i * 92 + 10}`} stroke="#3a2617" strokeWidth={3} fill="none" opacity={0.6} />)}
          <Contract x={520} y={860} w={560} rot={-3} />
          {/* phone face-down... face-up, dark screen, no text */}
          <g transform="translate(150,420) rotate(-14)">
            <rect x={-70} y={-140} width={140} height={280} rx={22} fill="#0b0c0e" stroke="#2a2c30" strokeWidth={4} />
          </g>
          {/* hand + pen */}
          <g transform={`translate(${hx},${hy}) rotate(-28)`}>
            <rect x={-12} y={-250} width={24} height={300} rx={10} fill="#14233f" transform="rotate(0)" />
            <rect x={-12} y={-250 - clickK * 8} width={24} height={30} rx={6} fill="#d9ad45" />
            <path d="M-12,50 L0,90 L12,50 Z" fill="#c9c4b8" />
            <ellipse cx={30} cy={10} rx={70} ry={58} fill="#4a2b1e" />
            <ellipse cx={-10} cy={40} rx={26} ry={20} fill="#3e2419" />
            <path d="M70,-20 L400,-200 L460,-60 L120,60 Z" fill="#14233f" />
            <path d="M80,-30 L400,-210" stroke="#d9ad45" strokeWidth={6} opacity={0.8} />
          </g>
        </svg>
        <Glow x={300} y={300} r={700} color="rgba(255,200,130,0.8)" opacity={0.45} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 51.0-57.0 slow, tense push-in on his face; the phone buzzes with a call from home; freezes at 57 */
export const S5Face: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, 51, 57);
  const zoom = 1 + easeInOut(k) * 0.22;
  const b = buzzLevel(t);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#0e0b0a' }}>
      <AbsoluteFill style={{ background: 'linear-gradient(90deg,#3a2414 0%,#1c1512 45%,#0f1722 100%)' }} />
      <Glow x={60} y={700} r={700} color="rgba(255,180,100,0.9)" opacity={0.5} />
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '62% 38%' }}>
        {/* rainy window bokeh behind him */}
        <svg width={W} height={H} style={{ position: 'absolute', filter: 'blur(8px)' }}>
          {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={760 + rnd(`fb${i}`) * 320} cy={200 + rnd(`fc${i}`) * 900} r={14 + rnd(`fd${i}`) * 30} fill={i % 3 ? '#5f86ad' : '#ffb257'} opacity={0.35} />)}
        </svg>
        <svg width={W} height={H} style={{ position: 'absolute' }}>
          <g transform="translate(-20,-60)">
            <Face rim="#ffc27e" collar="jacket" t={t} under="#8fc2ff" underOpacity={b * 0.75} gazeX={0.3} gazeY={b > 0 ? 0.9 : 0.5} lid={0.22} />
          </g>
        </svg>
      </AbsoluteFill>
      {/* the phone's glow from below */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 30% at 70% 100%, rgba(120,180,255,${b * 0.45}) 0%, rgba(0,0,0,0) 70%)`, mixBlendMode: 'screen' }} />
      <Rain t={t} density={40} seed="fw" opacity={0.12} blur={3} />
    </AbsoluteFill>
  );
};
