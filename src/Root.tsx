import {Composition} from 'remotion';
import {Trailer} from './Trailer';
import t from './timeline.json';
export const Root = () => (
  <Composition id="Trailer" component={Trailer} durationInFrames={t.duration * t.fps} fps={t.fps} width={1080} height={1920} />
);
