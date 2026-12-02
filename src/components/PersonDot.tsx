import React from "react";
import { useCurrentFrame, spring, useVideoConfig } from "remotion";
import { useCam } from "./CameraRig";
import { C, fgA, prog, redA } from "../theme";

/** A person on the floor plan. Pops in, optionally vanishes with a burst ring. */
export const PersonDot: React.FC<{
  x: number; y: number; appear?: number; vanish?: number; color?: "fg" | "red"; you?: boolean; r?: number; ghostAfterVanish?: boolean; opacity?: number;
}> = ({ x, y, appear = -100, vanish, color = "fg", you, r = 11, ghostAfterVanish, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { s } = useCam();
  const pop = spring({ frame: frame - appear, fps, config: { damping: 12, stiffness: 170 } });
  const col = color === "red" ? C.red : C.fg;
  const gone = vanish !== undefined ? prog(frame, vanish, 7) : 0;
  const burst = vanish !== undefined ? prog(frame, vanish, 16) : 0;
  const rr = r * pop * (1 - gone);
  return (
    <g opacity={opacity}>
      {you && <circle cx={x} cy={y} r={r * 2.4 * pop} fill="none" stroke={fgA(0.8)} strokeWidth={2.5 / Math.max(1, s * 0.6)} />}
      <circle cx={x} cy={y} r={rr * 2.2} fill={color === "red" ? redA(0.18) : fgA(0.08)} />
      <circle cx={x} cy={y} r={rr} fill={col} />
      {vanish !== undefined && burst > 0 && burst < 1 && (
        <circle cx={x} cy={y} r={r + burst * 34} fill="none" stroke={C.red} strokeWidth={3 * (1 - burst)} opacity={1 - burst} />
      )}
      {ghostAfterVanish && gone >= 1 && (
        <circle cx={x} cy={y} r={r * 1.3} fill="none" stroke={fgA(0.35)} strokeWidth={2} strokeDasharray="4 5" opacity={prog(frame, (vanish ?? 0) + 8, 12)} />
      )}
    </g>
  );
};
