import React from "react";
import { useCurrentFrame, AbsoluteFill, Img, staticFile, random, interpolate } from "remotion";
import { Scene, sec, YOU_IN_CORRIDOR, SHADOW } from "../scenes";
import { Headline } from "../components/Headline";
import { CameraRig } from "../components/CameraRig";
import { Corridor } from "../components/art/Corridor";
import { ShadowFigure } from "../components/art/ShadowFigure";
import { Person } from "../components/art/Person";
import { C, FONT, STAGE, bgA, fgA, prog } from "../theme";

const MW = 960, MH = 1000;

/** Cold open: the final CCTV frame – you, and the thing right behind you. Then the tape rewinds. */
export const S00Cold: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const flare = sec(scene.beats.flare);
  const rewind = scene.speechEnd - 4;
  const static0 = frame < 5 ? 1 - frame / 5 : 0;
  const rw = prog(frame, rewind, 6);
  const tear = frame >= rewind ? (random(`t${frame}`) - 0.5) * 40 * rw : 0;
  const eyes = 0.75 + 0.6 * prog(frame, flare, 6) * (frame < flare + 10 ? 1 : 0.6);
  const secs = frame < rewind ? 0 : Math.max(0, 59 - Math.floor((frame - rewind) * 2.4));
  const font = { fontFamily: FONT, fontWeight: 800 as const, letterSpacing: "0.14em" };
  const flash = interpolate(frame, [scene.dur - 4, scene.dur - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: "absolute", top: STAGE.top + 40, left: (1080 - MW) / 2, width: MW, height: MH, overflow: "hidden", border: `2px solid ${fgA(0.3)}`, borderRadius: 10 }}>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${tear}px)`, filter: frame >= rewind ? `saturate(${1 - rw * 0.6})` : undefined }}>
          <CameraRig keys={scene.camera} width={MW} height={MH}>
            <Corridor lights={0.85} flicker />
            <ShadowFigure {...SHADOW.near} eyes={eyes} />
            <Person {...YOU_IN_CORRIDOR} />
          </CameraRig>
        </div>
        {/* tape tears while rewinding */}
        {frame >= rewind && [0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: random(`ty${frame}${i}`) * MH, height: 6 + random(`th${frame}${i}`) * 24, background: fgA(0.25), transform: `translateX(${(random(`tx${frame}${i}`) - 0.5) * 120}px)` }} />
        ))}
        <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(9,10,15,0.35) 0px, rgba(9,10,15,0.35) 2px, transparent 2px, transparent 5px)" }} />
        <div style={{ position: "absolute", top: 26, left: 30, ...font, fontSize: 24, background: "rgba(9,10,15,0.75)", padding: "4px 10px", borderRadius: 4, color: fgA(0.9) }}>CAM 04 · SERVICE CORRIDOR</div>
        <div style={{ position: "absolute", top: 26, right: 30, ...font, fontSize: 24, background: "rgba(9,10,15,0.75)", padding: "4px 10px", borderRadius: 4, color: C.red, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 16, height: 16, borderRadius: 8, background: C.red, opacity: Math.floor(frame / 15) % 2 ? 0.2 : 1 }} /> {frame >= rewind ? "◀◀" : "REC"}
        </div>
        <div style={{ position: "absolute", bottom: 26, left: 30, ...font, fontSize: 24, background: "rgba(9,10,15,0.75)", padding: "4px 10px", borderRadius: 4, color: fgA(0.9), fontVariantNumeric: "tabular-nums" }}>02:47:{String(frame >= rewind ? secs : 59).padStart(2, "0")} AM</div>
        <div style={{ position: "absolute", bottom: 26, right: 30, ...font, fontSize: 24, background: "rgba(9,10,15,0.75)", padding: "4px 10px", borderRadius: 4, color: C.red }}>LAST RECORDING</div>
        {frame >= rewind && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ ...font, fontSize: 72, color: C.fg, background: bgA(0.6), padding: "10px 30px", opacity: rw }}>◀◀ REWIND</div>
          </div>
        )}
        {static0 > 0 && <Img src={staticFile("noise.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: static0 }} />}
      </div>
      <Headline text={scene.text} highlight={scene.highlight} hlFrame={scene.hl} dur={scene.dur} />
      {flash > 0 && <AbsoluteFill style={{ background: C.fg, opacity: flash * 0.8 }} />}
    </AbsoluteFill>
  );
};
