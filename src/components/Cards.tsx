import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Easing} from 'remotion';
import {FONT_TITLE, FONT_UI, C} from '../theme';
import {RankLadder} from './RankLadder';

const retroText = (size: number): React.CSSProperties => ({
  fontFamily: FONT_TITLE, fontSize: size, color: C.cream, lineHeight: 0.95, textAlign: 'center',
  textShadow: `5px 5px 0 ${C.orange}, 10px 10px 0 ${C.pink}, 15px 15px 0 ${C.plum}, 0 0 40px rgba(0,0,0,0.6)`,
});

export const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 4, fps, config: {damping: 12, stiffness: 140}});
  const out = interpolate(f, [72, 86], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bar = interpolate(f, [0, 16], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const shake = f < 14 ? Math.sin(f * 3) * (14 - f) * 0.8 : 0;
  return (
    <AbsoluteFill style={{opacity: out}}>
      <AbsoluteFill style={{background: 'rgba(20,8,16,0.55)'}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', transform: `translateX(${shake}px)`}}>
        <div style={{fontFamily: FONT_UI, fontWeight: 700, fontSize: 92, color: C.yellow, letterSpacing: 22,
          opacity: s, transform: `translateY(${(1 - s) * -60}px)`, textShadow: '0 4px 20px rgba(0,0,0,0.8)'}}>
          RANK 1
        </div>
        <div style={{width: 520 * bar, height: 8, background: C.yellow, margin: '18px 0 34px', boxShadow: '0 0 20px rgba(255,210,63,0.8)'}} />
        <div style={{...retroText(210), transform: `scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, s * 1.5)}}>
          THE<br />RUNNER
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const EndCard: React.FC = () => {
  const f = useCurrentFrame(); // local frames, starts at ~42 s
  const {fps} = useVideoConfig();
  const bg = interpolate(f, [0, 18], [0, 1], {extrapolateRight: 'clamp'});
  const s = spring({frame: f - 8, fps, config: {damping: 14}});
  const dots = '...'.slice(0, Math.min(3, Math.floor(Math.max(0, f - 30) / 8)));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(16,6,12,${0.86 * bg})`}} />
      <RankLadder active={1} pulse={2} y={640} opacity={bg} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{...retroText(170), opacity: s, transform: `translateY(${(1 - s) * 80}px)`}}>
          RANK 2<br />COMING<span style={{display: 'inline-block', width: 120, textAlign: 'left'}}>{dots}</span>
        </div>
        <div style={{marginTop: 70, fontFamily: FONT_UI, fontWeight: 500, fontSize: 46, color: C.cream,
          letterSpacing: 3, opacity: interpolate(f, [30, 45], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
          WOULD YOU TAKE THE MEETING?
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
