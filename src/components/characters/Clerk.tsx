import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, amber, bg, fg, violet } from "../../theme";

/**
 * NPC: the night clerk. Old woman, grey bun, round gold glasses, violet cardigan.
 * Faces LEFT (3/4). Origin at feet; height ≈ 420.
 * keyReach 0..1 slides her hand forward; wings 0..1 reveals a moth-wing shadow behind her;
 * dust 0..1 shows glittering moth dust on her cardigan.
 */
export const Clerk: React.FC<{ x: number; y: number; scale?: number; keyReach?: number; smile?: number; wings?: number; dust?: number; breath?: number }> = ({
  x, y, scale = 1, keyReach = 0, smile = 0.3, wings = 0, dust = 0, breath = 0,
}) => {
  const f = useCurrentFrame();
  const hx = -60 - keyReach * 150;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* moth-wing shadow growing behind her */}
      {wings > 0 && (
        <g opacity={wings} transform={`translate(0 -330) scale(${0.4 + 0.6 * wings})`}>
          {[-1, 1].map((s) => (
            <g key={s} transform={`scale(${s} 1)`}>
              <path d="M 10 0 C 120 -160 330 -220 420 -170 C 440 -60 360 60 240 80 C 140 90 60 50 10 20 Z" fill={bg(0.9)} stroke={violet(0.8)} strokeWidth={4} />
              <path d="M 10 30 C 110 70 230 140 250 230 C 200 280 110 240 10 80 Z" fill={bg(0.9)} stroke={violet(0.8)} strokeWidth={4} />
              <circle cx={260} cy={-80} r={34} fill="none" stroke={amber(0.8)} strokeWidth={6} />
            </g>
          ))}
          <path d="M -10 -110 C -40 -200 -80 -240 -120 -250 M 10 -110 C 40 -200 80 -240 120 -250" stroke={violet(0.8)} strokeWidth={5} fill="none" />
        </g>
      )}
      <g filter="url(#rimR)">
        {/* skirt + legs (mostly hidden by counter) */}
        <path d="M -60 -190 L -70 -20 L 70 -20 L 60 -190 Z" fill={C.bg} />
        {/* cardigan */}
        <path d={`M -80 ${-350 + breath} C -96 -300 -96 -240 -86 -180 L 86 -180 C 96 -240 96 -300 80 ${-350 + breath} Q 0 ${-372 + breath} -80 ${-350 + breath} Z`} fill={violet(0.42)} />
        <path d="M -20 -350 L 0 -300 L 20 -350" stroke={fg(0.75)} strokeWidth={8} fill="none" />
        {[-320, -285, -250, -215].map((yy) => <circle key={yy} cx={-4} cy={yy} r={4} fill={amber(0.9)} />)}
        {/* arm reaching across the counter */}
        <path d={`M -70 -330 C -110 -280 ${hx + 30} -240 ${hx} -236`} stroke={violet(0.42)} strokeWidth={30} fill="none" strokeLinecap="round" />
        <ellipse cx={hx - 8} cy={-236} rx={18} ry={12} fill={fg(0.7)} />
      </g>
      {/* head */}
      <g transform={`translate(-6 ${-400 + breath})`}>
        <ellipse cx={0} cy={0} rx={44} ry={54} fill={fg(0.72)} />
        <path d="M 10 -48 C 40 -40 50 -10 44 20 C 40 40 24 52 6 54 C 30 20 30 -20 10 -48 Z" fill={bg(0.35)} />
        {/* hair + bun */}
        <path d="M -46 -6 C -54 -60 40 -78 48 -10 C 30 -40 -20 -44 -46 -6 Z" fill={fg(0.55)} />
        <circle cx={14} cy={-66} r={22} fill={fg(0.55)} />
        {/* round gold glasses */}
        <circle cx={-24} cy={-4} r={15} fill={fg(0.15)} stroke={amber(0.95)} strokeWidth={4} />
        <circle cx={12} cy={-4} r={15} fill={fg(0.15)} stroke={amber(0.95)} strokeWidth={4} />
        <path d="M -9 -4 L -3 -4" stroke={amber(0.95)} strokeWidth={3} />
        <circle cx={-24} cy={-3} r={4} fill={C.bg} />
        <circle cx={12} cy={-3} r={4} fill={C.bg} />
        <circle cx={-29} cy={-9} r={3} fill={fg(0.95)} opacity={0.5 + 0.5 * Math.sin(f * 0.2)} />
        {/* nose, wrinkles, mouth */}
        <path d="M -8 4 C -14 16 -12 22 -4 22" stroke={bg(0.6)} strokeWidth={3} fill="none" />
        <path d="M -40 10 q 6 6 0 12 M 34 10 q -6 6 0 12" stroke={bg(0.35)} strokeWidth={2} fill="none" />
        <path d={`M -20 ${32} q 12 ${4 + smile * 10} 26 ${-2 - smile * 4}`} stroke={bg(0.8)} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
      {/* moth dust glitter on the cardigan */}
      {dust > 0 &&
        Array.from({ length: 40 }).map((_, i) => (
          <circle key={i} cx={-80 + random(`cd${i}`) * 160} cy={-350 + random(`cy${i}`) * 170} r={1.5 + random(`cr${i}`) * 2.5}
            fill={i % 3 ? amber(0.9) : violet(0.9)} opacity={dust * (0.5 + 0.5 * Math.sin(f * 0.3 + i))} />
        ))}
    </g>
  );
};
