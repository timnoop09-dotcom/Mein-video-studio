import React from 'react';
import {ACCENT, COOL, INK, LOOK, acc, gold, rgba, shade, tone} from '../theme';

/** Shared gradients and filters for every stage SVG. */
/** `region`: world-space area the relief filter covers (kept tight so the browser renders it at full resolution). */
export const Defs: React.FC<{region?: {x: number; y: number; w: number; h: number}}> = ({region = {x: -260, y: -300, w: 1600, h: 2520}}) => (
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
      <stop offset="0" stopColor={LOOK.cool ? shade(COOL, 0.2) : tone(0.1)} />
      <stop offset="1" stopColor={LOOK.cool ? shade(COOL, 0.07) : tone(0.04)} />
    </linearGradient>
    <linearGradient id="goldBar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={gold(1)} />
      <stop offset="1" stopColor={gold(0.55)} />
    </linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={LOOK.skyTop ?? tone(0.02)} />
      <stop offset="0.6" stopColor={LOOK.skyMid ?? gold(0.12)} />
      <stop offset="1" stopColor={LOOK.skyLow ?? gold(0.28)} />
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
    {/* 2.5D relief: brightness is used as a height map and lit from the top left, so every flat shape gets a lit and a shaded edge */}
    <filter id="relief" x={region.x} y={region.y} width={region.w} height={region.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
      {/* crisp depth: bright shapes cast a soft drop shadow onto what lies behind them; their own edges stay untouched */}
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.45 0.75 0.15 0 -0.12" result="lum" />
      <feGaussianBlur in="lum" stdDeviation="9" result="soft" />
      <feOffset in="soft" dx="10" dy="16" result="off" />
      <feComposite in="off" in2="lum" operator="out" result="cut" />
      <feFlood floodColor="#000000" floodOpacity="0.75" />
      <feComposite in2="cut" operator="in" result="shadow" />
      {/* thin sharp rim light on the upper-left edges of bright shapes */}
      <feOffset in="lum" dx="2.5" dy="3" result="lumOff" />
      <feComposite in="lum" in2="lumOff" operator="out" result="edge" />
      <feFlood floodColor="#FFF6E6" floodOpacity="0.38" />
      <feComposite in2="edge" operator="in" result="rim" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="shadow" />
        <feMergeNode in="rim" />
      </feMerge>
    </filter>
    <radialGradient id="haze" cx="0.5" cy="0.62" r="0.6">
      <stop offset="0" stopColor={LOOK.skyLow ?? ACCENT} stopOpacity={0.1} />
      <stop offset="0.6" stopColor={LOOK.skyMid ?? ACCENT} stopOpacity={0.05} />
      <stop offset="1" stopColor={LOOK.skyMid ?? ACCENT} stopOpacity={0} />
    </radialGradient>
    <pattern id="scan" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="3" fill={LOOK.cool ? rgba(COOL, 0.07) : acc(0.05)} />
    </pattern>
  </defs>
);
