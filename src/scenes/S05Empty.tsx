import React from "react";
import { useCurrentFrame, AbsoluteFill } from "remotion";
import { Scene, sec, PEOPLE, YOU } from "../scenes";
import { Shell, YouLabel } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { FloorPlan } from "../components/FloorPlan";
import { PersonDot } from "../components/PersonDot";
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
          <circle key={i} cx={p.x} cy={p.y} r={15} fill="none" stroke={fgA(0.4)} strokeWidth={2} strokeDasharray="4 5" opacity={prog(frame, scene.hl + 2 + i * 2, 12)} />
        ))}
        <PersonDot x={YOU.x} y={YOU.y} you />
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
