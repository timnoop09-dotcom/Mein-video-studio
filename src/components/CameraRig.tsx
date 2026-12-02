import React, {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';
import {easeInOut, noise} from '../lib/anim';
import {interpolate} from 'remotion';
import {H, W} from '../theme';
import {SharedDefs} from './SharedDefs';

/**
 * Camera keyframe: the world point (x, y) is placed at the focus point of the
 * screen (540, FOCUS_Y), zoomed by `zoom` and rolled by `rot` degrees.
 * Use two keys with near-identical times for a hard cut.
 */
export type CamKey = {t: number; x: number; y: number; zoom: number; rot?: number};

type Cam = {x: number; y: number; zoom: number; rot: number; sx: number; sy: number};

const FOCUS_Y = 1010;
const CamCtx = createContext<Cam>({x: W / 2, y: FOCUS_Y, zoom: 1, rot: 0, sx: 0, sy: 0});

const sample = (t: number, keys: CamKey[], f: (k: CamKey) => number) =>
  keys.length === 1
    ? f(keys[0])
    : interpolate(t, keys.map((k) => k.t), keys.map(f), {
        easing: easeInOut,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

export const CameraRig: React.FC<{
  t: number;
  keys: CamKey[];
  /** shake amplitude in px (can be time-varying, computed by caller) */
  shake?: number;
  /** slow handheld drift amplitude in px */
  drift?: number;
  children: React.ReactNode;
}> = ({t, keys, shake = 0, drift = 6, children}) => {
  const x = sample(t, keys, (k) => k.x);
  const y = sample(t, keys, (k) => k.y);
  const zoom = sample(t, keys, (k) => k.zoom);
  const rot = sample(t, keys, (k) => k.rot ?? 0);
  const sx = noise(t * 0.6, 'dx') * drift + noise(t * 24, 'sx') * shake;
  const sy = noise(t * 0.5, 'dy') * drift + noise(t * 24, 'sy') * shake;
  return (
    <CamCtx.Provider value={{x, y, zoom, rot: rot + noise(t * 20, 'sr') * shake * 0.04, sx, sy}}>
      <AbsoluteFill style={{overflow: 'hidden'}}>{children}</AbsoluteFill>
    </CamCtx.Provider>
  );
};

export const useCam = () => useContext(CamCtx);

/**
 * A parallax layer. depth 1 = moves exactly with the camera (the subject plane),
 * <1 = background (moves less), >1 = foreground (moves more).
 */
export const Layer: React.FC<{
  depth?: number;
  blur?: number;
  opacity?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({depth = 1, blur = 0, opacity = 1, children, style}) => {
  const cam = useCam();
  const z = 1 + (cam.zoom - 1) * depth;
  const px = W / 2 + (cam.x - W / 2) * depth;
  const py = FOCUS_Y + (cam.y - FOCUS_Y) * depth;
  const transform = `translate(${W / 2 + cam.sx * depth}px, ${FOCUS_Y + cam.sy * depth}px) rotate(${cam.rot}deg) scale(${z}) translate(${-px}px, ${-py}px)`;
  return (
    <AbsoluteFill
      style={{
        transform,
        transformOrigin: '0 0',
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
        opacity,
        ...style,
      }}
    >
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{overflow: 'visible'}}>
        <SharedDefs />
        {children}
      </svg>
    </AbsoluteFill>
  );
};
