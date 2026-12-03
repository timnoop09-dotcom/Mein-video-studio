import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C } from "./theme";
import "./theme";
import { Headline } from "./components/Headline";
import { Captions } from "./components/Captions";
import { SCENES } from "./scenes/registry";
import { tw } from "./lib/anim";
import { EPISODES, Episode, EpisodeProvider } from "./lib/episode";

const XFADE = 8;

/** consecutive scenes sharing a visual (the wheel) are rendered as one continuous shot */
const groupsOf = (timing: Episode["timing"]) => {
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
};

const FadeIn: React.FC<{ children: React.ReactNode; skip?: boolean }> = ({ children, skip }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: skip ? 1 : tw(f, [0, XFADE], [0, 1]) }}>{children}</AbsoluteFill>;
};

export const Video: React.FC<{ episode: string }> = ({ episode }) => {
  const ep = EPISODES[episode];
  const { script, timing } = ep;
  const groups = groupsOf(timing);
  return (
  <EpisodeProvider ep={ep}>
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
    {timing.scenes.map((s, i) => {
      const sc = script.scenes[i] as { text: string; highlight: string; noCaption?: boolean };
      if (!sc.text || sc.noCaption) return null;
      const tiktok = (script as { style?: string }).style === "tiktok";
      return (
        <Sequence key={s.id} from={s.start} durationInFrames={s.duration}>
          {tiktok ? (
            <Captions
              words={(s.chunks as { words?: { w: string; start: number; end: number }[] }[]).flatMap((c) => c.words ?? [])}
              fps={timing.fps}
              duration={s.duration}
              highlight={sc.highlight}
              redWords={(script as { redWords?: string[] }).redWords ?? []}
            />
          ) : (
            <Headline text={sc.text} highlight={sc.highlight} highlightFrame={s.highlightFrame} duration={s.duration} />
          )}
        </Sequence>
      );
    })}
    <Audio src={staticFile(ep.audio)} />
  </AbsoluteFill>
  </EpisodeProvider>
  );
};
