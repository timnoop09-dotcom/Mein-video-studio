import React from 'react';
import {continueRender, delayRender} from 'remotion';
import {tween, easeOut} from '../lib/anim';
import {C} from '../lib/palette';
import '@fontsource/inter/500.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';

let fontHandle: number | null = null;
if (typeof document !== 'undefined' && fontHandle === null) {
  fontHandle = delayRender('Loading Inter');
  Promise.all([
    document.fonts.load('500 30px Inter'),
    document.fonts.load('700 30px Inter'),
    document.fonts.load('800 30px Inter'),
  ])
    .then(() => continueRender(fontHandle as number))
    .catch(() => continueRender(fontHandle as number));
}

/** Location / time stamp, typed on like a case-file header. */
export const TimelineHeader: React.FC<{
  frame: number;
  place: string;
  time: string;
  start?: number;
  end: number;
}> = ({frame, place, time, start = 10, end}) => {
  const f = frame - start;
  const chars = Math.floor(tween(f, [0, 26], [0, place.length], (t) => t));
  const timeOpacity = tween(f, [22, 34], [0, 1], easeOut);
  const line = tween(f, [0, 20], [0, 120], easeOut);
  const out = tween(frame, [end - 14, end - 2], [1, 0]);
  const caret = f > 0 && chars < place.length && Math.floor(frame / 4) % 2 === 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        top: 150,
        right: 72,
        fontFamily: 'Inter, sans-serif',
        opacity: out,
        textShadow: '0 2px 18px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,0.9)',
      }}
    >
      <div style={{width: line, height: 5, background: C.accent, marginBottom: 22, boxShadow: `0 0 18px ${C.accent}`}} />
      <div
        style={{
          color: C.white,
          fontWeight: 700,
          fontSize: 38,
          letterSpacing: 5,
          lineHeight: 1.25,
          minHeight: 48,
        }}
      >
        {place.slice(0, chars)}
        {caret ? <span style={{color: C.accent}}>▍</span> : null}
      </div>
      <div
        style={{
          marginTop: 10,
          color: C.accent,
          fontWeight: 800,
          fontSize: 64,
          letterSpacing: 3,
          opacity: timeOpacity,
          transform: `translateY(${(1 - timeOpacity) * 12}px)`,
        }}
      >
        {time}
      </div>
    </div>
  );
};
