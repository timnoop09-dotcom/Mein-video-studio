import React from 'react';
import {Chapter, Episode} from '../../components/Episode';
import {Blind, Boss, Caught, Hook, Laundry, Shorty, Shower, Title, Tunnels, Watched} from './ShotsA';
import {ADX, Drain, End, EndCard, Gone, Hole, House, Life, Manhunt, Marines, Motor, Noise, Outro, Tunnel, USA} from './ShotsB';
import {E, TL, TOTAL, shotStart} from './timeline';

// "The escape of El Chapo" — 9:16 investigative explainer.
const VIEWS = {
  hook: Hook, shower: Shower, title: Title, boss: Boss, shorty: Shorty, tunnels: Tunnels,
  laundry: Laundry, caught: Caught, watched: Watched, blind: Blind, hole: Hole, tunnel: Tunnel,
  motor: Motor, noise: Noise, gone: Gone, house: House, manhunt: Manhunt, marines: Marines,
  drain: Drain, usa: USA, life: Life, adx: ADX, end: End, outro: Outro,
};

const ch = (label: string, a: string, b: string): Chapter => ({label, from: shotStart(a) + 4, to: shotStart(b) - 2});
const CHAPTERS: Chapter[] = [
  {label: 'THE ESCAPE OF EL CHAPO', from: 8, to: shotStart('boss') - 2},
  ch('THE BOSS', 'boss', 'laundry'),
  ch('THE FIRST ESCAPE', 'laundry', 'watched'),
  ch('THE BLIND SPOT', 'watched', 'tunnel'),
  ch('THE TUNNEL', 'tunnel', 'manhunt'),
  ch('THE MANHUNT', 'manhunt', 'usa'),
  {label: 'THE END', from: shotStart('usa') + 4, to: shotStart('outro') - 2},
];

export const ChapoVideo: React.FC = () => <Episode tl={TL} views={VIEWS} chapters={CHAPTERS} finalAt={E('endCard')} final={<EndCard />} audio="chapo/mix.wav" />;
export const CHAPO_TOTAL = TOTAL;
