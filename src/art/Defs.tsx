import React from 'react';
import {ACCENT, INK} from '../theme';

/** Shared gradients / blur filters (ids are global per SVG document, so prefix them). */
export const Defs: React.FC<{p: string}> = ({p}) => (
  <defs>
    <filter id={`${p}-blur4`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" /></filter>
    <filter id={`${p}-blur12`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" /></filter>
    <filter id={`${p}-blur30`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30" /></filter>
    <filter id={`${p}-blur60`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60" /></filter>
    <radialGradient id={`${p}-warm`}>
      <stop offset="0%" stopColor={INK} stopOpacity="0.55" />
      <stop offset="45%" stopColor={INK} stopOpacity="0.14" />
      <stop offset="100%" stopColor={INK} stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`${p}-red`}>
      <stop offset="0%" stopColor={ACCENT} stopOpacity="0.7" />
      <stop offset="50%" stopColor={ACCENT} stopOpacity="0.18" />
      <stop offset="100%" stopColor={ACCENT} stopOpacity="0" />
    </radialGradient>
    <linearGradient id={`${p}-cool`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={INK} stopOpacity="0.16" />
      <stop offset="100%" stopColor={INK} stopOpacity="0.04" />
    </linearGradient>
    <linearGradient id={`${p}-cap`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor={INK} stopOpacity="0.22" />
      <stop offset="35%" stopColor={INK} stopOpacity="0.04" />
      <stop offset="100%" stopColor={INK} stopOpacity="0" />
    </linearGradient>
    <linearGradient id={`${p}-side`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor={INK} stopOpacity="0.02" />
      <stop offset="30%" stopColor={INK} stopOpacity="0.12" />
      <stop offset="60%" stopColor={INK} stopOpacity="0.03" />
      <stop offset="100%" stopColor={INK} stopOpacity="0.07" />
    </linearGradient>
  </defs>
);
