import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, bg, fg } from "../theme";
import { tw } from "../lib/anim";

export const RuleChip: React.FC<{ n: string; at?: number; label?: string; y?: number; broken?: number }> = ({ n, at = 0, label = "THE FERRYMAN'S RULE", y = 610, broken = 0 }) => {
  const f = useCurrentFrame() - at;
  const s = tw(f, [0, 8], [1.4, 1]);
  const o = tw(f, [0, 5], [0, 1]);
  return (
    <div style={{ position: "absolute", left: 64, top: y, opacity: o, transform: `scale(${s}) rotate(${-2 + broken * 4}deg)`, transformOrigin: "left center", fontFamily: FONT, display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ border: `4px solid ${C.red}`, color: C.red, fontWeight: 900, fontSize: 40, letterSpacing: 4, padding: "6px 18px", background: bg(0.8) }}>RULE {n}</div>
      <div style={{ color: fg(0.85), fontWeight: 700, fontSize: 24, letterSpacing: 3, background: bg(0.8), padding: "6px 12px" }}>{label}</div>
    </div>
  );
};
