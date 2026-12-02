import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, fgA, prog } from "../theme";

/** Small top strip: blinking REC dot + location label + scene index. */
export const TimelineHeader: React.FC<{ label: string; index: number; total: number }> = ({ label, index, total }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, 0, 14);
  const blink = Math.floor(frame / 18) % 2 === 0 ? 1 : 0.25;
  return (
    <div style={{ position: "absolute", top: 64, left: 70, right: 70, display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: FONT, fontWeight: 600, fontSize: 24, letterSpacing: "0.18em", color: fgA(0.62) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: p, transform: `translateX(${(1 - p) * -20}px)` }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, background: C.red, opacity: blink, boxShadow: `0 0 10px ${C.red}` }} />
        {label}
      </div>
      <div style={{ fontVariantNumeric: "tabular-nums" }}>
        {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 44, height: 2, background: fgA(0.12) }}>
        <div style={{ height: 2, width: `${p * 100}%`, background: fgA(0.35) }} />
      </div>
    </div>
  );
};
