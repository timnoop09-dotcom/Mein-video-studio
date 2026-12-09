import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {noise1, smooth} from '../anim';
import {LOOK} from '../theme';

export type CamKey = {f: number; s?: number; x?: number; y?: number; r?: number; rx?: number; ry?: number};

type Props = {
  keys: CamKey[]; // camera keyframes (frame-relative); x/y in px, s = zoom
  shake?: (f: number) => number; // shake amplitude in px for this frame
  origin?: string;
  children: React.ReactNode;
};

const track = (keys: CamKey[], f: number, prop: 's' | 'x' | 'y' | 'r' | 'rx' | 'ry', def: number) => {
  const pts = keys.map((k) => ({f: k.f, v: k[prop]})).filter((k) => k.v !== undefined) as {f: number; v: number}[];
  if (pts.length === 0) return def;
  if (pts.length === 1) return pts[0].v;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (f <= b.f || i === pts.length - 2) {
      // motion looks: fast pans (whips) wind up against the move first and overshoot a touch (dynamics.md)
      const whip = LOOK.motion && (prop === 'x' || prop === 'y') && Math.abs(b.v - a.v) / Math.max(1, b.f - a.f) > 20;
      return interpolate(f, [a.f, b.f], [a.v, b.v], {easing: whip ? WHIP : smooth, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    }
  }
  return def;
};

const WHIP = Easing.bezier(0.55, -0.32, 0.3, 1.1);

/** Curved camera path: each move bows sideways (sin arc) instead of travelling in a straight line. */
const bow = (keys: CamKey[], f: number): [number, number] => {
  const fs = [...new Set(keys.filter((k) => k.x !== undefined || k.y !== undefined || k.s !== undefined).map((k) => k.f))].sort((a, b) => a - b);
  for (let i = 0; i < fs.length - 1; i++) {
    const a = fs[i];
    const b = fs[i + 1];
    if (f < a || f > b || b <= a) continue;
    const k = Math.sin(Math.PI * smooth((f - a) / (b - a)));
    const dx = track(keys, b, 'x', 0) - track(keys, a, 'x', 0);
    const dy = track(keys, b, 'y', 0) - track(keys, a, 'y', 0);
    const ds = track(keys, b, 's', 1) - track(keys, a, 's', 1);
    return [(-dy * 0.12 + ds * 160) * k, (dx * 0.12 - Math.abs(ds) * 70) * k];
  }
  return [0, 0];
};

/** Camera values for a frame (used by the parallax layers). */
export const camAt = (keys: CamKey[], f: number) => {
  const end = Math.max(1, ...keys.map((k) => k.f));
  const u = Math.min(1, Math.max(0, f / end));
  // 2.5D look: a slow orbit (yaw swings across the shot) and a slight backward tilt
  const orbit = LOOK.depth ? 5 * Math.cos(Math.PI * smooth(u)) : 0;
  const [bx, by] = LOOK.motion ? bow(keys, f) : [0, 0];
  return {
    s: track(keys, f, 's', 1),
    x: track(keys, f, 'x', 0) + bx,
    y: track(keys, f, 'y', 0) + by,
    r: track(keys, f, 'r', 0),
    rx: track(keys, f, 'rx', LOOK.depth ? 5 : 0),
    ry: track(keys, f, 'ry', 0) + orbit,
    u,
  };
};

/** Virtual camera: eased push-ins, pans, tilts, an optional handheld shake; in depth looks a perspective orbit. */
export const CameraRig: React.FC<Props> = ({keys, shake, origin = '50% 55%', children}) => {
  const f = useCurrentFrame();
  const {s, x, y, r, rx, ry} = camAt(keys, f);
  // gentle breathing drift so the frame is never fully still
  const drift = 3;
  const amp = shake ? shake(f) : 0;
  const dx = noise1('cx', f / 40) * drift + noise1('sx', f / 1.7) * amp;
  const dy = noise1('cy', f / 47) * drift + noise1('sy', f / 1.9) * amp;
  const dr = noise1('sr', f / 2.3) * amp * 0.04;
  // depth looks: the orbit is a sideways glide (2D only, so the browser paints it at full resolution)
  const glide = LOOK.depth ? ry * 7 : 0;
  void rx;
  return (
    <AbsoluteFill
      style={{
        transformOrigin: origin,
        transform: `translate(${x + dx + glide}px, ${y + dy}px) scale(${LOOK.depth ? s * 1.04 : s}) rotate(${r + dr}deg)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
