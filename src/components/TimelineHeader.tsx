import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, bg, fg } from "../theme";
import { tw } from "../lib/anim";

/** Small documentary chip: time stamp + place, with a progress tick bar. Sits below the headline. */
export const TimelineHeader: React.FC<{ at?: number; time: string; place: string; y?: number; accent?: boolean }> = ({
  at = 0,
  time,
  place,
  y = 600,
  accent,
}) => {
  const f = useCurrentFrame() - at;
  const o = tw(f, [0, 10], [0, 1]);
  const w = tw(f, [4, 26], [0, 1]);
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        top: y,
        opacity: o,
        transform: `translateX(${(1 - o) * -30}px)`,
        fontFamily: FONT,
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "10px 18px",
        background: bg(0.7),
        borderLeft: `5px solid ${accent ? C.red : C.fg}`,
      }}
    >
      <span style={{ fontSize: 34, fontWeight: 900, color: accent ? C.red : C.fg, letterSpacing: 1 }}>{time}</span>
      <span style={{ width: 2, height: 30, background: fg(0.4) }} />
      <span style={{ fontSize: 26, fontWeight: 700, color: fg(0.85), letterSpacing: 3 }}>{place}</span>
      <span style={{ position: "absolute", left: 0, bottom: -6, height: 3, width: `${w * 100}%`, background: fg(0.5) }} />
    </div>
  );
};
