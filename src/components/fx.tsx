import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {HEIGHT, PALETTE, WIDTH} from '../scenes';

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.45, 0, 0.25, 1);

export const ramp = (
  f: number,
  input: number[],
  output: number[],
  easing: (t: number) => number = easeInOut,
) =>
  interpolate(f, input, output, {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** Short bright pulse (lightning / glint) that peaks at `at`. */
export const flash = (f: number, at: number, attack = 3, decay = 18) => {
  if (f < at - attack || f > at + decay) return 0;
  if (f < at) return (f - (at - attack)) / attack;
  const t = (f - at) / decay;
  // double-strike flicker for lightning
  return Math.max(0, 1 - t) * (0.75 + 0.25 * Math.cos(t * 18));
};

/** Camera move wrapper: scale / translate / rotate around a focus point. */
export const CameraRig: React.FC<{
  scale?: number;
  x?: number;
  y?: number;
  rotate?: number;
  originX?: number;
  originY?: number;
  children: React.ReactNode;
}> = ({scale = 1, x = 0, y = 0, rotate = 0, originX = WIDTH / 2, originY = HEIGHT / 2, children}) => (
  <AbsoluteFill
    style={{
      transformOrigin: `${originX}px ${originY}px`,
      transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${rotate}deg)`,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Animated 35 mm film grain + vignette + gentle exposure flicker. */
export const FilmLook: React.FC<{vignette?: number; grade?: string; gradeOpacity?: number; grain?: number}> = ({
  vignette = 0.75,
  grade = PALETTE.navy,
  gradeOpacity = 0.35,
  grain = 0.55,
}) => {
  const frame = useCurrentFrame();
  const seed = frame % 24;
  const flicker = 0.035 * (random(`flk${frame}`) - 0.5);
  const jx = (random(`gx${frame}`) - 0.5) * 40;
  const jy = (random(`gy${frame}`) - 0.5) * 40;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 40%, rgba(0,0,0,${vignette}) 100%)`,
        }}
      />
      <svg
        width={WIDTH}
        height={HEIGHT}
        style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: grain}}
      >
        <filter id={`grain${seed}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.9" />
          </feComponentTransfer>
        </filter>
        <rect x={jx - 40} y={jy - 40} width={WIDTH + 80} height={HEIGHT + 80} filter={`url(#grain${seed})`} />
      </svg>
      <AbsoluteFill style={{background: flicker > 0 ? '#fff' : '#000', opacity: Math.abs(flicker)}} />
      {/* cold teal-navy grade */}
      <AbsoluteFill style={{background: grade, mixBlendMode: 'soft-light', opacity: gradeOpacity}} />
    </AbsoluteFill>
  );
};

/** Rain streaks. `speed` in px/frame (slow-motion = low values). */
export const Rain: React.FC<{
  seed: string;
  count: number;
  speed: number;
  length: number;
  angle?: number;
  width?: number;
  opacity?: number;
  color?: string;
  blur?: number;
  frame: number;
}> = ({seed, count, speed, length, angle = 8, width = 2, opacity = 0.35, color = PALETTE.silver, blur = 0, frame}) => {
  const drops = [];
  const span = HEIGHT + length + 400;
  for (let i = 0; i < count; i++) {
    const x = random(`${seed}x${i}`) * (WIDTH + 400) - 200;
    const v = speed * (0.7 + random(`${seed}v${i}`) * 0.6);
    const y0 = random(`${seed}y${i}`) * span;
    const y = ((y0 + frame * v) % span) - length - 200;
    const a = opacity * (0.4 + random(`${seed}a${i}`) * 0.6);
    drops.push(<line key={i} x1={x} y1={y} x2={x} y2={y + length} stroke={color} strokeWidth={width} strokeOpacity={a} strokeLinecap="round" />);
  }
  return (
    <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, filter: blur ? `blur(${blur}px)` : undefined}}>
      <g transform={`rotate(${angle} ${WIDTH / 2} ${HEIGHT / 2})`}>{drops}</g>
    </svg>
  );
};

/** Four-point diamond glint. */
export const Glint: React.FC<{x: number; y: number; size: number; intensity: number; rotate?: number}> = ({
  x,
  y,
  size,
  intensity,
  rotate = 0,
}) => {
  if (intensity <= 0.01) return null;
  const s = size * (0.4 + 0.6 * intensity);
  const w = s * 0.09;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} opacity={Math.min(1, intensity)} style={{mixBlendMode: 'screen'}}>
      <circle r={s * 0.35} fill={PALETTE.white} opacity={0.35} filter="blur(4px)" />
      <path d={`M0 ${-s} L${w} ${-w} L${s} 0 L${w} ${w} L0 ${s} L${-w} ${w} L${-s} 0 L${-w} ${-w} Z`} fill={PALETTE.white} />
      <path
        d={`M0 ${-s * 0.5} L${w * 0.7} 0 L0 ${s * 0.5} L${-w * 0.7} 0 Z`}
        fill={PALETTE.white}
        transform="rotate(45)"
        opacity={0.8}
      />
    </g>
  );
};

/** A chain of iced-out links along a quadratic curve. */
export const IcedChain: React.FC<{
  p0: [number, number];
  c: [number, number];
  p1: [number, number];
  links: number;
  r: number;
  light: number; // 0..1 how much light hits it
  sparkleSeed: string;
  frame: number;
  sparkleRate?: number;
  tint?: string;
}> = ({p0, c, p1, links, r, light, sparkleSeed, frame, sparkleRate = 0.05, tint = PALETTE.silver}) => {
  const items = [];
  const glints = [];
  for (let i = 0; i <= links; i++) {
    const t = i / links;
    const x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0];
    const y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1];
    const shade = 0.55 + 0.45 * random(`${sparkleSeed}s${i}`);
    items.push(
      <g key={i}>
        <circle cx={x} cy={y} r={r} fill="#1c2638" />
        <circle cx={x} cy={y} r={r * 0.82} fill={tint} opacity={0.35 + light * 0.55 * shade} />
        <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.32} fill={PALETTE.white} opacity={0.3 + light * 0.7 * shade} />
      </g>,
    );
    // sparkle: each link twinkles in its own rhythm
    const period = 40 + Math.floor(random(`${sparkleSeed}p${i}`) * 60);
    const phase = Math.floor(random(`${sparkleSeed}o${i}`) * period);
    const local = (frame + phase) % period;
    if (random(`${sparkleSeed}g${i}`) < sparkleRate * 6 && local < 10) {
      const k = 1 - Math.abs(local - 5) / 5;
      glints.push(<Glint key={`g${i}`} x={x - r * 0.3} y={y - r * 0.3} size={r * 3.2} intensity={k * light} rotate={15} />);
    }
  }
  return (
    <g>
      {items}
      {glints}
    </g>
  );
};

/** Matte pistol silhouette, side view, muzzle pointing right. Local size ~ 300 x 190. */
export const Pistol: React.FC<{
  finish?: 'matte' | 'chrome';
  light?: number;
}> = ({finish = 'matte', light = 0.5}) => {
  const body = finish === 'chrome' ? '#8d9bb0' : '#0b0e14';
  const edge = finish === 'chrome' ? PALETTE.white : PALETTE.silver;
  return (
    <g>
      {/* slide */}
      <path d="M10 18 L292 18 Q300 18 300 26 L300 62 L40 62 L10 58 Z" fill={body} />
      {/* frame + trigger guard */}
      <path d="M40 62 L270 62 L270 78 L160 80 Q150 120 118 120 L104 120 L110 84 L52 84 Z" fill={body} />
      <path d="M118 84 Q140 84 142 100 Q140 112 124 112" fill="none" stroke={PALETTE.black} strokeWidth={6} />
      {/* grip */}
      <path d="M14 58 L92 70 L112 84 L84 186 Q80 194 70 194 L18 194 Q8 194 10 184 L34 92 Z" fill={body} />
      {/* serrations & grip texture */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={30 + i * 8} y1={24} x2={30 + i * 8} y2={54} stroke={PALETTE.black} strokeWidth={3} opacity={0.6} />
      ))}
      <path d="M34 110 L72 112 L58 178 L22 176 Z" fill={PALETTE.black} opacity={finish === 'chrome' ? 0.35 : 0.5} />
      {/* edge highlights */}
      <path d="M12 18 L292 18 Q300 18 300 26" fill="none" stroke={edge} strokeWidth={3} strokeOpacity={0.25 + light * 0.6} />
      <path d="M14 58 L34 92 L10 184" fill="none" stroke={edge} strokeWidth={2} strokeOpacity={0.15 + light * 0.4} />
      {finish === 'chrome' && (
        <path d="M30 34 L280 34" stroke={PALETTE.white} strokeWidth={6} strokeOpacity={0.35 + light * 0.5} strokeLinecap="round" />
      )}
      <circle cx={292} cy={40} r={5} fill={PALETTE.black} />
    </g>
  );
};
