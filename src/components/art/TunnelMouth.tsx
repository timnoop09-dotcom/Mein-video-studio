import React from "react";
import { tone } from "./tone";
import { C, FONT, fgA, redA, PAL } from "../../theme";

export const TUNNEL_CLOCK = { x: 540, y: 285, w: 240, h: 92 };

/** Looking down the track into the tunnel; platform on the left; clock hanging above the arch. */
export const TunnelMouth: React.FC<{ clockAlert?: number }> = ({ clockAlert = 0 }) => {
  const c = TUNNEL_CLOCK;
  const sleepers = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => 1 - 1 / (1 + i * 0.35));
  return (
    <g>
      <rect x={-1000} y={-1000} width={3000} height={3000} fill={C.bg} />
      <rect x={-600} y={-200} width={2300} height={1040} fill="#4A4E57" />
      <g stroke="#3A3E46" strokeWidth={3}>
        {Array.from({ length: 40 }).map((_, i) => <line key={i} x1={-600 + i * 60} x2={-600 + i * 60} y1={-200} y2={840} />)}
        {Array.from({ length: 18 }).map((_, i) => <line key={`h${i}`} x1={-600} x2={1700} y1={-200 + i * 60} y2={-200 + i * 60} />)}
      </g>
      {/* arch rings */}
      {[300, 270, 240].map((r, i) => <path key={r} d={`M${540 - r},840 L${540 - r},${600} A${r} ${r} 0 0 1 ${540 + r},600 L${540 + r},840`} fill="none" stroke={[PAL.brick, PAL.brickLight, "#A0573F"][i]} strokeWidth={14} />)}
      <path d="M300,840 L300,600 A240 240 0 0 1 780,600 L780,840 Z" fill={C.bg} />
      <defs>
        <radialGradient id="tunnelDark" cx="540" cy="620" r="260" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#000" stopOpacity={1} />
          <stop offset="1" stopColor={C.bg} stopOpacity={1} />
        </radialGradient>
      </defs>
      <path d="M300,840 L300,600 A240 240 0 0 1 780,600 L780,840 Z" fill="url(#tunnelDark)" />
      {/* ground, rails converging into darkness */}
      <rect x={-600} y={840} width={2300} height={500} fill="#24221F" />
      {sleepers.map((t, i) => { const y = 1300 - (1300 - 760) * t; const hw = 420 * (1 - t) + 70 * t; return <rect key={i} x={540 - hw} y={y} width={hw * 2} height={Math.max(3, 26 * (1 - t))} fill="#4A3628" />; })}
      <path d="M260,1300 L500,760 M820,1300 L580,760" stroke="#A8AEB8" strokeWidth={8} />
      {/* platform on the left */}
      <path d="M-600,1300 L80,1300 L300,840 L-600,840 Z" fill={PAL.floor} />
      <path d="M80,1300 L300,840" stroke={PAL.yellow} strokeWidth={14} />
      {/* clock */}
      <line x1={c.x - 60} x2={c.x - 60} y1={140} y2={c.y - c.h / 2} stroke="#2A2E36" strokeWidth={5} />
      <line x1={c.x + 60} x2={c.x + 60} y1={140} y2={c.y - c.h / 2} stroke="#2A2E36" strokeWidth={5} />
      <rect x={c.x - c.w / 2} y={c.y - c.h / 2} width={c.w} height={c.h} rx={8} fill="#08090C" stroke={clockAlert > 0 ? C.red : "#2A2E36"} strokeWidth={6} />
      {clockAlert > 0 && <rect x={c.x - c.w / 2} y={c.y - c.h / 2} width={c.w} height={c.h} rx={8} fill={redA(0.15 * clockAlert)} />}
      <text x={c.x} y={c.y + 21} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={60} fill={clockAlert > 0.5 ? C.red : PAL.led} style={{ fontVariantNumeric: "tabular-nums" }}>02:47</text>
    </g>
  );
};
