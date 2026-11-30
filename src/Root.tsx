import React from 'react';
import {Composition} from 'remotion';
import '@fontsource/anton';
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/700.css';
import {NbaBetrayal} from './Video';
import {TOTAL, FPS} from './timeline';

export const RemotionRoot: React.FC = () => (
  <Composition id="NbaBetrayal" component={NbaBetrayal} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
