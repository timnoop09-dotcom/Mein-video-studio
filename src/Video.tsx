import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C } from "./theme";
import "./theme";
import { Headline } from "./components/Headline";
import { SCENES } from "./scenes/registry";
import { tw } from "./lib/anim";
import script from "./data/script.json";
import timing from "./data/timing.json";

const XFADE = 8;

/** consecutive scenes sharing a visual (the wheel) are rendered as one continuous shot */
export const groups = (() => {
  const out: { visual: string; start: number; dur: number; hl: number; sub: { start: number; dur: number; hl: number }[] }[] = [];
  for (const s of timing.scenes) {
    const last = out[out.length - 1];
    if (last && last.visual === s.visual) {
      last.dur += s.duration;
      last.sub.push({ start: s.start - last.start, dur: s.duration, hl: s.highlightFrame + s.start - last.start });
    } else {
      out.push({ visual: s.visual, start: s.start, dur: s.duration, hl: s.highlightFrame, sub: [{ start: 0, dur: s.duration, hl: s.highlightFrame }] });
    }
  }
  return out;
})();

const FadeIn: React.FC<{ children: React.ReactNode; skip?: boolean }> = ({ children, skip }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: skip ? 1 : tw(f, [0, XFADE], [0, 1]) }}>{children}</AbsoluteFill>;
};

export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    {groups.map((g, i) => {
      const Comp = SCENES[g.visual];
      return (
        <Sequence key={g.visual + g.start} from={g.start} durationInFrames={g.dur + (i < groups.length - 1 ? XFADE : 0)}>
          <FadeIn skip={i === 0}>
            <Comp dur={g.dur} hl={g.hl} abs={g.start} sub={g.sub} />
          </FadeIn>
        </Sequence>
      );
    })}
    {timing.scenes.map((s, i) => (
      <Sequence key={s.id} from={s.start} durationInFrames={s.duration}>
        <Headline text={script.scenes[i].text} highlight={script.scenes[i].highlight} highlightFrame={s.highlightFrame} duration={s.duration} />
      </Sequence>
    ))}
    <Audio src={staticFile("audio/mix.wav")} />
  </AbsoluteFill>
);
