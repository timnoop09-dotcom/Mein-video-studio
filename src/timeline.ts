// Master timeline (30 fps, 1200 frames = exactly 40 s).
export const FPS = 30;
export const TOTAL = 1200;

export const SHOTS = {
  arena: [0, 138],
  trophy: [138, 195],
  lineup: [195, 300],
  coachAlone: [300, 396],
  laptop: [396, 468],
  coachShock: [468, 525],
  team: [525, 669],
  coachLooks: [669, 720],
  coachLine: [720, 790],
  closeups: [790, 885],
  hiding: [885, 954],
  blackout: [954, 981],
  vote: [981, 1200],
} as const;

// Voice-over start times in frames (must match scripts/audio.py).
export const VO: {id: string; at: number; text: string; dur: number}[] = [
  {id: 'n01', at: 15, dur: 3.85, text: 'Tomorrow night... the biggest game of their lives begins.'},
  {id: 'n02', at: 140, dur: 1.65, text: 'The NBA Finals.'},
  {id: 'n03', at: 197, dur: 3.23, text: 'Five players. One dream. One championship.'},
  {id: 'n04', at: 302, dur: 2.95, text: 'But tonight... something went terribly wrong.'},
  {id: 'n05', at: 398, dur: 4.0, text: "Someone leaked the team's secret game plan to their biggest rivals."},
  {id: 'n06', at: 527, dur: 4.64, text: 'The coach knows the information could only have come from one of these five players.'},
  {id: 'n07', at: 674, dur: 1.49, text: 'He looks at them and says:'},
  {id: 'c01', at: 727, dur: 1.97, text: 'One of you betrayed this team.'},
  {id: 'n08', at: 792, dur: 2.52, text: 'Nobody speaks. Nobody moves.'},
  {id: 'n09', at: 886, dur: 2.33, text: 'But one of them is hiding a secret.'},
  {id: 'n10', at: 990, dur: 1.41, text: 'Who is the traitor?'},
  {id: 'n11', at: 1046, dur: 1.24, text: 'You decide.'},
];
