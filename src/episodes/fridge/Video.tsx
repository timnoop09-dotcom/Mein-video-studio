import React from 'react';
import {Episode, FinalCard} from '../../components/Episode';
import {Again, Awe, Final, Inspect, Magic, PizzaReveal, Proud, Reopen, Shelves, Shuffle, Slump, Stare, Stop, Third, WalkIn} from './Shots';
import {E, TL} from './timeline';

// Episode 1: opening the fridge again and again ("checking for updates").
const VIEWS = {
  walkIn: WalkIn, stare: Stare, shelves: Shelves, shuffle: Shuffle, magic: Magic, slump: Slump, reopen: Reopen,
  inspect: Inspect, third: Third, pizza: PizzaReveal, awe: Awe, proud: Proud, stop: Stop, again: Again, final: Final,
};

export const FridgeVideo: React.FC = () => (
  <Episode tl={TL} views={VIEWS} finalAt={E('punch')} final={<FinalCard top="HOW MANY TIMES" bottom="DO YOU OPEN THE FRIDGE?" />} audio="fridge/mix.wav" />
);
