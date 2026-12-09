import React from 'react';
import {spring} from 'remotion';
import {noise1, prog} from '../anim';
import {ACCENT, BG, FONT, INK, acc, gold, tone} from '../theme';

// Art for the Wirecard episode: dot map, glass tower, exchange board, newspaper, stamps, jet, wanted poster.

// ── dot map (stylised equirectangular projection) ─────────────

/** Map projection: lon/lat → stage px. Europe left, the Philippines right, band y≈520..1290. */
export const proj = (lon: number, lat: number): [number, number] => [(lon + 10) * 6.4 + 20, 520 + (75 - lat) * 9];

export const CITY = {
  munich: proj(11.6, 48.1),
  vienna: proj(16.4, 48.2),
  minsk: proj(27.6, 53.9),
  moscow: proj(37.6, 55.8),
  dubai: proj(55.3, 25.2),
  singapore: proj(103.8, 1.3),
  manila: proj(121, 14.6),
};

// rough land masses as rotated ellipses: [lon, lat, rx°, ry°, rot]
const LAND: [number, number, number, number, number][] = [
  [14, 50, 13, 8, 0], // central Europe
  [-4, 40, 6, 4, 0], // Iberia
  [16, 63, 7, 7, 20], // Scandinavia
  [-2, 54, 2.5, 4, 0], // Britain
  [12, 43, 3, 4, 40], // Italy
  [24, 41, 5, 3, 0], // Balkans
  [35, 39, 7, 3, 0], // Anatolia
  [45, 56, 22, 10, 0], // western Russia
  [95, 62, 48, 11, 0], // Siberia
  [46, 24, 9, 8, -20], // Arabia
  [58, 33, 10, 6, 0], // Iran
  [78, 21, 7, 10, 0], // India
  [70, 42, 14, 7, 0], // Central Asia
  [105, 33, 17, 12, 0], // China
  [102, 15, 5, 7, 0], // Indochina
  [101, 5, 1.8, 4, 25], // Malay peninsula
  [122, 12, 2.2, 5.5, -10], // Philippines
  [114, 0.5, 4.5, 4, 0], // Borneo
  [102, -1, 3, 4, -50], // Sumatra
  [111, -7, 6, 1.4, 0], // Java
  [137, 36, 2.5, 6, 35], // Japan
  [127, 38, 2, 3, 0], // Korea
  [20, 20, 20, 10, 0], // North Africa
  [25, 2, 15, 14, 0], // Central Africa
];

const onLand = (lon: number, lat: number) =>
  LAND.some(([cx, cy, rx, ry, rot]) => {
    const a = (rot * Math.PI) / 180;
    const dx = lon - cx;
    const dy = lat - cy;
    const u = dx * Math.cos(a) + dy * Math.sin(a);
    const v = -dx * Math.sin(a) + dy * Math.cos(a);
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  });

const DOTS: [number, number][] = [];
for (let lat = 72; lat >= -12; lat -= 1.8) for (let lon = -10; lon <= 145; lon += 1.8) if (onLand(lon, lat)) DOTS.push(proj(lon, lat));

/** Dot-matrix map; `reveal` sweeps dots in from the left. */
export const DotMap: React.FC<{g: number; reveal?: number; dim?: number}> = ({g, reveal = 1, dim = 1}) => (
  <g opacity={dim}>
    {DOTS.map(([x, y], i) => {
      const on = Math.max(0, Math.min(1, (reveal * 1400 - x + 200) / 200));
      if (on <= 0) return null;
      const tw = 0.55 + 0.25 * Math.sin(g / 14 + i * 1.7);
      return <circle key={i} cx={x} cy={y} r={4.2} fill={tone(0.32)} opacity={on * tw} />;
    })}
  </g>
);

/** Arc between two map points, drawn to fraction p (dashed = "supposedly"). */
export const Route: React.FC<{a: [number, number]; b: [number, number]; p: number; lift?: number; side?: number; dashed?: boolean; w?: number; g?: number}> = ({a, b, p, lift = 120, side = 0, dashed, w = 5, g = 0}) => {
  if (p <= 0) return null;
  const mx = (a[0] + b[0]) / 2 + side;
  const my = (a[1] + b[1]) / 2 - lift;
  const N = 40;
  const pts: string[] = [];
  for (let i = 0; i <= N * p; i++) {
    const t = i / N;
    pts.push(`${(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * mx + t * t * b[0]},${(1 - t) ** 2 * a[1] + 2 * (1 - t) * t * my + t * t * b[1]}`);
  }
  return <polyline points={pts.join(' ')} fill="none" stroke={ACCENT} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? '4 16' : undefined} strokeDashoffset={dashed ? -g * 1.5 : 0} />;
};
/** Point on the same arc at t. */
export const arcAt = (a: [number, number], b: [number, number], t: number, lift = 120, side = 0): [number, number] => {
  const mx = (a[0] + b[0]) / 2 + side;
  const my = (a[1] + b[1]) / 2 - lift;
  return [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * mx + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * my + t * t * b[1]];
};

/** Small city dot with a label chip. */
export const City: React.FC<{x: number; y: number; label: string; on: number; g: number; side?: 1 | -1; dy?: number; size?: number}> = ({x, y, label, on, g, side = 1, dy = 0, size = 30}) => {
  if (on <= 0) return null;
  const w = label.length * size * 0.68 + 36;
  const lx = side === 1 ? 22 : -22 - w;
  return (
    <g opacity={on}>
      <circle cx={x} cy={y} r={10 + 26 * ((g / 24) % 1)} fill="none" stroke={ACCENT} strokeWidth={3} opacity={1 - ((g / 24) % 1)} />
      <circle cx={x} cy={y} r={10} fill={ACCENT} />
      <g transform={`translate(${x + lx},${y + dy - size * 0.9})`}>
        <rect width={w} height={size * 1.6} rx={8} fill={BG} opacity={0.9} />
        <text x={w / 2} y={size * 1.12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} letterSpacing="0.08em" fill={INK}>
          {label}
        </text>
      </g>
    </g>
  );
};

// ── buildings ─────────────────────────────────────────────────

/** Modern glass office tower. Origin = bottom centre. `off` 0..1 switches the lights off floor by floor from the top. */
export const GlassTower: React.FC<{x: number; y: number; s?: number; g: number; w?: number; h?: number; label?: string; off?: number; glow?: number}> = ({
  x,
  y,
  s = 1,
  g,
  w = 380,
  h = 1100,
  label,
  off = 0,
  glow = 1,
}) => {
  const floors = Math.floor((h - 80) / 46);
  const cols = 6;
  const cw = (w - 40) / cols;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={w * 0.9} ry={40} fill="#000" opacity={0.6} filter="url(#blur10)" />
      <rect x={-w / 2} y={-h} width={w} height={h} fill={tone(0.1)} />
      <rect x={-w / 2} y={-h} width={w * 0.18} height={h} fill={tone(0.16)} />
      <rect x={w / 2 - 6} y={-h} width={6} height={h} fill={ACCENT} opacity={0.7 * glow} />
      {Array.from({length: floors}).map((_, r) => {
        const dark = r / floors < off;
        return Array.from({length: cols}).map((__, c) => {
          const n = noise1(`tw${r}-${c}`, g / 90);
          const lit = !dark && n > -0.2;
          return (
            <rect
              key={`${r}-${c}`}
              x={-w / 2 + 20 + c * cw + 4}
              y={-h + 70 + r * 46}
              width={cw - 8}
              height={32}
              fill={lit ? ACCENT : tone(0.05)}
              opacity={lit ? (0.25 + 0.35 * Math.max(0, n)) * glow : 1}
            />
          );
        });
      })}
      {/* diagonal glass reflection */}
      <path d={`M${-w / 2},${-h * 0.62} L${w / 2},${-h * 0.92} L${w / 2},${-h * 0.8} L${-w / 2},${-h * 0.5} Z`} fill={INK} opacity={0.05} />
      <rect x={-w / 2 - 14} y={-h - 18} width={w + 28} height={24} fill={tone(0.2)} />
      {label && (
        <g transform={`translate(0,${-h + 36})`}>
          <text textAnchor="middle" y={12} fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.22em" fill={off > 0.02 ? tone(0.35) : INK} filter={off > 0.02 ? undefined : 'url(#goldGlow)'} opacity={0.95}>
            {label}
          </text>
        </g>
      )}
      <rect x={-70} y={-110} width={140} height={110} fill={ACCENT} opacity={0.35 * glow * (1 - off)} />
    </g>
  );
};

// ── objects ───────────────────────────────────────────────────

/** Payment card. Origin = centre. */
export const PayCard: React.FC<{x: number; y: number; s?: number; r?: number; opacity?: number}> = ({x, y, s = 1, r = 0, opacity = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} opacity={opacity}>
    <rect x={-150} y={-90} width={300} height={190} rx={22} fill="#000" opacity={0.5} filter="url(#blur10)" />
    <rect x={-160} y={-100} width={320} height={200} rx={22} fill={tone(0.2)} />
    <rect x={-160} y={-100} width={320} height={200} rx={22} fill="none" stroke={ACCENT} strokeWidth={3} opacity={0.7} />
    <rect x={-120} y={-46} width={64} height={48} rx={8} fill={gold(0.8)} />
    <path d="M-120,-22 L-56,-22 M-88,-46 L-88,2" stroke={gold(0.5)} strokeWidth={3} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-120 + i * 64} y={34} width={50} height={14} rx={7} fill={tone(0.5)} />
    ))}
    <path d="M90,-40 a24,24 0 0 1 0,40 M104,-50 a36,36 0 0 1 0,60" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
  </g>
);

/** Card terminal with an "approved" light. Origin = bottom centre. */
export const Terminal: React.FC<{x: number; y: number; s?: number; ok?: number}> = ({x, y, s = 1, ok = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={130} ry={18} fill="#000" opacity={0.6} />
    <path d="M-100,0 L-86,-330 Q-84,-350 -64,-350 L64,-350 Q84,-350 86,-330 L100,0 Z" fill={tone(0.16)} />
    <path d="M-100,0 L-86,-330 Q-84,-350 -64,-350" fill="none" stroke={ACCENT} strokeWidth={4} opacity={0.7} />
    <rect x={-64} y={-320} width={128} height={96} rx={8} fill={ok > 0 ? gold(0.25 + 0.5 * ok) : tone(0.06)} />
    {ok > 0 && <path d="M-26,-272 L-6,-252 L30,-292" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={ok} />}
    {Array.from({length: 12}).map((_, i) => (
      <rect key={i} x={-58 + (i % 3) * 42} y={-200 + Math.floor(i / 3) * 44} width={32} height={30} rx={6} fill={tone(0.3)} />
    ))}
  </g>
);

/** Exchange board rows: [name, value]; `hi` row glows gold and slides in at p. */
export const Board: React.FC<{x: number; y: number; w: number; rows: [string, string][]; hi: number; p: number; g: number; title?: string}> = ({x, y, w, rows, hi, p, g, title}) => {
  const rh = 96;
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-w / 2 - 30} y={-120} width={w + 60} height={rows.length * rh + 160} rx={18} fill={tone(0.07)} />
      <rect x={-w / 2 - 30} y={-120} width={w + 60} height={rows.length * rh + 160} rx={18} fill="url(#scan)" />
      {title && (
        <text x={-w / 2} y={-52} fontFamily={FONT} fontWeight={800} fontSize={34} letterSpacing="0.24em" fill={ACCENT}>
          {title}
        </text>
      )}
      {rows.map(([n, v], i) => {
        const isHi = i === hi;
        const dx = isHi ? (1 - p) * (w + 200) : 0;
        const o = isHi ? Math.min(1, p * 2) : 0.75;
        return (
          <g key={n} transform={`translate(${dx},${i * rh})`} opacity={o}>
            {isHi && <rect x={-w / 2 - 12} y={-6} width={w + 24} height={rh - 14} rx={10} fill={ACCENT} opacity={0.16 + 0.06 * Math.sin(g / 5)} />}
            {isHi && <rect x={-w / 2 - 12} y={-6} width={w + 24} height={rh - 14} rx={10} fill="none" stroke={ACCENT} strokeWidth={4} />}
            <text x={-w / 2 + 10} y={54} fontFamily={FONT} fontWeight={800} fontSize={44} letterSpacing="0.06em" fill={isHi ? ACCENT : INK}>
              {n}
            </text>
            <text x={w / 2 - 10} y={54} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={40} fill={isHi ? INK : tone(0.55)} style={{fontVariantNumeric: 'tabular-nums'}}>
              {v}
            </text>
            <line x1={-w / 2} y1={rh - 8} x2={w / 2} y2={rh - 8} stroke={tone(0.18)} strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};

/** Generic newspaper front page (no real masthead). */
export const Newspaper: React.FC<{x: number; y: number; s?: number; r?: number; head: string; head2?: string; p?: number}> = ({x, y, s = 1, r = 0, head, head2, p = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-300} y={-380} width={620} height={780} fill="#000" opacity={0.5} filter="url(#blur10)" />
    <rect x={-310} y={-400} width={620} height={800} fill="url(#paper)" />
    <text x={0} y={-322} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={58} letterSpacing="0.06em" fill={tone(0.12)}>
      FINANCIAL PRESS
    </text>
    <line x1={-280} y1={-296} x2={280} y2={-296} stroke={tone(0.25)} strokeWidth={4} />
    <text x={-280} y={-268} fontFamily={FONT} fontWeight={700} fontSize={20} letterSpacing="0.2em" fill={tone(0.35)}>
      LONDON · 2019
    </text>
    <line x1={-280} y1={-254} x2={280} y2={-254} stroke={tone(0.25)} strokeWidth={2} />
    <g opacity={p}>
      <text x={-280} y={-178} fontFamily={FONT} fontWeight={800} fontSize={64} letterSpacing="-0.01em" fill={tone(0.1)}>
        {head}
      </text>
      {head2 && (
        <text x={-280} y={-108} fontFamily={FONT} fontWeight={800} fontSize={64} letterSpacing="-0.01em" fill={gold(0.55)}>
          {head2}
        </text>
      )}
    </g>
    <rect x={-280} y={-60} width={250} height={200} fill={tone(0.55)} />
    <path d="M-280,140 L-200,40 L-140,100 L-90,60 L-30,140 Z" fill={tone(0.4)} />
    {Array.from({length: 9}).map((_, i) => (
      <rect key={i} x={0} y={-56 + i * 26} width={i % 4 === 3 ? 180 : 280} height={12} rx={6} fill={tone(0.5)} />
    ))}
    {Array.from({length: 7}).map((_, i) => (
      <rect key={`b${i}`} x={-280} y={180 + i * 26} width={i % 3 === 2 ? 300 : 560} height={12} rx={6} fill={tone(0.5)} />
    ))}
  </g>
);

/** Rubber stamp that slams in at `at`. */
export const Stamp: React.FC<{g: number; at: number; x: number; y: number; text: string; r?: number; s?: number; w?: number}> = ({g, at, x, y, text, r = -10, s = 1, w}) => {
  if (g < at) return null;
  const k = spring({frame: g - at, fps: 30, config: {damping: 12, stiffness: 260, mass: 0.7}});
  const sc = 1.9 - 0.9 * k;
  const ww = w ?? text.length * 62 + 90;
  return (
    <g transform={`translate(${x},${y}) rotate(${r}) scale(${sc * s})`} opacity={Math.min(1, (g - at + 1) / 3)}>
      <rect x={-ww / 2} y={-78} width={ww} height={156} rx={14} fill={BG} opacity={0.55} />
      <rect x={-ww / 2} y={-78} width={ww} height={156} rx={14} fill="none" stroke={ACCENT} strokeWidth={10} />
      <rect x={-ww / 2 + 14} y={-64} width={ww - 28} height={128} rx={8} fill="none" stroke={ACCENT} strokeWidth={3} />
      <text y={34} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={96} letterSpacing="0.08em" fill={ACCENT}>
        {text}
      </text>
    </g>
  );
};

/** Private jet seen from the side, nose to the right. Origin = centre. */
export const Jet: React.FC<{x: number; y: number; s?: number; r?: number; lights?: number}> = ({x, y, s = 1, r = 0, lights = 1}) => {
  const body = (c: string) => (
    <g>
      <path d="M-300,-10 Q-310,-40 -270,-42 L180,-42 Q300,-40 330,0 Q300,30 180,32 L-250,32 Q-300,30 -300,-10 Z" fill={c} />
      <path d="M-260,-40 L-330,-170 L-280,-170 L-180,-40 Z" fill={c} />
      <path d="M-320,-170 L-230,-176 L-226,-160 L-300,-156 Z" fill={c} />
      <path d="M-40,10 L-160,120 L-110,120 L60,14 Z" fill={c} />
      <rect x={-240} y={-78} width={120} height={46} rx={23} fill={c} />
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
      <g transform="translate(-4,-4)">{body(ACCENT)}</g>
      {body(tone(0.16))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={-90 + i * 46} y={-22} width={26} height={20} rx={8} fill={ACCENT} opacity={0.6 * lights} />
      ))}
      <path d="M232,-30 Q270,-28 292,-8 L236,-8 Z" fill={tone(0.4)} />
      <circle cx={-330} cy={-172} r={7} fill={ACCENT} opacity={lights * (0.4 + 0.6 * Math.abs(Math.sin(x / 40)))} />
    </g>
  );
};

/** Wanted poster with a faceless silhouette. */
export const Wanted: React.FC<{x: number; y: number; s?: number; r?: number; g: number; sub: number}> = ({x, y, s = 1, r = 0, g, sub}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-290} y={-390} width={600} height={800} fill="#000" opacity={0.5} filter="url(#blur10)" />
    <rect x={-300} y={-410} width={600} height={800} fill="url(#paper)" />
    <rect x={-276} y={-386} width={552} height={752} fill="none" stroke={tone(0.3)} strokeWidth={4} />
    <text x={0} y={-290} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={104} letterSpacing="0.14em" fill={tone(0.12)}>
      WANTED
    </text>
    <rect x={-170} y={-250} width={340} height={360} fill={tone(0.65)} />
    <ellipse cx={0} cy={-120} rx={70} ry={86} fill={tone(0.2)} />
    <path d="M-150,110 Q-150,0 -70,-30 L70,-30 Q150,0 150,110 Z" fill={tone(0.2)} />
    <text x={0} y={-90} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={110} fill={ACCENT} opacity={0.75 + 0.25 * Math.sin(g / 6)}>
      ?
    </text>
    <text x={0} y={180} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={54} letterSpacing="0.06em" fill={tone(0.12)}>
      JAN MARSALEK
    </text>
    <text x={0} y={232} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing="0.2em" fill={tone(0.4)}>
      FORMER COO · WIRECARD
    </text>
    <g opacity={sub} transform={`translate(0,${300 + (1 - sub) * 20})`}>
      <rect x={-250} y={-42} width={500} height={78} rx={8} fill={ACCENT} />
      <text y={12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38} letterSpacing="0.14em" fill={BG}>
        MOST WANTED
      </text>
    </g>
  </g>
);

/** Desk calendar with a big day number. */
export const DayCal: React.FC<{x: number; y: number; s?: number; month: string; day: number; flip?: number}> = ({x, y, s = 1, month, day, flip = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-120} y={-140} width={240} height={280} rx={14} fill="#000" opacity={0.5} filter="url(#blur10)" />
    <rect x={-120} y={-140} width={240} height={280} rx={14} fill={tone(0.85)} />
    <rect x={-120} y={-140} width={240} height={74} rx={14} fill={ACCENT} />
    <rect x={-120} y={-86} width={240} height={20} fill={ACCENT} />
    <text y={-88} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.16em" fill={BG}>
      {month}
    </text>
    <g opacity={flip} transform={`translate(0,${(1 - flip) * -20})`}>
      <text y={84} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={140} fill={tone(0.12)} style={{fontVariantNumeric: 'tabular-nums'}}>
        {day}
      </text>
    </g>
  </g>
);

/** Checkbox row on a form. */
export const CheckRow: React.FC<{x: number; y: number; label: string; checked: number; s?: number; hi?: number}> = ({x, y, label, checked, s = 1, hi = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-6} y={-6} width={72} height={72} rx={10} fill={hi > 0 ? acc(0.25 * hi) : 'none'} />
    <rect x={0} y={0} width={60} height={60} rx={8} fill="none" stroke={hi > 0 ? ACCENT : tone(0.3)} strokeWidth={6} />
    {checked > 0 && <path d={`M12,30 L26,44 L${26 + 24 * checked},${44 - 30 * checked}`} fill="none" stroke={tone(0.15)} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
    <text x={92} y={44} fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.06em" fill={tone(0.15)}>
      {label}
    </text>
  </g>
);

/** Spotlight beam from (x0,y0) to a circle at (x1,y1). */
export const Beam: React.FC<{x0: number; y0: number; x1: number; y1: number; r: number; o?: number}> = ({x0, y0, x1, y1, r, o = 1}) => {
  const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2;
  const dx = Math.cos(a) * r;
  const dy = Math.sin(a) * r;
  return (
    <g opacity={o}>
      <path d={`M${x0 - 10},${y0} L${x1 - dx},${y1 - dy} L${x1 + dx},${y1 + dy} L${x0 + 10},${y0} Z`} fill={ACCENT} opacity={0.12} />
      <ellipse cx={x1} cy={y1} rx={r} ry={r * 0.32} fill="url(#pool)" opacity={0.7} />
    </g>
  );
};

/** Ripple helper for slam moments: 0..1 ring. */
export const ring = (g: number, at: number, len = 16) => prog(g, at, at + len);
