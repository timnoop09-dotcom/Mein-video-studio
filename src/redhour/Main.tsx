import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {FilmLook, flash} from '../components/fx';
import {N} from '../night/scenes';
import {R_SHOTS, RShotId} from './scenes';
import {Chain, Eyes, Feet, ShotProps, Underpass} from './shots/a';
import {CarRide, Neon, Overhead, Platform} from './shots/b';
import {BusStop, Ledge, Lift, Stare} from './shots/c';

const COMPONENTS: Record<RShotId, React.FC<ShotProps>> = {
  eyes: Eyes,
  feet: Feet,
  underpass: Underpass,
  chain: Chain,
  platform: Platform,
  overhead: Overhead,
  car: CarRide,
  neon: Neon,
  busstop: BusStop,
  ledge: Ledge,
  lift: Lift,
  stare: Stare,
};

/** Hard cuts; selected cuts get a 2-frame white pop. */
const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  const o = Math.max(...R_SHOTS.filter((s) => s.flashIn).map((s) => flash(f, s.from, 0, 5)));
  return <AbsoluteFill style={{background: '#eef6ff', opacity: o * 0.7}} />;
};

export const RedHourMain: React.FC = () => (
  <AbsoluteFill style={{background: N.black, overflow: 'hidden'}}>
    {R_SHOTS.map((s) => {
      const C = COMPONENTS[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.duration} name={s.id}>
          <C dur={s.duration} />
        </Sequence>
      );
    })}
    <CutFlash />
    <AbsoluteFill style={{background: '#7f8a96', mixBlendMode: 'saturation', opacity: 0.35}} />
    <FilmLook vignette={0.85} grade="#3c5470" gradeOpacity={0.28} grain={0.8} />
  </AbsoluteFill>
);
