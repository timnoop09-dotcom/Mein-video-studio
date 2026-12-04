import React from 'react';
import {Composition} from 'remotion';
import {TOTAL} from './scenes';
import {FPS, H, W} from './theme';
import {TheButton} from './Video';

export const Root: React.FC = () => (
  <Composition id="TheButton" component={TheButton} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
