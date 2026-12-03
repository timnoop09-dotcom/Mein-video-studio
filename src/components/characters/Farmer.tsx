import React from "react";
import { useCurrentFrame } from "remotion";
import { C, amber, bg, fg, red } from "../../theme";
import { flicker } from "../../lib/anim";

/**
 * NPC: the old farmer (Ep4). Tall, stooped, white beard, flat cap, red-checked flannel, denim overalls.
 * Faces LEFT (3/4 view). Origin at feet; height ≈ 440.
 * hold: what the forward (left) hand carries. reach 0..1 extends that hand toward screen-left.
 */
export const Farmer: React.FC<{
  x: number;
  y: number;
  scale?: number;
  hold?: "lantern" | "note" | "mug" | "none";
  reach?: number;
  breath?: number;
  flip?: boolean;
  rim?: string;
}> = ({ x, y, scale = 1, hold = "none", reach = 0, breath = 0, flip = false, rim = "rim" }) => {
  const f = useCurrentFrame();
  const fl = flicker(f, 4);
  const b = breath || Math.sin(f * 0.08) * 2.5;
  const hx = -70 - reach * 120;
  const hy = -230 - reach * 40;
  const flannel = "#7A1F1F";
  const denim = "#2B3A55";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      {hold === "lantern" && <ellipse cx={hx} cy={hy + 30} rx={260 * fl} ry={220 * fl} fill="url(#halo)" opacity={0.9} />}
      <g filter={`url(#${rim})`}>
        {/* boots + legs */}
        <path d="M -40 -190 L -6 -190 L -10 -8 L -44 -8 Z" fill={denim} />
        <path d="M 6 -190 L 40 -190 L 36 -8 L 2 -8 Z" fill={denim} />
        <path d="M -64 -14 L -6 -14 L -6 4 L -70 4 Z M 0 -14 L 52 -14 L 56 4 L 0 4 Z" fill={C.bg} />
        {/* torso: flannel + overall bib */}
        <path d={`M -62 ${-350 + b} C -70 -300 -66 -240 -56 -186 L 56 -186 C 64 -240 66 -300 58 ${-350 + b} Q 0 ${-372 + b} -62 ${-350 + b} Z`} fill={flannel} />
        {[-40, -14, 12, 38].map((cx) => (
          <path key={cx} d={`M ${cx} ${-350 + b} L ${cx} -190`} stroke={bg(0.35)} strokeWidth={6} />
        ))}
        {[-320, -290, -260, -230].map((cy) => (
          <path key={cy} d={`M -62 ${cy + b * 0.5} L 60 ${cy + b * 0.5}`} stroke={bg(0.3)} strokeWidth={5} />
        ))}
        <path d={`M -40 -300 L 40 -300 L 46 -186 L -46 -186 Z`} fill={denim} />
        <path d={`M -36 -300 L -50 ${-352 + b} M 36 -300 L 48 ${-352 + b}`} stroke={denim} strokeWidth={10} />
        <circle cx={-30} cy={-292} r={5} fill={amber(0.9)} />
        <circle cx={30} cy={-292} r={5} fill={amber(0.9)} />
        {/* back arm */}
        <path d={`M 50 ${-340 + b} Q 70 -280 56 -220`} stroke={flannel} strokeWidth={28} fill="none" strokeLinecap="round" />
        <circle cx={56} cy={-212} r={13} fill="#D9B79A" />
        {/* front arm reaching */}
        <path d={`M -50 ${-340 + b} Q ${-70 - reach * 30} -290 ${hx + 6} ${hy - 6}`} stroke={flannel} strokeWidth={28} fill="none" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={14} fill="#D9B79A" />
        {/* head: weathered face in 3/4 (looking left), beard, flat cap */}
        <g transform={`translate(-6 ${-404 + b})`}>
          <path d="M -36 -20 C -38 -60 -14 -76 6 -74 C 30 -72 42 -50 40 -18 C 38 14 22 34 0 36 C -22 34 -36 14 -36 -20 Z" fill="#D9B79A" />
          <path d="M -38 -6 C -40 30 -24 64 -2 70 C 20 64 34 40 36 4 C 22 18 8 22 -4 20 C -18 18 -30 10 -38 -6 Z" fill={fg(0.9)} />
          <path d="M -20 14 Q -8 20 6 14" stroke={bg(0.55)} strokeWidth={3} fill="none" />
          <path d="M -40 -16 L -48 -4 L -38 0" fill="#C9A487" />
          <path d="M -26 -26 Q -16 -32 -6 -26" stroke={fg(0.9)} strokeWidth={5} fill="none" strokeLinecap="round" />
          <ellipse cx={-17} cy={-16} rx={4} ry={3.5} fill={C.bg} />
          <path d="M -30 -6 Q -18 0 -8 -4" stroke={bg(0.3)} strokeWidth={2.5} fill="none" />
          <path d="M 8 -40 Q 20 -44 30 -36" stroke={bg(0.3)} strokeWidth={2.5} fill="none" />
          <path d="M -44 -48 C -40 -86 36 -90 46 -50 L 40 -42 L -40 -44 Z" fill="#4A3A2A" />
          <path d="M -60 -44 L 40 -46 L 44 -38 L -58 -36 Z" fill="#3A2C20" />
        </g>
      </g>
      {/* held item (not rim-filtered so it stays crisp) */}
      {hold === "lantern" && (
        <g transform={`translate(${hx} ${hy + 6})`}>
          <path d="M -12 -8 Q 0 -30 12 -8" stroke={fg(0.6)} strokeWidth={3} fill="none" />
          <rect x={-20} y={-6} width={40} height={52} rx={6} fill={amber(0.25)} stroke={fg(0.55)} strokeWidth={4} />
          <ellipse cx={0} cy={22} rx={8 * fl} ry={13 * fl} fill={amber(0.95)} />
          <rect x={-24} y={44} width={48} height={8} rx={3} fill={fg(0.5)} />
        </g>
      )}
      {hold === "note" && (
        <g transform={`translate(${hx - 30} ${hy - 30}) rotate(-12)`}>
          <rect x={-40} y={-26} width={80} height={56} rx={3} fill={fg(0.92)} />
          {[-12, 0, 12].map((ly) => (
            <path key={ly} d={`M -30 ${ly} L 26 ${ly}`} stroke={bg(0.5)} strokeWidth={3} />
          ))}
          <path d="M -30 22 L -4 22" stroke={red(0.85)} strokeWidth={4} />
        </g>
      )}
      {hold === "mug" && (
        <g transform={`translate(${hx} ${hy})`}>
          <rect x={-18} y={-26} width={36} height={40} rx={6} fill={fg(0.85)} />
          <path d="M 18 -18 q 16 6 0 22" stroke={fg(0.85)} strokeWidth={6} fill="none" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${-8 + i * 8} -32 q 6 -14 0 -${26 + ((f + i * 9) % 20)}`} stroke={fg(0.25)} strokeWidth={3} fill="none" />
          ))}
        </g>
      )}
    </g>
  );
};

/** Close-up of the farmer's face (front 3/4). frown 0..1, wide 0..1 (eyes open in fear/surprise). */
export const FarmerFace: React.FC<{ x: number; y: number; scale?: number; frown?: number; wide?: number; gaze?: number }> = ({
  x, y, scale = 1, frown = 0, wide = 0, gaze = 0,
}) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.08) * 3;
  const eyeH = 9 + wide * 9;
  return (
    <g transform={`translate(${x} ${y + b}) scale(${scale})`} filter="url(#rim)">
      <path d="M -200 -60 C -210 -260 -90 -330 10 -320 C 120 -310 210 -240 200 -60 C 196 80 120 180 0 190 C -120 180 -196 80 -200 -60 Z" fill="#D9B79A" />
      <path d="M -200 -60 C -196 80 -120 180 0 190 C -150 120 -170 20 -160 -80 Z" fill="#B8937A" opacity={0.6} />
      {/* wrinkles */}
      {[-150, -125, -100].map((wy, i) => (
        <path key={wy} d={`M -110 ${wy} Q 0 ${wy - 14 + frown * 10} 110 ${wy}`} stroke={bg(0.25)} strokeWidth={5} fill="none" opacity={0.5 + frown * 0.5 - i * 0.1} />
      ))}
      {/* eyes + heavy brows */}
      {[-70, 70].map((ex, i) => (
        <g key={ex}>
          <path d={`M ${ex - 40} -40 Q ${ex} ${-40 - eyeH * 2} ${ex + 40} -40 Q ${ex} ${-40 + eyeH} ${ex - 40} -40 Z`} fill={fg(0.9)} />
          <circle cx={ex + gaze * 10} cy={-44} r={Math.min(13, eyeH * 1.2)} fill={C.bg} />
          <circle cx={ex + gaze * 10 - 4} cy={-49} r={3.5} fill={fg(0.95)} />
          <path
            d={`M ${ex - 54} ${-78 + (i ? -1 : 1) * frown * 0} Q ${ex} ${-104 + frown * 14 + (i === 0 ? frown * 6 : 0)} ${ex + 54} ${-80 + frown * (i === 0 ? 18 : -2)}`}
            stroke={fg(0.92)}
            strokeWidth={16}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
      <path d="M 0 -30 L -16 40 L 14 46" stroke={bg(0.4)} strokeWidth={6} fill="none" strokeLinejoin="round" />
      {/* beard + moustache */}
      <path d="M -190 0 C -190 160 -90 280 0 300 C 90 280 190 160 190 0 C 140 80 80 100 0 96 C -80 100 -140 80 -190 0 Z" fill={fg(0.92)} />
      <path d={`M -70 ${86 + frown * 6} Q 0 ${70 - frown * 10} 70 ${86 + frown * 6}`} stroke={bg(0.7)} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M -90 70 Q -40 50 0 64 Q 40 50 90 70 Q 40 84 0 76 Q -40 84 -90 70 Z" fill={fg(0.96)} />
      {/* flat cap */}
      <path d="M -214 -150 C -200 -330 210 -340 216 -150 L 190 -130 L -190 -132 Z" fill="#4A3A2A" />
      <path d="M -250 -136 L 200 -140 L 214 -112 L -246 -108 Z" fill="#3A2C20" />
    </g>
  );
};
