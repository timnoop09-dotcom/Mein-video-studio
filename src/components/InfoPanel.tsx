import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, bgA, fgA, prog } from "../theme";

/** Screen-space infographic readout (bottom of stage): small caps label + big number/value. */
export const InfoPanel: React.FC<{ label: string; children: React.ReactNode; appear: number; accent?: boolean; side?: "left" | "right"; top?: number }> = ({ label, children, appear, accent, side = "left", top = 1640 }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, appear, 14);
  return (
    <div style={{ position: "absolute", top, [side]: 70, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, fontFamily: FONT, background: bgA(0.82), borderLeft: `6px solid ${accent ? C.red : C.fg}`, padding: "14px 26px 16px 22px", borderRadius: 4 } as React.CSSProperties}>
      <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "0.2em", color: fgA(0.6) }}>{label}</div>
      <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.05, color: accent ? C.red : C.fg, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" }}>{children}</div>
    </div>
  );
};
