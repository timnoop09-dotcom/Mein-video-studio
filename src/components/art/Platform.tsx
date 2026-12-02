import React from "react";
import { tone } from "./tone";
import { Lamp, Bench } from "./Props";
import { C, FONT, fgA } from "../../theme";

export const PLATFORM = { floorTop: 640, edge: 840, x0: -700, x1: 1800 };

/** Side view of the deep-level platform: wall, signs, posters, lamps, floor, edge, track pit. */
export const PlatformBG: React.FC<{ lights?: number }> = ({ lights = 1 }) => {
  const { x0, x1, floorTop, edge } = PLATFORM;
  const W = x1 - x0;
  return (
    <g>
      <rect x={x0} y={-200} width={W} height={1500} fill={C.bg} />
      {/* wall + tiles */}
      <rect x={x0} y={60} width={W} height={floorTop - 60} fill={tone(0.055 + 0.03 * lights)} />
      <g stroke={fgA(0.035)} strokeWidth={2}>
        {Array.from({ length: Math.ceil(W / 60) }).map((_, i) => <line key={`v${i}`} x1={x0 + i * 60} x2={x0 + i * 60} y1={60} y2={floorTop} />)}
        {Array.from({ length: 10 }).map((_, i) => <line key={`h${i}`} x1={x0} x2={x1} y1={60 + i * 60} y2={60 + i * 60} />)}
      </g>
      <rect x={x0} y={330} width={W} height={34} fill={tone(0.13)} />
      {/* signs */}
      {[{ x: 40, t: "PLATFORM B" }, { x: 1180, t: "LINE 9 · DEEP LEVEL" }].map((s) => (
        <g key={s.x}>
          <rect x={s.x} y={190} width={s.t.length * 27 + 60} height={86} rx={6} fill={tone(0.11)} stroke={fgA(0.35)} strokeWidth={3} />
          <text x={s.x + 30} y={248} fontFamily={FONT} fontWeight={800} fontSize={42} letterSpacing={4} fill={fgA(0.7)}>{s.t}</text>
        </g>
      ))}
      {/* posters */}
      {[640, -360].map((px, i) => (
        <g key={px}>
          <rect x={px} y={130} width={220} height={300} fill={tone(0.1)} stroke={fgA(0.25)} strokeWidth={3} />
          <circle cx={px + 110} cy={230} r={i ? 46 : 60} fill={tone(0.16)} />
          <rect x={px + 30} y={330} width={160} height={14} fill={tone(0.2)} />
          <rect x={px + 30} y={356} width={110} height={10} fill={tone(0.15)} />
        </g>
      ))}
      {/* timetable */}
      <g>
        <rect x={-640} y={170} width={230} height={150} rx={4} fill={tone(0.04)} stroke={fgA(0.3)} strokeWidth={3} />
        <text x={-620} y={214} fontFamily={FONT} fontWeight={600} fontSize={22} letterSpacing={3} fill={fgA(0.55)}>NEXT TRAIN</text>
        <text x={-620} y={286} fontFamily={FONT} fontWeight={800} fontSize={60} fill={fgA(0.85)}>02:58</text>
      </g>
      {/* ceiling + lamps */}
      <rect x={x0} y={0} width={W} height={60} fill={tone(0.035)} />
      {[-450, 0, 450, 900, 1350].map((lx) => <Lamp key={lx} x={lx} y={66} w={220} on={lights} drop={floorTop + 120} />)}
      {/* floor */}
      <rect x={x0} y={floorTop} width={W} height={edge - floorTop} fill={tone(0.085 + 0.025 * lights)} />
      {[690, 750, 800].map((y) => <line key={y} x1={x0} x2={x1} y1={y} y2={y} stroke={fgA(0.03)} strokeWidth={2} />)}
      <rect x={x0} y={edge - 14} width={W} height={14} fill={tone(0.42)} />
      <rect x={x0} y={edge} width={W} height={36} fill={tone(0.06)} />
      {/* track pit */}
      <g>
        {Array.from({ length: Math.ceil(W / 46) }).map((_, i) => <rect key={i} x={x0 + i * 46} y={1004} width={22} height={60} fill={tone(0.05)} />)}
        <rect x={x0} y={1000} width={W} height={7} fill={tone(0.3)} />
        <rect x={x0} y={1060} width={W} height={7} fill={tone(0.3)} />
      </g>
      <Bench x={880} y={790} w={260} seat={132} />
    </g>
  );
};
