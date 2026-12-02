import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing} from 'remotion';
import {FONT, T, FPS, VO_OFFSET, textStroke} from '../theme';
import {parseSentence, Sentence} from '../lib';

/** Rule 3: the sentence stands big at the top, key word coloured; words light up as they are spoken. */
export const Caption: React.FC<{s: Sentence; sceneFrom: number}> = ({s, sceneFrom}) => {
  const f = useCurrentFrame();
  const t = (f + sceneFrom - VO_OFFSET) / FPS;
  const words = parseSentence(s);
  const chars = words.reduce((a, w) => a + w.word.length + 1, 0);
  const size = chars <= 22 ? 128 : chars <= 40 ? 106 : chars <= 64 ? 88 : 74;
  const enter = interpolate(f, [0, 7], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{alignItems: 'center', top: 215}}>
      <div style={{
        width: 960, textAlign: 'center', fontFamily: FONT, fontSize: size, lineHeight: 1.06,
        textTransform: 'uppercase', opacity: enter, transform: `translateY(${(1 - enter) * -24}px)`,
      }}>
        {words.map((w, i) => {
          const k = interpolate(t, [w.at - 0.04, w.at + 0.1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <span key={i} style={{
              display: 'inline-block', margin: `0 ${size * 0.13}px`, color: T[w.color],
              transform: `scale(${1 + 0.07 * Math.sin(Math.PI * k)})`,
              ...textStroke(size * 0.11), textShadow: `0 ${size * 0.07}px 0 rgba(10,4,8,0.85)`,
            }}>{w.word}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
