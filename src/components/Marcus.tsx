import React from 'react';

/** Marcus: ~40, short hair, moustache, dark aviators, gold chain, burgundy leather jacket. */
export const M = {skin: '#4a2e22', skinLight: '#62402f', hair: '#140c0a', jacket: '#4a1a24', jacketDark: '#30101a', gold: '#f2c14e', lens: '#141018'};

/** Side profile facing left. (cx, cy) skull centre. glint 0..1 = sparkle on chain; shine = sweep across the lens. */
export const MarcusSide: React.FC<{cx: number; cy: number; r: number; glint?: number; shine?: number}> = ({cx, cy, r, glint = 0, shine = -1}) => {
  const k = r / 100;
  return (
    <g>
      <path d={`M ${cx - 260 * k} ${cy + 700 * k} Q ${cx - 230 * k} ${cy + 200 * k} ${cx - 40 * k} ${cy + 170 * k} Q ${cx + 200 * k} ${cy + 190 * k} ${cx + 260 * k} ${cy + 700 * k} Z`} fill={M.jacket} />
      <path d={`M ${cx - 60 * k} ${cy + 175 * k} L ${cx - 110 * k} ${cy + 420 * k}`} stroke={M.jacketDark} strokeWidth={26 * k} />
      <rect x={cx - 50 * k} y={cy + 60 * k} width={80 * k} height={140 * k} fill={M.skin} />
      {/* gold chain */}
      <path d={`M ${cx - 70 * k} ${cy + 165 * k} Q ${cx - 20 * k} ${cy + 260 * k} ${cx + 40 * k} ${cy + 170 * k}`} stroke={M.gold} strokeWidth={12 * k} fill="none" strokeDasharray={`${10 * k} ${4 * k}`} />
      <circle cx={cx} cy={cy} r={r} fill={M.skin} />
      <ellipse cx={cx - 25 * k} cy={cy + 30 * k} rx={85 * k} ry={75 * k} fill={M.skin} />
      {/* short hair, slightly receding */}
      <path d={`M ${cx + 98 * k} ${cy + 10 * k} Q ${cx + 100 * k} ${cy - 105 * k} ${cx - 10 * k} ${cy - 103 * k} Q ${cx - 70 * k} ${cy - 100 * k} ${cx - 80 * k} ${cy - 60 * k} Q ${cx - 20 * k} ${cy - 80 * k} ${cx + 60 * k} ${cy - 40 * k} L ${cx + 70 * k} ${cy + 20 * k} Z`} fill={M.hair} />
      <ellipse cx={cx + 25 * k} cy={cy + 10 * k} rx={15 * k} ry={22 * k} fill={M.skinLight} />
      {/* nose, moustache, closed mouth */}
      <path d={`M ${cx - 95 * k} ${cy + 5 * k} Q ${cx - 125 * k} ${cy + 35 * k} ${cx - 100 * k} ${cy + 45 * k}`} fill={M.skin} stroke={M.skin} strokeWidth={6 * k} />
      <path d={`M ${cx - 110 * k} ${cy + 55 * k} Q ${cx - 85 * k} ${cy + 48 * k} ${cx - 60 * k} ${cy + 60 * k}`} stroke={M.hair} strokeWidth={14 * k} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 100 * k} ${cy + 72 * k} L ${cx - 70 * k} ${cy + 74 * k}`} stroke="#22120c" strokeWidth={5 * k} strokeLinecap="round" />
      {/* aviators */}
      <path d={`M ${cx - 110 * k} ${cy - 25 * k} L ${cx - 40 * k} ${cy - 25 * k} Q ${cx - 40 * k} ${cy + 20 * k} ${cx - 75 * k} ${cy + 20 * k} Q ${cx - 108 * k} ${cy + 18 * k} ${cx - 110 * k} ${cy - 25 * k} Z`} fill={M.lens} stroke={M.gold} strokeWidth={4 * k} />
      <line x1={cx - 40 * k} y1={cy - 22 * k} x2={cx + 25 * k} y2={cy - 5 * k} stroke={M.gold} strokeWidth={4 * k} />
      {shine >= 0 && shine <= 1 && <line x1={cx - 108 * k + shine * 60 * k} y1={cy - 22 * k} x2={cx - 100 * k + shine * 60 * k} y2={cy + 16 * k} stroke="#fff" strokeWidth={6 * k} opacity={0.7} />}
      {glint > 0 && (
        <g transform={`translate(${cx - 20 * k} ${cy + 205 * k}) scale(${glint * k})`} opacity={glint}>
          <path d="M 0 -40 L 8 -8 L 40 0 L 8 8 L 0 40 L -8 8 L -40 0 L -8 -8 Z" fill="#fff6c0" />
        </g>
      )}
    </g>
  );
};

/** Front view. lensContent renders inside both lenses (reflections). */
export const MarcusFront: React.FC<{cx: number; cy: number; r: number; smile?: number; lens?: (cx: number, cy: number, k: number) => React.ReactNode}> = ({cx, cy, r, smile = 0, lens}) => {
  const k = r / 100;
  const lensPath = (x: number) => `M ${x - 55 * k} ${cy - 25 * k} L ${x + 55 * k} ${cy - 25 * k} Q ${x + 55 * k} ${cy + 40 * k} ${x} ${cy + 42 * k} Q ${x - 55 * k} ${cy + 40 * k} ${x - 55 * k} ${cy - 25 * k} Z`;
  return (
    <g>
      <defs>
        <clipPath id="lensL"><path d={lensPath(cx - 62 * k)} /></clipPath>
        <clipPath id="lensR"><path d={lensPath(cx + 62 * k)} /></clipPath>
      </defs>
      <path d={`M ${cx - 300 * k} ${cy + 650 * k} Q ${cx - 300 * k} ${cy + 200 * k} ${cx} ${cy + 180 * k} Q ${cx + 300 * k} ${cy + 200 * k} ${cx + 300 * k} ${cy + 650 * k} Z`} fill={M.jacket} />
      <path d={`M ${cx - 90 * k} ${cy + 190 * k} L ${cx - 30 * k} ${cy + 420 * k} M ${cx + 90 * k} ${cy + 190 * k} L ${cx + 30 * k} ${cy + 420 * k}`} stroke={M.jacketDark} strokeWidth={30 * k} />
      <rect x={cx - 45 * k} y={cy + 80 * k} width={90 * k} height={130 * k} fill={M.skin} />
      <path d={`M ${cx - 60 * k} ${cy + 175 * k} Q ${cx} ${cy + 290 * k} ${cx + 60 * k} ${cy + 175 * k}`} stroke={M.gold} strokeWidth={13 * k} fill="none" strokeDasharray={`${10 * k} ${4 * k}`} />
      <ellipse cx={cx} cy={cy} rx={108 * k} ry={122 * k} fill={M.skin} />
      <path d={`M ${cx - 106 * k} ${cy - 20 * k} Q ${cx - 110 * k} ${cy - 120 * k} ${cx} ${cy - 126 * k} Q ${cx + 110 * k} ${cy - 120 * k} ${cx + 106 * k} ${cy - 20 * k} Q ${cx + 80 * k} ${cy - 90 * k} ${cx} ${cy - 92 * k} Q ${cx - 80 * k} ${cy - 90 * k} ${cx - 106 * k} ${cy - 20 * k} Z`} fill={M.hair} />
      <ellipse cx={cx - 112 * k} cy={cy + 10 * k} rx={16 * k} ry={26 * k} fill={M.skinLight} />
      <ellipse cx={cx + 112 * k} cy={cy + 10 * k} rx={16 * k} ry={26 * k} fill={M.skinLight} />
      {[-62, 62].map((dx, i) => (
        <g key={dx}>
          <path d={lensPath(cx + dx * k)} fill={M.lens} stroke={M.gold} strokeWidth={5 * k} />
          {lens && <g clipPath={`url(#${i ? 'lensR' : 'lensL'})`}>{lens(cx + dx * k, cy + 8 * k, k)}</g>}
          <path d={`M ${cx + dx * k - 40 * k} ${cy - 15 * k} L ${cx + dx * k - 20 * k} ${cy - 15 * k} L ${cx + dx * k - 45 * k} ${cy + 20 * k}`} fill="#ffffff" opacity={0.12} />
        </g>
      ))}
      <line x1={cx - 7 * k} y1={cy - 20 * k} x2={cx + 7 * k} y2={cy - 20 * k} stroke={M.gold} strokeWidth={5 * k} />
      <path d={`M ${cx - 10 * k} ${cy + 45 * k} Q ${cx} ${cy + 62 * k} ${cx + 10 * k} ${cy + 45 * k}`} stroke="#2c1810" strokeWidth={5 * k} fill="none" />
      <path d={`M ${cx - 48 * k} ${cy + 82 * k} Q ${cx} ${cy + 66 * k} ${cx + 48 * k} ${cy + 82 * k}`} stroke={M.hair} strokeWidth={16 * k} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 34 * k} ${cy + 100 * k} Q ${cx} ${cy + (102 + 22 * smile) * k} ${cx + 34 * k} ${cy + (100 - 6 * smile) * k}`} stroke="#22120c" strokeWidth={6 * k} fill="none" strokeLinecap="round" />
    </g>
  );
};
