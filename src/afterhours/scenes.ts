// Storyboard & timing for "Afterhours" — silent fast-cut night montage, amber accent.
// 12 shots, hard cuts every 2.3–2.7 s. No voiceover, no audio (rendered with --muted). 30 s, 1080x1920, 30 fps.

export const A_FPS = 30;
export const A_TOTAL = 30 * A_FPS;

// Cold blue night + one amber accent.
export const A = {
  black: '#05070a',
  steel: '#9db8d8',
  ice: '#dbe8f5',
  amber: '#ffa133',
  amberSoft: '#ffd29a',
  amberDeep: '#b85c12',
};

export type AShotId = 'lighter' | 'fence' | 'window' | 'forecourt' | 'puddle' | 'peephole' | 'laundrette' | 'court' | 'smoke' | 'bridge' | 'march' | 'walkaway';

export interface AShot {
  id: AShotId;
  duration: number;
  flashIn?: boolean;
  what: string;
}

const LIST: AShot[] = [
  {id: 'lighter', duration: 72, what: 'darkness — a lighter sparks, the flame lights the mask from below'},
  {id: 'fence', duration: 75, what: 'tracking past a chain-link fence, the crew walks behind it'},
  {id: 'window', duration: 69, what: 'tower facade, one amber window with his silhouette, push in'},
  {id: 'forecourt', duration: 78, what: 'petrol-station forecourt under the canopy lights, low dolly'},
  {id: 'puddle', duration: 72, flashIn: true, what: 'his reflection in a puddle wobbles, a trainer stamps into it'},
  {id: 'peephole', duration: 81, what: 'fisheye through a door peephole, he steps up to the door'},
  {id: 'laundrette', duration: 72, what: '24h laundrette, drums spinning behind him'},
  {id: 'court', duration: 78, flashIn: true, what: 'caged court, floodlight flickers over the crew'},
  {id: 'smoke', duration: 69, what: 'profile against amber light, breath/smoke rolling'},
  {id: 'bridge', duration: 75, what: 'bridge railing over black water full of reflections, crane up'},
  {id: 'march', duration: 81, flashIn: true, what: 'slow-motion: the crew walks at us under sodium lamps'},
  {id: 'walkaway', duration: 78, what: 'he walks away, the streetlights die one by one — black'},
];

let at = 0;
export const A_SHOTS = LIST.map((s) => {
  const from = at;
  at += s.duration;
  return {...s, from};
});
