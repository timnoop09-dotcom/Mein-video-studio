import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene, sec, PEOPLE, YOU } from "../scenes";
import { Shell, YouLabel } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { FloorPlan } from "../components/FloorPlan";
import { PersonDot } from "../components/PersonDot";
import { CalloutLabel } from "../components/CalloutLabel";
import { InfoPanel } from "../components/InfoPanel";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { prog } from "../theme";

export const S03Strangers: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const d0 = sec(b.dots);
  const stage = (
    <CameraRig keys={scene.camera}>
      <FloorPlan draw={prog(frame, 0, 26)} />
      {PEOPLE.map((p, i) => (
        <PersonDot key={i} x={p.x} y={p.y} appear={d0 + 6 + i * 4} />
      ))}
      <PersonDot x={YOU.x} y={YOU.y} you appear={d0} />
      <YouLabel x={YOU.x} y={YOU.y} appear={d0 + 4} />
      <CalloutLabel x={372} y={262} dx={70} dy={-80} label="GUARD" sub="SECURITY · POST 2" appear={sec(b.guard)} vanish={sec(b.couple) - 4} />
      <CalloutLabel x={632} y={429} dx={80} dy={-110} label="COUPLE" sub="TWO PEOPLE · WAITING" appear={sec(b.couple)} vanish={sec(b.newspaper) - 4} />
      <CalloutLabel x={708} y={652} dx={70} dy={-150} label="NEWSPAPER" sub="SEATED · BENCH 3" appear={sec(b.newspaper)} />
    </CameraRig>
  );
  return (
    <Shell
      scene={scene}
      stage={stage}
      hud={
        <InfoPanel label="ON PLATFORM · + YOU" appear={d0}>
          <AnimatedCounter from={0} to={11} start={d0 + 6} dur={44} pad={2} />
        </InfoPanel>
      }
    />
  );
};
