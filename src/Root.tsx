import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {DURATION} from './data/scenes';
import {FPS, H, W} from './theme';

export const RemotionRoot: React.FC = () => (
  <Composition id="KingIsBack" component={Video} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={W} height={H} />
);
