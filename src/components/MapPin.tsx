import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, bg, fg, red } from "../theme";
import { easeOut, tw } from "../lib/anim";
import { interpolate } from "remotion";

/** Dropping map pin with pulse ring and label (screen space). */
export const MapPin: React.FC<{ at: number; x: number; y: number; label: string; sub?: string }> = ({ at, x, y, label, sub }) => {
  const f = useCurrentFrame() - at;
  const drop = interpolate(f, [0, 12], [-80, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  const o = tw(f, [0, 6], [0, 1]);
  const ring = (f % 30) / 30;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o }}>
      <svg width={200} height={200} style={{ position: "absolute", left: -100, top: -100, overflow: "visible" }}>
        <ellipse cx={100} cy={100} rx={18 + ring * 50} ry={(18 + ring * 50) * 0.35} fill="none" stroke={red(1 - ring)} strokeWidth={3} />
        <g transform={`translate(100 ${100 + drop})`}>
          <path d="M0 0 C -6 -14 -26 -30 -26 -52 A 26 26 0 1 1 26 -52 C 26 -30 6 -14 0 0 Z" fill={C.red} />
          <circle cx={0} cy={-52} r={9} fill={C.bg} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 40, top: -78, fontFamily: FONT, whiteSpace: "nowrap", background: bg(0.75), padding: "8px 14px", borderRadius: 6 }}>
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: 2, color: C.fg }}>{label}</div>
        {sub && <div style={{ fontSize: 21, fontWeight: 600, letterSpacing: 2, color: fg(0.7) }}>{sub}</div>}
      </div>
    </div>
  );
};
