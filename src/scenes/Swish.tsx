import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Arena, Vignette} from '../Arena';
import {Ball, BallDefs} from '../Ball';
import {clamp} from './common';

const RX = 540;
const RY = 1080;
const RIM_RX = 200;
const RIM_RY = 42;
const NET_H = 330;
const COLS = 16;
const ROWS = 5;
export const SWISH_AT = 36;

export const Swish: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const BR = 98;

  // ball path: arcs in from the upper left, drops through the rim, slows in the net
  let bx: number;
  let by: number;
  if (f < 30) {
    const t = f / 30;
    bx = interpolate(t, [0, 1], [80, RX], {easing: Easing.out(Easing.quad)});
    by = interpolate(t, [0, 1], [180, RY - 60], {easing: Easing.in(Easing.quad)});
  } else {
    const t = (f - 30) / 30;
    bx = RX;
    by = RY - 60 + Math.min(1, t) * 620 + Math.max(0, t - 1) * 900;
  }
  const spin = -f * 14;
  const clock = Math.max(0, interpolate(f, [0, SWISH_AT], [0.4, 0.0], clamp));
  const buzz = f >= SWISH_AT ? Math.max(0, 1 - (f - SWISH_AT) / 30) * (0.6 + 0.4 * Math.abs(Math.sin((f - SWISH_AT) * 0.6))) : 0;
  const swishPop = spring({frame: f - SWISH_AT - 2, fps, config: {damping: 9}});
  const sway = f > SWISH_AT ? Math.sin((f - SWISH_AT) * 0.45) * 26 * Math.exp(-(f - SWISH_AT) / 25) : 0;

  const node = (i: number, j: number) => {
    const th = (i / COLS) * Math.PI * 2;
    const v = j / ROWS;
    const rowY = RY + v * NET_H;
    const bulge = 50 * Math.exp(-Math.pow((by - rowY) / 110, 2)) * (f > 22 ? 1 : 0);
    const stretch = f > SWISH_AT - 8 ? 60 * Math.exp(-Math.pow((by - rowY - 80) / 160, 2)) * v : 0;
    const rx = RIM_RX - v * 85 + bulge;
    const ry = RIM_RY - v * 16;
    return {x: RX + Math.cos(th) * rx + sway * v, y: rowY + stretch + Math.sin(th) * ry, front: Math.sin(th) > 0};
  };
  const strands: JSX.Element[] = [];
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const a = node(i, j);
      const b = node(i + 1, j + 1);
      const c = node(i - 1 + COLS, j + 1);
      const front = a.front;
      const o = front ? 0.95 : 0.35;
      strands.push(<line key={`a${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#fffaf0" strokeWidth={front ? 5 : 3} opacity={o} />);
      strands.push(<line key={`b${i}-${j}`} x1={a.x} y1={a.y} x2={c.x} y2={c.y} stroke="#fffaf0" strokeWidth={front ? 5 : 3} opacity={o} />);
    }
  }

  return (
    <AbsoluteFill style={{background: '#120804'}}>
      <Arena frame={600 + f} camX={4200} horizon={2300} energy={0.4} blur={14} />
      <AbsoluteFill style={{background: 'rgba(10,4,2,0.35)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <BallDefs />
        <defs>
          <filter id="redGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        {/* support + backboard */}
        <rect x={RX - 30} y={0} width={60} height={330} fill="#2a2a2e" />
        <rect x={90} y={330} width={900} height={620} rx={14} fill="#dfe8f0" fillOpacity={0.1} stroke="#f4f4f4" strokeWidth={12} />
        <rect x={110} y={350} width={860} height={580} rx={8} fill="none" stroke="#ff2a1f" strokeWidth={14} opacity={buzz} filter="url(#redGlow)" />
        <rect x={110} y={350} width={860} height={580} rx={8} fill="none" stroke="#ff4a3a" strokeWidth={6} opacity={0.25 + buzz * 0.75} />
        <rect x={RX - 175} y={650} width={350} height={260} fill="none" stroke="#ff3020" strokeWidth={12} />
        <polygon points={`${RX - 80},${RY - 8} ${RX + 80},${RY - 8} ${RX + 60},950 ${RX - 60},950`} fill="#3a3a40" />
        {/* shot clock on top of backboard */}
        <rect x={RX - 170} y={170} width={340} height={150} rx={16} fill="#0b0403" stroke="#3a1a12" strokeWidth={6} />
        <text
          x={RX}
          y={290}
          textAnchor="middle"
          fontSize={128}
          fontWeight={900}
          fontFamily="'DejaVu Sans Mono', monospace"
          fill="#ff2a1f"
          style={{filter: `drop-shadow(0 0 ${12 + buzz * 30}px rgba(255,40,20,1))`}}
        >
          {clock.toFixed(1)}
        </text>
        {/* back of rim */}
        <path d={`M ${RX - RIM_RX} ${RY} A ${RIM_RX} ${RIM_RY} 0 0 1 ${RX + RIM_RX} ${RY}`} fill="none" stroke="#c4460e" strokeWidth={16} />
        {strands.filter((_, k) => !(k % 2 === 0 && false))}
        <Ball x={bx} y={by} r={BR} spin={spin} glow={0.4} texture />
        {/* front net strands over the ball */}
        <g opacity={0.85}>{strands.filter((s) => (s.props.opacity as number) > 0.5)}</g>
        {/* front of rim */}
        <path d={`M ${RX - RIM_RX} ${RY} A ${RIM_RX} ${RIM_RY} 0 0 0 ${RX + RIM_RX} ${RY}`} fill="none" stroke="#ff6a1a" strokeWidth={18} />
        <path d={`M ${RX - RIM_RX} ${RY - 4} A ${RIM_RX} ${RIM_RY} 0 0 0 ${RX + RIM_RX} ${RY - 4}`} fill="none" stroke="#ffb27a" strokeWidth={4} />
      </svg>
      <Vignette strength={0.7} tint="40,0,0" />
      {/* buzzer flash */}
      <AbsoluteFill style={{background: 'radial-gradient(circle, rgba(255,40,20,0) 30%, rgba(255,30,10,0.9) 100%)', opacity: buzz * 0.8}} />
      <div
        style={{
          position: 'absolute',
          top: 1480,
          width: '100%',
          textAlign: 'center',
          transform: `scale(${swishPop}) rotate(-4deg)`,
          fontFamily: "'DejaVu Sans', Arial, sans-serif",
          fontSize: 170,
          fontWeight: 900,
          fontStyle: 'italic',
          color: '#fff4e0',
          letterSpacing: 6,
          textShadow: '0 0 30px rgba(255,140,40,0.95), 0 0 80px rgba(255,60,20,0.8), 0 8px 0 #8a1010',
        }}
      >
        SWISH!
      </div>
      <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: interpolate(f, [0, 6], [0.7, 0], clamp)}} />
    </AbsoluteFill>
  );
};
