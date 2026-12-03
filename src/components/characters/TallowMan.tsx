import React from "react";
import { useCurrentFrame } from "remotion";
import { C, amber, bg, fg, moon, red } from "../../theme";

const WAX = "#E6D3A0";
const WAXD = "#B89E66";
const WAXL = "#F6EBC8";

/** A small flame (for wicks). Origin = flame base. */
export const Flame: React.FC<{ x: number; y: number; scale?: number; lit?: number; lean?: number; seed?: number }> = ({ x, y, scale = 1, lit = 1, lean = 0, seed = 0 }) => {
  const f = useCurrentFrame();
  if (lit <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${lean * 30 + Math.sin(f * 0.6 + seed) * 4}) scale(${scale * lit})`}>
      <ellipse cx={0} cy={-30} rx={60} ry={70} fill={amber(0.25)} filter="url(#blur12)" />
      <path d="M 0 0 C -14 -16 -10 -40 0 -62 C 10 -40 14 -16 0 0 Z" fill={amber(0.95)} />
      <path d="M 0 -4 C -6 -14 -4 -28 0 -38 C 4 -28 6 -14 0 -4 Z" fill={fg(0.95)} />
    </g>
  );
};

/**
 * The Tallow Man (M-02): a towering figure of half-melted candle wax. His head is a smooth wax dome
 * with a blackened, unlit wick; he needs someone else's flame. Hollow eye pits, sagging mouth,
 * long dripping fingers, a wax puddle trailing behind him.
 * Front view. Origin = between the feet. Height ≈ 1040 to the wick tip at scale 1.
 * lit 0..1: flame on his wick. lean 0..1: bends forward/down. reach 0..1: right hand (screen right) extends.
 */
export const TallowMan: React.FC<{
  x: number;
  y: number;
  scale?: number;
  lit?: number;
  lean?: number;
  reach?: number;
  eyes?: number;
  mode?: "full" | "shadow";
  opacity?: number;
  melt?: number;
  rim?: string;
}> = ({ x, y, scale = 1, lit = 0, lean = 0, reach = 0, eyes = 0.7, mode = "full", opacity = 1, melt = 0.5, rim = "rimR" }) => {
  const f = useCurrentFrame();
  const sh = mode === "shadow";
  const wax = sh ? C.bg : WAX;
  const waxD = sh ? C.bg : WAXD;
  const waxL = sh ? C.bg : WAXL;
  const br = Math.sin(f * 0.04) * 3;
  const rh = { x: 150 + 150 * reach, y: -420 - 250 * reach };
  const drip = (dx: number, top: number, len: number, i: number) => {
    const ph = (f * 0.01 + i * 0.21) % 1;
    const l = len * (0.6 + 0.4 * ph);
    return (
      <g key={i}>
        <path d={`M ${dx - 9} ${top} L ${dx - 7} ${top + l} Q ${dx} ${top + l + 18} ${dx + 7} ${top + l} L ${dx + 9} ${top} Z`} fill={waxL} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {!sh && <ellipse cx={0} cy={6} rx={200 + 120 * melt} ry={26 + 10 * melt} fill={WAXD} opacity={0.7} />}
      <g transform={`rotate(${lean * 18} 0 -300)`} filter={sh || rim === "none" ? undefined : `url(#${rim})`}>
        {/* legs: thick melted columns */}
        <path d="M -110 -380 C -120 -240 -130 -100 -150 0 L -40 0 C -40 -120 -36 -260 -30 -380 Z" fill={waxD} />
        <path d="M 110 -380 C 120 -240 130 -100 150 0 L 40 0 C 40 -120 36 -260 30 -380 Z" fill={waxD} />
        {/* left arm hanging, long dripping fingers */}
        <path d={`M -110 ${-760 + br} C -170 -640 -190 -520 -180 -380`} stroke={wax} strokeWidth={60} fill="none" strokeLinecap="round" />
        {[-24, -8, 8, 24].map((dx, i) => (
          <path key={i} d={`M ${-180 + dx} -370 q ${dx * 0.3} 60 ${dx * 0.5} ${110 + (i % 2) * 20}`} stroke={wax} strokeWidth={12} fill="none" strokeLinecap="round" />
        ))}
        {/* torso: lumpy candle body */}
        <path d={`M -120 ${-800 + br} C -150 -650 -140 -500 -130 -360 L 130 -360 C 140 -500 150 -650 120 ${-800 + br} Q 0 ${-840 + br} -120 ${-800 + br} Z`} fill={wax} />
        {!sh && [-90, -40, 30, 80].map((dx, i) => drip(dx, -800 + (i % 2) * 40, 120 + i * 30, i))}
        {/* right arm (reaching) */}
        <path d={`M 110 ${-760 + br} C ${170 + 40 * reach} ${-660 - 40 * reach} ${rh.x + 10} ${rh.y + 120} ${rh.x} ${rh.y}`} stroke={wax} strokeWidth={60} fill="none" strokeLinecap="round" />
        {[-24, -8, 8, 24].map((dx, i) => (
          <path key={i} d={`M ${rh.x + dx} ${rh.y + 10} q ${20 + dx * 0.3} ${40 - 80 * reach} ${40 + 60 * reach} ${100 - 140 * reach}`} stroke={wax} strokeWidth={12} fill="none" strokeLinecap="round" />
        ))}
        {/* head: smooth sagging dome */}
        <g transform={`translate(0 ${-900 + br}) rotate(${Math.sin(f * 0.025) * 3})`}>
          <path d="M -86 70 C -100 -10 -80 -100 0 -110 C 80 -100 100 -10 86 70 C 60 96 -60 96 -86 70 Z" fill={wax} />
          {!sh && (
            <g>
              <path d="M -86 70 C -90 110 -70 140 -60 120 C -50 100 -40 96 -30 92 M 70 80 C 76 120 64 150 54 130" stroke={waxL} strokeWidth={14} fill="none" strokeLinecap="round" />
              <path d="M -60 -90 C -30 -104 30 -104 60 -90" stroke={waxL} strokeWidth={8} fill="none" opacity={0.7} />
              {/* eye pits */}
              {[-32, 32].map((ex) => (
                <g key={ex}>
                  <ellipse cx={ex} cy={-6} rx={18} ry={24} fill={waxD} />
                  <ellipse cx={ex} cy={-2} rx={12} ry={18} fill={C.bg} />
                  <circle cx={ex} cy={0} r={4} fill={moon(0.4 + 0.6 * eyes)} />
                </g>
              ))}
              {/* melted mouth */}
              <path d="M -30 46 Q 0 70 30 46 Q 26 60 4 66 Q -24 62 -30 46 Z" fill={bg(0.85)} />
            </g>
          )}
          {/* the wick */}
          <path d="M 0 -108 C -4 -140 6 -160 0 -190" stroke="#16120E" strokeWidth={12} fill="none" strokeLinecap="round" />
          {!sh && <circle cx={0} cy={-190} r={7} fill={lit > 0 ? amber(0.9) : red(0.25)} />}
          <Flame x={0} y={-192} scale={1.6} lit={lit} />
        </g>
      </g>
    </g>
  );
};
