import {Composition} from 'remotion';
import {BuzzerBeater} from './BuzzerBeater';

export const Root: React.FC = () => (
  <Composition
    id="BuzzerBeater"
    component={BuzzerBeater}
    durationInFrames={900}
    fps={30}
    width={1080}
    height={1920}
  />
);
