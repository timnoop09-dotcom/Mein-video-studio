import {Composition} from 'remotion';
import {Franklin} from './Franklin';
import {Test3D} from './Test3D';
import {FPS, TOTAL_FRAMES} from './scenes';
export const Root = () => (
  <>
  <Composition id="Test3D" component={Test3D} durationInFrames={30} fps={30} width={1080} height={1920} />
  <Composition id="Franklin" component={Franklin} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
  </>
);
