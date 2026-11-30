// The fixed look of every character. All scenes read from here so faces,
// hair, builds and jersey colours stay identical throughout the episode.

export type HairStyle = 'buzz' | 'curly' | 'short' | 'headband' | 'coach';

export type Look = {
  id: string;
  name: string;
  letter: string;
  skin: string;
  lip: string;
  jersey: string;
  trim: string;
  numberColor: string;
  number: string;
  hair: HairStyle;
  hairColor: string;
  beard: boolean;
  height: number; // overall scale
  width: number; // shoulder / torso width
  arms: number; // arm thickness
  iris: string;
  coach?: boolean;
};

export const MARCUS: Look = {
  id: 'marcus',
  name: 'MARCUS',
  letter: 'A',
  skin: '#6a4027',
  lip: '#4a2a1a',
  jersey: '#c8102e',
  trim: '#ffffff',
  numberColor: '#ffffff',
  number: '4',
  hair: 'buzz',
  hairColor: '#120d0b',
  beard: false,
  height: 1.04,
  width: 1.28,
  arms: 1.35,
  iris: '#3b2414',
};

export const JAYDEN: Look = {
  id: 'jayden',
  name: 'JAYDEN',
  letter: 'B',
  skin: '#c98d62',
  lip: '#9a5f45',
  jersey: '#1d4ed8',
  trim: '#ffffff',
  numberColor: '#ffffff',
  number: '19',
  hair: 'curly',
  hairColor: '#2a1a10',
  beard: false,
  height: 0.95,
  width: 0.96,
  arms: 0.95,
  iris: '#5a3a1e',
};

export const ANTHONY: Look = {
  id: 'anthony',
  name: 'ANTHONY',
  letter: 'C',
  skin: '#d8a27e',
  lip: '#a8664f',
  jersey: '#0e0e11',
  trim: '#e5b53a',
  numberColor: '#e5b53a',
  number: '42',
  hair: 'short',
  hairColor: '#3a2618',
  beard: true,
  height: 1.13,
  width: 1.08,
  arms: 1.1,
  iris: '#3d5a6e',
};

export const CHRIS: Look = {
  id: 'chris',
  name: 'CHRIS',
  letter: 'D',
  skin: '#a8714b',
  lip: '#7d4b35',
  jersey: '#f4f4f2',
  trim: '#1d4ed8',
  numberColor: '#1d2a4a',
  number: '9',
  hair: 'headband',
  hairColor: '#1a120c',
  beard: false,
  height: 1.02,
  width: 1.12,
  arms: 1.15,
  iris: '#2f1e12',
};

export const DANIEL: Look = {
  id: 'daniel',
  name: 'DANIEL',
  letter: 'E',
  skin: '#efc6a4',
  lip: '#c27c68',
  jersey: '#15803d',
  trim: '#ffffff',
  numberColor: '#ffffff',
  number: '14',
  hair: 'short',
  hairColor: '#24180f',
  beard: false,
  height: 0.99,
  width: 0.86,
  arms: 0.85,
  iris: '#4b6b3a',
};

export const COACH: Look = {
  id: 'coach',
  name: 'COACH',
  letter: '',
  skin: '#e2ad8a',
  lip: '#b06e5c',
  jersey: '#2b2f38',
  trim: '#f2f2f2',
  numberColor: '#ffffff',
  number: '',
  hair: 'coach',
  hairColor: '#7d7770',
  beard: false,
  height: 0.97,
  width: 1.15,
  arms: 1.05,
  iris: '#3a4c5c',
  coach: true,
};

export const PLAYERS: Look[] = [MARCUS, JAYDEN, ANTHONY, CHRIS, DANIEL];
