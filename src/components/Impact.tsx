import React from 'react';
import {ACCENT, INK, rgba} from '../theme';
import {Hit} from '../motion';

const rnd = (i: number, k: number) => {
  const v = Math.sin(i * 91.7 + k * 47.3) * 24634.6345;
  return v - Math.floor(v);
};

/**
 * Impact VFX in world space at a hit: impact frames (sharp ring + star flash, held during the hit-stop),
 * then an expanding shockwave and a spark burst whose sparks fly on gravity arcs, stretched along their velocity.
 */
export const ImpactFx: React.FC<{g: number; h: Hit}> = ({g, h}) => {
  const t = g - h.at;
  if (t < 0 || t > 26 || h.x === undefined || h.y === undefined) return null;
  const s = h.s ?? 1;
  const col = h.col ?? ACCENT;
  const hold = h.hold ?? 4;
  const wave = Math.min(1, Math.max(0, (t - 1) / 16));
  const we = 1 - Math.pow(1 - wave, 3);
  return (
    <g transform={`translate(${h.x},${h.y}) scale(${s})`} style={{mixBlendMode: 'screen'}}>
      {/* impact frames: a hard star + core, alternating ink/accent while time is held */}
      {t < hold + 1 && (
        <g>
          <circle r={70} fill={t % 2 === 0 ? INK : col} opacity={0.9} />
          <path d="M0,-240 L22,-22 L240,0 L22,22 L0,240 L-22,22 L-240,0 L-22,-22 Z" fill={t % 2 === 0 ? col : INK} opacity={0.85} />
        </g>
      )}
      {/* shockwave */}
      {wave > 0 && wave < 1 && (
        <>
          <circle r={60 + 420 * we} fill="none" stroke={col} strokeWidth={28 * (1 - wave)} opacity={0.9 * (1 - wave)} />
          <circle r={30 + 260 * we} fill="none" stroke={INK} strokeWidth={8 * (1 - wave)} opacity={0.7 * (1 - wave)} />
        </>
      )}
      {/* spark burst on gravity arcs, stretched along velocity */}
      {t >= 1 &&
        Array.from({length: 16}).map((_, i) => {
          const a = (i / 16) * Math.PI * 2 + rnd(i, 1) * 0.4;
          const v = 22 + rnd(i, 2) * 20;
          const tt = t - 1;
          const vx = Math.cos(a) * v;
          const vy = Math.sin(a) * v;
          const grav = 1.6;
          const drag = (1 - Math.pow(0.9, tt)) / 0.1;
          const x = vx * drag;
          const y = vy * drag + 0.5 * grav * tt * tt;
          const cvx = vx * Math.pow(0.9, tt);
          const cvy = vy * Math.pow(0.9, tt) + grav * tt;
          const len = Math.min(70, Math.hypot(cvx, cvy) * 1.6);
          const ang = Math.atan2(cvy, cvx);
          const o = Math.max(0, 1 - tt / 22);
          return <line key={i} x1={x} y1={y} x2={x - Math.cos(ang) * len} y2={y - Math.sin(ang) * len} stroke={i % 3 === 0 ? INK : col} strokeWidth={7 * o + 1} strokeLinecap="round" opacity={o} />;
        })}
    </g>
  );
};

/** Screen-space flash for the impact frames (sharp, no soft fade-in). */
export const ImpactFlash: React.FC<{g: number; hits: Hit[]}> = ({g, hits}) => {
  let o = 0;
  let c = INK;
  for (const h of hits) {
    const t = g - h.at;
    const hold = h.hold ?? 4;
    if (t >= 0 && t < hold) {
      o = Math.max(o, (h.flash ?? 0.38) * (t === 0 ? 1 : t === 1 ? 0.25 : t === 2 ? 0.6 : 0.15));
      c = t === 2 ? (h.col ?? ACCENT) : INK;
    } else if (t >= hold && t < hold + 5) {
      o = Math.max(o, (h.flash ?? 0.38) * 0.15 * (1 - (t - hold) / 5));
    }
  }
  if (o <= 0) return null;
  return <div style={{position: 'absolute', inset: 0, background: rgba(c, o), mixBlendMode: 'screen', pointerEvents: 'none'}} />;
};
