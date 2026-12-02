import {Composition} from 'remotion';
import {Franklin} from './Franklin';
import timeline from './timeline.json';
export const Root = () => (
  <Composition id="Franklin" component={Franklin} durationInFrames={timeline.totalFrames} fps={timeline.fps} width={1080} height={1920} />
);
