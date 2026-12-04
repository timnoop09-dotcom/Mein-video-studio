import React from 'react';
import {SIL, ink} from '../theme';

type Props = {p: string; x: number; y: number; s?: number; rot?: number; light?: number};

/**
 * Right hand coming in from the top-right, index finger extended downward.
 * (x, y) is the fingertip.
 */
export const Hand: React.FC<Props> = ({p, x, y, s = 1, rot = 0, light = 1}) => {
  const outline =
    'M -26 -250 L -27 -40 C -27 -8 -14 8 0 8 C 14 8 27 -8 27 -40 L 30 -232 ' + // index finger
    'C 44 -196 92 -192 102 -228 ' + // curled middle
    'C 112 -206 150 -206 158 -242 ' + // ring
    'C 170 -230 196 -236 198 -270 ' + // pinky
    'L 206 -360 C 214 -400 232 -440 262 -490 ' + // hand edge to wrist
    'L 330 -620 L 250 -1100 L 20 -1100 L 40 -560 ' + // sleeve
    'C 44 -500 40 -470 24 -440 ' + // wrist inner
    'C -10 -400 -66 -350 -64 -296 ' + // thumb
    'C -62 -270 -44 -256 -26 -250 Z';
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${s})`}>
      <path d={outline} fill="#000" opacity={0.5} transform="translate(30, 40)" filter={`url(#${p}-blur30)`} />
      <path d={outline} fill="#12141A" />
      {/* sleeve */}
      <path d="M 262 -490 L 330 -620 L 250 -1100 L 20 -1100 L 40 -560 C 44 -520 40 -500 30 -480 C 120 -470 200 -480 262 -490 Z" fill={SIL} />
      <path d="M 30 -480 C 120 -470 200 -480 262 -490" stroke={ink(0.18)} strokeWidth={3} fill="none" />
      {/* knuckle creases + fold lines */}
      <path d="M -18 -150 Q 0 -144 18 -150" stroke={ink(0.18)} strokeWidth={2.5} fill="none" />
      <path d="M -18 -90 Q 0 -84 18 -90" stroke={ink(0.14)} strokeWidth={2} fill="none" />
      <path d="M 40 -228 C 52 -214 80 -212 92 -232" stroke={SIL} strokeWidth={3} fill="none" />
      <path d="M 110 -232 C 120 -220 144 -220 152 -240" stroke={SIL} strokeWidth={3} fill="none" />
      <path d="M 40 -300 C 90 -320 150 -320 196 -300" stroke={ink(0.06)} strokeWidth={10} fill="none" filter={`url(#${p}-blur4)`} />
      {/* fingernail */}
      <path d="M -15 -30 C -15 -8 15 -8 15 -30 L 14 -62 C 6 -66 -6 -66 -14 -62 Z" fill={ink(0.1)} stroke={ink(0.22)} strokeWidth={1.5} />
      {/* warm rim light (lamp side) */}
      <path d="M -26 -250 L -27 -40 C -27 -8 -14 8 0 8" stroke={ink(0.55 * light)} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M 24 -440 C -10 -400 -66 -350 -64 -296 C -62 -270 -44 -256 -26 -250" stroke={ink(0.4 * light)} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M -26 -250 L -27 -40" stroke={ink(0.35 * light)} strokeWidth={14} fill="none" filter={`url(#${p}-blur12)`} />
    </g>
  );
};
