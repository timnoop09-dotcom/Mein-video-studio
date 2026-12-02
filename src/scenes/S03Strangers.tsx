import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene, sec, PLATFORM_PEOPLE, YOU_ON_PLATFORM } from "../scenes";
import { Shell, YouLabel } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { CalloutLabel } from "../components/CalloutLabel";
import { InfoPanel } from "../components/InfoPanel";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { PlatformBG } from "../components/art/Platform";
import { Person } from "../components/art/Person";

export const headTop = (p: { y: number; size: number; pose?: string }) => p.y - p.size * ((p.pose === "read" || p.pose === "sit" || p.pose === "sitphone" ? 144 : 170) / 170);

export const S03Strangers: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const d0 = sec(b.people);
  const all = [...PLATFORM_PEOPLE.map((p, i) => ({ ...p, i })), { ...YOU_ON_PLATFORM, i: -1 }].sort((a, c) => a.y - c.y);
  const guard = PLATFORM_PEOPLE.find((p) => p.tag === "guard")!;
  const reader = PLATFORM_PEOPLE.find((p) => p.tag === "newspaper")!;
  const stage = (
    <CameraRig keys={scene.camera}>
      <PlatformBG />
      {all.map((p) => <Person key={p.i} {...p} appear={p.i < 0 ? d0 : d0 + 4 + p.i * 3} />)}
      <YouLabel x={YOU_ON_PLATFORM.x + 12} y={headTop(YOU_ON_PLATFORM)} appear={d0 + 6} />
      <CalloutLabel x={guard.x + 6} y={headTop(guard) + 20} dx={-50} dy={-120} label="GUARD" sub="NIGHT SHIFT · POST 2" appear={sec(b.guard)} vanish={sec(b.couple) - 4} />
      <CalloutLabel x={598} y={headTop({ y: 790, size: 365 }) + 30} dx={90} dy={-120} label="COUPLE" sub="TIRED · WAITING" appear={sec(b.couple)} vanish={sec(b.newspaper) - 4} />
      <CalloutLabel x={reader.x + 75} y={headTop(reader) + 30} dx={-40} dy={-140} label="NEWSPAPER" sub="SEATED · BENCH 3" appear={sec(b.newspaper)} />
    </CameraRig>
  );
  return (
    <Shell
      scene={scene}
      stage={stage}
      hud={
        <InfoPanel label="ON PLATFORM · + YOU" appear={d0}>
          <AnimatedCounter from={0} to={11} start={d0 + 4} dur={36} pad={2} />
        </InfoPanel>
      }
    />
  );
};
