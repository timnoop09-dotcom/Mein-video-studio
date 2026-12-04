import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {FilmLook} from '../components/fx';
import {N, N_SHOTS, NShotId} from './scenes';
import {Walkway} from './shots/Walkway';
import {Headlights} from './shots/Headlights';
import {Train} from './shots/Train';
import {Tower} from './shots/Tower';

const COMPONENTS: Record<NShotId, React.FC> = {
  walkway: Walkway,
  headlights: Headlights,
  train: Train,
  tower: Tower,
};

const Fade: React.FC<{fadeIn: number; children: React.ReactNode}> = ({fadeIn, children}) => {
  const f = useCurrentFrame();
  const o = fadeIn ? interpolate(f, [0, fadeIn], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const NightMain: React.FC = () => (
  <AbsoluteFill style={{background: N.black, overflow: 'hidden'}}>
    {N_SHOTS.map((s) => {
      const C = COMPONENTS[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.duration} name={s.id}>
          <Fade fadeIn={s.fadeIn}>
            <C />
          </Fade>
        </Sequence>
      );
    })}
    {/* cold desaturated grade without a full-frame CSS filter (keeps renders fast) */}
    <AbsoluteFill style={{background: '#7f8a96', mixBlendMode: 'saturation', opacity: 0.4}} />
    <FilmLook vignette={0.85} grade="#3c5470" gradeOpacity={0.3} grain={0.8} />
  </AbsoluteFill>
);
