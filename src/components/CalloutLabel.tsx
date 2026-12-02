import React from "react";
import { useCurrentFrame } from "remotion";
import { useCam } from "./CameraRig";
import { C, FONT, bgA, fgA, prog } from "../theme";

/** Callout box with a leader line, drawn in stage space but kept at constant on-screen size. */
export const CalloutLabel: React.FC<{
  x: number; y: number; // anchor (stage coords)
  dx: number; dy: number; // offset of the box in SCREEN px
  label: string; sub?: string; appear: number; accent?: boolean; vanish?: number;
}> = ({ x, y, dx, dy, label, sub, appear, accent, vanish }) => {
  const frame = useCurrentFrame();
  const { s } = useCam();
  const p = prog(frame, appear, 14);
  const line = prog(frame, appear, 10);
  const box = prog(frame, appear + 6, 12);
  const out = vanish !== undefined ? 1 - prog(frame, vanish, 8) : 1;
  if (p <= 0) return null;
  const k = 1 / s;
  const tx = x + dx * k, ty = y + dy * k;
  const col = accent ? C.red : C.fg;
  const fs = 28 * k, sfs = 20 * k;
  const w = (Math.max(label.length * 18.5, (sub?.length ?? 0) * 12.5) + 40) * k;
  const h = (sub ? 92 : 58) * k;
  const bx = dx >= 0 ? tx : tx - w;
  return (
    <g opacity={out}>
      <circle cx={x} cy={y} r={7 * k * p} fill="none" stroke={col} strokeWidth={2.5 * k} />
      <line x1={x} y1={y} x2={lerpN(x, tx, line)} y2={lerpN(y, ty, line)} stroke={col} strokeWidth={2.5 * k} opacity={0.9} />
      <g opacity={box} transform={`translate(${(1 - box) * 10 * k * Math.sign(dx || 1)} 0)`}>
        <rect x={bx} y={ty - h / 2} width={w} height={h} fill={bgA(0.88)} stroke={col} strokeWidth={2 * k} rx={4 * k} />
        <rect x={dx >= 0 ? bx : bx + w - 6 * k} y={ty - h / 2} width={6 * k} height={h} fill={col} />
        <text x={bx + 22 * k} y={sub ? ty - 8 * k : ty + 10 * k} fontFamily={FONT} fontWeight={800} fontSize={fs} letterSpacing={2 * k} fill={col}>{label}</text>
        {sub && <text x={bx + 22 * k} y={ty + 26 * k} fontFamily={FONT} fontWeight={600} fontSize={sfs} letterSpacing={1.5 * k} fill={fgA(0.65)}>{sub}</text>}
      </g>
    </g>
  );
};
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
