// Storyboard & timing for "Night Line" — a silent drill-style night sequence (companion to Cold Block).
// No voiceover, no audio track (rendered with --muted). 30 s, 1080x1920, 30 fps.

export const N_FPS = 30;
export const N_TOTAL = 30 * N_FPS;

// Cold blue-grey night with one warning-red accent.
export const N = {
  black: '#04060a',
  night: '#0a0e14',
  slate: '#1a222c',
  steel: '#9db8d8',
  ice: '#dbe8f5',
  red: '#ff3344',
  redDeep: '#a01822',
  sodium: '#d8c9a0',
};

export type NShotId = 'walkway' | 'headlights' | 'train' | 'tower';

export interface NShot {
  id: NShotId;
  from: number;
  duration: number;
  fadeIn: number;
  beats: {at: number; what: string}[]; // local frames — something new every 2–3 s
}

export const N_SHOTS: NShot[] = [
  {
    id: 'walkway',
    from: 0,
    duration: 252,
    fadeIn: 0,
    beats: [
      {at: 0, what: 'estate walkway in the rain, strip lights stutter on, masked close-up, push-in'},
      {at: 40, what: 'breath clouds in the cold air'},
      {at: 90, what: 'a strip light down the corridor dies'},
      {at: 130, what: 'second breath, window across the estate goes dark'},
      {at: 160, what: 'eyes snap from the corridor into the lens'},
      {at: 215, what: 'lights stutter — cut'},
    ],
  },
  {
    id: 'headlights',
    from: 237,
    duration: 248,
    fadeIn: 15,
    beats: [
      {at: 0, what: 'low angle: crew silhouetted against car headlights in fog'},
      {at: 60, what: 'high beams flash, rain lights up in the beams'},
      {at: 120, what: 'slow push, fog rolls through the light'},
      {at: 160, what: 'second high-beam flash'},
      {at: 210, what: 'beams flare out white'},
    ],
  },
  {
    id: 'train',
    from: 470,
    duration: 235,
    fadeIn: 15,
    beats: [
      {at: 0, what: 'empty night train, he sits alone, city lights streak past'},
      {at: 55, what: 'he glances back over his shoulder'},
      {at: 95, what: 'train dives into a tunnel — darkness, lights flicker'},
      {at: 160, what: 'out of the tunnel, city lights flood back'},
      {at: 200, what: 'slow push on the mask'},
    ],
  },
  {
    id: 'tower',
    from: 690,
    duration: 210,
    fadeIn: 15,
    beats: [
      {at: 0, what: 'wide: rooftop in the rain, skyline, red aviation lights blink'},
      {at: 50, what: 'wind-driven rain gusts'},
      {at: 90, what: 'continuous push toward him'},
      {at: 118, what: 'close-up stare, red light pulsing on the mask'},
      {at: 175, what: 'fade to black'},
    ],
  },
];
