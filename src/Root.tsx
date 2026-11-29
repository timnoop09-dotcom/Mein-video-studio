import React from 'react';
import { Composition } from 'remotion';
import { Video } from './Video';
import { FPS, DURATION, W, H } from './timeline.js';

export const Root: React.FC = () => (
  <Composition id="AnkleBreaker" component={Video} durationInFrames={FPS * DURATION} fps={FPS} width={W} height={H} />
);
