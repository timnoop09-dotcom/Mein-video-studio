import React from "react";
import { CLOCK_POS } from "../scenes";
import { C, FONT, fgA, redA } from "../theme";

export const LIGHTS = [300, 470, 820, 960].map((y) => ({ x: 540, y }));

/** Top-down 2D floor plan of the deep-level platform (stage coords 1080×1160). */
export const FloorPlan: React.FC<{
  draw?: number; // 0..1 line draw-in
  lights?: number; // 0..1 light glow intensity
  clockText?: string;
  clockAlert?: number; // 0..1 red alert state on the clock
  dim?: number;
  labels?: boolean;
}> = ({ draw = 1, lights = 1, clockText = "02:47", clockAlert = 0, dim = 1, labels = true }) => {
  const dash = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
  const fill = Math.max(0, (draw - 0.5) * 2);
  const sleepers = [] as JSX.Element[];
  for (let y = -400; y < 1600; y += 30) {
    sleepers.push(<line key={`l${y}`} x1={110} x2={250} y1={y} y2={y} />, <line key={`r${y}`} x1={830} x2={970} y1={y} y2={y} />);
  }
  return (
    <g opacity={dim}>
      {/* tracks */}
      <g stroke={fgA(0.07)} strokeWidth={6} opacity={fill}>{sleepers}</g>
      {[130, 230, 850, 950].map((x) => (
        <line key={x} x1={x} x2={x} y1={-400} y2={1600} stroke={fgA(0.35)} strokeWidth={3} {...dash(draw)} />
      ))}
      <text transform="translate(186 640) rotate(-90)" textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={20} letterSpacing={6} fill={fgA(0.35 * fill)}>TRACK 1 · NORTHBOUND</text>
      <text transform="translate(904 640) rotate(90)" textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={20} letterSpacing={6} fill={fgA(0.35 * fill)}>TRACK 2 · SOUTHBOUND</text>
      {/* tunnel mouths */}
      {[180, 900].map((x) => (
        <g key={x} opacity={fill}>
          <path d={`M${x - 110} 1100 L${x - 110} 1160 M${x + 110} 1100 L${x + 110} 1160`} stroke={fgA(0.5)} strokeWidth={3} />
          <text x={x} y={1140} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={18} letterSpacing={5} fill={fgA(0.45)}>TUNNEL</text>
        </g>
      ))}
      {/* platform */}
      <rect x={290} y={80} width={500} height={1020} fill={fgA(0.035 * fill)} stroke={fgA(0.6)} strokeWidth={3} {...dash(draw)} />
      {[316, 764].map((x) => (
        <line key={x} x1={x} x2={x} y1={92} y2={1088} stroke={fgA(0.3 * fill)} strokeWidth={2} strokeDasharray="10 10" />
      ))}
      {/* stairs */}
      <g opacity={fill}>
        <rect x={450} y={80} width={180} height={130} fill="none" stroke={fgA(0.5)} strokeWidth={2} />
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={i} x1={450} x2={630} y1={92 + i * 15} y2={92 + i * 15} stroke={fgA(0.28)} strokeWidth={2} />
        ))}
        <text x={540} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={18} letterSpacing={5} fill={fgA(0.5)}>EXIT ↑ STREET</text>
      </g>
      {/* pillars + benches */}
      <g opacity={fill}>
        {[400, 680].flatMap((x) => [330, 530, 730, 930].map((y) => <rect key={`${x}${y}`} x={x - 14} y={y - 14} width={28} height={28} fill={fgA(0.2)} stroke={fgA(0.45)} strokeWidth={1.5} />))}
        <rect x={735} y={606} width={20} height={96} fill="none" stroke={fgA(0.45)} strokeWidth={2} rx={3} />
        <rect x={325} y={606} width={20} height={96} fill="none" stroke={fgA(0.45)} strokeWidth={2} rx={3} />
        <rect x={325} y={806} width={20} height={96} fill="none" stroke={fgA(0.45)} strokeWidth={2} rx={3} />
      </g>
      {/* lights */}
      {LIGHTS.map((l, i) => (
        <g key={i} opacity={fill}>
          <circle cx={l.x} cy={l.y} r={70} fill={fgA(0.06 * lights)} />
          <circle cx={l.x} cy={l.y} r={9} fill={fgA(0.25 + 0.6 * lights)} />
          <line x1={l.x - 16} x2={l.x + 16} y1={l.y} y2={l.y} stroke={fgA(0.4)} strokeWidth={2} />
        </g>
      ))}
      {/* CCTV camera + view cone */}
      <g opacity={fill}>
        <path d="M772 96 L560 520 L760 600 Z" fill={fgA(0.03)} />
        <rect x={758} y={88} width={26} height={16} rx={3} fill={fgA(0.6)} />
        <text x={720} y={128} textAnchor="end" fontFamily={FONT} fontWeight={600} fontSize={16} letterSpacing={4} fill={fgA(0.45)}>CAM 04</text>
      </g>
      {/* tunnel clock */}
      <g opacity={fill} transform={`translate(${CLOCK_POS.x} ${CLOCK_POS.y})`}>
        <rect x={-62} y={-22} width={124} height={44} rx={4} fill={C.bg} stroke={clockAlert > 0 ? C.red : fgA(0.7)} strokeWidth={2.5} />
        {clockAlert > 0 && <rect x={-62} y={-22} width={124} height={44} rx={4} fill={redA(0.15 * clockAlert)} />}
        <text y={9} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={clockAlert > 0.5 ? C.red : C.fg} style={{ fontVariantNumeric: "tabular-nums" }}>{clockText}</text>
      </g>
      <text x={540} y={1132} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={18} letterSpacing={6} fill={fgA(0.45 * fill)} opacity={labels ? 1 : 0}>PLATFORM B</text>
    </g>
  );
};
