import React from "react";
import { useCurrentFrame, AbsoluteFill } from "remotion";
import { Scene, sec, PLATFORM_PEOPLE, YOU_ON_PLATFORM } from "../scenes";
import { Shell, YouLabel } from "./Shell";
import { headTop } from "./S03Strangers";
import { CameraRig } from "../components/CameraRig";
import { InfoPanel } from "../components/InfoPanel";
import { CalloutLabel } from "../components/CalloutLabel";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { PlatformBG } from "../components/art/Platform";
import { Person } from "../components/art/Person";
import { CoffeeCup, DroppedPhone, DrapedCoat, DroppedFlashlight, DroppedCap, Backpack, Handbag, Briefcase } from "../components/art/Props";
import { prog, redA } from "../theme";

/** Same platform, one cut later: nobody. Only what they were holding. */
export const S05Empty: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const pulse = prog(frame, scene.hl, 30);
  const ghost = (1 - prog(frame, scene.hl + 4, 40)) * (frame >= scene.hl ? 0.22 : 0);
  const stage = (
    <>
      <CameraRig keys={scene.camera}>
        <PlatformBG lights={0.8} />
        {/* afterimages of the crowd, fading */}
        {ghost > 0.001 && PLATFORM_PEOPLE.map((p, i) => <Person key={i} {...p} tone={0.5} opacity={ghost} />)}
        {/* left behind */}
        <DroppedPhone x={-250} y={702} s={1.4} glow={0.7 + 0.3 * Math.sin(frame / 8)} />
        <Handbag x={30} y={702} s={1.5} />
        <DroppedPhone x={340} y={702} s={1.4} glow={0.7 + 0.3 * Math.sin(frame / 7 + 2)} />
        <DroppedPhone x={810} y={702} s={1.4} glow={0.7 + 0.3 * Math.sin(frame / 9 + 4)} />
        <Briefcase x={1250} y={702} s={1.6} />
        <DroppedFlashlight x={150} y={794} s={1.6} />
        <DroppedCap x={90} y={794} s={1.8} />
        <CoffeeCup x={300} y={794} s={1.9} steam />
        <Handbag x={650} y={794} s={1.9} t={0.33} />
        <CoffeeCup x={575} y={794} s={1.7} tipped />
        <Backpack x={790} y={794} s={2.2} />
        <DrapedCoat x={980} y={659} s={1.7} />
        <CalloutLabel x={300} y={740} dx={-40} dy={-170} label="COFFEE" sub="STILL WARM" appear={scene.hl + 12} />
        <CalloutLabel x={810} y={700} dx={-40} dy={-200} label="PHONE" sub="SCREEN STILL ON" appear={sec(scene.beats.creep)} />
        <Person {...YOU_ON_PLATFORM} />
        <YouLabel x={YOU_ON_PLATFORM.x + 12} y={headTop(YOU_ON_PLATFORM)} />
      </CameraRig>
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${160 * (1 - pulse)}px ${redA(0.5 * (1 - pulse) * (pulse > 0 ? 1 : 0))}` }} />
    </>
  );
  const after = frame >= scene.hl + 10;
  return (
    <Shell
      scene={scene}
      stage={stage}
      hud={
        <InfoPanel label="ON PLATFORM · + YOU" appear={0} accent={after}>
          <AnimatedCounter from={11} to={0} start={scene.hl} dur={14} pad={2} />
        </InfoPanel>
      }
    />
  );
};
