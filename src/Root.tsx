import React from 'react';
import {Composition} from 'remotion';
import {Episode1, TOTAL_FRAMES} from './Episode1';
import '@fontsource/anton';




export const RemotionRoot: React.FC = () => (
  <Composition id="EveryRankEp1" component={Episode1} durationInFrames={TOTAL_FRAMES}
    fps={30} width={1080} height={1920} />
);
