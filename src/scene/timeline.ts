import {V3, lerp, clamp, inOut, track, Key} from './math';
import {ballPos, playerPose, RIM} from './choreo';

export type Shot = {id: number; from: number; to: number; time: Key[]; fov: number};

export const SHOTS: Shot[] = [
  // 1: medium-wide at the three-point line, real time
  {id: 1, from: 0, to: 150, fov: 40, time: [[0, 0], [150, 5.0]]},
  // 2: slow-motion close-up on the sneakers
  {id: 2, from: 150, to: 390, fov: 46, time: [[150, 4.94], [196, 5.07], [262, 5.24], [390, 6.33]]},
  // 3: side angle, the gap
  {id: 3, from: 390, to: 600, fov: 36, time: [[390, 6.05], [470, 6.5], [520, 6.6], [600, 7.24]]},
  // 4: ball flight over the hand and swish
  {id: 4, from: 600, to: 780, fov: 42, time: [[600, 7.12], [662, 7.52], [716, 8.26], [780, 8.92]]},
  // 5: jog back, grin
  {id: 5, from: 780, to: 900, fov: 32, time: [[780, 8.92], [900, 12.9]]},
];

export function shotAt(frame: number) {
  return SHOTS.find((s) => frame >= s.from && frame < s.to) ?? SHOTS[SHOTS.length - 1];
}

export function actionTime(frame: number) {
  const s = shotAt(frame);
  return track(frame, s.time, (x) => x);
}

const mix = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function cameraAt(frame: number): {pos: V3; look: V3; fov: number} {
  const s = shotAt(frame);
  const k = clamp((frame - s.from) / (s.to - s.from));
  const a = actionTime(frame);
  switch (s.id) {
    case 1: {
      const pos = mix([5.6, 1.8, 10.4], [4.6, 1.5, 9.6], inOut(k));
      const look = mix([0.4, 1.2, 6.2], [0.45, 1.1, 5.8], inOut(k));
      // impact shake during the explosive lunge
      const sh = a > 4.2 && a < 5 ? Math.sin(a * 60) * 0.012 * (1 - (a - 4.2) / 0.8) : 0;
      return {pos: [pos[0] + sh, pos[1] + sh * 0.6, pos[2]], look, fov: s.fov};
    }
    case 2: {
      const p = playerPose(a);
      const z = p.root[2];
      const push = inOut(k);
      return {
        pos: [lerp(2.5, 2.2, push), lerp(0.38, 0.45, push), z - 1.15],
        look: [0.62, lerp(0.34, 0.42, push), z + 0.1],
        fov: s.fov,
      };
    }
    case 3: {
      return {
        pos: mix([9.6, 3.6, 9.8], [8.9, 3.3, 9.4], inOut(k)),
        look: mix([0.5, 0.9, 6.4], [0.5, 1.15, 6.4], inOut(k)),
        fov: s.fov,
      };
    }
    case 4: {
      const b = ballPos(a);
      const pos = mix(mix([1.7, 1.9, 10.6], [1.6, 2.6, 9.4], inOut(clamp(k / 0.35))), [1.7, 3.2, 2.7], inOut(clamp((k - 0.3) / 0.45)));
      const w = inOut(clamp((k - 0.15) / 0.55));
      const look = mix(mix(b, [b[0], b[1] - 1.4, b[2]], 0.5), [RIM[0], RIM[1] - 0.2, RIM[2]], w * 0.85);
      return {pos, look, fov: s.fov};
    }
    default: {
      const p = playerPose(a);
      const [x, , z] = p.root;
      const d = lerp(3.4, 2.5, inOut(k));
      return {pos: [x + 0.45, 1.8, z + d], look: [x + 0.02, 1.55, z], fov: s.fov};
    }
  }
}
