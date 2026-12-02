import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing} from 'remotion';
import {FPS, FONT_UI, C} from '../theme';

type Chunk = {text: string; start: number; end: number};

/** Word-by-word captions synced to the narration chunk timings. */
export const Subtitles: React.FC<{chunks: Chunk[]; offset: number}> = ({chunks, offset}) => {
  const f = useCurrentFrame();
  const t = (f - offset) / FPS;
  const idx = chunks.findIndex((c, i) => t >= c.start - 0.05 && t < (chunks[i + 1]?.start ?? c.end + 0.6) - 0.05);
  if (idx < 0) return null;
  const c = chunks[idx];
  const words = c.text.split(' ');
  const totalChars = words.reduce((a, w) => a + w.length + 1, 0);
  let acc = 0;
  const appear = interpolate(t, [c.start - 0.05, c.start + 0.12], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)),
  });
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', top: 1290}}>
      <div style={{
        width: 920, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, fontSize: 74,
        lineHeight: 1.12, textTransform: 'uppercase', letterSpacing: 1,
        transform: `scale(${0.85 + 0.15 * appear})`, opacity: appear,
      }}>
        {words.map((w, i) => {
          const ws = c.start + ((c.end - c.start) * acc) / totalChars;
          acc += w.length + 1;
          const active = t >= ws;
          return (
            <span key={i} style={{
              color: active ? C.yellow : C.cream,
              WebkitTextStroke: '3px #140a10',
              paintOrder: 'stroke fill',
              textShadow: '0 6px 0 rgba(20,10,16,0.85), 0 0 24px rgba(0,0,0,0.6)',
              marginRight: 18, display: 'inline-block',
            }}>{w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
