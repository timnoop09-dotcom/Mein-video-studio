import React from 'react';
import {Composition} from 'remotion';
import {LAUNDERING_TOTAL, LaunderingVideo} from './episodes/laundering/Video';
import {FPS, H, W} from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="LaunderingVideo" component={LaunderingVideo} durationInFrames={LAUNDERING_TOTAL} fps={FPS} width={W} height={H} />
  </>
);
