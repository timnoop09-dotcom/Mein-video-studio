import React from "react";
import { useCurrentFrame } from "remotion";
import { prog, easeInOut } from "../theme";

/** Counts from `from` to `to` between frames start..start+dur. Renders plain text (style via parent). */
export const AnimatedCounter: React.FC<{ from: number; to: number; start: number; dur: number; decimals?: number; pad?: number; suffix?: string; prefix?: string }> = ({ from, to, start, dur, decimals = 0, pad = 0, suffix = "", prefix = "" }) => {
  const frame = useCurrentFrame();
  const v = from + (to - from) * prog(frame, start, dur, easeInOut);
  const txt = decimals ? Math.abs(v).toFixed(decimals) : String(Math.round(Math.abs(v))).padStart(pad, "0");
  return <>{prefix}{v < 0 && Math.abs(v) > 0.001 ? "−" : ""}{txt}{suffix}</>;
};
