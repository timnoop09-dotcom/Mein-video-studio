import React from "react";
import { useCurrentFrame } from "remotion";
import { tone } from "./tone";
import { C, FONT, fgA } from "../../theme";

/** Big phone held in a hand; signal bars drop out one by one; then NO SERVICE. */
export const PhoneHand: React.FC<{ x: number; y: number; s: number; bars: number; dead: number }> = ({ x, y, s, bars, dead }) => {
  const frame = useCurrentFrame();
  const searching = ".".repeat(1 + (Math.floor(frame / 10) % 3));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id="phGlow"><stop offset="0" stopColor={C.fg} stopOpacity={0.18} /><stop offset="1" stopColor={C.fg} stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={330} ry={360} fill="url(#phGlow)" />
      {/* palm + wrist behind */}
      <path d="M-120,170 C-150,240 -120,420 -60,520 L120,520 C160,420 170,260 130,170 Z" fill={tone(0.13)} />
      {/* phone */}
      <rect x={-140} y={-280} width={280} height={540} rx={38} fill={tone(0.05)} stroke={tone(0.32)} strokeWidth={4} />
      <rect x={-124} y={-262} width={248} height={504} rx={26} fill={tone(0.9 - 0.25 * dead)} />
      <rect x={-34} y={-254} width={68} height={16} rx={8} fill={tone(0.05)} />
      {/* status bar */}
      <text x={-104} y={-206} fontFamily={FONT} fontWeight={800} fontSize={24} fill={C.bg}>02:47</text>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={50 + i * 14} y={-208 - i * 7} width={9} height={10 + i * 7} rx={2} fill={i < bars ? C.bg : fgA(0)} stroke={C.bg} strokeWidth={1.5} opacity={i < bars ? 1 : 0.35} />
      ))}
      <text x={0} y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={72} fill={C.bg} style={{ fontVariantNumeric: "tabular-nums" }}>02:47</text>
      <text x={0} y={-14} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={20} letterSpacing={3} fill={tone(0.35)}>WEDNESDAY · LINE 9</text>
      <rect x={-96} y={40} width={192} height={74} rx={14} fill={dead > 0.5 ? C.red : tone(0.75)} />
      <text x={0} y={86} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} letterSpacing={2} fill={dead > 0.5 ? C.fg : C.bg}>{dead > 0.5 ? "NO SERVICE" : `SEARCHING${searching}`}</text>
      {/* thumb + fingers over the edges */}
      <path d="M-150,120 C-190,60 -180,-10 -150,-40 C-130,-20 -126,60 -120,130 Z" fill={tone(0.15)} />
      {[-150, -80, -10, 60].map((fy, i) => <rect key={fy} x={128} y={fy} width={46 - i * 3} height={56} rx={26} fill={tone(0.14 + i * 0.005)} />)}
    </g>
  );
};
