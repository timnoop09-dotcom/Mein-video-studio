import React from 'react';
import {ACCENT, INK, acc, gold, tone} from '../theme';

/** Shared gradients and filters for every stage SVG. */
export const Defs: React.FC = () => (
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={tone(0.035)} />
      <stop offset="0.6" stopColor={tone(0.07)} />
      <stop offset="1" stopColor={tone(0.03)} />
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={tone(0.09)} />
      <stop offset="1" stopColor={tone(0.02)} />
    </linearGradient>
    <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={ACCENT} stopOpacity={0.42} />
      <stop offset="0.7" stopColor={ACCENT} stopOpacity={0.08} />
      <stop offset="1" stopColor={ACCENT} stopOpacity={0} />
    </linearGradient>
    <radialGradient id="glow">
      <stop offset="0" stopColor={ACCENT} stopOpacity={0.55} />
      <stop offset="0.45" stopColor={ACCENT} stopOpacity={0.16} />
      <stop offset="1" stopColor={ACCENT} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="glowInk">
      <stop offset="0" stopColor={INK} stopOpacity={0.35} />
      <stop offset="0.5" stopColor={INK} stopOpacity={0.08} />
      <stop offset="1" stopColor={INK} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="pool">
      <stop offset="0" stopColor={gold(0.55)} stopOpacity={0.9} />
      <stop offset="0.55" stopColor={gold(0.3)} stopOpacity={0.4} />
      <stop offset="1" stopColor={gold(0.1)} stopOpacity={0} />
    </radialGradient>
    <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={tone(0.9)} />
      <stop offset="1" stopColor={tone(0.72)} />
    </linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={tone(0.1)} />
      <stop offset="1" stopColor={tone(0.04)} />
    </linearGradient>
    <linearGradient id="goldBar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={gold(1)} />
      <stop offset="1" stopColor={gold(0.55)} />
    </linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={tone(0.02)} />
      <stop offset="0.75" stopColor={gold(0.16)} />
      <stop offset="1" stopColor={gold(0.28)} />
    </linearGradient>
    <filter id="blur4" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="4" />
    </filter>
    <filter id="blur10" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="10" />
    </filter>
    <filter id="blur24" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="24" />
    </filter>
    <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="#000" floodOpacity="0.7" />
    </filter>
    <filter id="goldGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={ACCENT} floodOpacity="0.85" />
    </filter>
    <pattern id="scan" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="3" fill={acc(0.05)} />
    </pattern>
  </defs>
);
