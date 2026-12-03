import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {FilmLook} from '../components/FilmLook';
import {tween} from '../lib/anim';
import {SHOTS} from './scenes';
import {Shot1Apartment} from './shots/Shot1Apartment';
import {Shot2Alley} from './shots/Shot2Alley';
import {Shot3Rooftop} from './shots/Shot3Rooftop';
import {Shot4Regret} from './shots/Shot4Regret';

const shots = [
  {s: SHOTS.apartment, C: Shot1Apartment},
  {s: SHOTS.alley, C: Shot2Alley},
  {s: SHOTS.rooftop, C: Shot3Rooftop},
  {s: SHOTS.regret, C: Shot4Regret},
];

/** Short dip through black between cuts so the sequence feels continuous. */
const CutFade: React.FC<{from: number; duration: number; inColor: string; outToBlack: boolean}> = ({
  from,
  duration,
  inColor,
  outToBlack,
}) => {
  const frame = useCurrentFrame();
  const local = frame - from;
  if (local < 0 || local >= duration) return null;
  const fadeIn = tween(local, [0, inColor === '#000' ? 7 : 12], [1, 0]);
  const fadeOut = outToBlack ? tween(local, [duration - 5, duration], [0, 1]) : 0;
  return (
    <>
      <AbsoluteFill style={{backgroundColor: inColor, opacity: fadeIn}} />
      <AbsoluteFill style={{backgroundColor: '#000', opacity: fadeOut}} />
    </>
  );
};

export const NoirSequence: React.FC = () => (
  <FilmLook>
    {shots.map(({s, C}) => (
      <Sequence key={s.from} from={s.from} durationInFrames={s.duration}>
        <C />
      </Sequence>
    ))}
    {shots.map(({s}) => (
      <CutFade
        key={`f${s.from}`}
        from={s.from}
        duration={s.duration}
        inColor={s.from === SHOTS.regret.from ? '#eef4ff' : '#000'}
        outToBlack={s.from !== SHOTS.rooftop.from && s.from !== SHOTS.regret.from}
      />
    ))}
  </FilmLook>
);
