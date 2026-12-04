import React from 'react';
import {useCurrentFrame} from 'remotion';
import {easeOut, prog} from '../anim';
import {ACCENT, BG, FONT, INK, acc, ink} from '../theme';

type Props = {x: number; y: number; at: number; label: string; accent?: boolean; labelSide?: 'left' | 'right'};

/** Drop-in location pin with a pulsing ring and a small label. */
export const MapPin: React.FC<Props> = ({x, y, at, label, accent, labelSide = 'right'}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 12, easeOut);
  if (f < at) return null;
  const col = accent ? ACCENT : INK;
  const pulse = ((f - at) % 36) / 36;
  return (
    <g transform={`translate(${x}, ${y - (1 - p) * 120})`} opacity={p}>
      <ellipse cx={0} cy={0} rx={60 * pulse + 10} ry={(60 * pulse + 10) * 0.4} fill="none" stroke={accent ? acc(1 - pulse) : ink(1 - pulse)} strokeWidth={3} />
      <path d="M0 0 C -8 -22, -34 -40, -34 -66 A 34 34 0 1 1 34 -66 C 34 -40, 8 -22, 0 0 Z" fill={col} />
      <circle cx={0} cy={-66} r={13} fill={BG} />
      <g transform={`translate(${labelSide === 'right' ? 48 : -48}, -66)`}>
        <text textAnchor={labelSide === 'right' ? 'start' : 'end'} y={13} fill={INK} fontFamily={FONT} fontWeight={800} fontSize={38} letterSpacing="0.1em"
          style={{paintOrder: 'stroke'}} stroke={BG} strokeWidth={8}>
          {label}
        </text>
      </g>
    </g>
  );
};
