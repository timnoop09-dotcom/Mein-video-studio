import React from "react";
import { useCurrentFrame } from "remotion";
import { tone } from "./tone";
import { C, FONT, fgA, PAL } from "../../theme";
import { YOU_COLORS } from "../../scenes";

/** Big phone held in a hand; signal bars drop out one by one; then NO SERVICE. */
export const PhoneHand: React.FC<{ x: number; y: number; s: number; bars: number; dead: number }> = ({ x, y, s, bars, dead }) => {
  const frame = useCurrentFrame();
  const searching = ".".repeat(1 + (Math.floor(frame / 10) % 3));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id="phGlow"><stop offset="0" stopColor={PAL.phoneGlow} stopOpacity={0.3} /><stop offset="1" stopColor={PAL.phoneGlow} stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={330} ry={360} fill="url(#phGlow)" />
      {/* palm + wrist behind */}
      <path d="M-120,170 C-150,240 -120,420 -60,520 L120,520 C160,420 170,260 130,170 Z" fill={YOU_COLORS.top} />
      {/* phone */}
      <rect x={-140} y={-280} width={280} height={540} rx={38} fill="#111216" stroke="#3A3E48" strokeWidth={4} />
      <defs><linearGradient id="wall" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={dead > 0.5 ? "#2A1A40" : PAL.blue} /><stop offset="1" stopColor={dead > 0.5 ? "#120A1E" : PAL.tealLight} /></linearGradient></defs>
      <rect x={-124} y={-262} width={248} height={504} rx={26} fill="url(#wall)" />
      <rect x={-34} y={-254} width={68} height={16} rx={8} fill="#111216" />
      {/* status bar */}
      <text x={-104} y={-206} fontFamily={FONT} fontWeight={800} fontSize={24} fill="#FFFFFF">02:47</text>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={50 + i * 14} y={-208 - i * 7} width={9} height={10 + i * 7} rx={2} fill={i < bars ? "#FFFFFF" : fgA(0)} stroke="#FFFFFF" strokeWidth={1.5} opacity={i < bars ? 1 : 0.35} />
      ))}
      <text x={0} y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={72} fill="#FFFFFF" style={{ fontVariantNumeric: "tabular-nums" }}>02:47</text>
      <text x={0} y={-14} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={20} letterSpacing={3} fill="rgba(255,255,255,0.7)">WEDNESDAY · LINE 9</text>
      <rect x={-96} y={40} width={192} height={74} rx={14} fill={dead > 0.5 ? C.red : "rgba(255,255,255,0.85)"} />
      <text x={0} y={86} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} letterSpacing={2} fill={dead > 0.5 ? "#FFFFFF" : PAL.navy}>{dead > 0.5 ? "NO SERVICE" : `SEARCHING${searching}`}</text>
      {/* thumb + fingers over the edges */}
      <path d="M-150,120 C-190,60 -180,-10 -150,-40 C-130,-20 -126,60 -120,130 Z" fill={YOU_COLORS.skin} />
      {[-150, -80, -10, 60].map((fy, i) => <rect key={fy} x={128} y={fy} width={46 - i * 3} height={56} rx={26} fill={YOU_COLORS.skin} stroke="#A8704C" strokeWidth={2} />)}
    </g>
  );
};
