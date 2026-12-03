import React from 'react';
import {Sequence} from 'remotion';
import {CutFade} from '../components/CutFade';
import {FilmLook} from '../components/FilmLook';
import {TRAP} from './scenes';
import {T1Bedroom} from './shots/T1Bedroom';
import {T2Street} from './shots/T2Street';
import {T3Car} from './shots/T3Car';
import {T4Rain} from './shots/T4Rain';

const shots: {s: {from: number; duration: number}; C: React.FC; inColor?: string; outToBlack?: boolean}[] = [
  {s: TRAP.bedroom, C: T1Bedroom},
  {s: TRAP.street, C: T2Street},
  {s: TRAP.car, C: T3Car},
  {s: TRAP.rain, C: T4Rain},
];

export const TrapSequence: React.FC = () => (
  <FilmLook grain={0.22}>
    {shots.map(({s, C}) => (
      <Sequence key={s.from} from={s.from} durationInFrames={s.duration}>
        <C />
      </Sequence>
    ))}
    {shots.map(({s, inColor, outToBlack}) => (
      <CutFade key={`f${s.from}`} from={s.from} duration={s.duration} inColor={inColor} outToBlack={outToBlack ?? true} />
    ))}
  </FilmLook>
);
