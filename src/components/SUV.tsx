import React from 'react';
import {C} from '../theme';

/** Matte-black blocky luxury SUV, side view, facing right. Origin = ground under rear wheel centre-ish. */
export const SUV: React.FC<{x: number; y: number; s?: number; t: number; wheelSpin?: number; lights?: number; bounce?: number}> = ({
  x,
  y,
  s = 1,
  t,
  wheelSpin = 0,
  lights = 1,
  bounce = 0,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={210} cy={4} rx={300} ry={22} fill="url(#shadowBlob)" />
    {/* headlight beam */}
    <path d="M 460 -120 L 1400 -260 L 1400 40 Z" fill="url(#beam)" opacity={0.55 * lights} />
    <g transform={`translate(0 ${bounce})`}>
      <path d="M -40 -70 L -40 -190 L 40 -270 L 330 -270 L 400 -190 L 470 -175 L 480 -70 Z" fill="#080B14" />
      <path d="M -40 -70 L -40 -190 L 40 -270 L 330 -270 L 400 -190 L 470 -175 L 480 -70 Z" fill="url(#gloss)" opacity={0.7} />
      {/* windows */}
      <path d="M 0 -190 L 55 -248 L 170 -248 L 170 -190 Z" fill={C.dark2} />
      <path d="M 185 -190 L 185 -248 L 318 -248 L 375 -190 Z" fill={C.dark2} />
      <path d="M 10 -196 L 60 -244 L 100 -244 Z" fill={C.light} opacity={0.12} />
      {/* body lines */}
      <path d="M -40 -150 H 478" stroke={C.dark4} strokeWidth={2} opacity={0.7} />
      <path d="M 175 -190 V -80" stroke="#000" strokeWidth={3} />
      <rect x={140} y={-142} width={24} height={5} rx={2} fill={C.dark4} />
      <rect x={300} y={-142} width={24} height={5} rx={2} fill={C.dark4} />
      {/* lights */}
      <rect x={452} y={-168} width={26} height={14} rx={4} fill={C.light} opacity={lights} filter="url(#glowRed)" />
      <ellipse cx={470} cy={-160} rx={60} ry={34} fill="url(#whiteGlow)" opacity={lights} />
      <rect x={-42} y={-178} width={10} height={40} rx={3} fill={C.accent} opacity={0.4 + 0.6 * lights} filter="url(#glowRed)" />
      <path d="M -40 -270 L 330 -270" stroke={C.light} strokeWidth={2} opacity={0.25} />
    </g>
    {[60, 370].map((wx) => (
      <g key={wx} transform={`translate(${wx} -48)`}>
        <circle r={52} fill="#030407" />
        <circle r={32} fill={C.dark3} />
        <g transform={`rotate(${wheelSpin})`}>
          {[0, 60, 120].map((a) => (
            <rect key={a} x={-3} y={-30} width={6} height={60} fill={C.dark5} transform={`rotate(${a})`} />
          ))}
        </g>
        <circle r={8} fill={C.light2} />
      </g>
    ))}
    {/* street reflection */}
    <g transform="scale(1 -0.35) translate(0 -20)" opacity={0.15}>
      <path d="M -40 -70 L -40 -190 L 40 -270 L 330 -270 L 400 -190 L 470 -175 L 480 -70 Z" fill="#000" />
      <rect x={452} y={-168} width={26} height={14} fill={C.light} />
    </g>
    {t < 0 && null}
  </g>
);
