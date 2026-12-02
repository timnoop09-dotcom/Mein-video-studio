import React from "react";
import { useCurrentFrame, AbsoluteFill } from "remotion";
import { Scene, sec, PEOPLE, YOU } from "../scenes";
import { Shell, YouLabel, FocusDim } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { FloorPlan } from "../components/FloorPlan";
import { PersonDot } from "../components/PersonDot";
import { CalloutLabel } from "../components/CalloutLabel";
import { InfoPanel } from "../components/InfoPanel";
import { C, fgA, prog } from "../theme";

const STROBE = [1, 0.1, 1, 0.6, 0, 0, 1, 0.3, 1, 1, 0.15, 1];

export const S04Flicker: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const sf = frame - sec(b.strobe);
  let light = sf >= 0 && sf < STROBE.length ? STROBE[sf] : 1;
  const black = frame >= scene.hl && frame < scene.hl + 6;
  if (black) light = 0;
  const focus = prog(frame, sec(b.focus), 24);
  const phone = sec(b.phone);
  const away = Math.max(0, (frame - phone) / 30);
  const stage = (
    <>
      <CameraRig keys={scene.camera}>
        <g opacity={0.25 + 0.75 * light}>
          <FloorPlan lights={light} />
          <defs>
            <filter id="blurOthers" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={focus * 5} />
            </filter>
          </defs>
          <g filter="url(#blurOthers)" opacity={1 - focus * 0.55}>
            {PEOPLE.map((p, i) => (
              <PersonDot key={i} x={p.x} y={p.y} />
            ))}
          </g>
          <FocusDim id="fd4" x={YOU.x} y={YOU.y} r={60} amount={focus} />
          <PersonDot x={YOU.x} y={YOU.y} you />
          <YouLabel x={YOU.x} y={YOU.y} dx={-80} />
          {/* phone glyph */}
          <g opacity={prog(frame, phone, 10)} transform={`translate(${YOU.x + 34} ${YOU.y - 6})`}>
            <rect x={-9} y={-15} width={18} height={30} rx={3} fill={C.bg} stroke={C.fg} strokeWidth={2} />
            <rect x={-6} y={-11} width={12} height={20} rx={1} fill={fgA(0.85)} />
            <circle r={40} fill={fgA(0.06)} />
          </g>
          <CalloutLabel x={YOU.x + 34} y={YOU.y - 6} dx={90} dy={150} label="EYES DOWN" sub={`LOOKING AWAY · ${away.toFixed(2)} s`} appear={phone + 4} accent />
        </g>
      </CameraRig>
      {black && <AbsoluteFill style={{ background: C.bg }} />}
    </>
  );
  return (
    <Shell
      scene={scene}
      stage={stage}
      hud={
        <InfoPanel label="PLATFORM LIGHTS" appear={sec(b.strobe)} accent={light < 0.5}>
          {light < 0.5 ? "FAILURE" : "NORMAL"}
        </InfoPanel>
      }
    />
  );
};
