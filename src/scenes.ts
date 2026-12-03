// Storyboard & timing — kept separate from the visual components.
// Silent music-video sequence: no voiceover, no audio track (rendered with --muted).

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL_FRAMES = 30 * FPS; // 30 s

// Cold palette: deep navy, black, cold silver (+ ice-blue light).
export const PALETTE = {
  black: '#02040a',
  night: '#050a17',
  navy: '#0a1632',
  navyLight: '#16294f',
  steel: '#3d5478',
  ice: '#7fa6d6',
  silver: '#c9d5e6',
  white: '#eef4ff',
  gold: '#b89a62', // used sparingly on the jewelry in shot 2 only
};

export type ShotId = 'penthouse' | 'street' | 'underwater' | 'surface';

export interface Shot {
  id: ShotId;
  from: number; // absolute start frame
  duration: number; // frames (includes the overlap into the next shot)
  fadeIn: number; // crossfade frames at the start
  beats: {at: number; what: string}[]; // local frames — something new every 2–3 s
}

// Shots overlap by `fadeIn` frames of the following shot.
export const SHOTS: Shot[] = [
  {
    id: 'penthouse',
    from: 0,
    duration: 252,
    fadeIn: 0,
    beats: [
      {at: 0, what: 'fade up from black, slow push-in starts'},
      {at: 40, what: 'diamond glint sweeps across the chains'},
      {at: 75, what: 'lightning flash over the rainy skyline'},
      {at: 105, what: 'focus rack: gun (foreground) → his face'},
      {at: 150, what: 'head turns slowly toward the window'},
      {at: 190, what: 'watch glints in the moonlight'},
      {at: 215, what: 'second lightning, push-in peaks'},
    ],
  },
  {
    id: 'street',
    from: 237,
    duration: 248,
    fadeIn: 15,
    beats: [
      {at: 0, what: 'slow-motion tracking shot, he walks toward camera'},
      {at: 40, what: 'first streetlight passes overhead — jewelry flares'},
      {at: 110, what: 'car headlights sweep across the wet street'},
      {at: 120, what: 'second streetlight — chrome grip glints at the waist'},
      {at: 185, what: 'camera tilts down into the puddle'},
      {at: 225, what: 'dive through the reflection'},
    ],
  },
  {
    id: 'underwater',
    from: 470,
    duration: 235,
    fadeIn: 15,
    beats: [
      {at: 0, what: 'bubble burst from the plunge'},
      {at: 60, what: 'handgun slips from his hand and drifts into the abyss'},
      {at: 120, what: 'light beams shift, chains float upward'},
      {at: 170, what: 'camera follows him deeper, bubbles thin out'},
    ],
  },
  {
    id: 'surface',
    from: 690,
    duration: 210,
    fadeIn: 15,
    beats: [
      {at: 0, what: 'extreme close-up of his face underwater'},
      {at: 30, what: 'last bubbles escape his lips'},
      {at: 62, what: 'eyes open'},
      {at: 88, what: 'surge upward — burst of light'},
      {at: 100, what: 'rooftop edge, water dripping from face and hair'},
      {at: 150, what: 'lightning reveals the city far below in the mist'},
      {at: 175, what: 'slow pull-back, fade to black'},
    ],
  },
];
