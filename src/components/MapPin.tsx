import React from "react";
import { useCurrentFrame, spring, useVideoConfig } from "remotion";
import { useCam } from "./CameraRig";
import { C, FONT, bgA, fgA } from "../theme";

/** Drop-pin marker with label (constant screen size). */
export const MapPin: React.FC<{ x: number; y: number; label: string; appear: number; accent?: boolean }> = ({ x, y, label, appear, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { s } = useCam();
  const k = 1 / s;
  const p = spring({ frame: frame - appear, fps, config: { damping: 11, stiffness: 160 } });
  if (frame < appear) return null;
  const col = accent ? C.red : C.fg;
  const ring = ((frame - appear) % 40) / 40;
  return (
    <g transform={`translate(${x} ${y - (1 - p) * 40 * k})`} opacity={Math.min(1, p * 1.4)}>
      <circle r={(14 + ring * 30) * k} fill="none" stroke={col} strokeWidth={2 * k} opacity={1 - ring} />
      <path d={`M0 0 C ${-14 * k} ${-18 * k} ${-18 * k} ${-28 * k} ${-18 * k} ${-38 * k} A ${18 * k} ${18 * k} 0 1 1 ${18 * k} ${-38 * k} C ${18 * k} ${-28 * k} ${14 * k} ${-18 * k} 0 0 Z`} fill={col} />
      <circle cy={-38 * k} r={6.5 * k} fill={C.bg} />
      <rect x={28 * k} y={-60 * k} width={(label.length * 17 + 30) * k} height={44 * k} rx={4 * k} fill={bgA(0.9)} stroke={fgA(0.4)} strokeWidth={1.5 * k} />
      <text x={43 * k} y={-30 * k} fontFamily={FONT} fontWeight={800} fontSize={24 * k} letterSpacing={2 * k} fill={C.fg}>{label}</text>
    </g>
  );
};
