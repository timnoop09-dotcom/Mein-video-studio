// Storyboard & timing for "Golden Empire" — a silent 1980s South Central LA crime-drama sequence.
// No voiceover, no audio track (rendered with --muted). 30 s, 1080x1920, 30 fps.

export const E_FPS = 30;
export const E_TOTAL = 30 * E_FPS;

// Warm Kodak palette: golden-hour amber, sun-bleached cream, deep gritty shadow, sodium orange at night.
export const E = {
  shadow: '#0b0705',
  umber: '#1c120b',
  brown: '#2e1d12',
  wood: '#6a4020',
  woodLight: '#9a6232',
  amber: '#e8a04a',
  gold: '#f2c26b',
  cream: '#f4e3c3',
  sodium: '#ff8c32',
  night: '#0b0b12',
  skinLight: '#a87048',
  skin: '#6b4329',
  skinDark: '#2c1a10',
  money: '#a8ad8a',
  moneyDark: '#6f7458',
  chrome: '#d9d4c8',
};

export type EShotId = 'stash' | 'alley' | 'car' | 'rooftop';

export interface EShot {
  id: EShotId;
  from: number;
  duration: number;
  fadeIn: number;
  beats: {at: number; what: string}[]; // local frames — something new every 2–3 s
}

export const E_SHOTS: EShot[] = [
  {
    id: 'stash',
    from: 0,
    duration: 252,
    fadeIn: 0,
    beats: [
      {at: 0, what: 'fade up: dusty venetian blinds, amber light shafts, slow push-in'},
      {at: 20, what: 'he starts counting crisp 100s, bills flick onto the pile'},
      {at: 80, what: 'a cloud passes — the blind stripes dim and return'},
      {at: 130, what: 'dust swirls through the light; revolver gleams'},
      {at: 160, what: 'his eyes lift from the money to camera — cold focus'},
      {at: 215, what: 'he stops counting, the stack lands on the table'},
    ],
  },
  {
    id: 'alley',
    from: 237,
    duration: 248,
    fadeIn: 15,
    beats: [
      {at: 0, what: 'low-angle slow-motion tracking: three men walk out of the sun'},
      {at: 45, what: 'lens flare blooms as the sun breaks between them'},
      {at: 100, what: 'steel pistol at his side catches the light'},
      {at: 150, what: 'camera drifts lower, palms tower, heat haze ripples'},
      {at: 200, what: 'he fills the frame, sun flares out to amber'},
    ],
  },
  {
    id: 'car',
    from: 470,
    duration: 235,
    fadeIn: 15,
    beats: [
      {at: 0, what: 'night: parked sedan under a flickering sodium light, smoke drifts'},
      {at: 40, what: 'passing headlights sweep across his face'},
      {at: 95, what: 'he racks the slide — chambers a round'},
      {at: 130, what: 'second headlight sweep, streetlight stutters'},
      {at: 185, what: 'slow push on his cold, ambitious gaze'},
    ],
  },
  {
    id: 'rooftop',
    from: 690,
    duration: 210,
    fadeIn: 15,
    beats: [
      {at: 0, what: 'wide: lone figure with cane over the sprawling city grid'},
      {at: 45, what: 'freeway lights stream, wind snaps his jacket'},
      {at: 95, what: 'continuous push toward him'},
      {at: 115, what: 'close-up profile: ruthless, unbothered'},
      {at: 170, what: 'wind, then fade to black'},
    ],
  },
];
