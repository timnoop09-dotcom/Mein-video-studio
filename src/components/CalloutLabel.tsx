import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, bg } from "../theme";
import { tw } from "../lib/anim";

/**
 * SVG callout (lives inside a scene's <svg>, moves with the camera): anchor dot with a pulse ring,
 * a leader line that draws itself, then a label box. `at` = frame the callout starts.
 */
export const CalloutLabel: React.FC<{
  x: number;
  y: number;
  lx: number;
  ly: number;
  text: string;
  at: number;
  color?: string;
  size?: number;
  ring?: number;
  out?: number;
}> = ({ x, y, lx, ly, text, at, color = C.amber, size = 34, ring = 0, out }) => {
  const f = useCurrentFrame();
  const fade = out !== undefined ? tw(f, [out, out + 8], [1, 0]) : 1;
  const dot = tw(f, [at, at + 6], [0, 1]) * fade;
  const line = tw(f, [at + 2, at + 12], [0, 1]);
  const box = tw(f, [at + 9, at + 17], [0, 1]) * fade;
  const len = Math.hypot(lx - x, ly - y);
  const w = text.length * size * 0.68 + size * 1.2;
  const h = size * 1.75;
  const left = lx >= x ? lx : lx - w;
  const pulse = ((f - at) % 40) / 40;
  return (
    <g opacity={dot}>
      {ring > 0 && (
        <circle cx={x} cy={y} r={ring * tw(f, [at, at + 14], [1.25, 1])} fill="none" stroke={color} strokeWidth={4}
          strokeDasharray="14 10" opacity={0.9} transform={`rotate(${f * 0.6} ${x} ${y})`} />
      )}
      <circle cx={x} cy={y} r={9} fill={color} />
      {f > at && <circle cx={x} cy={y} r={9 + pulse * 26} fill="none" stroke={color} strokeWidth={3} opacity={(1 - pulse) * 0.8} />}
      <line x1={x} y1={y} x2={x + (lx - x) * line} y2={y + (ly - y) * line} stroke={color} strokeWidth={3.5}
        strokeDasharray={len} strokeLinecap="round" />
      <g opacity={box} transform={`translate(${(1 - box) * (lx >= x ? -14 : 14)} 0)`}>
        <rect x={left} y={ly - h / 2} width={w} height={h} rx={10} fill={bg(0.82)} stroke={color} strokeWidth={3} />
        <text x={left + w / 2} y={ly + size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={800}
          fontSize={size} letterSpacing={size * 0.08} fill={C.fg}>
          {text}
        </text>
      </g>
    </g>
  );
};
