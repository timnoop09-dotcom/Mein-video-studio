import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {CLIP, VO_OFFSET} from './theme';
import timings from './vo-timings.json';
import {FilmLook} from './components/FilmLook';
import {Subtitles} from './components/Subtitles';
import {RankLadder, fadeIn} from './components/RankLadder';
import {TitleCard, EndCard} from './components/Cards';
import {Scene1Ride} from './scenes/Scene1Ride';
import {Scene2Handoff} from './scenes/Scene2Handoff';
import {Scene3Fence} from './scenes/Scene3Fence';
import {Scene4Money} from './scenes/Scene4Money';
import {Scene5Pager} from './scenes/Scene5Pager';
import {Intro, INTRO_FRAMES} from './scenes/Intro';

export const TOTAL_FRAMES = INTRO_FRAMES + CLIP * 5; // 6 s hook + 45 s
const END_CARD_START = CLIP * 4 + 200;
const SCENES = [Scene1Ride, Scene2Handoff, Scene3Fence, Scene4Money, Scene5Pager];

/** Warm film flash on every cut. */
const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 3, 10], [0, 0.75, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 70% 30%, #fff3d0, #ff9a4a 60%, #b0303a)', opacity: o, mixBlendMode: 'screen'}} />;
};

const Episode: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <FilmLook>
        {SCENES.map((S, i) => (
          <Sequence key={i} from={i * CLIP} durationInFrames={CLIP}>
            <S />
          </Sequence>
        ))}
      </FilmLook>

      {/* series badge (after title, hidden under end card) */}
      <RankLadder active={1} opacity={fadeIn(f, 86, 100) * (1 - fadeIn(f, END_CARD_START - 10, END_CARD_START))} />

      {timings.clips.map((t, i) => (
        <Sequence key={i} from={i * CLIP} durationInFrames={CLIP}>
          <Sequence from={VO_OFFSET}>
            <Audio src={staticFile(`audio/vo${i + 1}.wav`)} />
          </Sequence>
        </Sequence>
      ))}

      {[1, 2, 3, 4].map((i) => (
        <Sequence key={i} from={i * CLIP - 3} durationInFrames={12}><CutFlash /></Sequence>
      ))}

      <Sequence durationInFrames={90}><TitleCard /></Sequence>
      <Sequence from={END_CARD_START}><EndCard /></Sequence>

      {timings.clips.map((t, i) => (
        <Sequence key={i} from={i * CLIP} durationInFrames={CLIP}>
          <Subtitles chunks={t.chunks} offset={VO_OFFSET} />
        </Sequence>
      ))}

    </AbsoluteFill>
  );
};

export const Episode1: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    <Sequence durationInFrames={INTRO_FRAMES}>
      <FilmLook><Intro /></FilmLook>
      <Sequence from={VO_OFFSET}><Audio src={staticFile('audio/vo0.wav')} /></Sequence>
      <Subtitles chunks={timings.intro.chunks} offset={VO_OFFSET} />
    </Sequence>
    <Sequence from={INTRO_FRAMES - 3} durationInFrames={12}><CutFlash /></Sequence>
    <Sequence from={INTRO_FRAMES}><Episode /></Sequence>
    <Audio src={staticFile('audio/music.wav')} volume={0.3} />
  </AbsoluteFill>
);
