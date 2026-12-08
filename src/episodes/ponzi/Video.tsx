import React from 'react';
import {Chapter, Episode} from '../../components/Episode';
import {Boston, Catch, Early, Empty1, Flows, Hook, Newer, Paid, Promise, Smooth, Title, Trap} from './ShotsA';
import {Billions, Chart, Collapse, Crash, End, EndCard, Lesson, Levels, Losers, Madoff, Prison, Pyramid, Someone, Vault} from './ShotsB';
import {E, TL, TOTAL, shotStart} from './timeline';

// "How does a Ponzi scheme work?" — 9:16 investigative explainer.
const VIEWS = {
  hook: Hook, smooth: Smooth, trap: Trap, title: Title,
  boston: Boston, promise: Promise, paid: Paid, empty1: Empty1,
  early: Early, newer: Newer, flows: Flows,
  catch: Catch, pyramid: Pyramid, levels: Levels, collapse: Collapse, losers: Losers,
  madoff: Madoff, chart: Chart, crash: Crash, vault: Vault, billions: Billions, prison: Prison,
  lesson: Lesson, someone: Someone, end: End,
};

const ch = (label: string, a: string, b: string): Chapter => ({label, from: shotStart(a) + 4, to: shotStart(b) - 2});
const CHAPTERS: Chapter[] = [
  {label: 'HOW DOES A PONZI SCHEME WORK?', from: 8, to: shotStart('boston') - 2},
  ch('THE ORIGINAL', 'boston', 'early'),
  ch('HOW IT WORKS', 'early', 'catch'),
  ch('WHY IT COLLAPSES', 'catch', 'madoff'),
  ch('THE BIGGEST EVER', 'madoff', 'lesson'),
  {label: 'THE LESSON', from: shotStart('lesson') + 4, to: shotStart('end') - 2},
];

export const PonziVideo: React.FC = () => <Episode tl={TL} views={VIEWS} chapters={CHAPTERS} finalAt={E('endCard')} final={<EndCard />} audio="ponzi/mix.wav" />;
export const PONZI_TOTAL = TOTAL;
