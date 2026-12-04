import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {flicker} from '../anim';
import {BG, SIL, ink} from '../theme';

/** Rainy night street in a far-away city: skyline, warm lamps, wet reflective ground. */
export const Street: React.FC<{p: string; horizon?: number; lampOn?: (i: number, f: number) => number}> = ({p, horizon = 1180, lampOn}) => {
  const f = useCurrentFrame();
  const lamps = [130, 540, 950];
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill={BG} />
      <ellipse cx={540} cy={horizon - 200} rx={900} ry={380} fill={ink(0.05)} filter={`url(#${p}-blur60)`} />
      {/* far skyline */}
      {new Array(14).fill(0).map((_, i) => {
        const w = 70 + random(`bw${i}`) * 90;
        const h = 260 + random(`bh${i}`) * 520;
        const x = i * 80 - 40;
        return (
          <g key={i}>
            <rect x={x} y={horizon - h} width={w} height={h} fill="#0D1016" />
            {new Array(Math.floor(h / 46)).fill(0).map((_, j) =>
              new Array(3).fill(0).map((__, k) =>
                random(`win${i}-${j}-${k}`) < 0.28 ? (
                  <rect key={`${j}-${k}`} x={x + 12 + k * (w - 24) / 3} y={horizon - h + 20 + j * 46} width={(w - 40) / 3} height={22} fill={ink(0.12 + 0.18 * random(`wa${i}${j}${k}`))} />
                ) : null,
              ),
            )}
          </g>
        );
      })}
      {/* near buildings, darker */}
      <path d={`M 0 ${horizon} L 0 ${horizon - 700} L 120 ${horizon - 700} L 120 ${horizon - 520} L 210 ${horizon - 520} L 210 ${horizon} Z`} fill={SIL} />
      <path d={`M 1080 ${horizon} L 1080 ${horizon - 820} L 930 ${horizon - 820} L 930 ${horizon - 600} L 860 ${horizon - 600} L 860 ${horizon} Z`} fill={SIL} />
      {/* ground */}
      <rect x={0} y={horizon} width={1080} height={1920 - horizon} fill="#0B0D13" />
      <rect x={0} y={horizon} width={1080} height={4} fill={ink(0.1)} />
      {/* lamps + reflections */}
      {lamps.map((lx, i) => {
        const on = (lampOn ? lampOn(i, f) : 1) * flicker(`sl${i}`, f, 0.05);
        const top = horizon - 640;
        return (
          <g key={i}>
            <ellipse cx={lx} cy={top + 30} rx={260} ry={260} fill={`url(#${p}-warm)`} opacity={0.9 * on} />
            <path d={`M ${lx - 30} ${top + 40} L ${lx + 30} ${top + 40} L ${lx + 200} ${horizon + 40} L ${lx - 200} ${horizon + 40} Z`} fill={ink(0.06 * on)} filter={`url(#${p}-blur30)`} />
            <rect x={lx - 5} y={top + 30} width={10} height={640} fill={SIL} />
            <path d={`M ${lx - 34} ${top + 36} L ${lx + 34} ${top + 36} L ${lx + 20} ${top} L ${lx - 20} ${top} Z`} fill={SIL} />
            <ellipse cx={lx} cy={top + 38} rx={26} ry={7} fill={ink(0.95 * on)} />
            {/* reflection streak on wet ground */}
            <rect x={lx - 26} y={horizon + 10} width={52} height={560} fill={ink(0.16 * on)} filter={`url(#${p}-blur12)`} />
          </g>
        );
      })}
      {/* puddle ripples */}
      {new Array(10).fill(0).map((_, i) => {
        const t = ((f + i * 9) % 40) / 40;
        const cx = 80 + random(`pr${i}`) * 920;
        const cy = horizon + 120 + random(`pry${i}`) * 600;
        return <ellipse key={i} cx={cx} cy={cy} rx={10 + t * 50} ry={(10 + t * 50) * 0.22} fill="none" stroke={ink(0.22 * (1 - t))} strokeWidth={2} />;
      })}
    </g>
  );
};
