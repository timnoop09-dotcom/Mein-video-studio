import {Composition} from 'remotion';
import {Franklin} from './Franklin';
import {FPS, TOTAL_FRAMES} from './scenes';
export const Root = () => (
  <Composition id="Franklin" component={Franklin} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
