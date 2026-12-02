import React from 'react';
import {Composition} from 'remotion';
import {Episode1, TOTAL_FRAMES} from './Episode1';
import '@fontsource/anton';
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/700.css';
import '@fontsource/vt323';

export const RemotionRoot: React.FC = () => (
  <Composition id="EveryRankEp1" component={Episode1} durationInFrames={TOTAL_FRAMES}
    fps={30} width={1080} height={1920} />
);
