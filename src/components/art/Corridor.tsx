import React from "react";
import { useCurrentFrame, random } from "remotion";
import { tone } from "./tone";
import { C, fgA, PAL, mixHex } from "../../theme";

// One-point-perspective service corridor. World space; vanishing point near the end door.
export const VP = { x: 540, y: 470 };
const OUT = { l: -900, r: 1980, t: -700, b: 1900 };
const IN = { l: 470, r: 610, t: 380, b: 560 };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const depth = (d: number) => 1 - 1 / (1 + d); // 0 near → 1 far

export const Corridor: React.FC<{ flicker?: boolean; lights?: number }> = ({ flicker, lights = 1 }) => {
  const frame = useCurrentFrame();
  const P = (t: number) => ({ l: lerp(OUT.l, IN.l, t), r: lerp(OUT.r, IN.r, t), tp: lerp(OUT.t, IN.t, t), b: lerp(OUT.b, IN.b, t) });
  const rings = [0.3, 0.55, 1, 1.6, 2.6, 4.4, 8].map(depth);
  return (
    <g>
      <rect x={-3000} y={-3000} width={7000} height={7000} fill={C.bg} />
      {/* floor, ceiling, walls */}
      <path d={`M${OUT.l},${OUT.b} L${OUT.r},${OUT.b} L${IN.r},${IN.b} L${IN.l},${IN.b} Z`} fill={mixHex(PAL.night, "#5E5A50", lights)} />
      <path d={`M${OUT.l},${OUT.t} L${OUT.r},${OUT.t} L${IN.r},${IN.t} L${IN.l},${IN.t} Z`} fill="#22282A" />
      <path d={`M${OUT.l},${OUT.t} L${IN.l},${IN.t} L${IN.l},${IN.b} L${OUT.l},${OUT.b} Z`} fill={mixHex(PAL.night, "#3E6B60", lights)} />
      <path d={`M${OUT.r},${OUT.t} L${IN.r},${IN.t} L${IN.r},${IN.b} L${OUT.r},${OUT.b} Z`} fill={mixHex(PAL.night, "#35605A", lights)} />
      {/* depth rings (tile joints) */}
      {rings.map((t, i) => { const q = P(t); return (
        <g key={i} stroke="rgba(10,25,22,0.55)" strokeWidth={4}>
          <line x1={q.l} y1={q.tp} x2={q.l} y2={q.b} /><line x1={q.r} y1={q.tp} x2={q.r} y2={q.b} />
          <line x1={q.l} y1={q.b} x2={q.r} y2={q.b} />
        </g>); })}
      {/* converging wall lines */}
      {[0.2, 0.42, 0.62, 0.8].map((f) => (
        <g key={f} stroke="rgba(10,25,22,0.45)" strokeWidth={3}>
          <line x1={OUT.l} y1={lerp(OUT.t, OUT.b, f)} x2={IN.l} y2={lerp(IN.t, IN.b, f)} />
          <line x1={OUT.r} y1={lerp(OUT.t, OUT.b, f)} x2={IN.r} y2={lerp(IN.t, IN.b, f)} />
        </g>
      ))}
      {[0.33, 0.66].map((f) => <line key={f} x1={lerp(OUT.l, OUT.r, f)} y1={OUT.b} x2={lerp(IN.l, IN.r, f)} y2={IN.b} stroke="rgba(0,0,0,0.25)" strokeWidth={3} />)}
      {/* ceiling lamps */}
      {[0.45, 0.9, 1.6, 2.8, 5].map((d, i) => {
        const t = depth(d); const q = P(t); const w = (q.r - q.l) * 0.22; const cy = lerp(q.tp, VP.y, 0.06);
        const on = flicker && i === 2 ? (random(`cl${Math.floor(frame / 3)}`) > 0.35 ? 1 : 0.15) : 1;
        return (
          <g key={i} opacity={lights}>
            <path d={`M${VP.x - w / 2},${cy} L${VP.x + w / 2},${cy} L${VP.x + w * 1.2},${lerp(cy, q.b, 0.95)} L${VP.x - w * 1.2},${lerp(cy, q.b, 0.95)} Z`} fill={`rgba(200,255,235,${0.06 * on})`} />
            <rect x={VP.x - w / 2} y={cy} width={w} height={Math.max(3, w * 0.05)} rx={2} fill={mixHex("#3A4A46", "#EFFFF8", on)} />
          </g>
        );
      })}
      {/* end door: darkness */}
      <rect x={IN.l} y={IN.t} width={IN.r - IN.l} height={IN.b - IN.t} fill={C.bg} stroke={fgA(0.25)} strokeWidth={2} />
      <rect x={IN.l + 30} y={IN.t + 20} width={IN.r - IN.l - 60} height={IN.b - IN.t - 20} fill={"#000"} opacity={0} />
      <text x={VP.x} y={IN.t - 12} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={14} letterSpacing={3} fill={PAL.exit}>EXIT</text>
    </g>
  );
};
export const CORRIDOR_END = { x: VP.x, y: IN.b };
