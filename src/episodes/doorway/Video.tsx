import React from 'react';
import {Episode, FinalCard} from '../../components/Episode';
import {Again, Boom, BrainDeleteShot, Cross1, FileAway, Hook, March, NoDoors, Scene, Scheme, Science, Stand, Stare, Twist, WalkBack} from './Shots';
import {E, TL} from './timeline';

// Episode 2: walking into a room and instantly forgetting why ("the doorway effect").
const VIEWS = {
  hook: Hook, cross1: Cross1, stand: Stand, stare: Stare, brainDelete: BrainDeleteShot, walkBack: WalkBack, boom: Boom,
  march: March, again: Again, science: Science, scene: Scene, fileAway: FileAway, scheme: Scheme, noDoors: NoDoors, twist: Twist,
};

export const DoorwayVideo: React.FC = () => (
  <Episode tl={TL} views={VIEWS} finalAt={E('punch')} final={<FinalCard top="BE HONEST:" bottom="WHAT DID YOU FORGET TODAY?" />} audio="doorway/mix.wav" />
);
