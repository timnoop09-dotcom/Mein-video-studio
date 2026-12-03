import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {tween} from '../lib/anim';

/** Fade in from a colour at the start of a shot and (optionally) dip to black at its end. */
export const CutFade: React.FC<{from: number; duration: number; inColor?: string; inFrames?: number; outToBlack?: boolean}> = ({
  from,
  duration,
  inColor = '#000',
  inFrames = 7,
  outToBlack = true,
}) => {
  const frame = useCurrentFrame();
  const local = frame - from;
  if (local < 0 || local >= duration) return null;
  const fadeIn = tween(local, [0, inFrames], [1, 0]);
  const fadeOut = outToBlack ? tween(local, [duration - 5, duration], [0, 1]) : 0;
  return (
    <>
      <AbsoluteFill style={{backgroundColor: inColor, opacity: fadeIn}} />
      <AbsoluteFill style={{backgroundColor: '#000', opacity: fadeOut}} />
    </>
  );
};
