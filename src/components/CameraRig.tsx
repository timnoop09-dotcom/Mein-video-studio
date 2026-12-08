import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {noise1, smooth} from '../anim';

export type CamKey = {f: number; s?: number; x?: number; y?: number; r?: number};

type Props = {
  keys: CamKey[]; // camera keyframes (frame-relative); x/y in px, s = zoom
  shake?: (f: number) => number; // shake amplitude in px for this frame
  origin?: string;
  children: React.ReactNode;
};

const track = (keys: CamKey[], f: number, prop: 's' | 'x' | 'y' | 'r', def: number) => {
  const pts = keys.map((k) => ({f: k.f, v: k[prop]})).filter((k) => k.v !== undefined) as {f: number; v: number}[];
  if (pts.length === 0) return def;
  if (pts.length === 1) return pts[0].v;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (f <= b.f || i === pts.length - 2) {
      return interpolate(f, [a.f, b.f], [a.v, b.v], {easing: smooth, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    }
  }
  return def;
};

/** Virtual camera: eased push-ins, pans, tilts and an optional nervous handheld shake. */
export const CameraRig: React.FC<Props> = ({keys, shake, origin = '50% 55%', children}) => {
  const f = useCurrentFrame();
  const s = track(keys, f, 's', 1);
  const x = track(keys, f, 'x', 0);
  const y = track(keys, f, 'y', 0);
  const r = track(keys, f, 'r', 0);
  // gentle breathing drift so the frame is never fully still
  const drift = 3;
  const amp = shake ? shake(f) : 0;
  const dx = noise1('cx', f / 40) * drift + noise1('sx', f / 1.7) * amp;
  const dy = noise1('cy', f / 47) * drift + noise1('sy', f / 1.9) * amp;
  const dr = noise1('sr', f / 2.3) * amp * 0.04;
  return (
    <AbsoluteFill
      style={{
        transformOrigin: origin,
        transform: `translate(${x + dx}px, ${y + dy}px) scale(${s}) rotate(${r + dr}deg)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
