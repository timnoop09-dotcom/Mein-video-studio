import {Composition} from 'remotion';
import {FlowState} from './FlowState';

export const FPS = 30;
export const DURATION = 30 * FPS;

export const RemotionRoot: React.FC = () => (
  <Composition
    id="FlowState"
    component={FlowState}
    durationInFrames={DURATION}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
