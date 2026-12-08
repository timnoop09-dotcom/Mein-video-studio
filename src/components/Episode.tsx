import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Timeline} from '../timeline';
import {BG} from '../theme';
import {Caption} from './Caption';
import {TimelineHeader} from './TimelineHeader';

// Shared episode frame: shots in order, chapter header + caption on top, end card, mixed audio.

export type ShotView = React.FC<{from: number; dur: number}>;
export type Chapter = {label: string; from: number; to: number};

/** Soft cross-dissolve + short settle on every cut so edits feel smooth, never a static frame. */
const CutIn: React.FC<{children: React.ReactNode; first: boolean}> = ({children, first}) => {
  const f = useCurrentFrame();
  const s = 1 + 0.035 * Math.exp(-f / 5);
  const o = first ? 1 : interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{transform: `scale(${s})`, opacity: o}}>{children}</AbsoluteFill>;
};

const Vignette: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 56%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.62) 100%)', pointerEvents: 'none'}} />
);
const TopShade: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,6,8,0.78) 0%, rgba(6,6,8,0.45) 20%, rgba(6,6,8,0) 33%)', pointerEvents: 'none'}} />
);
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: 0.08, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width="1080" height="1920">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 15} />
        </filter>
        <rect width="1080" height="1920" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Episode: React.FC<{tl: Timeline; views: Record<string, ShotView>; chapters: Chapter[]; finalAt: number; final: React.ReactNode; audio: string}> = ({
  tl,
  views,
  chapters,
  finalAt,
  final,
  audio,
}) => {
  const f = useCurrentFrame();
  const fadeIn = interpolate(f, [0, 10], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: BG}}>
      {tl.SHOTS.map((s, i) => {
        const View = views[s.id];
        if (!View) throw new Error(`no view for shot ${s.id}`);
        // each shot starts 6 frames early so it can dissolve over the previous one
        const pre = i === 0 ? 0 : 6;
        return (
          <Sequence key={s.id} from={s.from - pre} durationInFrames={s.dur + pre} name={s.id}>
            <CutIn first={i === 0}>
              <View from={s.from - pre} dur={s.dur + pre} />
            </CutIn>
          </Sequence>
        );
      })}
      <Vignette />
      <TopShade />
      {chapters.map((c) => (
        <Sequence key={c.label} from={c.from} durationInFrames={c.to - c.from} name={`chapter ${c.label}`} layout="none">
          <TimelineHeader label={c.label} dur={c.to - c.from} />
        </Sequence>
      ))}
      {tl.LINES.map((l) => (
        <Sequence key={l.id} from={l.from} durationInFrames={l.to - l.from} name={`caption ${l.id}`} layout="none">
          <Caption line={l} />
        </Sequence>
      ))}
      <Sequence from={finalAt} durationInFrames={tl.TOTAL - finalAt} name="end card">
        {final}
      </Sequence>
      <Grain />
      <AbsoluteFill style={{background: '#000', opacity: fadeIn}} />
      <Audio src={staticFile(audio)} />
    </AbsoluteFill>
  );
};
