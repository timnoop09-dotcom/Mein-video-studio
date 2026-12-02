import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig} from 'remotion';
import {FONT, T, C, retro, textStroke} from '../theme';

/** End card: rank `done` finished, teaser for the next rank, closing question (cream + red part). */
export const makeEndCard = (done: number, q1: string, q2: string): React.FC => () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 4, fps, config: {damping: 14}});
  const dots = '...'.slice(0, Math.min(3, Math.floor(Math.max(0, f - 24) / 7)));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #3a1626 0%, #12060c 70%)', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{display: 'flex', gap: 14, marginBottom: 80, opacity: s}}>
        {[1, 2, 3, 4, 5].map((r) => (
          <div key={r} style={{width: 120, height: 18, borderRadius: 9,
            background: r <= done ? C.yellow : r === done + 1 ? `rgba(255,210,63,${0.35 + 0.65 * Math.abs(Math.sin(f / 6))})` : 'rgba(255,241,214,0.25)'}} />
        ))}
      </div>
      <div style={{...retro(190), opacity: s, transform: `translateY(${(1 - s) * 80}px)`}}>
        RANK {done + 1}<br />COMING<span style={{display: 'inline-block', width: 130, textAlign: 'left'}}>{dots}</span>
      </div>
      <div style={{marginTop: 90, width: 900, textAlign: 'center', lineHeight: 1.1, fontFamily: FONT, fontSize: 72, color: T.cream, letterSpacing: 2, ...textStroke(7),
        opacity: interpolate(f, [20, 32], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
        {q1} <span style={{color: T.red}}>{q2}</span>
      </div>
    </AbsoluteFill>
  );
};

/** Series finale card: all five ranks lit, "EVERY RANK – THE END", closing question. */
export const makeFinalCard = (q1: string, q2: string): React.FC => () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 4, fps, config: {damping: 16}});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #2a0e18 0%, #08030a 70%)', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{display: 'flex', gap: 14, marginBottom: 80, opacity: s}}>
        {[1, 2, 3, 4, 5].map((r) => <div key={r} style={{width: 120, height: 18, borderRadius: 9, background: C.yellow, opacity: interpolate(f, [r * 5, r * 5 + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />)}
      </div>
      <div style={{...retro(190), opacity: s, transform: `translateY(${(1 - s) * 80}px)`}}>EVERY RANK</div>
      <div style={{marginTop: 30, fontFamily: FONT, fontSize: 110, color: T.yellow, letterSpacing: 12, ...textStroke(8), opacity: s}}>THE END</div>
      <div style={{marginTop: 80, width: 900, textAlign: 'center', fontFamily: FONT, fontSize: 80, color: T.cream, ...textStroke(7),
        opacity: interpolate(f, [24, 36], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
        {q1} <span style={{color: T.red}}>{q2}</span>
      </div>
    </AbsoluteFill>
  );
};
