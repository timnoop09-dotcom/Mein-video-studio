import React from "react";
import { useCurrentFrame, AbsoluteFill } from "remotion";
import { Scene, sec, TRAIN_PEOPLE } from "../scenes";
import { Shell } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { InfoPanel } from "../components/InfoPanel";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { TrainCarBG, TRAIN } from "../components/art/TrainCar";
import { Person } from "../components/art/Person";
import { CoffeeCup, DroppedPhone, FlatNewspaper, Backpack, Handbag } from "../components/art/Props";
import { C, prog } from "../theme";

/** Full night train, every face lit by a phone. A blink. Then only the phones are left. */
export const S01Hook: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const rattle = Math.sin(frame / 2.7) * 1.6 + Math.sin(frame / 7) * 1.2;
  const blinkAt = sec(b.blink);
  const lid = frame < blinkAt ? 0 : frame < blinkAt + 5 ? prog(frame, blinkAt, 5) : 1 - prog(frame, blinkAt + 9, 6);
  const order = [...TRAIN_PEOPLE].sort((a, b2) => a.y - b2.y);
  const after = frame >= scene.hl + 14;
  const stage = (
    <>
      <CameraRig keys={scene.camera}>
        <g transform={`translate(0 ${rattle})`}>
          <TrainCarBG />
          {/* what they leave behind */}
          <g opacity={prog(frame, scene.hl - 2, 6)}>
            {TRAIN_PEOPLE.map((p, i) => {
              switch (p.leaves) {
                case "phone": return <DroppedPhone key={i} x={p.x + 30} y={TRAIN.seatTop} s={1.6} glow={0.6 + 0.4 * Math.sin(frame / 9 + i)} />;
                case "paper": return <FlatNewspaper key={i} x={p.x + 40} y={TRAIN.seatTop} s={1.4} />;
                case "cup": return <CoffeeCup key={i} x={p.x + 60} y={TRAIN.floor + 70} s={1.8} tipped />;
                case "backpack": return <Backpack key={i} x={p.x} y={TRAIN.floor + 80} s={2.2} />;
                case "bag": return <Handbag key={i} x={p.x + 10} y={TRAIN.seatTop} s={1.7} />;
                default: return null;
              }
            })}
          </g>
          {order.map((p, i) => (
            <Person key={i} {...p} appear={-30} vanish={scene.hl + TRAIN_PEOPLE.indexOf(p) * 2} />
          ))}
        </g>
      </CameraRig>
      {/* the blink: eyelids close and open */}
      {lid > 0 && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${lid * 51}%`, background: C.bg, borderBottomLeftRadius: "50% 30%", borderBottomRightRadius: "50% 30%" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${lid * 51}%`, background: C.bg, borderTopLeftRadius: "50% 30%", borderTopRightRadius: "50% 30%" }} />
        </AbsoluteFill>
      )}
    </>
  );
  return (
    <Shell
      scene={scene}
      stage={stage}
      hud={
        <InfoPanel label="PASSENGERS · CAR 3" appear={sec(b.counter)} accent={after}>
          <AnimatedCounter from={9} to={0} start={scene.hl} dur={20} pad={2} />
        </InfoPanel>
      }
    />
  );
};
