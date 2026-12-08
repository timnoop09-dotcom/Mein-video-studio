import React from 'react';
import {Chapter, Episode} from '../../components/Episode';
import {Asia, Ban, Dax, FT, HQ, Hook, Journos, Never, Peak, Trust} from './ShotsA';
import {Audit, Blind, Braun, Checked, End, EndCard, Fake, Gone, Insolvent, JetShot, Lesson, Russia, Shares, Vanish, Why} from './ShotsB';
import {E, TL, TOTAL, shotStart} from './timeline';

// "The Wirecard scandal" — 9:16 investigative explainer.
const VIEWS = {
  hook: Hook, never: Never, hq: HQ, dax: Dax, peak: Peak,
  asia: Asia, trust: Trust, ft: FT, journos: Journos, ban: Ban,
  audit: Audit, fake: Fake, gone: Gone, insolvent: Insolvent, shares: Shares,
  braun: Braun, jet: JetShot, vanish: Vanish, russia: Russia,
  why: Why, blind: Blind, lesson: Lesson, checked: Checked, end: End,
};

const ch = (label: string, a: string, b: string): Chapter => ({label, from: shotStart(a) + 4, to: shotStart(b) - 2});
const CHAPTERS: Chapter[] = [
  {label: 'THE WIRECARD SCANDAL', from: 8, to: shotStart('hq') - 2},
  ch('THE RISE', 'hq', 'asia'),
  ch('THE MONEY', 'asia', 'ft'),
  ch('THE WARNINGS', 'ft', 'audit'),
  ch('THE COLLAPSE', 'audit', 'braun'),
  ch('THE MEN AT THE TOP', 'braun', 'why'),
  {label: 'THE LESSON', from: shotStart('why') + 4, to: shotStart('end') - 2},
];

export const WirecardVideo: React.FC = () => <Episode tl={TL} views={VIEWS} chapters={CHAPTERS} finalAt={E('endCard')} final={<EndCard />} audio="wirecard/mix.wav" />;
export const WIRECARD_TOTAL = TOTAL;
