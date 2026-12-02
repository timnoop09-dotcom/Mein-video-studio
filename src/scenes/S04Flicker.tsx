import React from "react";
import { useCurrentFrame, AbsoluteFill } from "remotion";
import { Scene, sec, PEOPLE, YOU } from "../scenes";
import { Shell, YouLabel, FocusDim } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { FloorPlan } from "../components/FloorPlan";
import { Figure } from "../components/Figure";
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
            {[...PEOPLE].sort((a, b) => a.y - b.y).map((p, i) => (
        <Figure key={i} x={p.x} y={p.y} variant={p.v} flip={p.flip} />
      ))}
          </g>
          <FocusDim id="fd4" x={YOU.x} y={YOU.y - 40} r={60} amount={focus} />
          <Figure x={YOU.x} y={YOU.y} variant="you" phone={prog(frame, phone, 10)} />
          <YouLabel x={YOU.x} y={YOU.y} dx={-80} />
                    <CalloutLabel x={YOU.x + 8} y={YOU.y - 40} dx={110} dy={150} label="EYES DOWN" sub={`LOOKING AWAY · ${away.toFixed(2)} s`} appear={phone + 4} accent />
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
