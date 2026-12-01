import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { rnd } from './lib';

export const W = 1080, H = 1920;

/** Film grain: cycles pre-rendered noise tiles, random offset per frame. */
export const Grain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.13 }) => {
  const i = frame % 8;
  const ox = Math.floor(rnd(`gx${frame}`) * 60), oy = Math.floor(rnd(`gy${frame}`) * 60);
  return (
    <AbsoluteFill style={{ mixBlendMode: 'overlay', opacity, overflow: 'hidden' }}>
      <Img src={staticFile(`grain/g${i}.png`)} style={{ position: 'absolute', left: -ox, top: -oy, width: W + 120, height: H + 120, imageRendering: 'auto' }} />
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.75 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)` }} />
);

/** Colour grade: warmth 0 = cold teal/amber, 1 = rich golden. Applied as CSS filter + split-tone overlays. */
export const Grade: React.FC<{ warmth: number; children: React.ReactNode; exposure?: number; desat?: number }> = ({ warmth, children, exposure = 1, desat = 0 }) => {
  const sat = (0.62 + warmth * 0.5) * (1 - desat);
  const contrast = 1.12 + warmth * 0.12;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `saturate(${sat}) contrast(${contrast}) brightness(${exposure})` }}>{children}</AbsoluteFill>
      {/* shadows tint (teal -> deep brown) */}
      <AbsoluteFill style={{ mixBlendMode: 'soft-light', background: `rgba(${Math.round(20 + warmth * 90)},${Math.round(70 - warmth * 25)},${Math.round(95 - warmth * 70)},${0.55 - warmth * 0.15})` }} />
      {/* highlights tint (amber -> gold) */}
      <AbsoluteFill style={{ mixBlendMode: 'overlay', background: `radial-gradient(ellipse at 50% 30%, rgba(255,${Math.round(170 + warmth * 30)},${Math.round(90 - warmth * 20)},${0.10 + warmth * 0.14}) 0%, rgba(0,0,0,0) 70%)` }} />
    </AbsoluteFill>
  );
};

/** Rain streaks. density = drops on screen; seed for determinism; t in seconds. */
export const Rain: React.FC<{ t: number; density?: number; speed?: number; angle?: number; color?: string; seed?: string; len?: number; opacity?: number; blur?: number }> = ({
  t, density = 140, speed = 2600, angle = 8, color = '#b9d4e6', seed = 'r', len = 70, opacity = 0.45, blur = 0.6,
}) => {
  const drops = [];
  for (let i = 0; i < density; i++) {
    const x0 = rnd(`${seed}x${i}`) * (W + 300) - 150;
    const sp = speed * (0.7 + rnd(`${seed}s${i}`) * 0.6);
    const off = rnd(`${seed}o${i}`) * (H + 400);
    const y = ((t * sp + off) % (H + 400)) - 200;
    const dx = Math.tan((angle * Math.PI) / 180) * (y + 200);
    const z = 0.4 + rnd(`${seed}z${i}`) * 0.9;
    drops.push(<line key={i} x1={x0 + dx} y1={y} x2={x0 + dx - Math.tan((angle * Math.PI) / 180) * len * z} y2={y - len * z} stroke={color} strokeWidth={1.2 + z * 1.3} opacity={opacity * z} strokeLinecap="round" />);
  }
  return (
    <svg width={W} height={H} style={{ position: 'absolute', filter: `blur(${blur}px)` }}>
      {drops}
    </svg>
  );
};

/** Soft out-of-focus light circles (shallow depth of field). */
export const Bokeh: React.FC<{ n: number; seed: string; colors: string[]; y0: number; y1: number; rMin?: number; rMax?: number; opacity?: number; drift?: number; t?: number }> = ({
  n, seed, colors, y0, y1, rMin = 18, rMax = 60, opacity = 0.5, drift = 0, t = 0,
}) => (
  <svg width={W} height={H} style={{ position: 'absolute', filter: 'blur(10px)', mixBlendMode: 'screen' }}>
    {Array.from({ length: n }).map((_, i) => {
      const r = rMin + rnd(`${seed}r${i}`) * (rMax - rMin);
      const x = ((rnd(`${seed}x${i}`) * (W + 200) - 100 + drift * t) % (W + 200) + W + 200) % (W + 200) - 100;
      const y = y0 + rnd(`${seed}y${i}`) * (y1 - y0);
      const tw = 0.7 + 0.3 * Math.sin(t * 2 + i);
      return <circle key={i} cx={x} cy={y} r={r} fill={colors[i % colors.length]} opacity={opacity * tw * (0.5 + rnd(`${seed}o${i}`) * 0.5)} />;
    })}
  </svg>
);

export const Glow: React.FC<{ x: number; y: number; r: number; color: string; opacity?: number }> = ({ x, y, r, color, opacity = 0.8 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${color} 0%, rgba(0,0,0,0) 70%)`, opacity, mixBlendMode: 'screen' }} />
);

/** Volumetric light cone from (x,y) downward. */
export const LightCone: React.FC<{ x: number; y: number; w: number; h: number; color: string; opacity?: number; tilt?: number }> = ({ x, y, w, h, color, opacity = 0.35, tilt = 0 }) => (
  <div style={{
    position: 'absolute', left: x - w / 2, top: y, width: w, height: h, transformOrigin: '50% 0%', transform: `rotate(${tilt}deg)`,
    background: `linear-gradient(to bottom, ${color}, rgba(0,0,0,0) 95%)`, clipPath: 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)',
    opacity, mixBlendMode: 'screen', filter: 'blur(14px)',
  }} />
);

/** Breath vapour puff emitted at time `at`. */
export const Breath: React.FC<{ t: number; at: number; x: number; y: number; dir?: number }> = ({ t, at, x, y, dir = 1 }) => {
  const k = (t - at) / 1.6;
  if (k < 0 || k > 1) return null;
  return (
    <div style={{ position: 'absolute', left: x + dir * k * 90 - 40 - k * 40, top: y - k * 40 - 30 - k * 30, width: 80 + k * 80, height: 60 + k * 60, borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(220,232,240,0.55), rgba(220,232,240,0) 70%)', opacity: Math.sin(Math.PI * Math.min(1, k * 1.4)) * 0.8, filter: 'blur(6px)' }} />
  );
};

export const Flash: React.FC<{ t: number; at: number; dur?: number; color?: string; max?: number }> = ({ t, at, dur = 0.25, color = '#fff', max = 0.8 }) => {
  const k = (t - at) / dur;
  if (k < 0 || k > 1) return null;
  return <AbsoluteFill style={{ background: color, opacity: (1 - k) * max }} />;
};
