import React from 'react';

export const BallDefs: React.FC = () => (
  <defs>
    <radialGradient id="ballGrad" cx="0.38" cy="0.32" r="0.75">
      <stop offset="0" stopColor="#ffb066" />
      <stop offset="0.5" stopColor="#e2681c" />
      <stop offset="1" stopColor="#8a3208" />
    </radialGradient>
    <radialGradient id="ballShade" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#fff2d0" stopOpacity={0.45} />
      <stop offset="0.25" stopColor="#fff2d0" stopOpacity={0} />
      <stop offset="0.8" stopColor="#2a0c00" stopOpacity={0} />
      <stop offset="1" stopColor="#2a0c00" stopOpacity={0.55} />
    </radialGradient>
    <radialGradient id="ballGlow">
      <stop offset="0" stopColor="#ffb35c" stopOpacity={0.7} />
      <stop offset="1" stopColor="#ffb35c" stopOpacity={0} />
    </radialGradient>
    <pattern id="pebble" width="9" height="9" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.3" fill="#6a2504" opacity="0.35" />
      <circle cx="7.5" cy="7" r="1.1" fill="#ffd2a0" opacity="0.18" />
    </pattern>
  </defs>
);

export const Ball: React.FC<{x: number; y: number; r: number; spin: number; glow?: number; texture?: boolean}> = ({
  x,
  y,
  r,
  spin,
  glow = 0,
  texture = false,
}) => (
  <g transform={`translate(${x},${y})`}>
    {glow > 0 && <circle r={r * 1.9} fill="url(#ballGlow)" opacity={glow} />}
    <circle r={r} fill="url(#ballGrad)" />
    {texture && (
      <g transform={`rotate(${spin})`}>
        <circle r={r} fill="url(#pebble)" />
      </g>
    )}
    <g
      transform={`rotate(${spin})`}
      stroke="#2e1004"
      strokeWidth={Math.max(1.5, r * 0.055)}
      fill="none"
      strokeLinecap="round"
    >
      <line x1={-r} y1={0} x2={r} y2={0} />
      <line x1={0} y1={-r} x2={0} y2={r} />
      <path d={`M ${-r * 0.72} ${-r * 0.69} Q ${-r * 0.22} 0 ${-r * 0.72} ${r * 0.69}`} />
      <path d={`M ${r * 0.72} ${-r * 0.69} Q ${r * 0.22} 0 ${r * 0.72} ${r * 0.69}`} />
    </g>
    <circle r={r} fill="url(#ballShade)" />
    <circle r={r} fill="none" stroke="#ffcf8a" strokeOpacity={0.5} strokeWidth={Math.max(1, r * 0.03)} />
  </g>
);
