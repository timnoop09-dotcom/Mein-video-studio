import React from 'react';
import {Composition} from 'remotion';
import {DunkVsKick, DUR_FRAMES} from './Video';
import TL from './timeline.json';

export const RemotionRoot: React.FC = () => (
  <Composition id="DunkVsKick" component={DunkVsKick} durationInFrames={DUR_FRAMES} fps={TL.fps} width={1080} height={1920} />
);
