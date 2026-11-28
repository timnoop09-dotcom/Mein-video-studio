import React from 'react';
import {Easing, interpolate} from 'remotion';
import {Pose} from '../Player';

export const S = 1.6;
export const GROUND = 1720;
export const PX = 540;
export const BALL_R = 24;
export const LAUNCH = 52;
export const ARC_K = 0.0006;

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = Easing.inOut(Easing.cubic);

export const runPose = (f: number): Pose => {
  const ph = f * 0.32;
  const d = (f % 16) / 16;
  const c = Math.cos(2 * Math.PI * d);
  return {
    lean: 14 + 2 * Math.sin(2 * ph),
    head: 3,
    fs: -28 + 14 * c,
    fe: -30 - 16 * c,
    bs: 25 * Math.sin(ph) + 15,
    be: -45,
    fh: -30 * Math.sin(ph) - 6,
    fk: 18 + 55 * Math.max(0, Math.sin(ph + 1.3)),
    bh: 30 * Math.sin(ph) - 6,
    bk: 18 + 55 * Math.max(0, Math.sin(ph + Math.PI + 1.3)),
  };
};

export const Caption: React.FC<{text: string; sub?: string; opacity: number; y?: number; size?: number}> = ({
  text,
  sub,
  opacity,
  y = 1700,
  size = 58,
}) => (
  <div
    style={{
      position: 'absolute',
      top: y,
      left: 60,
      right: 60,
      textAlign: 'center',
      opacity,
      transform: `translateY(${(1 - opacity) * 30}px)`,
      fontFamily: "'DejaVu Sans', Arial, sans-serif",
    }}
  >
    <div
      style={{
        fontSize: size,
        fontWeight: 900,
        color: '#fff4e0',
        letterSpacing: 2,
        textShadow: '0 0 24px rgba(255,150,60,0.8), 0 4px 10px rgba(0,0,0,0.8)',
      }}
    >
      {text}
    </div>
    {sub && (
      <div style={{fontSize: size * 0.48, fontWeight: 600, color: '#ffd2a0', marginTop: 12, textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>
        {sub}
      </div>
    )}
  </div>
);

export const fadeInOut = (f: number, a: number, b: number, c: number, d: number) =>
  interpolate(f, [a, b, c, d], [0, 1, 1, 0], clamp);
