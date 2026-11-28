import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Celebrate} from './scenes/Celebrate';
import {Dribble} from './scenes/Dribble';
import {Flight} from './scenes/Flight';
import {JumpShot} from './scenes/JumpShot';
import {Swish} from './scenes/Swish';

export const BuzzerBeater: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={240}>
      <Dribble />
    </Sequence>
    <Sequence from={240} durationInFrames={360}>
      <JumpShot />
    </Sequence>
    <Sequence from={600} durationInFrames={150}>
      <Flight />
    </Sequence>
    <Sequence from={750} durationInFrames={75}>
      <Swish />
    </Sequence>
    <Sequence from={825} durationInFrames={75}>
      <Celebrate />
    </Sequence>
  </AbsoluteFill>
);
