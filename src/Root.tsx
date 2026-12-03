import React from 'react';
import {Composition} from 'remotion';
import {NoirSequence} from './noir/NoirSequence';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './noir/scenes';
import {TrapSequence} from './trap/TrapSequence';
import {TRAP_FRAMES} from './trap/scenes';

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="NoirSequence"
    component={NoirSequence}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
  <Composition id="TrapSequence" component={TrapSequence} durationInFrames={TRAP_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
