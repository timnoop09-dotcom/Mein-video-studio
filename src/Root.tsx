import React from 'react';
import {Composition} from 'remotion';
import {FreeThrow} from './FreeThrow';
import {FPS, H, T, W} from './timeline';

export const Root: React.FC = () => (
  <Composition id="FreeThrow" component={FreeThrow} durationInFrames={T.duration * FPS} fps={FPS} width={W} height={H} />
);
