import React from "react";
import { Lamp, Bench } from "./Props";
import { FONT, PAL, mixHex } from "../../theme";

export const PLATFORM = { floorTop: 640, edge: 840, x0: -700, x1: 1800 };

/** Side view of the deep-level platform in colour: teal tiles, maroon band, blue signs, posters, amber light. */
export const PlatformBG: React.FC<{ lights?: number }> = ({ lights = 1 }) => {
  const { x0, x1, floorTop, edge } = PLATFORM;
  const W = x1 - x0;
  const dim = (c: string) => mixHex(PAL.night, c, 0.55 + 0.45 * lights);
  return (
    <g>
      <rect x={x0} y={-200} width={W} height={1500} fill={PAL.night} />
      <rect x={x0} y={60} width={W} height={floorTop - 60} fill={dim(PAL.teal)} />
      <g stroke={dim(PAL.tealDark)} strokeWidth={3}>
        {Array.from({ length: Math.ceil(W / 60) }).map((_, i) => <line key={`v${i}`} x1={x0 + i * 60} x2={x0 + i * 60} y1={60} y2={floorTop} />)}
        {Array.from({ length: 10 }).map((_, i) => <line key={`h${i}`} x1={x0} x2={x1} y1={60 + i * 30} y2={60 + i * 30} />)}
      </g>
      <rect x={x0} y={330} width={W} height={34} fill={dim(PAL.maroon)} />
      <rect x={x0} y={600} width={W} height={40} fill={dim(PAL.tealDark)} />
      {[{ x: 40, t: "PLATFORM B" }, { x: 1180, t: "LINE 9 · DEEP LEVEL" }].map((s) => (
        <g key={s.x}>
          <rect x={s.x} y={190} width={s.t.length * 27 + 60} height={86} rx={6} fill={dim(PAL.blue)} stroke={dim("#E8ECF5")} strokeWidth={4} />
          <text x={s.x + 30} y={248} fontFamily={FONT} fontWeight={800} fontSize={42} letterSpacing={4} fill={dim("#F2F5FA")}>{s.t}</text>
        </g>
      ))}
      {/* posters */}
      <g>
        <rect x={640} y={130} width={220} height={300} fill={dim(PAL.orange)} stroke={dim("#2A2E36")} strokeWidth={6} />
        <circle cx={750} cy={230} r={60} fill={dim(PAL.cream)} />
        <rect x={670} y={330} width={160} height={14} fill={dim("#2A2E36")} />
        <rect x={670} y={356} width={110} height={10} fill={dim("#2A2E36")} />
        <rect x={-360} y={130} width={220} height={300} fill={dim(PAL.purple)} stroke={dim("#2A2E36")} strokeWidth={6} />
        <path d="M-330,380 L-250,220 L-170,380 Z" fill={dim(PAL.yellow)} />
        <rect x={-330} y={160} width={140} height={12} fill={dim(PAL.cream)} />
      </g>
      {/* timetable */}
      <rect x={-640} y={170} width={230} height={150} rx={4} fill="#08090C" stroke={dim("#3A3E48")} strokeWidth={4} />
      <text x={-620} y={214} fontFamily={FONT} fontWeight={600} fontSize={22} letterSpacing={3} fill={PAL.led}>NEXT TRAIN</text>
      <text x={-620} y={286} fontFamily={FONT} fontWeight={800} fontSize={60} fill={PAL.led}>02:58</text>
      {/* ceiling + lamps */}
      <rect x={x0} y={0} width={W} height={60} fill="#1C2028" />
      {[-450, 0, 450, 900, 1350].map((lx) => <Lamp key={lx} x={lx} y={66} w={220} on={lights} drop={floorTop + 120} />)}
      {/* floor */}
      <rect x={x0} y={floorTop} width={W} height={edge - floorTop} fill={dim(PAL.floor)} />
      {[690, 750, 800].map((y) => <line key={y} x1={x0} x2={x1} y1={y} y2={y} stroke={dim(PAL.floorDark)} strokeWidth={2} />)}
      <rect x={x0} y={edge - 16} width={W} height={16} fill={dim(PAL.yellow)} />
      <rect x={x0} y={edge} width={W} height={36} fill="#24252B" />
      {/* track pit */}
      <rect x={x0} y={edge + 36} width={W} height={400} fill="#0D0E12" />
      {Array.from({ length: Math.ceil(W / 46) }).map((_, i) => <rect key={i} x={x0 + i * 46} y={1004} width={22} height={60} fill="#3A2E26" />)}
      <rect x={x0} y={1000} width={W} height={7} fill="#9AA0AA" />
      <rect x={x0} y={1060} width={W} height={7} fill="#9AA0AA" />
      <Bench x={880} y={790} w={260} seat={132} />
    </g>
  );
};
