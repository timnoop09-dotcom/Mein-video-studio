import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './scenes';
import {EmpireMain} from './empire/Main';
import {E_FPS, E_TOTAL} from './empire/scenes';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="DrownedInIce" component={Main} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="GoldenEmpire" component={EmpireMain} durationInFrames={E_TOTAL} fps={E_FPS} width={1080} height={1920} />
  </>
);
