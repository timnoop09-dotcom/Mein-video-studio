import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {easeOut, prog} from '../anim';
import {ACCENT, FONT, INK} from '../theme';

/** Small chapter tag above the caption: gold tick + letter-spaced label, wipes in from the left. */
export const TimelineHeader: React.FC<{label: string; dur: number}> = ({label, dur}) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 14, easeOut);
  const out = interpolate(f, [dur - 6, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 128, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: out}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}}>
          <div style={{width: 46 * p, height: 4, background: ACCENT, borderRadius: 2}} />
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, letterSpacing: '0.22em', color: INK, opacity: 0.85, textShadow: '0 2px 10px rgba(0,0,0,0.9)'}}>{label}</div>
          <div style={{width: 46 * p, height: 4, background: ACCENT, borderRadius: 2}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
