import React from "react";
import { useCurrentFrame, AbsoluteFill, random } from "remotion";
import { Scene, sec, YOU_IN_CORRIDOR, SHADOW } from "../scenes";
import { YouLabel } from "./Shell";
import { Headline } from "../components/Headline";
import { CameraRig } from "../components/CameraRig";
import { Corridor } from "../components/art/Corridor";
import { ShadowFigure } from "../components/art/ShadowFigure";
import { headTop } from "./S03Strangers";
import { Person } from "../components/art/Person";
import { CalloutLabel } from "../components/CalloutLabel";
import { SCENES } from "../scenes";
import { C, FONT, STAGE, bgA, fgA, prog, lerp, easeInOut } from "../theme";

const MW = 960, MH = 1000; // monitor viewport

export const S10Twist: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const on = prog(frame, 0, 10);
  const second = sec(b.second);
  const hlS = scene.hl / 30;
  const keys = [...scene.camera, { t: hlS, x: 560, y: 720, s: 1.5, d: 0.07 }, { t: 6.6, x: 566, y: 700, s: 1.68, d: 1.3 }];
  const glitchIn = frame >= second && frame < second + 14;
  const near = frame >= scene.hl;
  const glitchNear = frame >= scene.hl && frame < scene.hl + 8;
  const lean = prog(frame, sec(b.closer), 36, easeInOut);
  const you = YOU_IN_CORRIDOR;
  const cut = frame >= sec(b.cut);
  const rec = Math.floor(frame / 15) % 2 === 0;
  const barY = ((frame * 9) % (MH + 200)) - 100;
  const objects = frame >= second + 4 ? 2 : 1;
  const font = { fontFamily: FONT, fontWeight: 800 as const, letterSpacing: "0.14em" };

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: "absolute", top: STAGE.top + 40, left: (1080 - MW) / 2, width: MW, height: MH, overflow: "hidden", opacity: on, border: `2px solid ${fgA(0.3)}`, borderRadius: 10, background: bgA(1) }}>
        <CameraRig keys={keys} width={MW} height={MH}>
          <Corridor lights={0.85} flicker />
          {frame >= second && !near && <ShadowFigure {...SHADOW.far} glitch={glitchIn} eyes={prog(frame, second + 8, 20)} />}
          {near && <ShadowFigure x={lerp(SHADOW.near.x, SHADOW.near.x - 18, lean)} y={SHADOW.near.y} size={SHADOW.near.size * (1 + 0.04 * lean)} glitch={glitchNear} eyes={0.7 + 0.3 * lean} />}
          <Person {...you} />
          <YouLabel x={you.x} y={headTop(you)} dx={-110} />
          <CalloutLabel x={SHADOW.far.x} y={SHADOW.far.y - 100} dx={120} dy={-80} label="UNKNOWN" sub="END OF CORRIDOR" appear={second + 10} vanish={scene.hl - 1} accent />
          <CalloutLabel x={SHADOW.near.x + 20} y={SHADOW.near.y - SHADOW.near.size * 0.86} dx={120} dy={-40} label="UNKNOWN" sub="NO ID · NO SIGNAL" appear={scene.hl + 4} accent />
        </CameraRig>
        {/* CCTV chrome */}
        <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(9,10,15,0.35) 0px, rgba(9,10,15,0.35) 2px, transparent 2px, transparent 5px)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: barY, height: 60, background: fgA(0.035) }} />
        <div style={{ position: "absolute", top: 26, left: 30, ...font, fontSize: 24, background: "rgba(9,10,15,0.75)", padding: "4px 10px", borderRadius: 4, color: fgA(0.85) }}>CAM 04 · SERVICE CORRIDOR</div>
        <div style={{ position: "absolute", top: 26, right: 30, ...font, fontSize: 24, background: "rgba(9,10,15,0.75)", padding: "4px 10px", borderRadius: 4, color: C.red, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 16, height: 16, borderRadius: 8, background: C.red, opacity: rec ? 1 : 0.2 }} /> REC
        </div>
        <div style={{ position: "absolute", bottom: 26, left: 30, ...font, fontSize: 24, background: "rgba(9,10,15,0.75)", padding: "4px 10px", borderRadius: 4, color: fgA(0.85), fontVariantNumeric: "tabular-nums" }}>02:47:00 AM</div>
        <div style={{ position: "absolute", bottom: 26, right: 30, ...font, fontSize: 24, background: "rgba(9,10,15,0.75)", padding: "4px 10px", borderRadius: 4, color: objects === 2 ? C.red : fgA(0.85) }}>OBJECTS: {objects}</div>
        {[[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y], i) => (
          <div key={i} style={{ position: "absolute", [x ? "right" : "left"]: 12, [y ? "bottom" : "top"]: 12, width: 40, height: 40, [`border${y ? "Bottom" : "Top"}`]: `4px solid ${fgA(0.6)}`, [`border${x ? "Right" : "Left"}`]: `4px solid ${fgA(0.6)}` } as React.CSSProperties} />
        ))}
      </div>
      <Headline text={scene.text} highlight={scene.highlight} hlFrame={scene.hl} dur={scene.dur + 999} />
      {cut && (
        <AbsoluteFill style={{ background: C.bg, alignItems: "center", justifyContent: "center" }}>
          <div style={{ ...font, fontSize: 30, color: C.red, opacity: prog(frame, sec(b.cut) + 10, 12) * (Math.floor(frame / 15) % 2 === 0 ? 1 : 0.35), display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ width: 18, height: 18, borderRadius: 9, background: C.red }} /> REC · 02:47
          </div>
          <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 34, opacity: prog(frame, sec(b.cut) + 16, 10) * (frame % 50 < 46 ? 1 : 0) }}>
            {[0, 1].map((i) => <span key={i} style={{ width: 16, height: 9, borderRadius: "50%", background: C.red, boxShadow: `0 0 18px 6px rgba(220,38,38,0.55)` }} />)}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
