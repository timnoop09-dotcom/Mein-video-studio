import React from 'react';
import {Composition} from 'remotion';
import {LAUNDERING_TOTAL, LaunderingVideo} from './episodes/laundering/Video';
import {PONZI_TOTAL, PonziVideo} from './episodes/ponzi/Video';
import {WIRECARD_TOTAL, WirecardVideo} from './episodes/wirecard/Video';
import {FPS, H, W} from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="LaunderingVideo" component={LaunderingVideo} durationInFrames={LAUNDERING_TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="PonziVideo" component={PonziVideo} durationInFrames={PONZI_TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="WirecardVideo" component={WirecardVideo} durationInFrames={WIRECARD_TOTAL} fps={FPS} width={W} height={H} />
  </>
);
