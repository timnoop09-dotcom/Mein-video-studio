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

export const House: React.FC<{x: number; w: number; h: number; color: string; roof: string; base?: number}> = ({x, w, h, color, roof, base = 1010}) => (
  <g>
    <rect x={x} y={base - h} width={w} height={h} fill={color} />
    <polygon points={`${x - 20},${base - h} ${x + w / 2},${base - h - 70} ${x + w + 20},${base - h}`} fill={roof} />
    <rect x={x + w * 0.18} y={base - h * 0.7} width={w * 0.22} height={h * 0.32} fill="#ffcf7a" opacity={0.55} />
    <rect x={x + w * 0.6} y={base - h * 0.75} width={w * 0.18} height={h * 0.75} fill={roof} />
  </g>
);

export const Blur: React.FC<{id: string; v: number}> = ({id, v}) => (
  <filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={v} /></filter>
);

/** 20-dollar bill (no text: typography rule). */
export const Bill: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-80} y={-36} width={160} height={72} rx={5} fill="#86a873" stroke="#4f6b45" strokeWidth={3} />
    <rect x={-68} y={-26} width={136} height={52} rx={3} fill="none" stroke="#5d7d52" strokeWidth={2} />
    <ellipse cx={0} cy={0} rx={20} ry={22} fill="#a9c495" stroke="#5d7d52" strokeWidth={2} />
    <circle cx={-52} cy={-12} r={7} fill="#5d7d52" /><circle cx={52} cy={12} r={7} fill="#5d7d52" />
  </g>
);

/** Paper bag. */
export const Bag: React.FC<{x: number; y: number; rot?: number; s?: number; flap?: number}> = ({x, y, rot = 0, s = 1, flap = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -60 -70 L 60 -70 L 66 80 L -66 80 Z" fill="#b2865a" />
    <g transform={`rotate(${-flap * 25} -60 -70)`}>
      <path d="M -60 -70 L -48 -92 L -30 -74 L -12 -94 L 6 -74 L 24 -95 L 42 -73 L 60 -70 Z" fill="#c69a6a" />
    </g>
    <path d="M -40 -40 L -46 70 M 30 -50 L 40 72" stroke="#8d6440" strokeWidth={4} opacity={0.6} />
    <rect x={-66} y={60} width={132} height={20} fill="#8d6440" opacity={0.5} />
  </g>
);
