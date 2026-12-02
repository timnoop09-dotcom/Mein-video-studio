import React from "react";
import { useCurrentFrame, random } from "remotion";
import { tone } from "./tone";
import { C, fgA } from "../../theme";

export const TRAIN = { seatTop: 821, floor: 960, x0: -500, x1: 1600 };

/** Interior of a night train car (side view) with moving tunnel lights in the windows. */
export const TrainCarBG: React.FC = () => {
  const frame = useCurrentFrame();
  const { x0, x1, seatTop, floor } = TRAIN;
  const W = x1 - x0;
  const win = Array.from({ length: 7 }).map((_, i) => -420 + i * 330);
  return (
    <g>
      <rect x={x0} y={-200} width={W} height={1500} fill={C.bg} />
      <rect x={x0} y={120} width={W} height={floor - 120} fill={tone(0.075)} />
      <rect x={x0} y={0} width={W} height={120} fill={tone(0.04)} />
      <rect x={x0} y={98} width={W} height={12} fill={tone(0.85)} />
      <rect x={x0} y={110} width={W} height={120} fill={fgA(0.035)} />
      {/* windows with tunnel streaks */}
      {win.map((wx, i) => (
        <g key={wx}>
          <rect x={wx} y={250} width={270} height={300} rx={26} fill={tone(0.02)} stroke={tone(0.22)} strokeWidth={6} />
          <clipPath id={`w${i}`}><rect x={wx} y={250} width={270} height={300} rx={26} /></clipPath>
          <g clipPath={`url(#w${i})`}>
            {Array.from({ length: 5 }).map((_, j) => {
              const yy = 280 + random(`ty${i}${j}`) * 240;
              const xx = wx + 270 - ((frame * 34 + j * 97 + i * 53) % 420);
              return <rect key={j} x={xx} y={yy} width={60 + j * 12} height={3} fill={fgA(0.28)} />;
            })}
          </g>
          <rect x={wx + 20} y={262} width={70} height={12} rx={6} fill={fgA(0.05)} />
        </g>
      ))}
      {/* handrail + straps */}
      <rect x={x0} y={176} width={W} height={7} rx={3} fill={tone(0.35)} />
      {Array.from({ length: 16 }).map((_, i) => {
        const sx = -440 + i * 130;
        const sw = Math.sin(frame / 14 + i) * 4;
        return (
          <g key={i} transform={`rotate(${sw} ${sx} 180)`}>
            <line x1={sx} x2={sx} y1={180} y2={228} stroke={tone(0.3)} strokeWidth={4} />
            <circle cx={sx} cy={242} r={13} fill="none" stroke={tone(0.35)} strokeWidth={5} />
          </g>
        );
      })}
      {/* seats */}
      {Array.from({ length: 12 }).map((_, i) => (
        <g key={i}>
          <rect x={-470 + i * 170} y={612} width={160} height={seatTop - 612} rx={18} fill={tone(0.12)} />
          <rect x={-472 + i * 170} y={seatTop} width={164} height={26} rx={8} fill={tone(0.16)} />
        </g>
      ))}
      <rect x={x0} y={seatTop + 26} width={W} height={floor - seatTop - 26} fill={tone(0.06)} />
      {/* poles */}
      {[120, 540, 960].map((px) => <rect key={px} x={px - 5} y={120} width={10} height={floor + 80 - 120} fill={tone(0.3)} />)}
      <rect x={x0} y={floor} width={W} height={400} fill={tone(0.045)} />
      <line x1={x0} x2={x1} y1={floor} y2={floor} stroke={fgA(0.12)} strokeWidth={3} />
    </g>
  );
};
