import React from 'react';
import {Composition} from 'remotion';
import {NoirSequence} from './noir/NoirSequence';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './noir/scenes';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="NoirSequence"
    component={NoirSequence}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
