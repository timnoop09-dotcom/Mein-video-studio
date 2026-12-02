import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, H, W} from '../theme';
import {clamp01} from '../lib/anim';

/** Screen-space rain: slanted streaks in two depths + ground splashes. */
export const Rain: React.FC<{t: number; count?: number; speed?: number; len?: number; opacity?: number; angle?: number; splashY?: number; seed?: string; thick?: number}> = ({
  t,
  count = 140,
  speed = 1900,
  len = 70,
  opacity = 0.45,
  angle = 0.18,
  splashY,
  seed = 'rain',
  thick = 2,
}) => {
  const drops = [];
  for (let i = 0; i < count; i++) {
    const depth = 0.4 + random(`${seed}d${i}`) * 0.6;
    const v = speed * depth;
    const L = len * depth;
    const span = H + L + 300;
    const y = ((random(`${seed}p${i}`) * span + t * v) % span) - L - 150;
    const x = random(`${seed}x${i}`) * (W + 400) - 200 + y * angle;
    drops.push(
      <line
        key={i}
        x1={x}
        y1={y}
        x2={x - L * angle}
        y2={y - L}
        stroke={C.light}
        strokeWidth={thick * depth}
        strokeLinecap="round"
        opacity={opacity * depth}
      />,
    );
  }
  const splashes = [];
  if (splashY !== undefined) {
    for (let i = 0; i < 26; i++) {
      const period = 0.5 + random(`${seed}sp${i}`) * 0.6;
      const ph = ((t + random(`${seed}so${i}`) * period) % period) / period;
      const x = random(`${seed}sx${i}`) * W;
      const y = splashY + random(`${seed}sy${i}`) * (H - splashY);
      splashes.push(
        <ellipse key={i} cx={x} cy={y} rx={4 + ph * 22} ry={1.5 + ph * 5} fill="none" stroke={C.light} strokeWidth={1.5} opacity={(1 - ph) * 0.4} />,
      );
    }
  }
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {splashes}
        {drops}
      </svg>
    </AbsoluteFill>
  );
};

/** Rising embers (SVG group, world space). */
export const Embers: React.FC<{t: number; x: number; y: number; spread?: number; count?: number; intensity?: number; seed?: string; rise?: number; color?: string}> = ({
  t,
  x,
  y,
  spread = 300,
  count = 50,
  intensity = 1,
  seed = 'emb',
  rise = 260,
  color = C.accent,
}) => (
  <g opacity={intensity}>
    {Array.from({length: count}).map((_, i) => {
      const life = 1.4 + random(`${seed}l${i}`) * 1.6;
      const ph = ((t + random(`${seed}o${i}`) * life) % life) / life;
      const px = x + (random(`${seed}x${i}`) - 0.5) * spread + Math.sin(t * 2 + i) * 24 * ph;
      const py = y - ph * rise * (0.6 + random(`${seed}r${i}`));
      const r = 1.5 + random(`${seed}s${i}`) * 3.5;
      return <circle key={i} cx={px} cy={py} r={r * (1 - ph * 0.5)} fill={color} opacity={Math.sin(ph * Math.PI)} filter="url(#glowSoft)" />;
    })}
  </g>
);

/** Twinkling 4-point sparkles (the rich kids' aura). */
export const Sparkles: React.FC<{t: number; x: number; y: number; spread?: number; count?: number; seed?: string; intensity?: number}> = ({
  t,
  x,
  y,
  spread = 160,
  count = 14,
  seed = 'spk',
  intensity = 1,
}) => (
  <g opacity={intensity}>
    {Array.from({length: count}).map((_, i) => {
      const life = 0.8 + random(`${seed}l${i}`) * 0.8;
      const ph = ((t + random(`${seed}o${i}`) * life) % life) / life;
      const px = x + (random(`${seed}x${i}`) - 0.5) * spread;
      const py = y + (random(`${seed}y${i}`) - 0.5) * spread * 1.6 - ph * 40;
      const s = Math.sin(ph * Math.PI) * (5 + random(`${seed}s${i}`) * 7);
      return (
        <path
          key={i}
          d={`M ${px} ${py - s * 2} Q ${px} ${py} ${px + s * 2} ${py} Q ${px} ${py} ${px} ${py + s * 2} Q ${px} ${py} ${px - s * 2} ${py} Q ${px} ${py} ${px} ${py - s * 2} Z`}
          fill={C.light}
          filter="url(#glowSoft)"
        />
      );
    })}
  </g>
);

/** Billowing dark smoke puffs. */
export const Smoke: React.FC<{t: number; x: number; y: number; amount: number; seed?: string; spread?: number}> = ({t, x, y, amount, seed = 'smk', spread = 380}) => (
  <g opacity={amount}>
    {Array.from({length: 16}).map((_, i) => {
      const a = random(`${seed}a${i}`) * Math.PI * 2;
      const d = (0.3 + random(`${seed}d${i}`) * 0.7) * spread * (0.6 + 0.4 * clamp01(t));
      const r = 60 + random(`${seed}r${i}`) * 110 + t * 30;
      return (
        <circle
          key={i}
          cx={x + Math.cos(a) * d + Math.sin(t + i) * 20}
          cy={y + Math.sin(a) * d * 0.5 - t * 40 * random(`${seed}u${i}`)}
          r={r}
          fill={i % 3 === 0 ? C.dark3 : C.dark1}
          opacity={0.75}
          filter="url(#blur20)"
        />
      );
    })}
  </g>
);

/** Jagged lightning bolt with branches; `p` = 0..1 strike progress, `seed` changes shape. */
export const Lightning: React.FC<{x: number; yTop: number; yBottom: number; p: number; seed: string; width?: number}> = ({x, yTop, yBottom, p, seed, width = 1}) => {
  const segs = 14;
  const pts: [number, number][] = [];
  let cx = x + (random(`${seed}s`) - 0.5) * 200;
  for (let i = 0; i <= segs; i++) {
    const yy = yTop + ((yBottom - yTop) * i) / segs;
    cx += (random(`${seed}j${i}`) - 0.5) * 110;
    const pull = i / segs;
    pts.push([cx * (1 - pull * pull) + x * pull * pull, yy]);
  }
  const visible = Math.max(2, Math.ceil(pts.length * clamp01(p * 1.4)));
  const main = pts.slice(0, visible);
  const d = main.map((pt, i) => `${i ? 'L' : 'M'} ${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`).join(' ');
  const branches = [3, 6, 9].filter((i) => i < visible).map((i) => {
    const [bx, by] = pts[i];
    const dir = random(`${seed}b${i}`) > 0.5 ? 1 : -1;
    let px = bx;
    let py = by;
    let bd = `M ${bx} ${by}`;
    for (let k = 1; k < 5; k++) {
      px += dir * (30 + random(`${seed}bx${i}${k}`) * 50);
      py += 50 + random(`${seed}by${i}${k}`) * 40;
      bd += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
    }
    return bd;
  });
  return (
    <g strokeLinejoin="round" strokeLinecap="round" fill="none">
      <path d={d} stroke={C.accent} strokeWidth={46 * width} opacity={0.35} filter="url(#blur20)" />
      {branches.map((b, i) => (
        <path key={i} d={b} stroke={C.accent} strokeWidth={6 * width} filter="url(#glowRed)" opacity={0.85} />
      ))}
      <path d={d} stroke={C.accent} strokeWidth={16 * width} filter="url(#glowRed)" />
      <path d={d} stroke={C.light} strokeWidth={5 * width} />
    </g>
  );
};

/** Full-frame overlays: vignette, film grain, colour flash, fade to black. */
export const Atmosphere: React.FC<{frame: number; flash?: number; flashColor?: string; black?: number; vignette?: number}> = ({
  frame,
  flash = 0,
  flashColor = C.light,
  black = 0,
  vignette = 0.75,
}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 60% at 50% 52%, transparent 40%, rgba(3,4,8,${vignette}) 100%)`}} />
    <AbsoluteFill style={{opacity: 0.09, mixBlendMode: 'overlay'}}>
      <svg width={W} height={H}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 10} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
    {flash > 0.001 && <AbsoluteFill style={{background: flashColor, opacity: flash, mixBlendMode: 'screen'}} />}
    {black > 0.001 && <AbsoluteFill style={{background: C.dark, opacity: black}} />}
  </AbsoluteFill>
);
