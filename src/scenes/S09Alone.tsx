import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene, sec, YOU_IN_CORRIDOR } from "../scenes";
import { Shell, YouLabel } from "./Shell";
import { headTop } from "./S03Strangers";
import { CameraRig, useCam } from "../components/CameraRig";
import { InfoPanel } from "../components/InfoPanel";
import { Corridor } from "../components/art/Corridor";
import { Person } from "../components/art/Person";
import { C } from "../theme";

const Heartbeat: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  const { s } = useCam();
  const k = 1 / s;
  const beat = (frame % 26) / 26;
  return (
    <g>
      {[0, 0.5].map((o) => {
        const u = (beat + o) % 1;
        return <ellipse key={o} cx={x} cy={y} rx={(60 + u * 160) * Math.max(1, k * 0.7)} ry={(16 + u * 42) * Math.max(1, k * 0.7)} fill="none" stroke={C.red} strokeWidth={3 * k} opacity={(1 - u) * 0.85} />;
      })}
    </g>
  );
};

/** The long service corridor; you are the only figure in it. Pull back until you are tiny. */
export const S09Alone: React.FC<{ scene: Scene }> = ({ scene }) => {
  const b = scene.beats;
  const y = YOU_IN_CORRIDOR;
  const stage = (
    <CameraRig keys={scene.camera}>
      <Corridor flicker />
      <Heartbeat x={y.x} y={y.y} />
      <Person {...y} />
      <YouLabel x={y.x + 14} y={headTop(y)} />
    </CameraRig>
  );
  return <Shell scene={scene} stage={stage} hud={<InfoPanel label="PEOPLE DETECTED · LINE 9" appear={sec(b.station)} accent>01</InfoPanel>} />;
};
