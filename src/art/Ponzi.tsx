import React from 'react';
import {useCurrentFrame} from 'remotion';
import {noise1} from '../anim';
import {ACCENT, FONT, INK, LOOK, gold, tone} from '../theme';

// Art for the Ponzi episode: crowds, people pyramids, coins, charts, poster, vault, bars, hook, skyline.

/** Small silhouette for crowds and pyramids. Origin = feet. ~110 units tall at s=1. */
export const MiniPerson: React.FC<{x: number; y: number; s?: number; pose?: 'stand' | 'cheer' | 'sad' | 'reach'; rim?: number; c?: string; hat?: boolean; r?: number; opacity?: number}> = ({
  x,
  y,
  s = 1,
  pose = 'stand',
  rim = 1,
  c,
  hat,
  r = 0,
  opacity = 1,
}) => {
  const col = c ?? tone(0.12);
  const headY = pose === 'sad' ? -84 : -94;
  const body = 'M-26,-62 Q-28,-74 -14,-76 L14,-76 Q28,-74 26,-62 L22,-30 L15,0 L4,0 L0,-24 L-4,0 L-15,0 L-22,-30 Z';
  const arms =
    pose === 'cheer'
      ? 'M-22,-70 L-40,-110 M22,-70 L40,-110'
      : pose === 'reach'
        ? 'M-22,-70 L-30,-40 M22,-70 L36,-124'
        : pose === 'sad'
          ? 'M-22,-66 L-24,-30 M22,-66 L24,-30'
          : 'M-22,-70 L-28,-34 M22,-70 L28,-34';
  const fig = (fill: string) => (
    <g>
      <path d={body} fill={fill} />
      <path d={arms} stroke={fill} strokeWidth={11} strokeLinecap="round" fill="none" />
      <circle cx={0} cy={headY} r={16} fill={fill} />
      {hat && <path d={`M-26,${headY - 8} L26,${headY - 8} L16,${headY - 13} Q14,${headY - 32} 0,${headY - 31} Q-14,${headY - 32} -16,${headY - 13} Z`} fill={fill} />}
    </g>
  );
  const f = useCurrentFrame();
  const idle = LOOK.motion ? {r: 2.2 * noise1(`mp${Math.round(x)}`, f / 18), b: -3 * Math.abs(Math.sin(f / 14 + x))} : {r: 0, b: 0};
  return (
    <g transform={`translate(${x},${y + idle.b * s}) rotate(${r + idle.r}) scale(${s})`} opacity={opacity}>
      {rim > 0 && (
        <g transform="translate(-2.5,-1.5)" opacity={rim}>
          {fig(ACCENT)}
        </g>
      )}
      {fig(col)}
    </g>
  );
};

/** Gold coin. */
export const Coin: React.FC<{x: number; y: number; s?: number; opacity?: number}> = ({x, y, s = 1, opacity = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={opacity}>
    <circle r={22} fill={gold(0.75)} />
    <circle r={22} fill="none" stroke={gold(1)} strokeWidth={3} />
    <circle r={14} fill="none" stroke={gold(0.5)} strokeWidth={3} />
    <ellipse cx={-7} cy={-8} rx={6} ry={3} fill={INK} opacity={0.5} />
  </g>
);

/** Stack of coins (side view). n coins. Origin = bottom centre. */
export const CoinStack: React.FC<{x: number; y: number; n: number; s?: number}> = ({x, y, n, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {Array.from({length: n}).map((_, i) => (
      <g key={i} transform={`translate(${Math.sin(i * 2.3) * 3},${-i * 13})`}>
        <ellipse cx={0} cy={0} rx={46} ry={13} fill={gold(0.5)} />
        <rect x={-46} y={-9} width={92} height={9} fill={gold(0.62)} />
        <ellipse cx={0} cy={-9} rx={46} ry={13} fill={gold(0.85)} />
      </g>
    ))}
  </g>
);

/** People pyramid. levels[i] = number of people on level i (top = 0). Returns people positions too. */
export const pyramidLayout = (levels: number[], top: number, rowH: number, maxW = 900) =>
  levels.map((n, i) => {
    const sp = Math.min(120, maxW / n);
    const s = Math.min(1, sp / 105);
    return Array.from({length: n}).map((_, k) => ({x: 540 + (k - (n - 1) / 2) * sp, y: top + i * rowH, s, lv: i, k}));
  });

/** Line chart drawn left to right. vals in 0..1 (bottom..top); p = drawn fraction. */
export const LineChart: React.FC<{x: number; y: number; w: number; h: number; vals: number[]; p: number; color?: string; width?: number; glow?: boolean; dot?: boolean}> = ({
  x,
  y,
  w,
  h,
  vals,
  p,
  color = ACCENT,
  width = 8,
  glow,
  dot = true,
}) => {
  const n = vals.length - 1;
  const upto = p * n;
  const pts: [number, number][] = [];
  for (let i = 0; i <= Math.floor(upto); i++) pts.push([x + (i / n) * w, y + h - vals[i] * h]);
  const fi = Math.floor(upto);
  if (fi < n) {
    const t = upto - fi;
    pts.push([x + ((fi + t) / n) * w, y + h - (vals[fi] + (vals[fi + 1] - vals[fi]) * t) * h]);
  }
  if (pts.length < 2) return null;
  const last = pts[pts.length - 1];
  return (
    <g>
      <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" filter={glow ? 'url(#goldGlow)' : undefined} />
      {dot && <circle cx={last[0]} cy={last[1]} r={width * 1.6} fill={color} />}
    </g>
  );
};

/** Chart frame with grid. */
export const ChartFrame: React.FC<{x: number; y: number; w: number; h: number; title?: string}> = ({x, y, w, h, title}) => (
  <g>
    <rect x={x - 40} y={y - 90} width={w + 80} height={h + 150} rx={20} fill={tone(0.09)} />
    {title && (
      <text x={x} y={y - 36} fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing="0.16em" fill={INK} opacity={0.85}>
        {title}
      </text>
    )}
    {[0, 0.25, 0.5, 0.75, 1].map((k) => (
      <line key={k} x1={x} y1={y + h * k} x2={x + w} y2={y + h * k} stroke={tone(0.2)} strokeWidth={2} />
    ))}
    <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke={tone(0.4)} strokeWidth={4} />
  </g>
);

/** Wall poster. */
export const Poster: React.FC<{x: number; y: number; s?: number; r?: number; big: number; small: number; g: number}> = ({x, y, s = 1, r = 0, big, small, g}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-290} y={-380} width={600} height={780} fill="#000" opacity={0.5} filter="url(#blur10)" />
    <rect x={-300} y={-390} width={600} height={780} fill="url(#paper)" />
    <rect x={-270} y={-360} width={540} height={720} fill="none" stroke={tone(0.3)} strokeWidth={4} />
    <text x={0} y={-270} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={54} letterSpacing="0.14em" fill={tone(0.15)}>
      INVEST TODAY
    </text>
    <line x1={-200} y1={-230} x2={200} y2={-230} stroke={tone(0.3)} strokeWidth={4} />
    <g opacity={big} transform={`translate(0,-30) scale(${0.7 + 0.3 * big})`}>
      <text x={0} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={220} letterSpacing="-0.04em" fill={gold(0.85)}>
        50%
      </text>
    </g>
    <g opacity={small}>
      <text x={0} y={170} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={64} letterSpacing="0.04em" fill={tone(0.15)}>
        IN 45 DAYS
      </text>
    </g>
    <text x={0} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={32} letterSpacing="0.2em" fill={tone(0.35)} opacity={0.6 + 0.4 * Math.sin(g / 6) ** 2}>
      GUARANTEED
    </text>
  </g>
);

/** Round vault door that swings open (open 0..1). Origin = centre. Interior drawn by caller underneath. */
export const VaultDoor: React.FC<{x: number; y: number; open: number; spin: number; r?: number}> = ({x, y, open, spin, r = 300}) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r + 50} fill={tone(0.2)} />
    <circle r={r + 50} fill="none" stroke={ACCENT} strokeWidth={5} opacity={0.6} />
    <circle r={r + 8} fill="none" stroke={tone(0.06)} strokeWidth={16} />
    <g transform={`translate(${-r * open * 1.05},0) scale(${1 - 0.82 * open},1)`}>
      <circle r={r} fill={tone(0.28)} />
      <circle r={r * 0.82} fill="none" stroke={tone(0.2)} strokeWidth={10} />
      {Array.from({length: 12}).map((_, i) => (
        <circle key={i} cx={Math.cos((i / 12) * Math.PI * 2) * r * 0.9} cy={Math.sin((i / 12) * Math.PI * 2) * r * 0.9} r={10} fill={tone(0.4)} />
      ))}
      <g transform={`rotate(${spin})`}>
        {[0, 60, 120].map((a) => (
          <rect key={a} x={-8} y={-r * 0.5} width={16} height={r} rx={8} fill={tone(0.45)} transform={`rotate(${a})`} />
        ))}
        <circle r={44} fill={tone(0.5)} />
        <circle r={44} fill="none" stroke={ACCENT} strokeWidth={5} />
      </g>
    </g>
  </g>
);

/** Prison bars sliding down (p 0..1). */
export const Bars: React.FC<{p: number; x0?: number; x1?: number; y0?: number; y1?: number}> = ({p, x0 = 60, x1 = 1020, y0 = 520, y1 = 1900}) => {
  const n = 7;
  const off = (1 - p) * -(y1 - y0 + 200);
  return (
    <g transform={`translate(0,${off})`}>
      {Array.from({length: n}).map((_, i) => {
        const x = x0 + (i / (n - 1)) * (x1 - x0);
        return (
          <g key={i}>
            <rect x={x - 18} y={y0} width={36} height={y1 - y0} fill={tone(0.22)} />
            <rect x={x - 18} y={y0} width={9} height={y1 - y0} fill={ACCENT} opacity={0.55} />
          </g>
        );
      })}
      <rect x={x0 - 40} y={y0 + 140} width={x1 - x0 + 80} height={30} fill={tone(0.25)} />
      <rect x={x0 - 40} y={y1 - 260} width={x1 - x0 + 80} height={30} fill={tone(0.25)} />
    </g>
  );
};

/** Night skyline with lit windows. */
export const Skyline: React.FC<{g: number; base: number; seed?: string; n?: number; x0?: number; dx?: number; lit?: number}> = ({g, base, seed = 's', n = 12, x0 = -200, dx = 130, lit = 1}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const bh = 380 + ((i * 97) % 9) * 90;
      const bw = 110 + ((i * 31) % 3) * 20;
      const bx = x0 + i * dx;
      return (
        <g key={i}>
          <rect x={bx} y={base - bh} width={bw} height={bh} fill={tone(0.08 + (i % 3) * 0.02)} />
          {Array.from({length: Math.floor(bh / 70)}).map((__, r) =>
            [0, 1].map((c) => {
              const on = noise1(`${seed}${i}-${r}-${c}`, g / 80) > 0.25;
              return on ? <rect key={`${r}-${c}`} x={bx + 18 + c * 46} y={base - bh + 30 + r * 70} width={26} height={30} fill={ACCENT} opacity={0.45 * lit} /> : null;
            }),
          )}
        </g>
      );
    })}
  </g>
);
