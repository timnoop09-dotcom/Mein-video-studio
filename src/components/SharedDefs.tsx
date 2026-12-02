import React from 'react';
import {C} from '../theme';

/** Gradients & filters shared by every layer (identical in each SVG, so duplicate ids are harmless). */
export const SharedDefs: React.FC = () => (
  <defs>
    {/* glossy plastic overlay: light top-left, dark bottom-right */}
    <linearGradient id="gloss" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
      <stop offset="0.35" stopColor="#fff" stopOpacity="0.04" />
      <stop offset="0.7" stopColor="#000" stopOpacity="0.12" />
      <stop offset="1" stopColor="#000" stopOpacity="0.45" />
    </linearGradient>
    <linearGradient id="shadeSide" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.35" />
    </linearGradient>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.dark} />
      <stop offset="0.55" stopColor={C.dark1} />
      <stop offset="0.8" stopColor={C.dark2} />
      <stop offset="1" stopColor={C.dark3} />
    </linearGradient>
    <linearGradient id="streetGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.dark2} />
      <stop offset="1" stopColor={C.dark} />
    </linearGradient>
    <radialGradient id="redGlow">
      <stop offset="0" stopColor={C.accent} stopOpacity="0.9" />
      <stop offset="0.4" stopColor={C.accent} stopOpacity="0.35" />
      <stop offset="1" stopColor={C.accent} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="whiteGlow">
      <stop offset="0" stopColor={C.light} stopOpacity="0.85" />
      <stop offset="0.4" stopColor={C.light} stopOpacity="0.25" />
      <stop offset="1" stopColor={C.light} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="blueGlow">
      <stop offset="0" stopColor={C.dark5} stopOpacity="0.9" />
      <stop offset="0.45" stopColor={C.dark4} stopOpacity="0.3" />
      <stop offset="1" stopColor={C.dark4} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="shadowBlob">
      <stop offset="0" stopColor="#000" stopOpacity="0.75" />
      <stop offset="1" stopColor="#000" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={C.light} stopOpacity="0.55" />
      <stop offset="1" stopColor={C.light} stopOpacity="0" />
    </linearGradient>
    <filter id="glowRed" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="6" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="glowSoft" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="3" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="blur8" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="8" />
    </filter>
    <filter id="blur20" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="20" />
    </filter>
  </defs>
);
