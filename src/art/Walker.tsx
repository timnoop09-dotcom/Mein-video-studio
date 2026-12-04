import React from 'react';
import {SIL, ink} from '../theme';

type Props = {
  x: number; y: number; s?: number; phase: number; // phase in radians (walk cycle)
  kind: 'umbrella' | 'hood'; dir?: 1 | -1; rim?: number; still?: boolean; umbrellaDrop?: number; opacity?: number; bodyOpacity?: number;
};

/** Anonymous pedestrian silhouette: umbrella or hood, coat, walking legs. (x, y) = feet. */
export const Walker: React.FC<Props> = ({x, y, s = 1, phase, kind, dir = 1, rim = 0.3, still = false, umbrellaDrop = 0, opacity = 1, bodyOpacity = 1}) => {
  const sw = still ? 0 : Math.sin(phase);
  const bob = still ? 0 : Math.abs(Math.cos(phase)) * 6;
  const legA = sw * 22;
  const legB = -sw * 22;
  return (
    <g transform={`translate(${x}, ${y}) scale(${s * dir}, ${s})`} opacity={opacity}>
      <g opacity={bodyOpacity}>
      <ellipse cx={0} cy={4} rx={70} ry={10} fill="#000" opacity={0.5} />
      {/* reflection */}
      <g transform="scale(1,-0.6)" opacity={0.18}>
        <path d="M -38 -150 L 38 -150 L 30 -320 L -30 -320 Z" fill={ink(0.4)} />
      </g>
      </g>
      <g transform={`translate(0, ${-bob})`}>
        <g opacity={bodyOpacity}>
        {/* legs */}
        <path d={`M -10 -150 L ${-10 + legA} -4`} stroke={SIL} strokeWidth={22} strokeLinecap="round" />
        <path d={`M 10 -150 L ${10 + legB} -4`} stroke={SIL} strokeWidth={22} strokeLinecap="round" />
        {/* coat */}
        <path d="M -44 -330 C -56 -260, -50 -190, -42 -140 L 42 -140 C 50 -190, 56 -260, 44 -330 C 30 -346, -30 -346, -44 -330 Z" fill={SIL} />
        <path d="M 44 -330 C 56 -260, 50 -190, 42 -140" stroke={ink(rim)} strokeWidth={3} fill="none" />
        {/* arm */}
        <path d={kind === 'umbrella' ? 'M 30 -320 C 50 -290, 40 -260, 10 -250' : `M 34 -318 C 46 -270, ${42 + sw * 10} -230, ${36 + sw * 14} -196`} stroke={SIL} strokeWidth={20} fill="none" strokeLinecap="round" />
        {kind === 'hood' && (
          <g>
            <path d="M -36 -340 C -44 -400, -20 -436, 6 -436 C 36 -436, 50 -404, 44 -360 C 40 -344, 30 -336, 20 -334 Z" fill={SIL} />
            <path d="M 6 -436 C 36 -436, 50 -404, 44 -360" stroke={ink(rim)} strokeWidth={3} fill="none" />
            <path d="M 18 -412 C 32 -404, 36 -380, 30 -356 L 16 -352 C 20 -372, 18 -396, 10 -408 Z" fill="#000" />
          </g>
        )}
        {kind === 'umbrella' && <circle cx={0} cy={-366} r={28} fill={SIL} />}
        </g>
        {kind === 'umbrella' && (
          <g>
            <g transform={`translate(${umbrellaDrop * -47}, ${umbrellaDrop * 305}) rotate(${umbrellaDrop * 60}, 10, -250)`}>
              <line x1={10} y1={-250} x2={4} y2={-470} stroke={SIL} strokeWidth={5} />
              <path d="M -110 -440 C -100 -520, 110 -520, 120 -440 C 90 -452, 70 -452, 45 -440 C 20 -452, -10 -452, -35 -440 C -60 -452, -85 -452, -110 -440 Z" fill="#0A0C11" />
              <path d="M -110 -440 C -100 -520, 110 -520, 120 -440" stroke={ink(rim + 0.1 + 0.25 * umbrellaDrop)} strokeWidth={3} fill="none" />
              <path d="M 4 -490 L 4 -510" stroke={SIL} strokeWidth={4} />
            </g>
          </g>
        )}
      </g>
    </g>
  );
};
