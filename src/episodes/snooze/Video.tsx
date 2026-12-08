import React from 'react';
import {Episode, FinalCard} from '../../components/Episode';
import {Alarm, Clock847, Deal1, Deal2, Door, Eye, Hoodie, Later, Lawyer, Panic, Remember, Saturday, Slam, Toast, Whisper} from './Shots';
import {E, TL} from './timeline';

// Episode 3: "just five more minutes" — the snooze button, with a Saturday twist.
const VIEWS = {
  alarm: Alarm, whisper: Whisper, slam: Slam, later: Later, lawyer: Lawyer, deal1: Deal1, deal2: Deal2, eye: Eye,
  clock847: Clock847, panic: Panic, hoodie: Hoodie, toast: Toast, door: Door, remember: Remember, saturday: Saturday,
};

export const SnoozeVideo: React.FC = () => (
  <Episode tl={TL} views={VIEWS} finalAt={E('punch')} final={<FinalCard top="HOW MANY TIMES" bottom="DO YOU HIT SNOOZE?" />} audio="snooze/mix.wav" />
);
