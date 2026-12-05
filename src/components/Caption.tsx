import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {easeOut, prog} from '../anim';
import {Line} from '../timeline';
import {ACCENT, FONT, INK, acc} from '../theme';

/**
 * The current line, big and high-contrast at the top. Words light up as they are spoken
 * (karaoke), the key word pops in the accent colour on its spoken word. Word timings are global frames.
 */
export const Caption: React.FC<{line: Line}> = ({line}) => {
  const f = useCurrentFrame(); // local to the caption's Sequence
  const g = f + line.from;
  const dur = line.to - line.from;
  const inP = prog(f, 0, 7, easeOut);
  const out = interpolate(f, [dur - 4, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const keyWords = line.key.toLowerCase().split(' ');
  const tokens = line.text.split(' ');
  const len = line.text.length;
  const size = len <= 20 ? 100 : len <= 34 ? 88 : len <= 46 ? 80 : 72;
  let wi = 0;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: 196,
          left: 80,
          right: 80,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.1,
          letterSpacing: '-0.02em',
          opacity: inP * out,
          transform: `translateY(${(1 - inP) * 24}px) scale(${0.94 + 0.06 * inP})`,
        }}
      >
        {tokens.map((tok, i) => {
          const clean = tok.replace(/[^A-Za-z']/g, '').toLowerCase();
          const word = line.words[wi];
          const spokenAt = word && word.w.toLowerCase() === clean ? word.f : line.from;
          if (word && word.w.toLowerCase() === clean) wi++;
          const lit = prog(g, spokenAt - 2, spokenAt + 3);
          const isKey = keyWords.includes(clean);
          const k = isKey ? prog(g, spokenAt - 1, spokenAt + 5) : 0;
          const pop = isKey ? 1 + 0.12 * Math.sin(prog(g, spokenAt - 1, spokenAt + 9) * Math.PI) : 1;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                margin: '0 0.13em',
                color: isKey && k > 0.5 ? ACCENT : INK,
                opacity: 0.42 + 0.58 * lit,
                transform: `scale(${pop})`,
                WebkitTextStroke: '3px rgba(5,8,18,0.9)',
                paintOrder: 'stroke fill',
                textShadow: `0 6px 26px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.9)${isKey ? `, 0 0 ${30 * k}px ${acc(0.6 * k)}` : ''}`,
              }}
            >
              {tok}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
