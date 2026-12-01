import React from 'react';
import { Composition } from 'remotion';
import { Video } from './Video';
export const FPS = 30;
export const Root: React.FC = () => (
  <Composition id="BasketballDrama" component={Video} durationInFrames={60 * FPS} fps={FPS} width={1080} height={1920} />
);
