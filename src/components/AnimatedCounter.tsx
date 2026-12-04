import React from "react";
import { useCurrentFrame } from "remotion";
import { easeInOut, tw } from "../lib/anim";

/** Eased number roll from `from` to `to` between frames a..b; `format` turns the value into text. */
export const useCounter = (from: number, to: number, a: number, b: number) => {
  const f = useCurrentFrame();
  return tw(f, [a, b], [from, to], easeInOut);
};

export const AnimatedCounter: React.FC<{
  from: number;
  to: number;
  a: number;
  b: number;
  format?: (v: number) => string;
  style?: React.SVGProps<SVGTextElement>;
}> = ({ from, to, a, b, format = (v) => String(Math.round(v)), style }) => {
  const v = useCounter(from, to, a, b);
  return <text {...style}>{format(v)}</text>;
};

/** mm:ss with a leading sign, e.g. -10:00 */
export const clock = (secs: number, sign = "") => {
  const s = Math.max(0, Math.round(secs));
  return `${sign}${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
