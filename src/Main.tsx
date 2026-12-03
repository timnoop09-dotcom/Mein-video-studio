import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {FilmLook} from './components/fx';
import {PALETTE, SHOTS, ShotId} from './scenes';
import {Penthouse} from './shots/Penthouse';
import {Street} from './shots/Street';
import {Underwater} from './shots/Underwater';
import {Surface} from './shots/Surface';

const COMPONENTS: Record<ShotId, React.FC> = {
  penthouse: Penthouse,
  street: Street,
  underwater: Underwater,
  surface: Surface,
};

const Fade: React.FC<{fadeIn: number; children: React.ReactNode}> = ({fadeIn, children}) => {
  const f = useCurrentFrame();
  const o = fadeIn ? interpolate(f, [0, fadeIn], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const Main: React.FC = () => (
  <AbsoluteFill style={{background: PALETTE.black, overflow: 'hidden'}}>
    {SHOTS.map((s) => {
      const C = COMPONENTS[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.duration} name={s.id}>
          <Fade fadeIn={s.fadeIn}>
            <C />
          </Fade>
        </Sequence>
      );
    })}
    <FilmLook />
  </AbsoluteFill>
);
