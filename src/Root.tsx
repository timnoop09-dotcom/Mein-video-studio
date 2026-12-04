import {Composition} from 'remotion';
import {Video} from './Video';
import {FPS, W, H} from './theme';
import {TOTAL_FRAMES} from './scenes';

export const RemotionRoot = () => (
  <Composition id="TrolleyDilemma" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
);
