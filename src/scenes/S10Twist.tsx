import React from "react";
import { useCurrentFrame, AbsoluteFill, random } from "remotion";
import { Scene, sec, YOU, STRANGER } from "../scenes";
import { YouLabel } from "./Shell";
import { Headline } from "../components/Headline";
import { TimelineHeader } from "../components/TimelineHeader";
import { CameraRig } from "../components/CameraRig";
import { FloorPlan } from "../components/FloorPlan";
import { PersonDot } from "../components/PersonDot";
import { CalloutLabel } from "../components/CalloutLabel";
import { SCENES } from "../scenes";
import { C, FONT, STAGE, bgA, fgA, prog, lerp, easeInOut, redA } from "../theme";

const MW = 960, MH = 1000; // monitor viewport

export const S10Twist: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const on = prog(frame, 0, 10);
  const second = sec(b.second);
  const glitch = frame >= second && frame < second + 14 ? (random(`g${frame}`) > 0.45 ? 1 : 0.15) : 1;
  const strangerIn = prog(frame, second, 14) * glitch;
  const mv = prog(frame, sec(b.closer), 36, easeInOut);
  const sx = lerp(STRANGER.from.x, STRANGER.to.x, mv), sy = lerp(STRANGER.from.y, STRANGER.to.y, mv);
  const cut = frame >= sec(b.cut);
  const rec = Math.floor(frame / 15) % 2 === 0;
  const barY = ((frame * 9) % (MH + 200)) - 100;
  const objects = frame >= second + 4 ? 2 : 1;
  const font = { fontFamily: FONT, fontWeight: 800 as const, letterSpacing: "0.14em" };

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: "absolute", top: STAGE.top + 40, left: (1080 - MW) / 2, width: MW, height: MH, overflow: "hidden", opacity: on, border: `2px solid ${fgA(0.3)}`, borderRadius: 10, background: bgA(1) }}>
        <CameraRig keys={scene.camera} width={MW} height={MH}>
          <g opacity={0.85}>
            <FloorPlan lights={0.45} />
          </g>
          <PersonDot x={YOU.x} y={YOU.y} you />
          <YouLabel x={YOU.x} y={YOU.y} dx={-80} />
          <g opacity={strangerIn}>
            <PersonDot x={sx} y={sy} color="red" />
            <circle cx={sx} cy={sy} r={26} fill="none" stroke={redA(0.6)} strokeWidth={2} strokeDasharray="3 4" />
          </g>
          <CalloutLabel x={sx} y={sy} dx={120} dy={130} label="UNKNOWN" sub="NO ID · NO SIGNAL" appear={scene.hl + 2} accent />
        </CameraRig>
        {/* CCTV chrome */}
        <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(9,10,15,0.35) 0px, rgba(9,10,15,0.35) 2px, transparent 2px, transparent 5px)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: barY, height: 60, background: fgA(0.035) }} />
        <div style={{ position: "absolute", top: 26, left: 30, ...font, fontSize: 24, color: fgA(0.85) }}>CAM 04 · PLATFORM B</div>
        <div style={{ position: "absolute", top: 26, right: 30, ...font, fontSize: 24, color: C.red, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 16, height: 16, borderRadius: 8, background: C.red, opacity: rec ? 1 : 0.2 }} /> REC
        </div>
        <div style={{ position: "absolute", bottom: 26, left: 30, ...font, fontSize: 24, color: fgA(0.85), fontVariantNumeric: "tabular-nums" }}>02:47:00 AM</div>
        <div style={{ position: "absolute", bottom: 26, right: 30, ...font, fontSize: 24, color: objects === 2 ? C.red : fgA(0.85) }}>OBJECTS: {objects}</div>
        {[[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y], i) => (
          <div key={i} style={{ position: "absolute", [x ? "right" : "left"]: 12, [y ? "bottom" : "top"]: 12, width: 40, height: 40, [`border${y ? "Bottom" : "Top"}`]: `4px solid ${fgA(0.6)}`, [`border${x ? "Right" : "Left"}`]: `4px solid ${fgA(0.6)}` } as React.CSSProperties} />
        ))}
      </div>
      <Headline text={scene.text} highlight={scene.highlight} hlFrame={scene.hl} dur={scene.dur + 999} />
      <TimelineHeader label={scene.location} index={scene.index} total={SCENES.length} />
      {cut && (
        <AbsoluteFill style={{ background: C.bg, alignItems: "center", justifyContent: "center" }}>
          <div style={{ ...font, fontSize: 30, color: C.red, opacity: prog(frame, sec(b.cut) + 10, 12) * (Math.floor(frame / 15) % 2 === 0 ? 1 : 0.35), display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ width: 18, height: 18, borderRadius: 9, background: C.red }} /> REC · 02:47
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
