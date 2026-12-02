import React from "react";
import { useCurrentFrame, random } from "remotion";
import { C, fgA, redA } from "../../theme";

const BODY =
  "M-6,-170 C-14,-168 -20,-160 -21,-150 L-24,-80 C-24.5,-73 -20.5,-72 -20,-78 L-17,-128 L-14,-96 L-12,-50 L-10,-2 L-4,-2 L-1,-82 L1,-82 L4,-2 L10,-2 L12,-50 L14,-96 L17,-128 L20,-78 C20.5,-72 24.5,-73 24,-80 L21,-150 C20,-160 14,-168 6,-170 Z";

/** The thing at the end of the corridor: tall, too-thin, featureless, with faint red eyes. */
export const ShadowFigure: React.FC<{ x: number; y: number; size: number; eyes?: number; rim?: number; glitch?: boolean; opacity?: number }> = ({ x, y, size, eyes = 1, rim = 0.35, glitch, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const k = size / 200;
  const g = glitch ? (random(`sg${frame}`) > 0.4 ? 1 : 0.1) : 1;
  const jx = glitch ? (random(`sx${frame}`) - 0.5) * 8 : 0;
  const flick = 0.75 + 0.25 * Math.sin(frame / 3.3) * Math.sin(frame / 7.1);
  return (
    <g transform={`translate(${x + jx} ${y}) scale(${k})`} opacity={opacity * g}>
      <defs>
        <radialGradient id="eyeGlow">
          <stop offset="0" stopColor={C.red} stopOpacity={1} />
          <stop offset="0.35" stopColor={C.red} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.red} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={-2} rx={30} ry={4} fill={fgA(0.05)} />
      <path d={BODY} fill={C.bg} stroke={fgA(rim)} strokeWidth={1.3} />
      <ellipse cx={0} cy={-184} rx={9.5} ry={13} fill={C.bg} stroke={fgA(rim)} strokeWidth={1.3} />
      <path d={BODY} fill="none" stroke={redA(0.18 * eyes)} strokeWidth={4} />
      <g opacity={eyes * flick}>
        <circle cx={-3.6} cy={-186} r={6} fill="url(#eyeGlow)" />
        <circle cx={3.6} cy={-186} r={6} fill="url(#eyeGlow)" />
        <ellipse cx={-3.6} cy={-186} rx={1.6} ry={1.1} fill={C.red} />
        <ellipse cx={3.6} cy={-186} rx={1.6} ry={1.1} fill={C.red} />
      </g>
    </g>
  );
};
