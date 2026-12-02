import React from "react";
import { useCurrentFrame, random } from "remotion";
import { PAL } from "../../theme";

export const TRAIN = { seatTop: 821, floor: 960, x0: -500, x1: 1600 };

/** Interior of a night train car: cream walls, teal seats, yellow poles, tunnel lights streaking past. */
export const TrainCarBG: React.FC = () => {
  const frame = useCurrentFrame();
  const { x0, x1, seatTop, floor } = TRAIN;
  const W = x1 - x0;
  const win = Array.from({ length: 7 }).map((_, i) => -420 + i * 330);
  return (
    <g>
      <rect x={x0} y={-200} width={W} height={1500} fill={PAL.night} />
      <rect x={x0} y={120} width={W} height={floor - 120} fill="#8C8475" />
      <rect x={x0} y={570} width={W} height={42} fill="#6E675B" />
      <rect x={x0} y={0} width={W} height={120} fill="#3A3D45" />
      <rect x={x0} y={98} width={W} height={12} fill="#FFF4D6" />
      <rect x={x0} y={110} width={W} height={140} fill="rgba(255,244,214,0.08)" />
      {win.map((wx, i) => (
        <g key={wx}>
          <rect x={wx} y={250} width={270} height={300} rx={26} fill={PAL.night} stroke="#4A4E57" strokeWidth={8} />
          <clipPath id={`w${i}`}><rect x={wx} y={250} width={270} height={300} rx={26} /></clipPath>
          <g clipPath={`url(#w${i})`}>
            {Array.from({ length: 5 }).map((_, j) => {
              const yy = 280 + random(`ty${i}${j}`) * 240;
              const xx = wx + 270 - ((frame * 34 + j * 97 + i * 53) % 420);
              return <rect key={j} x={xx} y={yy} width={60 + j * 12} height={3} fill={j % 2 ? PAL.amber : "#9FD8FF"} opacity={0.75} />;
            })}
          </g>
          <rect x={wx + 20} y={262} width={70} height={12} rx={6} fill="rgba(255,255,255,0.08)" />
        </g>
      ))}
      {/* line map strip */}
      <rect x={-150} y={140} width={700} height={26} rx={4} fill="#EDE6DA" />
      <line x1={-130} x2={530} y1={153} y2={153} stroke={PAL.orange} strokeWidth={5} />
      {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={-120 + i * 80} cy={153} r={6} fill="#FFFFFF" stroke={PAL.orange} strokeWidth={3} />)}
      <rect x={x0} y={176} width={W} height={7} rx={3} fill={PAL.yellow} />
      {Array.from({ length: 16 }).map((_, i) => {
        const sx = -440 + i * 130;
        const sw = Math.sin(frame / 14 + i) * 4;
        return (
          <g key={i} transform={`rotate(${sw} ${sx} 180)`}>
            <line x1={sx} x2={sx} y1={180} y2={228} stroke="#2A2D35" strokeWidth={4} />
            <circle cx={sx} cy={242} r={13} fill="none" stroke="#2A2D35" strokeWidth={5} />
          </g>
        );
      })}
      {Array.from({ length: 12 }).map((_, i) => (
        <g key={i}>
          <rect x={-470 + i * 170} y={612} width={160} height={seatTop - 612} rx={18} fill="#1F5F6B" />
          <rect x={-460 + i * 170} y={630} width={140} height={6} fill="#2A7A88" />
          <rect x={-460 + i * 170} y={660} width={140} height={6} fill="#2A7A88" />
          <rect x={-472 + i * 170} y={seatTop} width={164} height={26} rx={8} fill="#2A7280" />
        </g>
      ))}
      <rect x={x0} y={seatTop + 26} width={W} height={floor - seatTop - 26} fill="#4A4540" />
      {[120, 540, 960].map((px) => <rect key={px} x={px - 5} y={120} width={10} height={floor + 80 - 120} fill={PAL.yellow} />)}
      <rect x={x0} y={floor} width={W} height={400} fill="#2E2A26" />
      <line x1={x0} x2={x1} y1={floor} y2={floor} stroke="#5A544C" strokeWidth={3} />
    </g>
  );
};
