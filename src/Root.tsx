import React from 'react';
import {Composition} from 'remotion';
import {DoorwayVideo} from './episodes/doorway/Video';
import {TOTAL as DOORWAY_TOTAL} from './episodes/doorway/timeline';
import {FridgeVideo} from './episodes/fridge/Video';
import {TOTAL as FRIDGE_TOTAL} from './episodes/fridge/timeline';
import {FPS, H, W} from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="FridgeVideo" component={FridgeVideo} durationInFrames={FRIDGE_TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="DoorwayVideo" component={DoorwayVideo} durationInFrames={DOORWAY_TOTAL} fps={FPS} width={W} height={H} />
  </>
);
