import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, bg, fg } from "../theme";
import { tw } from "../lib/anim";

/** Labelled counter whose value steps between keyframes (e.g. lanterns going dark). */
export const AnimatedCounter: React.FC<{
  label: string;
  steps: { f: number; v: number }[];
  x: number;
  y: number;
  at?: number;
  danger?: number;
}> = ({ label, steps, x, y, at = 0, danger = -1 }) => {
  const f = useCurrentFrame();
  let v = steps[0].v;
  let changed = -999;
  for (const s of steps) if (f >= s.f) { v = s.v; changed = s.f; }
  const pulse = Math.exp(-Math.max(0, f - changed) / 6);
  const o = tw(f - at, [0, 10], [0, 1]);
  const isDanger = v <= danger;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, fontFamily: FONT, background: bg(0.75), padding: "14px 22px", borderRadius: 8, border: `2px solid ${isDanger ? C.red : fg(0.35)}` }}>
      <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 3, color: fg(0.75) }}>{label}</div>
      <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1, color: isDanger ? C.red : C.fg, transform: `scale(${1 + 0.15 * pulse})`, transformOrigin: "left center", fontVariantNumeric: "tabular-nums" }}>
        {String(v).padStart(2, "0")}
      </div>
    </div>
  );
};
