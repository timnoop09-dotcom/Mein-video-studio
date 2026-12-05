import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {FilmLook, flash} from '../components/fx';
import {ShotProps} from '../redhour/shots/a';
import {A, A_SHOTS, AShotId} from './scenes';
import {Fence, Forecourt, Lighter, Window} from './shots/p';
import {Court, Laundrette, Peephole, Puddle} from './shots/q';
import {Bridge, March, Smoke, Walkaway} from './shots/r';

const COMPONENTS: Record<AShotId, React.FC<ShotProps>> = {
  lighter: Lighter,
  fence: Fence,
  window: Window,
  forecourt: Forecourt,
  puddle: Puddle,
  peephole: Peephole,
  laundrette: Laundrette,
  court: Court,
  smoke: Smoke,
  bridge: Bridge,
  march: March,
  walkaway: Walkaway,
};

const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  const o = Math.max(...A_SHOTS.filter((s) => s.flashIn).map((s) => flash(f, s.from, 0, 5)));
  return <AbsoluteFill style={{background: '#fff1d6', opacity: o * 0.7}} />;
};

export const AfterhoursMain: React.FC = () => (
  <AbsoluteFill style={{background: A.black, overflow: 'hidden'}}>
    {A_SHOTS.map((s) => {
      const C = COMPONENTS[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.duration} name={s.id}>
          <C dur={s.duration} />
        </Sequence>
      );
    })}
    <CutFlash />
    <AbsoluteFill style={{background: '#7f8a96', mixBlendMode: 'saturation', opacity: 0.25}} />
    <FilmLook vignette={0.85} grade="#3c5470" gradeOpacity={0.22} grain={0.8} />
  </AbsoluteFill>
);
