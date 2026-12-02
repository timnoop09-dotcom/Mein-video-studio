import React from 'react';

/** Stylised palm tree. (x, base y) is the trunk foot. */
export const Palm: React.FC<{x: number; y: number; h: number; lean?: number; color: string; sway?: number}> = ({x, y, h, lean = 0, color, sway = 0}) => {
  const topX = x + lean;
  const topY = y - h;
  const fronds = [-150, -115, -70, -25, 20, 60, 105, 145, 180];
  return (
    <g>
      <path d={`M ${x - 14} ${y} Q ${x + lean * 0.3} ${y - h * 0.5} ${topX - 5} ${topY} L ${topX + 5} ${topY} Q ${x + lean * 0.3 + 14} ${y - h * 0.5} ${x + 14} ${y} Z`} fill={color} />
      {fronds.map((a, i) => {
        const rad = ((a + sway * Math.sin(i)) * Math.PI) / 180;
        const len = 150 + (i % 3) * 25;
        const ex = topX + Math.cos(rad) * len;
        const ey = topY + Math.sin(rad) * len * 0.55 + 55;
        const cx = topX + Math.cos(rad) * len * 0.5;
        const cy = topY - 40 + Math.sin(rad) * 20;
        return <path key={i} d={`M ${topX} ${topY} Q ${cx} ${cy} ${ex} ${ey} Q ${cx} ${cy + 26} ${topX} ${topY + 10} Z`} fill={color} />;
      })}
    </g>
  );
};

/** Retro striped setting sun. */
export const Sun: React.FC<{cx: number; cy: number; r: number}> = ({cx, cy, r}) => (
  <g>
    <defs>
      <linearGradient id="sunG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff2b0" />
        <stop offset="0.6" stopColor="#ffbe5c" />
        <stop offset="1" stopColor="#f57a4f" />
      </linearGradient>
      <clipPath id="sunClip">
        <rect x={cx - r} y={cy - r} width={2 * r} height={r * 1.15} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={cx - r} y={cy + r * 0.2 + i * r * 0.17} width={2 * r} height={r * (0.11 - i * 0.015)} />
        ))}
      </clipPath>
    </defs>
    <circle cx={cx} cy={cy} r={r * 1.6} fill="#ffd27a" opacity={0.18} />
    <circle cx={cx} cy={cy} r={r} fill="url(#sunG)" clipPath="url(#sunClip)" />
  </g>
);
