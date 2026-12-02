import React from "react";
import { useCurrentFrame, AbsoluteFill } from "remotion";
import { Scene, sec, PEOPLE, YOU } from "../scenes";
import { Shell, YouLabel } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { FloorPlan } from "../components/FloorPlan";
import { Figure } from "../components/Figure";
import { InfoPanel } from "../components/InfoPanel";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { fgA, prog, redA } from "../theme";

export const S05Empty: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const pulse = prog(frame, scene.hl, 30);
  const stage = (
    <>
      <CameraRig keys={scene.camera}>
        <FloorPlan lights={0.7} />
        {PEOPLE.map((p, i) => (
          <Figure key={i} x={p.x} y={p.y} variant={p.v} flip={p.flip} ghost ghostAppear={scene.hl + 2 + i * 2} />
        ))}
        <Figure x={YOU.x} y={YOU.y} variant="you" phone={1 - prog(frame, 20, 15)} />
        <YouLabel x={YOU.x} y={YOU.y} />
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
