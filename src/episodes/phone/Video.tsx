import React from 'react';
import {Episode, FinalCard} from '../../components/Episode';
import {Beam, Bed, Chaos, Couch, Fridge, HeartShot, Hits, Hook, Items, Life, MomShot, Pocket, Reveal, Silent} from './Shots';
import {E, TL} from './timeline';

// Episode 4: tearing the house apart for the phone… using the phone's flashlight.
const VIEWS = {
  hook: Hook, pocket: Pocket, couch: Couch, fridge: Fridge, chaos: Chaos, heart: HeartShot, life: Life, items: Items,
  mom: MomShot, silent: Silent, bed: Bed, beam: Beam, hits: Hits, reveal: Reveal,
};

export const PhoneVideo: React.FC = () => (
  <Episode tl={TL} views={VIEWS} finalAt={E('punch')} final={<FinalCard top="TAG SOMEONE WHO" bottom="ALWAYS LOSES THEIR PHONE" />} audio="phone/mix.wav" />
);
