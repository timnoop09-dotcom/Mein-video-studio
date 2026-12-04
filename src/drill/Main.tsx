import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {FilmLook} from '../components/fx';
import {D, D_SHOTS, DShotId} from './scenes';
import {Stairwell} from './shots/Stairwell';
import {Block} from './shots/Block';
import {Suv} from './shots/Suv';
import {Overpass} from './shots/Overpass';

const COMPONENTS: Record<DShotId, React.FC> = {
  stairwell: Stairwell,
  block: Block,
  suv: Suv,
  overpass: Overpass,
};

const Fade: React.FC<{fadeIn: number; children: React.ReactNode}> = ({fadeIn, children}) => {
  const f = useCurrentFrame();
  const o = fadeIn ? interpolate(f, [0, fadeIn], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const DrillMain: React.FC = () => (
  <AbsoluteFill style={{background: D.black, overflow: 'hidden'}}>
    {/* cold, desaturated, slightly crushed grade */}
    <AbsoluteFill style={{filter: 'saturate(0.62) contrast(1.12) brightness(0.96)'}}>
      {D_SHOTS.map((s) => {
        const C = COMPONENTS[s.id];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.duration} name={s.id}>
            <Fade fadeIn={s.fadeIn}>
              <C />
            </Fade>
          </Sequence>
        );
      })}
    </AbsoluteFill>
    <FilmLook vignette={0.85} grade="#3f6a66" gradeOpacity={0.3} grain={0.85} />
  </AbsoluteFill>
);
