import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import type {Cam} from '../scenes';

const ease = Easing.bezier(0.22, 1, 0.36, 1);
// Smooth, eased camera: zoom + pan per scene, optional handheld shake; quick fade-in on cut.
export const CameraRig: React.FC<{cam: Cam; d: number; children: React.ReactNode}> = ({cam, d, children}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, d], [0, 1], {extrapolateRight: 'clamp', easing: ease});
  const [z, x, y] = cam.from.map((v, i) => v + (cam.to[i] - v) * p);
  const k = cam.shake ?? 0;
  const amp = k * interpolate(f, [0, d], [0.4, 1]);
  const sx = amp * (Math.sin(f * 1.7) * 0.6 + Math.sin(f * 0.53 + 1) * 0.4);
  const sy = amp * (Math.cos(f * 1.3) * 0.6 + Math.sin(f * 0.71 + 2) * 0.4);
  const rot = k * 0.02 * Math.sin(f * 0.9);
  const fade = interpolate(f, [0, 5], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: fade, transform: `translate(${x + sx}px, ${y + sy}px) scale(${z}) rotate(${rot}deg)`, transformOrigin: '50% 55%'}}>
      {children}
    </AbsoluteFill>
  );
};
