import React from 'react';
import {AbsoluteFill, useCurrentFrame, random} from 'remotion';

/** 35mm look: warm grade, animated grain, vignette, dust, light flicker and gate weave. */
export const FilmLook: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const weaveX = (random(`wx${Math.floor(f / 2)}`) - 0.5) * 3;
  const weaveY = (random(`wy${Math.floor(f / 2)}`) - 0.5) * 3;
  const flicker = 0.97 + random(`fl${f}`) * 0.05;
  const dust = Array.from({length: 4}, (_, i) => ({
    x: random(`dx${f}-${i}`) * 1080,
    y: random(`dy${f}-${i}`) * 1920,
    r: 1 + random(`dr${f}-${i}`) * 3,
    on: random(`do${f}-${i}`) > 0.55,
  }));
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{
        transform: `translate(${weaveX}px, ${weaveY}px) scale(1.01)`,
        filter: `sepia(0.22) saturate(0.85) contrast(1.06) brightness(${flicker})`,
      }}>
        {children}
      </AbsoluteFill>
      {/* warm faded tint + lifted blacks */}
      <AbsoluteFill style={{background: 'rgba(255,170,90,0.10)', mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{background: 'rgba(60,30,50,0.10)', mixBlendMode: 'lighten'}} />
      {/* grain */}
      <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.5}}>
        <svg width="1080" height="1920">
          <filter id={`g${f}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 24} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="1080" height="1920" filter={`url(#g${f})`} opacity="0.55" />
        </svg>
      </AbsoluteFill>
      {/* dust specks */}
      <AbsoluteFill>
        <svg width="1080" height="1920">
          {dust.filter((d) => d.on).map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#fff8e0" opacity={0.35} />
          ))}
        </svg>
      </AbsoluteFill>
      {/* vignette */}
      <AbsoluteFill style={{
        background: 'radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 55%, rgba(20,8,10,0.75) 100%)',
      }} />
    </AbsoluteFill>
  );
};
