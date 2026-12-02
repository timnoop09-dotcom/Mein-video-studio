import React from "react";
import { useCurrentFrame, spring, useVideoConfig, random } from "remotion";
import { C, bgA, fgA, prog, redA } from "../theme";

export type FigureVariant = "man" | "woman" | "guard" | "reader" | "you" | "stranger";

// Standing silhouette, feet at (0,0), ~60 units tall.
const BODY_M =
  "M-9,-42 C-5,-44.5 5,-44.5 9,-42 L11.5,-22 C11.8,-20 9.5,-19.5 9,-21.5 L7.5,-30 L7.5,-1 C7.5,0.5 2.5,0.5 2.5,-1 L1,-17 L-1,-17 L-2.5,-1 C-2.5,0.5 -7.5,0.5 -7.5,-1 L-7.5,-30 L-9,-21.5 C-9.5,-19.5 -11.8,-20 -11.5,-22 Z";
const BODY_W =
  "M-8,-42 C-4,-44.5 4,-44.5 8,-42 L10.5,-23 C10.8,-21 8.6,-20.5 8.2,-22.5 L7,-31 L11,-12 L-11,-12 L-7,-31 L-8.2,-22.5 C-8.6,-20.5 -10.8,-21 -10.5,-23 Z M2,-12 L2.5,-1 C2.5,0.5 6,0.5 6,-1 L6,-12 Z M-2,-12 L-2.5,-1 C-2.5,0.5 -6,0.5 -6,-1 L-6,-12 Z";
// Seated, side view, facing right; newspaper held up in front of the face.
const BODY_SEAT =
  "M-8,-34 C-4,-36 2,-36 5,-33 L6,-15 L17,-15 C19,-15 19.5,-13 19,-11 L18,-1 C18,0.5 13.5,0.5 13.5,-1 L14,-9 L-4,-9 C-7,-9 -8,-11 -8,-14 Z";

/**
 * A person on the plan as a clean 2D silhouette (map-icon style, feet anchored).
 * Pops in, can vanish (collapses upward + red burst at the feet), or be drawn as a dashed ghost outline.
 */
export const Figure: React.FC<{
  x: number; y: number; variant?: FigureVariant; appear?: number; vanish?: number;
  scale?: number; ghost?: boolean; ghostAppear?: number; phone?: number; flip?: boolean; opacity?: number;
}> = ({ x, y, variant = "man", appear = -100, vanish, scale = 1, ghost, ghostAppear = 0, phone = 0, flip, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - appear, fps, config: { damping: 13, stiffness: 160 } });
  const gone = vanish !== undefined ? prog(frame, vanish, 8) : 0;
  const burst = vanish !== undefined ? prog(frame, vanish, 18) : 0;
  // CCTV-like flicker in the frames before a figure disappears
  const flick = vanish !== undefined && frame >= vanish - 4 && frame < vanish + 4 ? (random(`f${x}${frame}`) > 0.5 ? 1 : 0.2) : 1;
  const red = variant === "stranger";
  const fill = red ? C.red : fgA(0.94);
  const s = scale * 1.3 * (red ? 1.22 : 1);
  const sx = (flip ? -1 : 1) * s * (red ? 0.86 : 1);
  const body = variant === "woman" ? BODY_W : variant === "reader" ? BODY_SEAT : BODY_M;
  const headY = variant === "reader" ? -42 : -51;

  if (ghost) {
    const g = prog(frame, ghostAppear, 14);
    return (
      <g transform={`translate(${x} ${y}) scale(${sx} ${s})`} opacity={g * 0.55}>
        <path d={body} fill="none" stroke={fgA(0.8)} strokeWidth={1.4 / s} strokeDasharray="3 3" />
        <circle cy={headY} r={6.5} fill="none" stroke={fgA(0.8)} strokeWidth={1.4 / s} strokeDasharray="3 3" />
      </g>
    );
  }
  return (
    <g opacity={opacity}>
      {/* ground shadow / burst */}
      <ellipse cx={x} cy={y} rx={14 * s * pop * (1 - gone)} ry={4.5 * s * pop * (1 - gone)} fill={red ? redA(0.35) : fgA(0.16)} />
      {variant === "you" && <ellipse cx={x} cy={y} rx={22 * s * pop} ry={7 * s * pop} fill="none" stroke={fgA(0.85)} strokeWidth={1.8 * s} />}
      {vanish !== undefined && burst > 0 && burst < 1 && (
        <ellipse cx={x} cy={y} rx={(14 + burst * 40) * s} ry={(4.5 + burst * 13) * s} fill="none" stroke={C.red} strokeWidth={2.5 * (1 - burst)} opacity={1 - burst} />
      )}
      <g transform={`translate(${x} ${y}) scale(${sx} ${s * pop * (1 - gone)})`} opacity={flick * (1 - gone * 0.6)}>
        {red && <path d={body} fill="none" stroke={redA(0.35)} strokeWidth={6} />}
        <path d={body} fill={fill} stroke={C.bg} strokeWidth={1.6} strokeLinejoin="round" />
        <circle cy={headY} r={6.5} fill={fill} stroke={C.bg} strokeWidth={1.6} />
        {variant === "guard" && <path d="M-7.5,-55.5 L7.5,-55.5 L8,-52.5 L12,-51.5 L-8,-51.5 Z" fill={C.bg} />}
        {variant === "woman" && <circle cx={-5} cy={-56} r={3.6} fill={fill} />}
        {variant === "reader" && (
          <g>
            <rect x={6} y={-50} width={14} height={20} fill={C.bg} stroke={fgA(0.95)} strokeWidth={1.4} />
            <line x1={9} x2={17} y1={-45} y2={-45} stroke={fgA(0.7)} strokeWidth={1.2} />
            <line x1={9} x2={17} y1={-41} y2={-41} stroke={fgA(0.5)} strokeWidth={1} />
            <line x1={9} x2={17} y1={-37} y2={-37} stroke={fgA(0.5)} strokeWidth={1} />
          </g>
        )}
        {variant === "stranger" && <rect x={-6.5} y={-52} width={13} height={3} fill={bgA(0.9)} />}
        {phone > 0 && (
          <g opacity={phone}>
            <circle cx={5} cy={-30} r={12} fill={fgA(0.12)} />
            <rect x={2.5} y={-34} width={5} height={8} rx={1} fill={C.bg} stroke={fgA(1)} strokeWidth={1} />
          </g>
        )}
      </g>
    </g>
  );
};
