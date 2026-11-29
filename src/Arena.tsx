import React from 'react';
import { W, H } from './timeline.js';

// deterministic RNG
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SHIRTS = ['#c4232f', '#c4232f', '#d63a3a', '#a01b25', '#f2ede4', '#2a2a33', '#c4232f', '#e8b04a', '#1f2a44', '#b5302b', '#ffffff', '#8c1c22'];
const SKINS = ['#5a321c', '#7a4528', '#a8673e', '#c98e62', '#e6b48a', '#f0c9a4', '#8d5634', '#4a2817'];

type Fan = { x: number; y: number; sz: number; shirt: string; skin: string; ph: number; f: number; arms: number; hair: string; flash: number };

export function makeCrowd(seed: number, x0: number, x1: number, yTop: number, yBot: number, rows: number): Fan[] {
  const r = rng(seed);
  const fans: Fan[] = [];
  for (let i = 0; i < rows; i++) {
    const u = i / (rows - 1);
    const y = yTop + (yBot - yTop) * u;
    const sz = 15 + 22 * u;
    const step = sz * 1.55;
    for (let x = x0 + (i % 2) * step * 0.5; x < x1; x += step * (0.85 + r() * 0.3)) {
      fans.push({
        x, y: y + (r() - 0.5) * sz * 0.4, sz: sz * (0.85 + r() * 0.3),
        shirt: SHIRTS[Math.floor(r() * SHIRTS.length)], skin: SKINS[Math.floor(r() * SKINS.length)],
        ph: r() * Math.PI * 2, f: 1.2 + r() * 2.2, arms: r(), hair: r() < 0.5 ? '#1a120c' : r() < 0.5 ? '#4a2c18' : '#c9a36a', flash: r(),
      });
    }
  }
  return fans;
}

// excitement 0..1, t seconds
export const Crowd: React.FC<{ fans: Fan[]; t: number; ex: number; blur: number; id: string }> = ({ fans, t, ex, blur, id }) => {
  return (
    <g filter={`url(#blur-${id})`}>
      <defs>
        <filter id={`blur-${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={blur} />
        </filter>
      </defs>
      {fans.map((f, i) => {
        const amp = f.sz * (0.06 + ex * 0.55);
        const b = Math.sin(t * f.f * (1 + ex * 1.8) * Math.PI + f.ph);
        const dy = -Math.abs(b) * amp;
        const up = ex > 0.25 && f.arms < 0.35 + ex * 0.5;
        const s = f.sz;
        return (
          <g key={i} transform={`translate(${f.x},${f.y + dy})`}>
            {up && (
              <g stroke={f.skin} strokeWidth={s * 0.22} strokeLinecap="round">
                <line x1={-s * 0.5} y1={0} x2={-s * 0.75 + b * s * 0.15} y2={-s * 1.5} />
                <line x1={s * 0.5} y1={0} x2={s * 0.75 - b * s * 0.15} y2={-s * 1.5} />
              </g>
            )}
            <ellipse cx={0} cy={s * 0.75} rx={s * 0.72} ry={s * 0.7} fill={f.shirt} />
            <circle cx={0} cy={-s * 0.15} r={s * 0.42} fill={f.skin} />
            <ellipse cx={0} cy={-s * 0.42} rx={s * 0.42} ry={s * 0.22} fill={f.hair} />
          </g>
        );
      })}
      {/* phone/camera flashes */}
      {fans.map((f, i) => {
        const rate = 0.04 + ex * 0.5;
        const slot = Math.floor(t * 6 + f.ph * 10);
        const hash = Math.abs(Math.sin(slot * 12.9898 + i * 78.233) * 43758.5453) % 1;
        if (hash > rate * 0.08) return null;
        const k = 1 - ((t * 6 + f.ph * 10) % 1);
        return <circle key={'fl' + i} cx={f.x + f.sz * 0.3} cy={f.y - f.sz * 0.2} r={f.sz * (0.4 + k * 0.6)} fill="#fff6dd" opacity={k} />;
      })}
    </g>
  );
};

// Spotlight beams + haze from the rafters
export const Beams: React.FC<{ t: number; xs: number[]; topY: number; botY: number; id: string; strength?: number }> = ({ t, xs, topY, botY, id, strength = 1 }) => (
  <g style={{ mixBlendMode: 'screen' }}>
    <defs>
      <linearGradient id={`beam-${id}`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#ffe2b0" stopOpacity={0.42 * strength} />
        <stop offset="0.6" stopColor="#ffc982" stopOpacity={0.12 * strength} />
        <stop offset="1" stopColor="#ffb060" stopOpacity={0} />
      </linearGradient>
      <radialGradient id={`lamp-${id}`}>
        <stop offset="0" stopColor="#fffbe8" stopOpacity={1} />
        <stop offset="0.2" stopColor="#ffe3a8" stopOpacity={0.8} />
        <stop offset="1" stopColor="#ffb060" stopOpacity={0} />
      </radialGradient>
    </defs>
    {xs.map((x, i) => {
      const sway = Math.sin(t * 0.3 + i) * 25;
      const bx = x + (x - W / 2) * 0.35 + sway;
      return (
        <g key={i}>
          <polygon points={`${x - 14},${topY} ${x + 14},${topY} ${bx + 230},${botY} ${bx - 230},${botY}`} fill={`url(#beam-${id})`} />
          <circle cx={x} cy={topY} r={90} fill={`url(#lamp-${id})`} />
        </g>
      );
    })}
  </g>
);

export const Dust: React.FC<{ t: number; n: number; x0: number; x1: number; y0: number; y1: number; speed: number; seed: number }> = ({ t, n, x0, x1, y0, y1, speed, seed }) => {
  const r = rng(seed);
  const pts = Array.from({ length: n }, () => ({ x: x0 + r() * (x1 - x0), y: y0 + r() * (y1 - y0), s: 1 + r() * 2.5, p: r() * 10, v: 0.3 + r() }));
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      {pts.map((p, i) => {
        const yy = y0 + ((p.y - y0 + t * speed * p.v * 12) % (y1 - y0));
        const xx = p.x + Math.sin(t * speed * 0.7 + p.p) * 18;
        return <circle key={i} cx={xx} cy={yy} r={p.s} fill="#ffe6b8" opacity={0.25 + 0.35 * Math.abs(Math.sin(p.p + t))} />;
      })}
    </g>
  );
};

export const Vignette: React.FC<{ k: number }> = ({ k }) => (
  <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <radialGradient id="vig" cx="0.5" cy="0.52" r="0.75">
        <stop offset="0.45" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#0a0402" stopOpacity={k} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#vig)" />
  </svg>
);
