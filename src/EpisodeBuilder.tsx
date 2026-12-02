import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {VO_OFFSET, END_CARD} from './theme';
import {makeSceneProps, SceneProps, Sentence} from './lib';
import {FilmLook} from './components/FilmLook';
import {Caption} from './components/Caption';

type Line = {frames: number; sentences: Sentence[]};
export type Timings = {intro: Line; clips: Line[]};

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

/**
 * Builds an episode: one scene per sentence (rule 1), each starting when its sentence starts,
 * captions on top, narration per line, music bed, end card.
 * scenes[0] = intro line, scenes[1..] = clips.
 */
export const buildEpisode = (timings: Timings, scenes: React.FC<SceneProps>[][], audioDir: string, End: React.FC) => {
  const lines = [timings.intro, ...timings.clips];
  if (lines.length !== scenes.length) throw new Error('scene lines do not match timings');
  type Placed = {from: number; len: number; S: React.FC<SceneProps>; s: Sentence; lineStart: number; first: boolean};
  const placed: Placed[] = [];
  const lineStarts: number[] = [];
  let cursor = 0;
  lines.forEach((line, li) => {
    if (line.sentences.length !== scenes[li].length) throw new Error(`line ${li}: ${line.sentences.length} sentences, ${scenes[li].length} scenes`);
    lineStarts.push(cursor);
    const starts = line.sentences.map((s, i) => (i === 0 ? 0 : Math.round(VO_OFFSET + s.start * 30)));
    starts.forEach((st, i) => {
      const end = i + 1 < starts.length ? starts[i + 1] : line.frames;
      placed.push({from: cursor + st, len: end - st, S: scenes[li][i], s: line.sentences[i], lineStart: cursor, first: i === 0});
    });
    cursor += line.frames;
  });
  const endStart = cursor;
  const totalFrames = cursor + END_CARD;

  const Episode: React.FC = () => (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <FilmLook>
        {placed.map((p, i) => (
          <Sequence key={i} from={p.from} durationInFrames={p.len}>
            <CutIn flash={p.first && i > 0}><p.S {...makeSceneProps(p.s, p.from - p.lineStart, p.len)} /></CutIn>
          </Sequence>
        ))}
        <Sequence from={endStart}><CutIn flash><End /></CutIn></Sequence>
      </FilmLook>
      {placed.map((p, i) => (
        <Sequence key={i} from={p.from} durationInFrames={p.len}><Caption s={p.s} sceneFrom={p.from - p.lineStart} /></Sequence>
      ))}
      {lines.map((_, i) => (
        <Sequence key={i} from={lineStarts[i] + VO_OFFSET}><Audio src={staticFile(`audio/${audioDir}/vo${i}.wav`)} /></Sequence>
      ))}
      <Audio src={staticFile(`audio/${audioDir}/music.wav`)} volume={0.3} />
    </AbsoluteFill>
  );
  return {Episode, totalFrames, marks: placed.map((p) => ({from: p.from, len: p.len, text: p.s.text}))};
};
