import React from 'react';
import {Composition} from 'remotion';
import {TOTAL} from './timeline';
import {FPS, H, W} from './theme';
import {FridgeVideo} from './Video';

export const Root: React.FC = () => (
  <>
    <Composition id="FridgeVideo" component={FridgeVideo} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
  </>
);
