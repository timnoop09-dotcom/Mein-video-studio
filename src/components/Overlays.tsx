import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {bg} from '../theme';

/** Top darkening so the sentence is always readable. */
export const TopShade: React.FC = () => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${bg(0.94)} 0%, ${bg(0.82)} 16%, ${bg(0.35)} 31%, ${bg(0)} 42%)`}} />
);

/** Bottom darkening behind the time strip. */
export const BottomShade: React.FC = () => (
  <AbsoluteFill style={{background: `linear-gradient(0deg, ${bg(0.9)} 0%, ${bg(0.55)} 9%, ${bg(0)} 18%)`}} />
);

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 60% at 50% 55%, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`}} />
);

/** Fine animated film grain. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'overlay'}}>
      <svg width="540" height="960" viewBox="0 0 540 960" style={{width: '100%', height: '100%'}}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 24} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="540" height="960" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};
