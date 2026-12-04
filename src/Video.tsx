import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C } from "./theme";
import { tw } from "./lib/anim";
import { TIMING, SceneTiming } from "./lib/timing";
import { SCENES } from "./scenes/Scenes";
import { Headline } from "./components/Headline";
import { Finish } from "./components/Atmosphere";

/** scenes that start with a hard cut (freeze / music stop); the others cross-dissolve in */
const HARD_CUT = new Set(["s1_back", "s4_crack", "s7_choose"]);
const XF = 6;

const SceneLayer: React.FC<{ s: SceneTiming }> = ({ s }) => {
  const f = useCurrentFrame();
  const Comp = SCENES[s.visual];
  const o = HARD_CUT.has(s.id) ? 1 : tw(f, [0, XF], [0, 1]);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Comp s={s} />
    </AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  const last = TIMING.scenes[TIMING.scenes.length - 1];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {TIMING.scenes.map((s) => (
        <Sequence key={s.id} from={s.start} durationInFrames={s.duration + (s === last ? 0 : XF)} name={s.id}>
          <SceneLayer s={s} />
        </Sequence>
      ))}
      <Finish />
      {TIMING.scenes.map((s) => (
        <Sequence key={`h${s.id}`} from={s.start} durationInFrames={s.duration} name={`text ${s.id}`}>
          <Headline words={s.words} text={s.text} highlight={s.highlight} highlightFrame={s.highlightFrame} duration={s.duration}
            fadeOut={s !== last} />
        </Sequence>
      ))}
      <Audio src={staticFile("audio/choice/mix.wav")} />
    </AbsoluteFill>
  );
};
