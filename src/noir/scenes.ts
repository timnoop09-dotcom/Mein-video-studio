/**
 * Storyboard & timing for the silent noir sequence.
 * Visual components read their beats from here – no timing lives in the shots.
 *
 * SHOT PLAN (30 fps, 30 s, silent)
 * ------------------------------------------------------------------
 * 1 APARTMENT  0.0–7.0 s  close-up, slow push-in, flickering bulb
 *   0.0  establish: swaying bulb, smoke, blind-light stripes, breathing
 *   1.5  magazine slides into the grip (snap + micro shake @3.2 s)
 *   3.7  bulb dies for a moment – only blind-light remains
 *   4.5  hand racks the slide (snap @5.5 s), glint travels the slide
 *   6.2  head lifts, eyes catch the light
 * 2 ALLEY      7.0–14.5 s tracking shot behind three hooded figures
 *   0.0  wide: steam, neon (red/blue) reflected in puddles, rain
 *   2.5  camera drifts in to the revolver at the lead figure's side
 *   5.0  drops hit the steel, camera eases back out, neon flickers
 * 3 ROOFTOP    14.5–21.5 s medium shot, heavy rain, mist
 *   0.0  silhouettes in swirling mist, moon behind clouds
 *   2.3  lightning #1 reveals rain streaks and tense posture
 *   3.0  camera eases toward the gun aimed downward, moon glint
 *   5.0  lightning #2, arm trembles; white flash cuts to shot 4
 * 4 REGRET     21.5–30.0 s close-up at the roof edge
 *   0.0  slow motion: hand opens, gun falls, splashes on wet concrete
 *   2.7  face close-up, camera orbits; cold -> shock -> horror -> regret
 *   7.5  fade to black
 */

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export type Caption = {place: string; time: string};

export const SHOTS = {
  apartment: {
    from: 0,
    duration: 210,
    caption: {place: 'BROOKLYN, NEW YORK — OCT. 1994', time: '2:47 AM'} as Caption,
    beats: {
      magIn: [45, 96],
      flickerOut: [110, 132],
      rackReach: [134, 150],
      rackPull: [150, 162],
      rackRelease: [162, 166],
      glint: [166, 190],
      lookUp: [182, 205],
    },
  },
  alley: {
    from: 210,
    duration: 225,
    caption: {place: 'FLATBUSH, BROOKLYN', time: '3:12 AM'} as Caption,
    beats: {
      wide: [0, 75],
      pushToGun: [70, 140],
      pullBack: [150, 225],
      neonFlicker: [160, 185],
    },
  },
  rooftop: {
    from: 435,
    duration: 210,
    caption: {place: 'ROOFTOP, ATLANTIC AVE', time: '3:31 AM'} as Caption,
    beats: {
      lightning1: 68,
      pushToGun: [88, 160],
      lightning2: 150,
      outFlash: 202,
    },
  },
  regret: {
    from: 645,
    duration: 255,
    caption: {place: 'SAME ROOF', time: '3:33 AM'} as Caption,
    beats: {
      handOpen: [8, 22],
      fall: [18, 64],
      faceCut: 80,
      // expression keyframes, local to the face part (frame - faceCut)
      expr: {cold: 0, shock: 42, horror: 70, regret: 112, hold: 145},
      fadeOut: [222, 255],
    },
  },
} as const;

export const TOTAL_FRAMES =
  SHOTS.regret.from + SHOTS.regret.duration; // 900 = 30 s
