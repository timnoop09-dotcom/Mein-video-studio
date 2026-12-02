import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { SCENES } from "./scenes";
import { C } from "./theme";
import { Overlay } from "./components/Overlay";
import { ProgressTimeline } from "./components/ProgressTimeline";
import { S01Hook } from "./scenes/S01Hook";
import { S02Clock } from "./scenes/S02Clock";
import { S03Strangers } from "./scenes/S03Strangers";
import { S04Flicker } from "./scenes/S04Flicker";
import { S05Empty } from "./scenes/S05Empty";
import { S06Newspaper } from "./scenes/S06Newspaper";
import { S07Detail } from "./scenes/S07Detail";
import { S08Signal } from "./scenes/S08Signal";
import { S09Alone } from "./scenes/S09Alone";
import { S10Twist } from "./scenes/S10Twist";

const MAP: Record<string, React.FC<{ scene: (typeof SCENES)[number] }>> = {
  hook: S01Hook, clock: S02Clock, strangers: S03Strangers, flicker: S04Flicker, empty: S05Empty,
  newspaper: S06Newspaper, detail: S07Detail, signal: S08Signal, alone: S09Alone, twist: S10Twist,
};

export const Main: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Audio src={staticFile("voice.wav")} />
    {SCENES.map((s) => {
      const Comp = MAP[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={`${s.index + 1}. ${s.id}`}>
          <Comp scene={s} />
        </Sequence>
      );
    })}
    <Overlay />
    <ProgressTimeline />
  </AbsoluteFill>
);
