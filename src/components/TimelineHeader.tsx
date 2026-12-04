import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ACCENT, FONT, acc, ink} from '../theme';

type Props = {place: string; baseSeconds: number; globalFrame: number; total: number; live?: boolean};

/** Small time/place strip at the bottom with a progress bar (not a subtitle). */
export const TimelineHeader: React.FC<Props> = ({place, baseSeconds, globalFrame, total, live = true}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = Math.floor(baseSeconds + globalFrame / fps);
  const hh = String(Math.floor(sec / 3600) % 24).padStart(2, '0');
  const mm = String(Math.floor(sec / 60) % 60).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  const blink = Math.floor(f / 15) % 2 === 0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 80, right: 80, bottom: 120, fontFamily: FONT, color: ink(0.82)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, fontSize: 30, fontWeight: 700, letterSpacing: '0.16em'}}>
          <div style={{width: 16, height: 16, borderRadius: 8, background: ACCENT, opacity: live && blink ? 1 : 0.25, boxShadow: `0 0 16px ${acc(0.8)}`}} />
          <span style={{fontVariantNumeric: 'tabular-nums'}}>{`${hh}:${mm}:${ss}`}</span>
          <span style={{opacity: 0.5}}>·</span>
          <span>{place}</span>
        </div>
        <div style={{marginTop: 18, height: 4, background: ink(0.14), borderRadius: 2}}>
          <div style={{width: `${(globalFrame / total) * 100}%`, height: 4, background: ink(0.75), borderRadius: 2}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
