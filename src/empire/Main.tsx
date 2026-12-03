import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {FilmLook} from '../components/fx';
import {E, E_SHOTS, EShotId} from './scenes';
import {LightLeak} from './parts';
import {StashHouse} from './shots/StashHouse';
import {Alley} from './shots/Alley';
import {CarNight} from './shots/CarNight';
import {RooftopEmpire} from './shots/RooftopEmpire';

const COMPONENTS: Record<EShotId, React.FC> = {
  stash: StashHouse,
  alley: Alley,
  car: CarNight,
  rooftop: RooftopEmpire,
};

const Fade: React.FC<{fadeIn: number; children: React.ReactNode}> = ({fadeIn, children}) => {
  const f = useCurrentFrame();
  const o = fadeIn ? interpolate(f, [0, fadeIn], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

/** Gate weave: the whole frame drifts a pixel or two like a projected 35mm print. */
const Weave: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const x = Math.sin(f * 0.7) * 1.2 + Math.sin(f * 0.13) * 1.5;
  const y = Math.cos(f * 0.9) * 1.0;
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(1.006)`}}>{children}</AbsoluteFill>;
};

export const EmpireMain: React.FC = () => {
  const f = useCurrentFrame();
  // light leaks bloom over each cut
  const leak = Math.max(
    ...E_SHOTS.slice(1).map((s) => {
      const d = f - (s.from + s.fadeIn / 2);
      return Math.max(0, 1 - Math.abs(d) / 14);
    }),
  );
  return (
    <AbsoluteFill style={{background: E.shadow, overflow: 'hidden'}}>
      <Weave>
        {E_SHOTS.map((s) => {
          const C = COMPONENTS[s.id];
          return (
            <Sequence key={s.id} from={s.from} durationInFrames={s.duration} name={s.id}>
              <Fade fadeIn={s.fadeIn}>
                <C />
              </Fade>
            </Sequence>
          );
        })}
      </Weave>
      <LightLeak amount={leak * 0.75} x={f % 2 ? 82 : 80} />
      <FilmLook vignette={0.8} grade="#c07a2a" gradeOpacity={0.28} grain={0.75} />
    </AbsoluteFill>
  );
};
