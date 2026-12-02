import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES, TOTAL_FRAMES, FPS } from "../scenes";
import { C, FONT, fgA } from "../theme";

/** Bottom timeline bar: one segment per sentence, current one fills in red. */
export const ProgressTimeline: React.FC = () => {
  const frame = useCurrentFrame();
  const mmss = (f: number) => {
    const s = Math.floor(f / FPS);
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1828, fontFamily: FONT }}>
      <div style={{ display: "flex", gap: 6 }}>
        {SCENES.map((s) => {
          const p = Math.min(1, Math.max(0, (frame - s.from) / s.dur));
          const current = frame >= s.from && frame < s.from + s.dur;
          return (
            <div key={s.id} style={{ flex: s.dur, height: 6, borderRadius: 3, background: fgA(0.14), overflow: "hidden" }}>
              <div style={{ width: `${p * 100}%`, height: "100%", background: current ? C.red : fgA(0.55) }} />
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontSize: 22, fontWeight: 600, letterSpacing: "0.14em", color: fgA(0.45), fontVariantNumeric: "tabular-nums" }}>
        <span>{mmss(frame)}</span>
        <span>{mmss(TOTAL_FRAMES)}</span>
      </div>
    </div>
  );
};
