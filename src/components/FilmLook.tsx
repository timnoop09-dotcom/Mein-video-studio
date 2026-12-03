import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {wobble} from '../lib/anim';

/**
 * 35mm finishing pass: cold grade, gate weave, exposure flicker,
 * animated grain, dust/hairs and a heavy vignette.
 */
export const FilmLook: React.FC<{children: React.ReactNode; grain?: number}> = ({
  children,
  grain = 0.2,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const weaveX = wobble(t * 3, 1) * 1.4;
  const weaveY = wobble(t * 2.4, 7) * 1.8;
  const flicker = 1 + (random(`fl${frame}`) - 0.5) * 0.045;
  const seed = frame % 60;

  const dust = Array.from({length: 3}).map((_, i) => {
    const show = random(`d${frame}-${i}`) > 0.72;
    if (!show) return null;
    const x = random(`dx${frame}-${i}`) * 1080;
    const y = random(`dy${frame}-${i}`) * 1920;
    const hair = random(`dh${frame}-${i}`) > 0.75;
    return hair ? (
      <path
        key={i}
        d={`M${x} ${y} q 14 ${-20} 30 ${-6} t 26 -18`}
        stroke="#cfd8e3"
        strokeWidth={1.4}
        fill="none"
        opacity={0.35}
      />
    ) : (
      <circle key={i} cx={x} cy={y} r={1.2 + random(`dr${frame}-${i}`) * 2.4} fill="#dfe6ee" opacity={0.4} />
    );
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translate(${weaveX}px, ${weaveY}px) scale(1.01)`,
          filter: `contrast(1.12) brightness(${flicker})`,
        }}
      >
        {children}
      </AbsoluteFill>
      {/* cold split-tone */}
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, rgba(40,70,110,0.18), rgba(10,20,40,0.22))',
          mixBlendMode: 'soft-light',
        }}
      />
      {/* grain */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: grain * 2.4}}>
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#grain${seed})`} />
      </svg>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {dust}
      </svg>
      {/* vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 75% 62% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 82%, rgba(0,0,0,0.9) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
