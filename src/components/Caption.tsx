import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {easeOut, prog} from '../anim';
import {Line} from '../timeline';
import {ACCENT, FONT, INK, acc} from '../theme';

/**
 * The current sentence, big and high-contrast at the top. Words light up as they are spoken,
 * the key word(s) turn gold on their spoken word. Word timings are global frames.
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
  const size = len <= 22 ? 96 : len <= 36 ? 86 : len <= 50 ? 78 : 70;
  let wi = 0;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: 200,
          left: 70,
          right: 70,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.12,
          letterSpacing: '-0.025em',
          opacity: inP * out,
          transform: `translateY(${(1 - inP) * 22}px)`,
          filter: `blur(${(1 - inP) * 6}px)`,
        }}
      >
        {tokens.map((tok, i) => {
          // Match each written token to the spoken words. Numbers ("50%", "2008", "$65") are spoken as
          // several words: they take the current word's time and consume words up to the next written word.
          const clean = tok.replace(/[^A-Za-z']/g, '').toLowerCase();
          const raw = tok.replace(/[.,!?:;]/g, '').toLowerCase();
          const hasDigit = /[0-9]/.test(tok);
          let spokenAt = line.from;
          if (hasDigit) {
            const nextClean = (tokens[i + 1] ?? '').replace(/[^A-Za-z']/g, '').toLowerCase();
            if (line.words[wi]) spokenAt = line.words[wi].f;
            if (!nextClean) wi++; // next token is a number too ("July 11, 2015"): take one spoken word
            else while (line.words[wi] && line.words[wi].w.toLowerCase() !== nextClean) wi++;
          } else {
            // allow up to 5 unwritten spoken words (e.g. "dollars", "C E O", "Wah keen Gooz mahn") before the match;
            // a written word spelled differently for the voice ("Jan" → "Yan") lights with the next spoken word
            if (line.words[wi]) spokenAt = line.words[wi].f;
            for (let k = 0; k < 6; k++) {
              const word = line.words[wi + k];
              if (word && word.w.toLowerCase() === clean) {
                spokenAt = word.f;
                wi += k + 1;
                break;
              }
            }
          }
          const lit = prog(g, spokenAt - 3, spokenAt + 3);
          const isKey = keyWords.includes(clean) || keyWords.includes(raw);
          const k = isKey ? prog(g, spokenAt - 1, spokenAt + 5) : 0;
          const pop = isKey ? 1 + 0.09 * Math.sin(prog(g, spokenAt - 1, spokenAt + 10) * Math.PI) : 1;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                margin: '0 0.12em',
                color: isKey && k > 0.5 ? ACCENT : INK,
                opacity: 0.38 + 0.62 * lit,
                transform: `scale(${pop})`,
                WebkitTextStroke: '3px rgba(6,6,8,0.92)',
                paintOrder: 'stroke fill',
                textShadow: `0 6px 26px rgba(0,0,0,0.95), 0 2px 4px rgba(0,0,0,0.9)${isKey ? `, 0 0 ${34 * k}px ${acc(0.55 * k)}` : ''}`,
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
