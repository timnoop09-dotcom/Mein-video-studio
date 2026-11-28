import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Vignette} from '../Arena';
import {Ball, BallDefs} from '../Ball';
import {ShotClock} from '../ShotClock';
import {Caption, LAUNCH, clamp, fadeInOut} from './common';

const BR = 210; // ball radius on screen
const CR = 232; // flow boundary radius
const CX = 540;
const CY = 860;

// streamlines of ideal flow around a cylinder: psi = y (1 - R^2 / r^2)
const streamline = (psi0: number) => {
  const pts: string[] = [];
  const sign = Math.sign(psi0);
  const p = Math.abs(psi0);
  for (let x = -720; x <= 720; x += 12) {
    let lo = Math.sqrt(Math.max(CR * CR - x * x, 0)) + 0.01;
    let hi = p + CR * 2 + 50;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2;
      const v = mid * (1 - (CR * CR) / (x * x + mid * mid));
      if (v < p) lo = mid;
      else hi = mid;
    }
    pts.push(`${x},${(sign * (lo + hi)) / 2}`);
  }
  return pts.join(' ');
};
const PSIS = [22, 60, 110, 170, 240, 320];
const LINES = [...PSIS, ...PSIS.map((p) => -p)].map((p) => ({p, d: streamline(p)}));

const rand = (i: number) => {
  const x = Math.sin(i * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
};

export const Flight: React.FC = () => {
  const f = useCurrentFrame();
  const speed = (t: number) => interpolate(t, [0, 90, 150], [0.15, 0.4, 1.1], clamp);
  let dist = 0;
  for (let i = 0; i < f; i++) dist += speed(i) * 34;
  const sp = speed(f);
  let spin = 0;
  for (let i = 0; i < f; i++) spin -= speed(i) * 26;
  const flowAngle = 180 - LAUNCH; // air streams opposite to the ball's motion
  const dirX = Math.cos((flowAngle * Math.PI) / 180);
  const dirY = Math.sin((flowAngle * Math.PI) / 180);
  const linesIn = interpolate(f, [8, 35], [0, 1], clamp);
  const clock = interpolate(f, [0, 150], [1.6, 0.4]);
  const bob = Math.sin(f * 0.08) * 10;
  const rimIn = interpolate(f, [112, 150], [0, 1], clamp);

  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #5a2a10, #1a0a04 75%)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <BallDefs />
        <defs>
          <radialGradient id="bokeh">
            <stop offset="0" stopColor="#fff0c8" stopOpacity={0.9} />
            <stop offset="0.6" stopColor="#ffb860" stopOpacity={0.35} />
            <stop offset="1" stopColor="#ff8a30" stopOpacity={0} />
          </radialGradient>
          <filter id="glow2" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* arena lights streaming past */}
        {Array.from({length: 26}).map((_, i) => {
          const depth = 0.4 + rand(i) * 0.9;
          const bx = rand(i + 50) * 2400;
          const by = rand(i + 99) * 2400;
          const x = ((((bx + dirX * dist * depth) % 2400) + 2400) % 2400) - 660;
          const y = ((((by + dirY * dist * depth) % 2400) + 2400) % 2400) - 240;
          const r = 40 + depth * 90;
          const stretch = 1 + sp * depth * 1.6;
          return (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={r * stretch}
              ry={r}
              transform={`rotate(${flowAngle} ${x} ${y})`}
              fill="url(#bokeh)"
              opacity={0.35 + depth * 0.35}
            />
          );
        })}
        {/* approaching rim */}
        {rimIn > 0 && (
          <g opacity={rimIn} transform={`translate(${1000 - rimIn * 200}, ${260 + rimIn * 40}) scale(${0.5 + rimIn * 0.6})`}>
            <rect x={-260} y={-300} width={520} height={340} fill="#ffffff" fillOpacity={0.08} stroke="#fff" strokeWidth={8} />
            <rect x={-90} y={-170} width={180} height={140} fill="none" stroke="#e02a2a" strokeWidth={8} />
            <ellipse cx={0} cy={60} rx={120} ry={26} fill="none" stroke="#ff6a1a" strokeWidth={12} />
          </g>
        )}
        {/* wind-resistance flow lines */}
        <g transform={`translate(${CX}, ${CY + bob}) rotate(${flowAngle})`} opacity={linesIn}>
          {LINES.map(({p, d}) => {
            const near = 1 - Math.min(1, Math.abs(p) / 360);
            return (
              <g key={p} filter="url(#glow2)">
                <polyline points={d} fill="none" stroke="#ff9a2e" strokeOpacity={0.18 + near * 0.25} strokeWidth={10} />
                <polyline
                  points={d}
                  fill="none"
                  stroke="#ffd08a"
                  strokeWidth={3 + near * 2}
                  strokeDasharray="70 50"
                  strokeDashoffset={-dist * 0.9 - Math.abs(p) * 2}
                  strokeLinecap="round"
                  opacity={0.55 + near * 0.45}
                />
              </g>
            );
          })}
        </g>
        <Ball x={CX} y={CY + bob} r={BR} spin={spin} glow={0.9} texture />
        {/* spin indicator */}
        <g transform={`translate(${CX}, ${CY + bob}) rotate(${spin * 0.6})`} opacity={linesIn} filter="url(#glow2)">
          {[0, 120, 240].map((o) => (
            <path
              key={o}
              transform={`rotate(${o})`}
              d={`M ${BR + 36} 0 A ${BR + 36} ${BR + 36} 0 0 0 ${(BR + 36) * Math.cos(-1)} ${(BR + 36) * Math.sin(-1)}`}
              fill="none"
              stroke="#ffb347"
              strokeWidth={8}
              strokeLinecap="round"
            />
          ))}
        </g>
      </svg>
      <Vignette strength={0.7} />
      <ShotClock time={clock} top={110} scale={0.72} />
      <Caption
        text="BACKSPIN = STABLE FLIGHT"
        sub="The spinning ball cuts a smooth path through the air and holds its line"
        opacity={fadeInOut(f, 20, 40, 120, 140)}
        y={1460}
        size={52}
      />
      <div style={{position: 'absolute', inset: 0, background: '#fff3dc', opacity: interpolate(f, [138, 150], [0, 0.8], clamp)}} />
    </AbsoluteFill>
  );
};
