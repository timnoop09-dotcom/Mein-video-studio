// Storyboard & timing for "Red Hour" — a silent, fast-cut drill-style night montage.
// 12 shots, hard cuts every 2.2–2.8 s. No voiceover, no audio (rendered with --muted). 30 s, 1080x1920, 30 fps.

export const R_FPS = 30;
export const R_TOTAL = 30 * R_FPS;

export type RShotId = 'eyes' | 'feet' | 'underpass' | 'chain' | 'platform' | 'overhead' | 'car' | 'neon' | 'busstop' | 'ledge' | 'lift' | 'stare';

export interface RShot {
  id: RShotId;
  duration: number;
  flashIn?: boolean; // 2-frame white flash on the cut into this shot
  what: string;
}

const LIST: RShot[] = [
  {id: 'eyes', duration: 72, what: 'extreme close-up: eyes in the mask slit, a red light sweeps past, eyes turn to camera'},
  {id: 'feet', duration: 78, what: 'ground-level tracking: trainers splash through wet pavement'},
  {id: 'underpass', duration: 66, what: 'tiled underpass, he walks toward us under flickering panels'},
  {id: 'chain', duration: 78, what: 'tilt up from the iced chains to the mask'},
  {id: 'platform', duration: 84, flashIn: true, what: 'tube platform, a train screams past behind him'},
  {id: 'overhead', duration: 72, what: 'top-down: the crew in a circle around a puddle, rain rings, slow rotation'},
  {id: 'car', duration: 75, what: 'in the car, streetlights sweep across his profile'},
  {id: 'neon', duration: 81, what: 'in front of a shutter under a red neon tube, lateral truck'},
  {id: 'busstop', duration: 75, flashIn: true, what: 'bus stop — a bus wipes through frame, he is gone'},
  {id: 'ledge', duration: 72, what: 'roof edge over the skyline, red aviation lights'},
  {id: 'lift', duration: 69, what: 'lift doors slide shut on him'},
  {id: 'stare', duration: 78, flashIn: true, what: 'final stare, red pulse, hard cut to black'},
];

let at = 0;
export const R_SHOTS = LIST.map((s) => {
  const from = at;
  at += s.duration;
  return {...s, from};
});
