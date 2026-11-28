import React from 'react';
import {Composition} from 'remotion';
import {StepBack} from './StepBack';

export const FPS = 30;
export const DURATION = 900;

export const Root: React.FC = () => (
  <Composition
    id="StepBack"
    component={StepBack}
    durationInFrames={DURATION}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
