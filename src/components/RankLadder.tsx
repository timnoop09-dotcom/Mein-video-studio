import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import {FONT_UI, C} from '../theme';

/** Series badge: "EVERY RANK · EP 1" with five rank segments. */
export const RankLadder: React.FC<{active: number; pulse?: number; y?: number; opacity?: number}> = ({active, pulse, y = 150, opacity = 1}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: y, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity}}>
      <div style={{fontFamily: FONT_UI, fontWeight: 500, color: C.cream, fontSize: 30, letterSpacing: 8,
        textShadow: '0 2px 8px rgba(0,0,0,0.8)'}}>EVERY RANK · EPISODE 1</div>
      <div style={{display: 'flex', gap: 12, marginTop: 14}}>
        {[1, 2, 3, 4, 5].map((r) => {
          const on = r <= active;
          const p = pulse === r ? 0.45 + 0.55 * Math.abs(Math.sin(f / 7)) : 1;
          return (
            <div key={r} style={{
              width: 70, height: 12, borderRadius: 6,
              background: on ? C.yellow : pulse === r ? `rgba(255,210,63,${p})` : 'rgba(255,241,214,0.28)',
              boxShadow: on ? '0 0 16px rgba(255,210,63,0.8)' : 'none',
            }} />
          );
        })}
      </div>
    </div>
  );
};

export const fadeIn = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
