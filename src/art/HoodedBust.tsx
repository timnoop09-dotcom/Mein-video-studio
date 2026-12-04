import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {SIL, ink} from '../theme';

/** Front view of a hooded stranger: face lost in the dark of the hood, backlit by street lamps. (x, y) = face center. */
export const HoodedBust: React.FC<{p: string; x: number; y: number; s?: number; reveal?: number}> = ({p, x, y, s = 1, reveal = 0}) => {
  const f = useCurrentFrame();
  const breathe = Math.sin(f / 20) * 3;
  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${s})`}>
      {/* shoulders / coat */}
      <path d="M -400 440 C -370 260, -260 190, -150 165 L 150 165 C 260 190, 370 260, 400 440 L 440 1200 L -440 1200 Z" fill={SIL} />
      <path d="M 150 165 C 260 190, 370 260, 400 440 L 440 1200" stroke={ink(0.3)} strokeWidth={3} fill="none" />
      <path d="M -150 165 C -260 190, -370 260, -400 440 L -440 1200" stroke={ink(0.18)} strokeWidth={3} fill="none" />
      <path d="M 0 200 L 0 1200" stroke="#000" strokeWidth={4} />
      {/* hood */}
      <path d="M -195 165 C -250 40, -235 -205, -120 -295 C -60 -338, 60 -338, 120 -295 C 235 -205, 250 40, 195 165 C 120 210, -120 210, -195 165 Z" fill="#0B0D12" />
      <path d="M 120 -295 C 235 -205, 250 40, 195 165" stroke={ink(0.55)} strokeWidth={4} fill="none" />
      <path d="M 120 -295 C 235 -205, 250 40, 195 165" stroke={ink(0.3)} strokeWidth={18} fill="none" filter={`url(#${p}-blur12)`} />
      <path d="M -120 -295 C -235 -205, -250 40, -195 165" stroke={ink(0.3)} strokeWidth={3} fill="none" />
      <path d="M 0 -336 C 4 -300, 4 -270, 0 -236" stroke="#000" strokeWidth={3} fill="none" />
      {/* face void */}
      <path d="M -112 132 C -152 40, -142 -150, -72 -212 C -30 -242, 30 -242, 72 -212 C 142 -150, 152 40, 112 132 C 60 162, -60 162, -112 132 Z" fill="#000" />
      <path d="M -72 -212 C -30 -242, 30 -242, 72 -212 C 142 -150, 152 40, 112 132" stroke={ink(0.12)} strokeWidth={3} fill="none" />
      {/* barely-there jaw and nose tip */}
      {/* only a cold edge of light on one cheek, nothing recognisable */}
      <path d="M 96 -60 C 108 -10, 104 50, 84 100" stroke={ink(0.1 + 0.08 * reveal)} strokeWidth={4} fill="none" strokeLinecap="round" filter={`url(#${p}-blur4)`} />
      {/* drawstrings */}
      <path d="M -60 168 C -64 230, -70 290, -72 340" stroke={ink(0.22)} strokeWidth={4} fill="none" />
      <path d="M 60 168 C 64 230, 70 290, 72 340" stroke={ink(0.22)} strokeWidth={4} fill="none" />
      <rect x={-78} y={336} width={12} height={22} rx={4} fill={ink(0.3)} />
      <rect x={66} y={336} width={12} height={22} rx={4} fill={ink(0.3)} />
      {/* drips falling off the hood rim */}
      {new Array(6).fill(0).map((_, i) => {
        const sx = [-170, -120, 150, 185, -190, 110][i];
        const sy = [150, 175, 160, 140, 120, 178][i];
        const t = ((f + random(`dr${i}`) * 40) % 40) / 40;
        return <ellipse key={i} cx={sx} cy={sy + t * t * 420} rx={4} ry={8} fill={ink(0.45 * (1 - t))} />;
      })}
    </g>
  );
};
