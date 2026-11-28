import React from 'react';

const mod = (a: number, n: number) => ((a % n) + n) % n;
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const CROWD_COLORS = ['#7a2a1e', '#c8102e', '#3b2a22', '#e9dcc4', '#5b3a28', '#a3241c', '#2b1e18', '#d9a06a', '#8f6a4a'];
const SKINS = ['#8a5a3b', '#c99470', '#5e3923', '#e1b48e', '#a46b46'];

export const Arena: React.FC<{
  frame: number;
  camX?: number;
  horizon?: number;
  energy?: number;
  blur?: number;
  lightGlow?: number;
}> = ({frame, camX = 0, horizon = 1480, energy = 0.3, blur = 7, lightGlow = 1}) => {
  const rows = 7;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="arenaBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120804" />
          <stop offset="0.5" stopColor="#3a1a0b" />
          <stop offset="1" stopColor="#5a2a10" />
        </linearGradient>
        <radialGradient id="lampGlow">
          <stop offset="0" stopColor="#fff3d0" stopOpacity={0.95} />
          <stop offset="0.25" stopColor="#ffc777" stopOpacity={0.5} />
          <stop offset="1" stopColor="#ff9a3c" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe2a8" stopOpacity={0.35} />
          <stop offset="1" stopColor="#ffb560" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a4a1e" />
          <stop offset="0.35" stopColor="#c47a3a" />
          <stop offset="1" stopColor="#e7aa66" />
        </linearGradient>
        <filter id="crowdBlur" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={blur} />
        </filter>
        <filter id="softBlur">
          <feGaussianBlur stdDeviation={18} />
        </filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#arenaBg)" />

      {/* crowd */}
      <g filter="url(#crowdBlur)">
        {Array.from({length: rows}).map((_, r) => {
          const row = rows - 1 - r; // draw far rows first
          const sc = 0.55 + row * 0.12;
          const y = horizon - 70 - (rows - 1 - row) * 105;
          const spacing = 64 * sc;
          const par = 0.25 + row * 0.07;
          const count = Math.ceil(1240 / spacing) + 1;
          return (
            <g key={r} opacity={0.55 + row * 0.06}>
              {Array.from({length: count}).map((__, i) => {
                const idx = i + Math.floor((camX * par) / spacing);
                const seed = idx * 13 + row * 101;
                const x = i * spacing - mod(camX * par, spacing) - 80 + rand(seed) * 18;
                const bob = energy * Math.abs(Math.sin(frame * (0.18 + rand(seed + 3) * 0.12) + seed)) * 26 * sc;
                const cy = y - bob;
                const col = CROWD_COLORS[Math.floor(rand(seed + 1) * CROWD_COLORS.length)];
                const skin = SKINS[Math.floor(rand(seed + 2) * SKINS.length)];
                const armsUp = energy > 0.6 && rand(seed + 5) > 0.35;
                return (
                  <g key={i}>
                    {armsUp && (
                      <path
                        d={`M ${x - 22 * sc} ${cy + 10} L ${x - 34 * sc} ${cy - 46 * sc} M ${x + 22 * sc} ${cy + 10} L ${x + 34 * sc} ${cy - 46 * sc}`}
                        stroke={skin}
                        strokeWidth={12 * sc}
                        strokeLinecap="round"
                      />
                    )}
                    <rect x={x - 28 * sc} y={cy + 8 * sc} width={56 * sc} height={80 * sc} rx={22 * sc} fill={col} />
                    <circle cx={x} cy={cy - 8 * sc} r={20 * sc} fill={skin} />
                  </g>
                );
              })}
            </g>
          );
        })}
        {/* camera flashes */}
        {energy > 0.6 &&
          Array.from({length: 10}).map((_, i) => {
            const on = rand(Math.floor(frame / 3) * 7 + i) > 0.82;
            return on ? (
              <circle key={i} cx={rand(i * 3 + Math.floor(frame / 3)) * 1080} cy={horizon - 120 - rand(i * 5 + Math.floor(frame / 3)) * 600} r={14} fill="#fff" />
            ) : null;
          })}
      </g>

      {/* ceiling lights */}
      {Array.from({length: 9}).map((_, i) => {
        const x = mod(i * 170 - camX * 0.12, 1530) - 225;
        const y = 90 + (i % 2) * 70;
        const flick = 0.85 + 0.15 * Math.sin(frame * 0.07 + i);
        return (
          <g key={i} opacity={lightGlow}>
            <circle cx={x} cy={y} r={170 * flick} fill="url(#lampGlow)" />
            <circle cx={x} cy={y} r={16} fill="#fffaf0" />
          </g>
        );
      })}
      {/* spotlight cones */}
      {[0, 1, 2].map((i) => {
        const sway = Math.sin(frame * 0.02 + i * 2) * 60;
        const top = 200 + i * 340 - mod(camX * 0.05, 120);
        return (
          <polygon
            key={i}
            points={`${top - 30},0 ${top + 30},0 ${top + 260 + sway},${horizon} ${top - 260 + sway},${horizon}`}
            fill="url(#cone)"
            opacity={0.6 * lightGlow}
            style={{mixBlendMode: 'screen'}}
          />
        );
      })}

      {horizon < 1920 && (
        <>
          {/* LED board */}
          <rect x={0} y={horizon - 56} width={1080} height={56} fill="#2a0a08" />
          <g opacity={0.9}>
            {Array.from({length: 6}).map((_, i) => (
              <text
                key={i}
                x={mod(i * 360 - camX * 0.6, 2160) - 360}
                y={horizon - 16}
                fontSize={38}
                fontWeight={900}
                fontFamily="'DejaVu Sans', Arial, sans-serif"
                fill={i % 2 ? '#ffb347' : '#ff3b3b'}
                style={{filter: 'drop-shadow(0 0 8px rgba(255,80,40,0.9))'}}
              >
                {i % 2 ? '★ DEFENSE ★' : 'CHICAGO'}
              </text>
            ))}
          </g>
          {/* floor */}
          <rect x={0} y={horizon} width={1080} height={1920 - horizon} fill="url(#floorGrad)" />
          {Array.from({length: 26}).map((_, i) => {
            const x0 = mod(i * 80 - camX, 2080) - 500;
            const x1 = 540 + (x0 - 540) * 3.4;
            return <line key={i} x1={x0} y1={horizon} x2={x1} y2={1920} stroke="#6a3410" strokeOpacity={0.35} strokeWidth={2} />;
          })}
          {Array.from({length: 8}).map((_, i) => {
            const y = horizon + (1920 - horizon) * Math.pow((i + 1) / 9, 1.5);
            return <line key={i} x1={0} y1={y} x2={1080} y2={y} stroke="#6a3410" strokeOpacity={0.15} strokeWidth={1.5} />;
          })}
          {/* painted court lines */}
          {(() => {
            const x0 = mod(700 - camX * 1.0, 2400) - 400;
            const x1 = 540 + (x0 - 540) * 3.4;
            return (
              <>
                <polygon points={`${x0},${horizon} ${x0 + 520},${horizon} ${540 + (x0 + 520 - 540) * 3.4},1920 ${x1},1920`} fill="#a01026" opacity={0.55} />
                <line x1={x0} y1={horizon} x2={x1} y2={1920} stroke="#fff6e6" strokeWidth={9} opacity={0.85} />
              </>
            );
          })()}
          <rect x={0} y={horizon + 26} width={1080} height={8} fill="#fff6e6" opacity={0.7} />
          {/* reflections of lights */}
          <g filter="url(#softBlur)" opacity={0.55 * lightGlow}>
            {Array.from({length: 9}).map((_, i) => {
              const x = mod(i * 170 - camX * 0.12, 1530) - 225;
              return <ellipse key={i} cx={x} cy={horizon + 140} rx={40} ry={110} fill="#fff1cf" />;
            })}
          </g>
        </>
      )}
    </svg>
  );
};

export const Vignette: React.FC<{strength?: number; tint?: string}> = ({strength = 0.7, tint = '0,0,0'}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background: `radial-gradient(ellipse at 50% 45%, rgba(${tint},0) 45%, rgba(${tint},${strength}) 100%)`,
    }}
  />
);
