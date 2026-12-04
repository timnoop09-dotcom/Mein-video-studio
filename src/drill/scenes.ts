// Storyboard & timing for "Cold Block" — a silent drill-music-video sequence.
// No voiceover, no audio track (rendered with --muted). 30 s, 1080x1920, 30 fps.

export const D_FPS = 30;
export const D_TOTAL = 30 * D_FPS;

// Cold, desaturated: concrete greys, near-black shadow, eerie fluorescent green-blue.
export const D = {
  black: '#050607',
  shadow: '#0b0d0e',
  concrete: '#3a3f42',
  concreteLight: '#6a7174',
  brick: '#3b302d',
  brickDark: '#211b19',
  fluo: '#8ff0d8', // fluorescent tube green-blue
  fluoDeep: '#2fae9a',
  street: '#d8e6ea', // harsh white streetlight
  steel: '#c9d2d6',
  knit: '#111315',
  puffer: '#15181b',
  skin: '#5a3e2e',
  siren1: '#ff3b3b',
  siren2: '#3b6bff',
};

export type DShotId = 'stairwell' | 'block' | 'suv' | 'overpass';

export interface DShot {
  id: DShotId;
  from: number;
  duration: number;
  fadeIn: number;
  beats: {at: number; what: string}[]; // local frames — something new every 2–3 s
}

export const D_SHOTS: DShot[] = [
  {
    id: 'stairwell',
    from: 0,
    duration: 252,
    fadeIn: 0,
    beats: [
      {at: 0, what: 'fluorescent tube stutters on: brick stairwell, masked close-up, push-in'},
      {at: 45, what: 'tube flickers, chains catch the light'},
      {at: 80, what: 'he drops the extended magazine into his palm'},
      {at: 130, what: 'mag slapped back in — metallic glint'},
      {at: 175, what: 'eyes lift straight into the lens'},
      {at: 225, what: 'tube dies — black'},
    ],
  },
  {
    id: 'block',
    from: 237,
    duration: 248,
    fadeIn: 15,
    beats: [
      {at: 0, what: 'low-angle handheld, slow motion: masked crew walks out of the fog'},
      {at: 50, what: 'first streetlight pass, wet asphalt flares'},
      {at: 100, what: 'red/blue siren glow pulses deep in the fog'},
      {at: 150, what: 'second streetlight — handgun held low catches light'},
      {at: 200, what: 'lead figure fills the frame'},
    ],
  },
  {
    id: 'suv',
    from: 470,
    duration: 235,
    fadeIn: 15,
    beats: [
      {at: 0, what: 'dark SUV cabin, dashboard glow, smoke rolls out of the cracked window'},
      {at: 50, what: 'eyes slide to the side mirror'},
      {at: 100, what: 'headlights flare in the mirror — light rakes the cabin'},
      {at: 150, what: 'chrome revolver on the console glints'},
      {at: 190, what: 'slow push on the mask'},
    ],
  },
  {
    id: 'overpass',
    from: 690,
    duration: 210,
    fadeIn: 15,
    beats: [
      {at: 0, what: 'wide: concrete overpass, swirling mist, lone figure in the shadow'},
      {at: 50, what: 'streetlight buzzes, mist rolls through'},
      {at: 90, what: 'continuous push toward him'},
      {at: 120, what: 'close-up: unblinking stare into the lens'},
      {at: 175, what: 'cut to black'},
    ],
  },
];
