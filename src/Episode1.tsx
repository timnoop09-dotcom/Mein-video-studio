import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {VO_OFFSET, END_CARD} from './theme';
import timings from './vo-timings.json';
import {makeSceneProps, SceneProps, Sentence} from './lib';
import {FilmLook} from './components/FilmLook';
import {Caption} from './components/Caption';
import {EndCard} from './components/EndCard';
import {IntroRise, IntroCrane} from './scenes/intro';
import {SceneLA, SceneAndre, SceneRide} from './scenes/clip1';
import {SceneRankTitle, SceneHandoff, SceneBag} from './scenes/clip2';
import {SceneWalk, ScenePyramid, SceneFence, ScenePistol} from './scenes/clip3';
import {SceneMoney, SceneCompare, SceneEasy} from './scenes/clip4';
import {ScenePager, SceneHigherUp, SceneDoor} from './scenes/clip5';

type Line = {frames: number; sentences: Sentence[]};
/** Rule 1: one scene per sentence. */
const LINES: {line: Line; scenes: React.FC<SceneProps>[]; vo: string}[] = [
  {line: timings.intro, scenes: [IntroRise, IntroCrane], vo: 'vo0'},
  {line: timings.clips[0], scenes: [SceneLA, SceneAndre, SceneRide], vo: 'vo1'},
  {line: timings.clips[1], scenes: [SceneRankTitle, SceneHandoff, SceneBag], vo: 'vo2'},
  {line: timings.clips[2], scenes: [SceneWalk, ScenePyramid, SceneFence, ScenePistol], vo: 'vo3'},
  {line: timings.clips[3], scenes: [SceneMoney, SceneCompare, SceneEasy], vo: 'vo4'},
  {line: timings.clips[4], scenes: [ScenePager, SceneHigherUp, SceneDoor], vo: 'vo5'},
];

// absolute layout: every sentence-scene starts when its sentence starts
type Placed = {from: number; len: number; S: React.FC<SceneProps>; s: Sentence; lineStart: number; first: boolean};
const placed: Placed[] = [];
let cursor = 0;
const lineStarts: number[] = [];
for (const {line, scenes} of LINES) {
  lineStarts.push(cursor);
  const starts = line.sentences.map((s, i) => (i === 0 ? 0 : Math.round(VO_OFFSET + s.start * 30)));
  starts.forEach((st, i) => {
    const end = i + 1 < starts.length ? starts[i + 1] : line.frames;
    placed.push({from: cursor + st, len: end - st, S: scenes[i], s: line.sentences[i], lineStart: cursor, first: i === 0});
  });
  cursor += line.frames;
}
const END_START = cursor;
export const TOTAL_FRAMES = cursor + END_CARD;

/** small zoom "punch" on every cut + warm flash on clip changes */
const CutIn: React.FC<{children: React.ReactNode; flash: boolean}> = ({children, flash}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 8], [1.06, 1], {extrapolateRight: 'clamp'});
  const o = interpolate(f, [0, 2, 9], [flash ? 0.7 : 0.25, flash ? 0.7 : 0.25, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${s})`}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 70% 30%, #fff3d0, #ff9a4a 60%, #b0303a)', opacity: o, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

export const Episode1: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    <FilmLook>
      {placed.map((p, i) => (
        <Sequence key={i} from={p.from} durationInFrames={p.len}>
          <CutIn flash={p.first && i > 0}>
            <p.S {...makeSceneProps(p.s, p.from - p.lineStart, p.len)} />
          </CutIn>
        </Sequence>
      ))}
      <Sequence from={END_START}><CutIn flash><EndCard /></CutIn></Sequence>
    </FilmLook>
    {placed.map((p, i) => (
      <Sequence key={i} from={p.from} durationInFrames={p.len}>
        <Caption s={p.s} sceneFrom={p.from - p.lineStart} />
      </Sequence>
    ))}
    {LINES.map((l, i) => (
      <Sequence key={i} from={lineStarts[i] + VO_OFFSET}><Audio src={staticFile(`audio/${l.vo}.wav`)} /></Sequence>
    ))}
    <Audio src={staticFile('audio/music.wav')} volume={0.3} />
  </AbsoluteFill>
);

/** for stills: first frame + mid frame of every scene */
export const SCENE_MARKS = placed.map((p) => ({from: p.from, len: p.len, text: p.s.text}));
