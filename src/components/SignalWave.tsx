import React from "react";
import { useCurrentFrame } from "remotion";
import { prog, fgA, C, easeInOut } from "../theme";

/** Live oscilloscope line that flattens to silence at `dieAt`. */
export const SignalWave: React.FC<{ x: number; y: number; w: number; amp: number; freq: number; seed: number; dieAt: number; color?: string }> = ({ x, y, w, amp, freq, seed, dieAt, color = C.fg }) => {
  const frame = useCurrentFrame();
  const life = 1 - prog(frame, dieAt, 10, easeInOut);
  const pts: string[] = [];
  for (let i = 0; i <= 160; i++) {
    const u = i / 160;
    const t = frame * 0.22 + seed;
    const v = Math.sin(u * freq * 6.283 + t) * 0.6 + Math.sin(u * freq * 2.7 * 6.283 - t * 1.7 + seed) * 0.3 + Math.sin(u * 41 + t * 3.1) * 0.12;
    const env = Math.sin(u * Math.PI);
    pts.push(`${(x + u * w).toFixed(1)},${(y + v * amp * life * env).toFixed(1)}`);
  }
  return (
    <g>
      <line x1={x} x2={x + w} y1={y} y2={y} stroke={fgA(0.12)} strokeWidth={1.5} strokeDasharray="3 7" />
      <polyline points={pts.join(" ")} fill="none" stroke={life < 0.02 ? C.red : color} strokeWidth={life < 0.02 ? 3 : 3.5} strokeLinejoin="round" opacity={life < 0.02 ? 0.85 : 0.95} />
    </g>
  );
};
