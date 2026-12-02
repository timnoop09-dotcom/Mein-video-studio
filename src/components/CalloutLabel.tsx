import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, bg, fg } from "../theme";
import { tw } from "../lib/anim";

/** Callout box with an animated leader line pointing at (tx, ty). Coordinates in screen space. */
export const CalloutLabel: React.FC<{
  at: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  label: string;
  sub?: string;
  accent?: boolean;
  align?: "left" | "right";
}> = ({ at, x, y, tx, ty, label, sub, accent, align = "left" }) => {
  const f = useCurrentFrame() - at;
  const line = tw(f, [0, 10], [0, 1]);
  const box = tw(f, [6, 16], [0, 1]);
  const col = accent ? C.red : C.fg;
  const lx = tx + (x - tx) * line;
  const ly = ty + (y - ty) * line;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <circle cx={tx} cy={ty} r={9 * tw(f, [0, 6], [0, 1])} fill="none" stroke={col} strokeWidth={3} />
        <circle cx={tx} cy={ty} r={3.5} fill={col} opacity={tw(f, [0, 4], [0, 1])} />
        <line x1={tx} y1={ty} x2={lx} y2={ly} stroke={col} strokeWidth={2.5} opacity={f >= 0 ? 0.9 : 0} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: align === "left" ? x : undefined,
          right: align === "right" ? 1080 - x : undefined,
          top: y - 34,
          opacity: box,
          transform: `translateY(${(1 - box) * 12}px)`,
          fontFamily: FONT,
          padding: "12px 20px",
          background: bg(0.82),
          border: `2px solid ${accent ? C.red : fg(0.5)}`,
          borderRadius: 8,
          color: C.fg,
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 2, color: accent ? C.red : C.fg }}>{label}</div>
        {sub && <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: 1.5, color: fg(0.75), marginTop: 2 }}>{sub}</div>}
      </div>
    </>
  );
};
