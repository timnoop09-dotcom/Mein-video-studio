import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, bg } from "../theme";
import { tw } from "../lib/anim";

/**
 * Small timeline chip in screen space just below the headline: a bar from "NOW" towards a
 * target point (left = past, right = future) with a marker that travels on cue.
 */
export const TimelineHeader: React.FC<{
  label: string;
  dir: "past" | "future";
  at: number;
  y?: number;
  color?: string;
  out?: number;
  /** 0..1 marker position; overrides the automatic sweep */
  progress?: number;
}> = ({ label, dir, at, y = 640, color = C.amber, out, progress }) => {
  const f = useCurrentFrame();
  const o = tw(f, [at, at + 8], [0, 1]) * (out !== undefined ? tw(f, [out, out + 8], [1, 0]) : 1);
  const p = progress ?? tw(f, [at + 4, at + 30], [0, 1]);
  const W = 560;
  const x0 = (1080 - W) / 2;
  const now = dir === "past" ? x0 + W : x0;
  const target = dir === "past" ? x0 : x0 + W;
  const mx = now + (target - now) * p;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o }}>
      <rect x={x0 - 26} y={y - 46} width={W + 52} height={112} rx={18} fill={bg(0.7)} />
      <line x1={x0} y1={y} x2={x0 + W} y2={y} stroke={C.fg} strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" />
      <line x1={now} y1={y} x2={mx} y2={y} stroke={color} strokeWidth={6} strokeLinecap="round" />
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <line key={t} x1={x0 + W * t} y1={y - 10} x2={x0 + W * t} y2={y + 10} stroke={C.fg} strokeOpacity={0.5} strokeWidth={3} />
      ))}
      <circle cx={now} cy={y} r={9} fill={C.fg} />
      <circle cx={mx} cy={y} r={13} fill={color} />
      <text x={now} y={y - 22} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill={C.fg} opacity={0.8}
        letterSpacing={3}>
        NOW
      </text>
      <text x={target} y={y + 48} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={color}
        letterSpacing={3} opacity={tw(f, [at + 18, at + 28], [0, 1])}>
        {label}
      </text>
    </svg>
  );
};
