// Storyboard: sentence -> timing (from the Kokoro voiceover) -> 2D scene -> camera move.
import timing from './timing.json';
import {FPS} from './theme';

export type Cam = {from: [number, number, number]; to: [number, number, number]; shake?: number};
export type SceneDef = {
  id: string; display: string; accent: string;
  start: number; end: number; speechEnd: number; headerSpeech: number; chip?: string; cam: Cam;
};

const camera: Record<string, {cam: Cam; chip?: string}> = {
  train:     {cam: {from: [1.0, 0, -40], to: [1.22, 0, 40], shake: 3}, chip: '21:47 · JUNCTION 7 · RAIN'},
  hook:      {cam: {from: [1.05, 0, 0], to: [1.18, 0, 60]}, chip: 'TRACK A'},
  switch:    {cam: {from: [1.12, 70, 0], to: [1.02, -30, 0]}, chip: 'YOU'},
  offer:     {cam: {from: [1.0, 0, 40], to: [1.12, 0, -20]}, chip: 'THE OFFER'},
  lever:     {cam: {from: [1.05, -20, 0], to: [1.18, 20, -30], shake: 4}},
  friend:    {cam: {from: [1.18, 0, 80], to: [1.0, 0, 0]}, chip: 'TRACK B'},
  memory:    {cam: {from: [1.0, 40, 0], to: [1.1, -40, 0]}},
  choice:    {cam: {from: [1.06, 0, 0], to: [1.0, 0, 0], shake: 2}},
  countdown: {cam: {from: [1.0, 0, 0], to: [1.25, 0, 40], shake: 14}},
  question:  {cam: {from: [1.08, 0, 0], to: [1.0, 0, 0]}},
};

export const TOTAL_SECONDS = Math.max(25, Math.round((timing.total + 0.5) * 10) / 10);
export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);
export const SCENES: SceneDef[] = timing.scenes.map((s, i) => ({
  id: s.id, display: s.display, accent: s.accent,
  start: i === 0 ? 0 : s.start,
  end: i === timing.scenes.length - 1 ? TOTAL_SECONDS : s.end,
  speechEnd: s.speechEnd,
  // words on screen follow the narration; shorter display lines finish proportionally earlier
  headerSpeech: (s.speechEnd - s.start) * Math.min(1, s.display.length / s.text.length),
  ...camera[s.id],
}));
export const sec = (s: number) => Math.round(s * FPS);
