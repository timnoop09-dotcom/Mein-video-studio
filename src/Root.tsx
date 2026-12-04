import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './scenes';
import {EmpireMain} from './empire/Main';
import {E_FPS, E_TOTAL} from './empire/scenes';
import {DrillMain} from './drill/Main';
import {NightMain} from './night/Main';
import {N_FPS, N_TOTAL} from './night/scenes';
import {D_FPS, D_TOTAL} from './drill/scenes';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="DrownedInIce" component={Main} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="NightLine" component={NightMain} durationInFrames={N_TOTAL} fps={N_FPS} width={1080} height={1920} />
    <Composition id="ColdBlock" component={DrillMain} durationInFrames={D_TOTAL} fps={D_FPS} width={1080} height={1920} />
    <Composition id="GoldenEmpire" component={EmpireMain} durationInFrames={E_TOTAL} fps={E_FPS} width={1080} height={1920} />
  </>
);
