import React from 'react';
import {C} from '../theme';

/** Simple umbrella held above a passer-by (local coords match BlockyAvatar). */
export const Umbrella: React.FC<{x: number; y: number; s?: number; tilt?: number}> = ({x, y, s = 1, tilt = -8}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt} 0 -300)`}>
    <path d="M 70 -200 V -330" stroke={C.dark3} strokeWidth={5} />
    <path d="M -80 -320 Q 70 -440 220 -320 Q 185 -335 145 -320 Q 110 -340 70 -320 Q 30 -340 -5 -320 Q -45 -335 -80 -320 Z" fill={C.dark1} />
    <path d="M -80 -320 Q 70 -440 220 -320" fill="none" stroke={C.light} strokeWidth={2} opacity={0.18} />
  </g>
);
