import React from "react";
import { useCurrentFrame } from "remotion";
import { C, bg, fg, moon, red } from "../../theme";

/**
 * The Pale Tenant (M-05): it lives behind mirrors and slowly becomes whoever rents the room.
 * Chalk-white porcelain skin with hairline cracks, hollow black eyes, a thin too-wide smile,
 * long fingers, wearing a bleached copy of your raincoat (hood down).
 * face "blank": porcelain mask; face "you": your features, drained of colour.
 * Front view. Origin = between the feet. Height ≈ 840 at scale 1.
 * wave 0..1 raises the right hand (screen right) and waves; reach 0..1 extends the left hand forward.
 */
export const PaleTenant: React.FC<{
  x: number;
  y: number;
  scale?: number;
  wave?: number;
  reach?: number;
  eyes?: number;
  face?: "blank" | "you";
  smile?: number;
  mode?: "full" | "shadow";
  opacity?: number;
  tilt?: number;
}> = ({ x, y, scale = 1, wave = 0, reach = 0, eyes = 0.6, face = "blank", smile = 0.6, mode = "full", opacity = 1, tilt = 0 }) => {
  const f = useCurrentFrame();
  const sh = mode === "shadow";
  const breath = Math.sin(f * 0.06) * 3;
  const skin = sh ? C.bg : "#E9EEF4";
  const skinDark = sh ? C.bg : "#B9C3D0";
  const coat = sh ? C.bg : "#9FB3C2";
  const coatDark = sh ? C.bg : "#7F94A6";
  const wv = Math.sin(f * 0.35) * 18 * wave;
  // right arm: hanging → raised waving
  const rex = 120 + 20 * wave, rey = -470 - 160 * wave;
  const rhx = 128 + 40 * wave + wv, rhy = -260 - 470 * wave;
  // left arm: hanging → reaching
  const lex = -120 - 30 * reach, ley = -470 - 40 * reach;
  const lhx = -128 - 120 * reach, lhy = -260 - 160 * reach;
  const hand = (hx: number, hy: number, rot: number, open: number) => (
    <g transform={`translate(${hx} ${hy}) rotate(${rot})`}>
      <ellipse cx={0} cy={0} rx={22} ry={26} fill={skin} />
      {[-14, -5, 5, 14].map((dx, i) => (
        <path key={i} d={`M ${dx * 0.8} 14 q ${dx * 0.3 * open} ${40} ${dx * (0.6 + open)} ${70 + (i === 1 || i === 2 ? 14 : 0)}`} stroke={skin} strokeWidth={8} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {!sh && <ellipse cx={0} cy={6} rx={150} ry={20} fill={bg(0.6)} />}
      <g transform={`rotate(${tilt + Math.sin(f * 0.03) * 1.2} 0 -420)`} filter={sh ? undefined : "url(#rimR)"}>
        {/* legs: thin, bare pale ankles under the coat */}
        <path d="M -46 -250 L -18 -250 L -22 -6 L -50 -6 Z" fill={skinDark} />
        <path d="M 18 -250 L 46 -250 L 50 -6 L 22 -6 Z" fill={skinDark} />
        <path d="M -60 -8 L -16 -8 L -14 4 L -66 4 Z M 16 -8 L 60 -8 L 66 4 L 14 4 Z" fill={skin} />
        {/* arms (behind coat front) */}
        <path d={`M -90 ${-640 + breath} Q ${lex - 10} ${-560} ${lex} ${ley} L ${lhx} ${lhy}`} stroke={coat} strokeWidth={36} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M 90 ${-640 + breath} Q ${rex + 10} ${-560} ${rex} ${rey} L ${rhx} ${rhy + 24}`} stroke={coat} strokeWidth={36} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {hand(lhx, lhy, 10 + reach * 50, reach)}
        {hand(rhx, rhy, wave > 0.3 ? 180 + wv * 0.8 : -6, wave)}
        {/* bleached raincoat */}
        <path d={`M -96 ${-652 + breath} C -118 -520 -128 -380 -140 -230 L 140 -230 C 128 -380 118 -520 96 ${-652 + breath} Q 0 ${-684 + breath} -96 ${-652 + breath} Z`} fill={coat} />
        <path d={`M 0 ${-664 + breath} L 0 -230`} stroke={coatDark} strokeWidth={6} />
        {[-560, -480, -400, -320].map((by) => (
          <circle key={by} cx={18} cy={by + breath * 0.5} r={7} fill={coatDark} />
        ))}
        <path d="M -120 -330 L -60 -330 M 60 -330 L 120 -330" stroke={coatDark} strokeWidth={6} />
        {/* hood hanging down the back */}
        <path d={`M -80 ${-660 + breath} Q 0 ${-610 + breath} 80 ${-660 + breath} Q 60 ${-700 + breath} 0 ${-704 + breath} Q -60 ${-700 + breath} -80 ${-660 + breath} Z`} fill={coatDark} />
        {/* long neck */}
        <path d={`M -18 ${-760 + breath} L 18 ${-760 + breath} L 22 ${-660 + breath} L -22 ${-660 + breath} Z`} fill={skinDark} />
        {/* head */}
        <g transform={`translate(0 ${-820 + breath}) rotate(${Math.sin(f * 0.02) * 3 + tilt * 0.5})`}>
          {face === "you" && !sh && (
            /* your hood, bleached, pulled up like yours */
            <path d="M -92 60 C -104 -60 -60 -116 0 -118 C 60 -116 104 -60 92 60 C 70 100 -70 100 -92 60 Z" fill={coat} />
          )}
          <ellipse cx={0} cy={0} rx={60} ry={76} fill={skin} />
          {!sh && <path d="M 60 0 C 56 50 30 76 0 76 C 34 56 46 26 44 -10 Z" fill={skinDark} opacity={0.6} />}
          {face === "you" && !sh && (
            /* your hair, bleached */
            <path d="M -62 -10 C -66 -80 -20 -96 6 -94 C 46 -92 66 -60 62 -14 C 50 -50 20 -64 -4 -60 C -30 -58 -50 -40 -62 -10 Z" fill={skinDark} />
          )}
          {/* porcelain cracks */}
          {!sh && <path d="M -30 -70 L -18 -44 L -26 -26 M 34 -62 L 24 -40 L 36 -20 L 30 -6" stroke={skinDark} strokeWidth={2.5} fill="none" />}
          {/* hollow eyes */}
          {[-22, 22].map((ex) =>
            face === "you" && !sh ? (
              <g key={ex}>
                <path d={`M ${ex - 15} -6 Q ${ex} -18 ${ex + 15} -6 Q ${ex} 4 ${ex - 15} -6 Z`} fill={fg(0.95)} />
                <circle cx={ex} cy={-7} r={6} fill={C.bg} />
                <circle cx={ex - 2} cy={-9} r={1.6} fill={fg(1)} />
              </g>
            ) : (
              <g key={ex}>
                <ellipse cx={ex} cy={-6} rx={12} ry={16} fill={C.bg} />
                <circle cx={ex} cy={-4} r={3} fill={moon(0.3 + 0.6 * eyes)} />
              </g>
            ),
          )}
          {face === "you" && !sh && <path d="M -36 -26 Q -22 -34 -8 -26 M 8 -26 Q 22 -34 36 -26" stroke={skinDark} strokeWidth={5} fill="none" strokeLinecap="round" />}
          {face === "you" && !sh && <path d="M 0 2 L -6 26 L 6 28" stroke={skinDark} strokeWidth={4} fill="none" />}
          {/* thin, too-wide smile */}
          <path d={`M -38 ${38} Q 0 ${38 + 22 * smile} 38 ${38}`} stroke={sh ? red(0.5) : bg(0.85)} strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};
