import React from 'react';
import {useCurrentFrame} from 'remotion';
import {easeOut, prog} from '../anim';
import {ACCENT, BG, FONT, INK, acc, ink} from '../theme';

type Props = {
  x: number; y: number; // anchor (what we point at)
  lx: number; ly: number; // label box position (left edge, center y)
  text: string;
  sub?: string;
  at: number; // appear frame
  accent?: boolean;
  size?: number;
};

/** Callout box with an animated leader line, drawn in scene (SVG) space. */
export const CalloutLabel: React.FC<Props> = ({x, y, lx, ly, text, sub, at, accent, size = 34}) => {
  const f = useCurrentFrame();
  const line = prog(f, at, at + 10);
  const box = prog(f, at + 6, at + 16);
  if (f < at) return null;
  const col = accent ? ACCENT : INK;
  const wBox = Math.max(text.length, (sub ?? '').length * 0.62) * size * 0.66 + 44;
  const hBox = sub ? size * 2.35 : size * 1.7;
  const ex = lx;
  const ey = ly;
  const len = Math.hypot(ex - x, ey - y);
  return (
    <g>
      <circle cx={x} cy={y} r={7 + 10 * (1 - line)} fill="none" stroke={col} strokeWidth={3} opacity={line} />
      <circle cx={x} cy={y} r={5} fill={col} opacity={line} />
      <line x1={x} y1={y} x2={ex} y2={ey} stroke={col} strokeWidth={3} strokeDasharray={len} strokeDashoffset={len * (1 - line)} />
      <g opacity={box} transform={`translate(${ex + (lx < x ? -wBox : 0)}, ${ey - hBox / 2})`}>
        <rect width={wBox} height={hBox} rx={10} fill={BG} fillOpacity={0.82} stroke={accent ? acc(0.9) : ink(0.55)} strokeWidth={2.5} />
        <rect width={6} height={hBox} rx={3} fill={col} x={lx < x ? wBox - 6 : 0} />
        <text x={22} y={sub ? size * 1.05 : hBox / 2 + size * 0.36} fill={INK} fontFamily={FONT} fontWeight={800} fontSize={size} letterSpacing="0.06em">
          {text}
        </text>
        {sub && (
          <text x={22} y={size * 1.95} fill={ink(0.7)} fontFamily={FONT} fontWeight={500} fontSize={size * 0.62} letterSpacing="0.08em">
            {sub}
          </text>
        )}
      </g>
    </g>
  );
};
