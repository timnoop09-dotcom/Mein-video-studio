import React from "react";
import { useCurrentFrame, AbsoluteFill } from "remotion";
import { Scene, sec } from "../scenes";
import { Shell } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { CalloutLabel } from "../components/CalloutLabel";
import { InfoPanel } from "../components/InfoPanel";
import { Person } from "../components/art/Person";
import { ProfileHead } from "../components/art/ProfileHead";
import { Lamp } from "../components/art/Props";
import { tone } from "../components/art/tone";
import { C, prog, easeInOut, PAL, mixHex } from "../theme";

const STROBE = [1, 0.1, 1, 0.6, 0, 0, 1, 0.3, 1, 1, 0.15, 1];
const CROWD: [number, number, string][] = [[-60, 0.12, "phone"], [140, 0.1, "stand"], [330, 0.12, "phone"], [760, 0.11, "coffee"], [960, 0.12, "phone"], [1160, 0.1, "stand"]];

/** Close-up profile: you glance down; the phone lights your face; the crowd behind dissolves into blur. */
export const S04Flicker: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const sf = frame - sec(b.strobe);
  let light = sf >= 0 && sf < STROBE.length ? STROBE[sf] : 1;
  const black = frame >= scene.hl && frame < scene.hl + 6;
  if (black) light = 0;
  const down = prog(frame, sec(b.focus) - 6, 26, easeInOut);
  const phone = sec(b.phone);
  const away = Math.max(0, (frame - phone) / 30);
  const stage = (
    <>
      <CameraRig keys={scene.camera}>
        <rect x={-600} y={-400} width={2400} height={2200} fill={mixHex(PAL.night, PAL.teal, 0.45 + 0.55 * light)} />
        <g stroke={PAL.tealDark} strokeWidth={4}>{Array.from({ length: 30 }).map((_, i) => <line key={i} x1={-600 + i * 80} x2={-600 + i * 80} y1={-400} y2={900} />)}</g>
        <rect x={-600} y={330} width={2400} height={34} fill={mixHex(PAL.night, PAL.maroon, 0.5 + 0.5 * light)} />
        <rect x={-600} y={900} width={2400} height={900} fill={mixHex(PAL.night, PAL.floor, 0.5 + 0.5 * light)} />
        {[-200, 380, 960].map((lx) => <Lamp key={lx} x={lx} y={60} w={300} on={light} drop={900} />)}
        <g style={{ filter: `blur(${4 + down * 6}px)` }} opacity={0.55 + 0.45 * light}>
          {CROWD.map(([x, t, pose], i) => <Person key={i} x={x} y={1150} size={720} fog={0.35} pose={pose as "phone"} hair={i % 2 ? "long" : "short"} facing={i % 2 ? -1 : 1} />)}
        </g>
        <ProfileHead x={470} y={790} s={3.1} down={down} glow={0.25 + 0.75 * down} />
        <CalloutLabel x={770} y={650} dx={-40} dy={230} label="EYES DOWN" sub={`LOOKING AWAY · ${away.toFixed(2)} s`} appear={phone + 4} accent />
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
