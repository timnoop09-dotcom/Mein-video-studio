import React from 'react';
import {useCurrentFrame} from 'remotion';
import {AnimatedCounter} from '../components/AnimatedCounter';
import {easeOut, prog} from '../anim';
import {ACCENT, FONT, INK, SIL, acc, ink} from '../theme';

type Props = {
  p: string; x: number; y: number; s?: number; rot?: number;
  notifAt: number; // frame the notification slides in
  countFrom?: number; countTo?: number; countStart?: number; countEnd?: number;
  flash?: number; // 0..1 pulsing highlight
  time?: string;
};

/** Smartphone (top view) with a bank notification. Local size 300 x 610. */
export const Phone: React.FC<Props> = ({p, x, y, s = 1, rot = -7, notifAt, countFrom = 0, countTo = 10000000, countStart, countEnd, flash = 0, time = '23:47'}) => {
  const f = useCurrentFrame();
  const n = prog(f, notifAt, notifAt + 12, easeOut);
  const cs = countStart ?? notifAt + 4;
  const ce = countEnd ?? notifAt + 34;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${s})`}>
      {/* screen light spilling onto desk */}
      <ellipse cx={150} cy={305} rx={330} ry={420} fill={`url(#${p}-warm)`} opacity={0.35 + 0.5 * n + 0.3 * flash} />
      <rect x={10} y={22} width={300} height={610} rx={46} fill="#000" opacity={0.7} filter={`url(#${p}-blur12)`} />
      <rect x={0} y={0} width={300} height={610} rx={44} fill={SIL} stroke={ink(0.35)} strokeWidth={3} />
      <rect x={12} y={12} width={276} height={586} rx={34} fill="#0B0E15" />
      <rect x={12} y={12} width={276} height={586} rx={34} fill={ink(0.05 + 0.06 * n)} />
      <rect x={112} y={26} width={76} height={20} rx={10} fill={SIL} />
      <text x={150} y={150} textAnchor="middle" fill={ink(0.85)} fontFamily={FONT} fontWeight={300} fontSize={78} letterSpacing="-0.02em">{time}</text>
      <text x={150} y={188} textAnchor="middle" fill={ink(0.55)} fontFamily={FONT} fontWeight={500} fontSize={18} letterSpacing="0.08em">FRIDAY, DECEMBER 4</text>
      {/* notification card */}
      <g opacity={n} transform={`translate(0, ${(1 - n) * -40})`}>
        <rect x={22} y={226} width={256} height={150} rx={22} fill={ink(0.14 + 0.1 * flash)} stroke={acc(0.35 + 0.65 * flash)} strokeWidth={2 + 3 * flash} />
        <rect x={38} y={244} width={40} height={40} rx={10} fill={ACCENT} />
        <text x={58} y={273} textAnchor="middle" fill={INK} fontFamily={FONT} fontWeight={800} fontSize={26}>€</text>
        <text x={90} y={262} fill={ink(0.7)} fontFamily={FONT} fontWeight={700} fontSize={15} letterSpacing="0.1em">BANK · NOW</text>
        <text x={90} y={283} fill={INK} fontFamily={FONT} fontWeight={600} fontSize={18}>Incoming transfer</text>
        <AnimatedCounter from={countFrom} to={countTo} start={cs} end={ce} prefix="+€" decimals={0}
          x={38} y={340} fill={ACCENT} fontFamily={FONT} fontWeight={800} fontSize={31} letterSpacing="-0.01em" />
        <text x={38} y={364} fill={ink(0.6)} fontFamily={FONT} fontWeight={500} fontSize={14} letterSpacing="0.06em">TAX-FREE · AVAILABLE NOW</text>
      </g>
      <rect x={110} y={578} width={80} height={6} rx={3} fill={ink(0.5)} />
    </g>
  );
};
