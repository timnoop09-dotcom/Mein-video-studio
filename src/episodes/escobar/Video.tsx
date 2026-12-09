import React from 'react';
import {Chapter, Episode} from '../../components/Episode';
import {Buried, Cartel, Cash, Hide, Hook, Peak, Poor, Rats, Richest, Start, Title, Zoo} from './ShotsA';
import {Bribe, Call, Choice, Deal, End, EndCard, Hunt, Jacuzzi, Killed, Outro, Rooftop, Walked} from './ShotsB';
import {E, TL, TOTAL, shotStart} from './timeline';

// "Pablo Escobar" — 9:16 investigative explainer.
const VIEWS = {
  hook: Hook, cash: Cash, title: Title, start: Start, cartel: Cartel, peak: Peak,
  hide: Hide, buried: Buried, rats: Rats, richest: Richest, zoo: Zoo, poor: Poor,
  choice: Choice, bribe: Bribe, killed: Killed, deal: Deal, jacuzzi: Jacuzzi, walked: Walked,
  hunt: Hunt, call: Call, rooftop: Rooftop, end: End, outro: Outro,
};

const ch = (label: string, a: string, b: string): Chapter => ({label, from: shotStart(a) + 4, to: shotStart(b) - 2});
const CHAPTERS: Chapter[] = [
  {label: 'PABLO ESCOBAR', from: 8, to: shotStart('start') - 2},
  ch('THE EMPIRE', 'start', 'richest'),
  ch('THE KING OF MEDELLÍN', 'richest', 'choice'),
  ch('PLATA O PLOMO', 'choice', 'deal'),
  ch('THE CATHEDRAL', 'deal', 'hunt'),
  ch('THE HUNT', 'hunt', 'end'),
  {label: 'THE END', from: shotStart('end') + 4, to: shotStart('outro') - 2},
];

export const EscobarVideo: React.FC = () => <Episode tl={TL} views={VIEWS} chapters={CHAPTERS} finalAt={E('endCard')} final={<EndCard />} audio="escobar/mix.wav" />;
export const ESCOBAR_TOTAL = TOTAL;
