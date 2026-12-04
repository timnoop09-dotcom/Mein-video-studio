import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {easeOut, prog} from '../anim';
import {ACCENT, FONT, INK, acc} from '../theme';

type Props = {text: string; keyWord: string; keyF: number; dur: number};

/** The current sentence, big and high-contrast at the top. Key word turns red on the spoken word. */
export const Caption: React.FC<Props> = ({text, keyWord, keyF, dur}) => {
  const f = useCurrentFrame();
  const i = text.toLowerCase().indexOf(keyWord.toLowerCase());
  const pre = i >= 0 ? text.slice(0, i) : text;
  const key = i >= 0 ? text.slice(i, i + keyWord.length) : '';
  const post = i >= 0 ? text.slice(i + keyWord.length) : '';

  const len = text.length;
  const size = len <= 26 ? 96 : len <= 40 ? 86 : len <= 56 ? 78 : 72;
  const inP = prog(f, 0, 9, easeOut);
  const out = interpolate(f, [dur - 4, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const k = prog(f, keyF - 2, keyF + 6, easeOut);
  const pop = 1 + 0.06 * Math.sin(Math.min(1, prog(f, keyF - 2, keyF + 10)) * Math.PI);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: 150,
          left: 70,
          right: 70,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.08,
          letterSpacing: '-0.025em',
          color: INK,
          opacity: inP * out,
          transform: `translateY(${(1 - inP) * 26}px)`,
          filter: `blur(${(1 - inP) * 6}px)`,
          textShadow: '0 4px 30px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.9)',
        }}
      >
        {pre}
        {key && (
          <span
            style={{
              display: 'inline-block',
              color: k > 0.5 ? ACCENT : INK,
              transform: `scale(${pop})`,
              textShadow: `0 0 ${34 * k}px ${acc(0.55 * k)}, 0 4px 30px rgba(0,0,0,0.85)`,
              transition: 'none',
            }}
          >
            {key}
          </span>
        )}
        {post}
      </div>
    </AbsoluteFill>
  );
};
