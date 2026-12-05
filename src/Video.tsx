import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise1} from './anim';
import {Caption} from './components/Caption';
import {Again, Awe, Final, Inspect, Magic, PizzaReveal, Proud, Reopen, Shelves, Shuffle, Slump, Stare, Stop, Third, WalkIn} from './scenes/Shots';
import {E, LINES, SHOTS, ShotId, TOTAL} from './timeline';
import {ACCENT, BG, FONT, INK, acc} from './theme';

const VIEWS: Record<ShotId, React.FC<{from: number; dur: number}>> = {
  walkIn: WalkIn, stare: Stare, shelves: Shelves, shuffle: Shuffle, magic: Magic, slump: Slump, reopen: Reopen,
  inspect: Inspect, third: Third, pizza: PizzaReveal, awe: Awe, proud: Proud, stop: Stop, again: Again, final: Final,
};

/** Short whip/punch on every cut so edits feel snappy, never a static frame. */
const CutPunch: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const s = 1 + 0.04 * Math.exp(-f / 3);
  return <AbsoluteFill style={{transform: `scale(${s})`}}>{children}</AbsoluteFill>;
};

const Vignette: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />
);
const TopShade: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,8,18,0.62) 0%, rgba(5,8,18,0.3) 22%, rgba(5,8,18,0) 34%)', pointerEvents: 'none'}} />
);
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width="1080" height="1920">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 12} />
        </filter>
        <rect width="1080" height="1920" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

const FinalCard: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f, fps, config: {damping: 10, stiffness: 170}});
  const p2 = spring({frame: f - 7, fps, config: {damping: 9, stiffness: 160}});
  const wob = noise1('fc', f / 6) * 2;
  return (
    <AbsoluteFill style={{background: `rgba(6,9,20,${0.62 * Math.min(1, f / 5)})`, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{transform: `scale(${p}) rotate(${-3 + wob}deg)`, textAlign: 'center', fontFamily: FONT, fontWeight: 900, padding: '0 70px', marginTop: -80}}>
        <div style={{fontSize: 118, lineHeight: 1.02, letterSpacing: '-0.03em', color: ACCENT, textShadow: `0 0 40px ${acc(0.45)}, 0 8px 30px rgba(0,0,0,0.9)`, WebkitTextStroke: '4px rgba(5,8,18,0.9)', paintOrder: 'stroke fill'}}>
          HOW MANY TIMES
        </div>
        <div style={{fontSize: 96, lineHeight: 1.06, letterSpacing: '-0.025em', color: INK, marginTop: 14, textShadow: '0 8px 30px rgba(0,0,0,0.9)', WebkitTextStroke: '4px rgba(5,8,18,0.9)', paintOrder: 'stroke fill'}}>
          DO YOU OPEN THE FRIDGE?
        </div>
        <div style={{fontSize: 170, marginTop: 26, transform: `scale(${p2}) rotate(${Math.sin(f / 3) * 8}deg)`}}>😂</div>
      </div>
    </AbsoluteFill>
  );
};

export const FridgeVideo: React.FC = () => {
  const f = useCurrentFrame();
  const fadeIn = interpolate(f, [0, 4], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: BG}}>
      {SHOTS.map((s) => {
        const View = VIEWS[s.id];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
            <CutPunch>
              <View from={s.from} dur={s.dur} />
            </CutPunch>
          </Sequence>
        );
      })}
      <Vignette />
      <TopShade />
      {LINES.map((l) => (
        <Sequence key={l.id} from={l.from} durationInFrames={l.to - l.from} name={`caption ${l.id}`} layout="none">
          <Caption line={l} />
        </Sequence>
      ))}
      <Sequence from={E('punch')} durationInFrames={TOTAL - E('punch')} name="final card">
        <FinalCard />
      </Sequence>
      <Grain />
      <AbsoluteFill style={{background: '#000', opacity: fadeIn}} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
