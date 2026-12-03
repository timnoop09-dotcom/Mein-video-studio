/**
 * Storyboard & timing – "trap noir" silent sequence (30 fps, 30 s, 1080x1920).
 * Palette: crimson red, deep shadow black, cold streetlights.
 *
 * 1 BEDROOM   0.0–7.0 s   close-up, slow push-in, red LED through closed blinds
 *   0.0  he sits on the bed edge, staring blankly, LED light breathes
 *   2.3  his fingers twitch toward the pistol on the nightstand
 *   3.6  phone lights up cold-white next to the gun, he doesn't look
 *   5.3  slow blink, eyes slide to the gun
 * 2 STREET    7.0–14.5 s  handheld tracking (camera walks backwards ahead of him)
 *   0.0  he walks toward us, hands in pockets, mist, wet asphalt
 *   2.3  camera drops to his waist: metallic glint of the tucked handgun
 *   4.8  the streetlight overhead flickers out, camera rises to the hood
 * 3 CAR       14.5–21.5 s medium shot inside the parked car, rain on glass
 *   0.0  brake lights of the car ahead glow red through the fog
 *   2.2  push into the rearview mirror: his eyes – regret, paranoia
 *   4.8  tilt down: knuckles tighten on the wheel, headlights sweep the gun
 * 4 RAIN      21.5–30.0 s slow-motion close-up in pouring rain
 *   0.0  head bowed, police lights blur red/blue far behind him
 *   2.0  he lifts his face to the sky – shock
 *   5.0  remorse, rain and a tear run down his face
 *   7.4  fade to black
 */

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const TRAP = {
  bedroom: {
    from: 0,
    duration: 210,
    caption: {place: 'BEDROOM, 2ND FLOOR', time: '1:58 AM'},
    beats: {twitch: [68, 96], phone: [108, 190], blink: [158, 166], eyesToGun: [164, 196]},
  },
  street: {
    from: 210,
    duration: 225,
    caption: {place: 'MAPLE AVE', time: '2:19 AM'},
    beats: {toWaist: [62, 112], hold: [112, 140], flicker: [144, 176], toFace: [150, 215]},
  },
  car: {
    from: 435,
    duration: 210,
    caption: {place: 'ALLEY BEHIND 9TH ST', time: '2:41 AM'},
    beats: {toMirror: [62, 108], dart: [108, 148], toHands: [144, 186], sweep: [160, 196], grip: [150, 200]},
  },
  rain: {
    from: 645,
    duration: 255,
    caption: {place: 'CORNER OF MAPLE & 9TH', time: '2:44 AM'},
    beats: {
      // expression keyframes (local frames)
      expr: {bowed: 0, lift: 60, shock: 96, remorse: 150, hold: 200},
      fadeOut: [222, 255],
    },
  },
} as const;

export const TRAP_FRAMES = TRAP.rain.from + TRAP.rain.duration; // 900
