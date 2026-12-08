import React from 'react';
import {Chapter, Episode} from '../../components/Episode';
import {Bank, Disguise, Explain, Flags, Hook, Problem, Tax, Title} from './ShotsA';
import {Bury, Cctv, Legit, Network, Placement, S1, S2, S3, Spent, Stages} from './ShotsB';
import {BoardShot, Desk, End, EndCard, Graph, Hide, Monitor, Report, TrailBack, Unravel} from './ShotsC';
import {E, TL, TOTAL, shotStart} from './timeline';

// "How does money laundering work?" — 9:16 investigative explainer.
const VIEWS = {
  hook: Hook, problem: Problem, explain: Explain,
  bank: Bank, tax: Tax, flags: Flags, disguise: Disguise, title: Title,
  stages: Stages, s1: S1, placement: Placement, cctv: Cctv, s2: S2, network: Network, bury: Bury, s3: S3, legit: Legit, spent: Spent,
  trailBack: TrailBack, monitor: Monitor, report: Report, desk: Desk, graph: Graph, unravel: Unravel,
  board: BoardShot, hide: Hide, end: End,
};

const ch = (label: string, a: string, b: string): Chapter => ({label, from: shotStart(a) + 4, to: shotStart(b) - 2});
const CHAPTERS: Chapter[] = [
  {label: 'HOW DOES MONEY LAUNDERING WORK?', from: 8, to: shotStart('bank') - 2},
  ch('THE PROBLEM', 'bank', 'stages'),
  ch('THE THREE STAGES', 'stages', 's1'),
  ch('STAGE 1 / 3  ·  PLACEMENT', 's1', 's2'),
  ch('STAGE 2 / 3  ·  LAYERING', 's2', 's3'),
  ch('STAGE 3 / 3  ·  INTEGRATION', 's3', 'trailBack'),
  ch('DETECTION', 'trailBack', 'board'),
  {label: 'THE TRUTH', from: shotStart('board') + 4, to: shotStart('end') - 2},
];

export const LaunderingVideo: React.FC = () => <Episode tl={TL} views={VIEWS} chapters={CHAPTERS} finalAt={E('endCard')} final={<EndCard />} audio="laundering/mix.wav" />;
export const LAUNDERING_TOTAL = TOTAL;
