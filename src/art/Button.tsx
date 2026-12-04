import React from 'react';
import {SIL, acc, ink} from '../theme';

type Props = {p: string; x: number; y: number; s?: number; glow?: number; pressed?: number};

/** Heavy, glossy black button in a metal housing, slight 3/4 top view. */
export const Button: React.FC<Props> = ({p, x, y, s = 1, glow = 0, pressed = 0}) => {
  const d = pressed * 18;
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      <ellipse cx={20} cy={95} rx={250} ry={66} fill="#000" opacity={0.75} filter={`url(#${p}-blur12)`} />
      {glow > 0 && <ellipse cx={0} cy={10} rx={360} ry={170} fill={`url(#${p}-red)`} opacity={glow} />}
      {/* housing */}
      <path d="M -200 20 L -200 66 A 200 64 0 0 0 200 66 L 200 20 Z" fill="#14171E" />
      <path d="M -200 20 L -200 66 A 200 64 0 0 0 200 66 L 200 20 Z" fill={`url(#${p}-side)`} />
      <ellipse cx={0} cy={20} rx={200} ry={64} fill="#181B22" />
      <ellipse cx={0} cy={20} rx={200} ry={64} fill="none" stroke={ink(0.22)} strokeWidth={2} />
      <ellipse cx={0} cy={24} rx={160} ry={50} fill={SIL} />
      {/* red ring */}
      <ellipse cx={0} cy={24} rx={160} ry={50} fill="none" stroke={acc(0.25 + 0.75 * glow)} strokeWidth={5} />
      {/* cap */}
      <g transform={`translate(0, ${d})`}>
        <path d="M -142 -34 L -142 14 A 142 45 0 0 0 142 14 L 142 -34 Z" fill="#07090D" />
        <path d="M -142 -34 L -142 14 A 142 45 0 0 0 142 14 L 142 -34 Z" fill={`url(#${p}-side)`} />
        <ellipse cx={0} cy={-34} rx={142} ry={45} fill="#0A0C11" />
        <ellipse cx={0} cy={-34} rx={142} ry={45} fill={`url(#${p}-cap)`} />
        <ellipse cx={0} cy={-34} rx={142} ry={45} fill="none" stroke={ink(0.3)} strokeWidth={2} />
        <path d="M -104 -52 Q -40 -76 40 -72" stroke={ink(0.65)} strokeWidth={7} strokeLinecap="round" fill="none" filter={`url(#${p}-blur4)`} />
        <path d="M -96 -54 Q -40 -72 20 -70" stroke={ink(0.8)} strokeWidth={3} strokeLinecap="round" fill="none" />
        <ellipse cx={0} cy={-34} rx={142} ry={45} fill={acc(0.12 * glow)} />
      </g>
    </g>
  );
};
