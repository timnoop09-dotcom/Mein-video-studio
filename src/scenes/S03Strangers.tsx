import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene, sec, PEOPLE, YOU } from "../scenes";
import { Shell, YouLabel } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { FloorPlan } from "../components/FloorPlan";
import { Figure } from "../components/Figure";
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
      {[...PEOPLE.map((p, i) => ({ ...p, i })), { ...YOU, v: "you" as const, i: -1, flip: false }].sort((a, b) => a.y - b.y).map((p) => (
        <Figure key={p.i} x={p.x} y={p.y} variant={p.v} flip={p.flip} appear={p.i < 0 ? d0 : d0 + 6 + p.i * 4} />
      ))}
      <YouLabel x={YOU.x} y={YOU.y} appear={d0 + 4} />
      <CalloutLabel x={386} y={212} dx={70} dy={-80} label="GUARD" sub="SECURITY · POST 2" appear={sec(b.guard)} vanish={sec(b.couple) - 4} />
      <CalloutLabel x={642} y={380} dx={80} dy={-110} label="COUPLE" sub="TWO PEOPLE · WAITING" appear={sec(b.couple)} vanish={sec(b.newspaper) - 4} />
      <CalloutLabel x={746} y={600} dx={50} dy={-130} label="NEWSPAPER" sub="SEATED · BENCH 3" appear={sec(b.newspaper)} />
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
