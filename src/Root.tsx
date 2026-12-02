import React from 'react';
import {Composition} from 'remotion';
import {EP1} from './Episode1';
import {EP2} from './Episode2';
import '@fontsource/anton';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EveryRankEp1" component={EP1.Episode} durationInFrames={EP1.totalFrames} fps={30} width={1080} height={1920} />
    <Composition id="EveryRankEp2" component={EP2.Episode} durationInFrames={EP2.totalFrames} fps={30} width={1080} height={1920} />
  </>
);
