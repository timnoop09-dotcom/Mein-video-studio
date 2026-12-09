import React from 'react';
import {useCurrentFrame} from 'remotion';
import {noise1} from '../anim';
import {ACCENT, BG, COOL, FONT, GREEN, INK, LOOK, RED, acc, gold, rgba, shade, tone} from '../theme';

// Shared art for the Escobar and El Chapo episodes: Americas dot map, plane, portrait, animals,
// prison pieces, tunnel, CCTV, candles, rooftops.

// ── Americas dot map ──────────────────────────────────────────

/** lon/lat → stage px for the Americas (USA top, Colombia bottom), band y≈520..1720. */
export const projAm = (lon: number, lat: number): [number, number] => [(lon + 122) * 15 + 30, 520 + (50 - lat) * 24];

export const AM = {
  medellin: projAm(-75.6, 6.2),
  miami: projAm(-80.2, 25.8),
  bahamas: projAm(-76.8, 24.6),
  newyork: projAm(-74, 40.7),
  culiacan: projAm(-107.4, 24.8),
  altiplano: projAm(-99.8, 19.4),
  losmochis: projAm(-109, 25.8),
  florence: projAm(-105.1, 38.4),
  border: projAm(-106.5, 31.8),
};

const AM_LAND: [number, number, number, number, number][] = [
  [-98, 40, 24, 8.5, 0], // USA
  [-112, 36, 9, 6, 0], // US southwest
  [-84, 33, 6, 4, -20], // US southeast
  [-81.4, 27.6, 1.5, 3.2, 12], // Florida
  [-95, 50, 32, 3, 0], // southern Canada
  [-104, 25, 7, 6, -40], // northern Mexico
  [-98, 19, 6, 3.4, -20], // central Mexico
  [-113.5, 28, 1.4, 5, -38], // Baja
  [-89, 19.5, 2.4, 1.8, 0], // Yucatán
  [-87, 14, 4.5, 2.6, -40], // Central America
  [-81, 9, 2.5, 1, -20], // Panama
  [-79.5, 21.8, 4.2, 0.9, -15], // Cuba
  [-71, 19, 2.6, 0.9, 0], // Hispaniola
  [-77, 18.2, 1, 0.4, 0], // Jamaica
  [-77, 24.8, 0.9, 1.2, 0], // Bahamas
  [-73, 6, 6.5, 6, 0], // Colombia
  [-65, 7, 5, 4, 0], // Venezuela
  [-78, -1, 2.5, 2.5, 0], // Ecuador
  [-62, -2, 9, 6, 0], // Brazil edge
];

const onAm = (lon: number, lat: number) =>
  AM_LAND.some(([cx, cy, rx, ry, rot]) => {
    const a = (rot * Math.PI) / 180;
    const dx = lon - cx;
    const dy = lat - cy;
    const u = dx * Math.cos(a) + dy * Math.sin(a);
    const v = -dx * Math.sin(a) + dy * Math.cos(a);
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  });

const AM_DOTS: [number, number][] = [];
for (let lat = 52; lat >= -6; lat -= 1.25) for (let lon = -124; lon <= -56; lon += 1.25) if (onAm(lon, lat)) AM_DOTS.push(projAm(lon, lat));

/** Dot-matrix map of the Americas; `reveal` sweeps dots in from the top. */
export const AmMap: React.FC<{g: number; reveal?: number; dim?: number; hi?: (x: number, y: number) => number}> = ({g, reveal = 1, dim = 1, hi}) => (
  <g opacity={dim}>
    {AM_DOTS.map(([x, y], i) => {
      const on = Math.max(0, Math.min(1, (reveal * 1600 - y + 700) / 200));
      if (on <= 0) return null;
      const tw = 0.55 + 0.25 * Math.sin(g / 14 + i * 1.7);
      const h = hi ? hi(x, y) : 0;
      return <circle key={i} cx={x} cy={y} r={5.2} fill={h > 0 ? ACCENT : tone(0.32)} opacity={on * (h > 0 ? 0.4 + 0.5 * h : tw)} />;
    })}
  </g>
);

// ── people & faces ────────────────────────────────────────────

/** Bust portrait silhouette (head + shoulders). Origin = bottom centre; ~420 tall at s=1. */
export const Portrait: React.FC<{x: number; y: number; s?: number; hair?: 'curly' | 'cap' | 'short'; mustache?: boolean; rim?: number; head?: number; expr?: 'calm' | 'stern' | 'shock'; look?: number}> = ({
  x,
  y,
  s = 1,
  hair = 'short',
  mustache,
  rim = 1,
  head: head0 = 0,
  expr = 'stern',
  look = 0,
}) => {
  const f = useCurrentFrame();
  const mo = !!LOOK.motion;
  // idle life: breathing (chest scale), head drift, blinks, eyes that glance; brows carry the expression
  const head = head0 + (mo ? 2.5 * noise1(`ph${Math.round(x)}`, f / 30) : 0);
  const breathe = mo ? 1 + 0.012 * Math.sin(f / 16) : 1;
  const ph = (f + Math.round(x)) % 96;
  const blink = ph < 2 ? 0.12 : ph < 4 ? 0.5 : 1;
  const glance = look + (mo ? 5 * noise1(`pg${Math.round(x)}`, f / 45) : 0);
  const brow = expr === 'shock' ? -12 : expr === 'calm' ? -2 : 9;
  const browY = expr === 'shock' ? -344 : -334;
  const eyes = mo && (
    <g>
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * 34},-306)`}>
          <ellipse rx={15} ry={(expr === 'shock' ? 11 : 8) * blink} fill={tone(0.75)} opacity={0.85} />
          {blink > 0.4 && <circle cx={glance} cy={0} r={5.5} fill={tone(0.04)} />}
          <path d={`M-20,${browY + 306 - sd * 0} L20,${browY + 306}`} transform={`rotate(${sd * -brow} 0 ${browY + 306})`} stroke={tone(0.02)} strokeWidth={9} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
  const fig = (c: string, detail: boolean) => (
    <g>
      <path d="M-200,0 Q-200,-150 -90,-180 L90,-180 Q200,-150 200,0 Z" fill={c} />
      <rect x={-34} y={-220} width={68} height={60} fill={c} />
      <g transform={`rotate(${head} 0 -220)`}>
        <ellipse cx={0} cy={-300} rx={86} ry={104} fill={c} />
        {hair === 'curly' &&
          [-70, -40, -10, 20, 50, 76].map((hx, i) => <circle key={i} cx={hx} cy={-386 + Math.abs(hx) * 0.35} r={30} fill={c} />)}
        {hair === 'cap' && (
          <g>
            <path d="M-92,-330 Q-90,-412 0,-414 Q90,-412 92,-330 Z" fill={c} />
            <path d="M-96,-330 L140,-322 Q120,-306 -90,-312 Z" fill={c} />
            {detail && <rect x={-40} y={-392} width={80} height={30} rx={6} fill={ACCENT} opacity={0.35} />}
          </g>
        )}
        {hair === 'short' && <path d="M-86,-320 Q-88,-404 0,-406 Q88,-404 86,-320 Q60,-370 0,-372 Q-60,-370 -86,-320 Z" fill={c} />}
        {mustache && detail && <path d="M-46,-262 Q0,-284 46,-262 Q30,-248 0,-256 Q-30,-248 -46,-262 Z" fill={tone(0.03)} />}
        {detail && eyes}
      </g>
      {detail && <path d="M-40,-180 L0,-110 L40,-180 Z" fill={tone(0.2)} />}
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${s * breathe},${s})`}>
      {rim > 0 && (
        <g transform="translate(-7,-5)" opacity={rim}>
          {fig(ACCENT, false)}
        </g>
      )}
      {fig(tone(0.1), true)}
    </g>
  );
};

// ── vehicles & animals ────────────────────────────────────────

/** Small propeller plane seen from the side, nose right. Origin = centre. */
export const PropPlane: React.FC<{x: number; y: number; s?: number; r?: number; g?: number}> = ({x, y, s = 1, r = 0, g = 0}) => {
  const body = (c: string) => (
    <g>
      <path d="M-200,-8 Q-210,-30 -180,-30 L140,-30 Q210,-26 220,0 Q210,22 140,24 L-170,20 Q-205,16 -200,-8 Z" fill={c} />
      <path d="M-170,-28 L-220,-120 L-180,-120 L-120,-28 Z" fill={c} />
      <path d="M-20,-4 L-80,60 L-40,60 L60,-2 Z" fill={c} />
      <rect x={40} y={-60} width={70} height={34} rx={14} fill={c} />
    </g>
  );
  const prop = Math.abs(Math.sin(g * 1.7));
  return (
    <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
      <g transform="translate(-4,-4)">{body(ACCENT)}</g>
      {body(tone(0.18))}
      <rect x={60} y={-52} width={40} height={20} rx={8} fill={ACCENT} opacity={0.5} />
      <ellipse cx={226} cy={0} rx={6} ry={60 * prop + 6} fill={INK} opacity={0.35} />
    </g>
  );
};

/** Hippo in side view, facing right. Origin = feet centre. */
export const Hippo: React.FC<{x: number; y: number; s?: number; g: number; flip?: boolean}> = ({x, y, s = 1, g, flip}) => {
  const step = Math.sin(g / 5) * 8;
  const body = (c: string) => (
    <g>
      <ellipse cx={0} cy={-110} rx={170} ry={92} fill={c} />
      <ellipse cx={160} cy={-130} rx={78} ry={60} fill={c} />
      <ellipse cx={214} cy={-112} rx={56} ry={44} fill={c} />
      <circle cx={150} cy={-186} r={16} fill={c} />
      <circle cx={186} cy={-180} r={13} fill={c} />
      {[-110, -50, 50, 110].map((lx, i) => (
        <rect key={lx} x={lx - 26} y={-50 + (i % 2 ? step : -step) * 0.3} width={52} height={54} rx={14} fill={c} />
      ))}
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={6} rx={200} ry={20} fill="#000" opacity={0.5} />
      <g transform="translate(-4,-4)">{body(ACCENT)}</g>
      {body(LOOK.depth ? '#5E4F7E' : tone(0.17))}
      <circle cx={170} cy={-150} r={6} fill={ACCENT} />
    </g>
  );
};

/** Rat, facing right. Origin = belly. */
export const Rat: React.FC<{x: number; y: number; s?: number; g: number; flip?: boolean}> = ({x, y, s = 1, g, flip}) => {
  const tail = Math.sin(g / 3) * 14;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <path d={`M-60,-10 Q-120,${-10 + tail} -170,${20 - tail}`} fill="none" stroke={tone(0.3)} strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={-3} cy={-29} rx={68} ry={36} fill={ACCENT} />
      <ellipse cx={0} cy={-26} rx={66} ry={34} fill={tone(0.34)} />
      <path d="M40,-46 Q100,-40 108,-20 Q90,-8 40,-8 Z" fill={tone(0.34)} />
      <circle cx={46} cy={-56} r={14} fill={tone(0.45)} />
      <circle cx={84} cy={-30} r={4} fill={ACCENT} />
      <path d="M-66,-26 Q-60,-62 0,-62 Q50,-62 60,-40" fill="none" stroke={ACCENT} strokeWidth={4} opacity={0.8} />
    </g>
  );
};

// ── objects ───────────────────────────────────────────────────

/** Cash bundle with a gold rubber band; `band` 0..1 snaps it on. Origin = centre. */
export const Bundle: React.FC<{x: number; y: number; s?: number; r?: number; band?: number}> = ({x, y, s = 1, r = 0, band = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-104} y={-38} width={220} height={86} rx={8} fill="#000" opacity={0.45} filter="url(#blur4)" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-110 + i * 1.5} y={-40 + i * 9} width={220} height={22} rx={4} fill={LOOK.depth ? shade(GREEN, 0.55 + i * 0.08) : tone(0.62 + i * 0.06)} />
    ))}
    <rect x={-96} y={-34} width={192} height={70} rx={4} fill="none" stroke={LOOK.depth ? shade(GREEN, 0.35) : tone(0.48)} strokeWidth={2} />
    <ellipse cx={0} cy={0} rx={22} ry={26} fill="none" stroke={LOOK.depth ? shade(GREEN, 0.35) : tone(0.48)} strokeWidth={3} />
    {band > 0 && <rect x={-14 - (1 - band) * 40} y={-46} width={28 + (1 - band) * 80} height={94} rx={6} fill={ACCENT} opacity={Math.min(1, band * 2)} />}
  </g>
);

/** Round donut chart filled to p (0..1). */
export const Donut: React.FC<{x: number; y: number; r: number; p: number; w?: number}> = ({x, y, r, p, w = 70}) => {
  const a = p * Math.PI * 2;
  const ex = x + r * Math.sin(a);
  const ey = y - r * Math.cos(a);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={tone(0.16)} strokeWidth={w} />
      {p > 0.001 && <path d={`M${x},${y - r} A${r},${r} 0 ${p > 0.5 ? 1 : 0} 1 ${ex},${ey}`} fill="none" stroke={ACCENT} strokeWidth={w} filter="url(#goldGlow)" />}
    </g>
  );
};

/** Bullet cartridge, upright. Origin = base centre. */
export const Bullet: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-34} y={-150} width={68} height={150} rx={6} fill={gold(0.75)} />
    <rect x={-34} y={-150} width={16} height={150} fill={gold(1)} opacity={0.6} />
    <path d="M-30,-150 Q-30,-250 0,-270 Q30,-250 30,-150 Z" fill={tone(0.45)} />
    <rect x={-38} y={-12} width={76} height={12} rx={3} fill={gold(0.55)} />
  </g>
);

/** Envelope; `open` shows bills peeking out. Origin = centre. */
export const Envelope: React.FC<{x: number; y: number; s?: number; r?: number; open?: number}> = ({x, y, s = 1, r = 0, open = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-150} y={-90} width={300} height={190} rx={10} fill="#000" opacity={0.5} filter="url(#blur10)" />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={-120 + i * 8} y={-90 - 60 * open + i * 10} width={230} height={90} rx={4} fill={tone(0.7 - i * 0.05)} stroke={tone(0.5)} strokeWidth={2} />
    ))}
    <rect x={-150} y={-90} width={300} height={190} rx={10} fill={tone(0.8)} />
    <path d="M-150,-90 L0,20 L150,-90" fill="none" stroke={tone(0.6)} strokeWidth={4} />
    <circle cx={0} cy={18} r={14} fill={ACCENT} />
  </g>
);

/** Candle with a flickering flame. Origin = base. */
export const Candle: React.FC<{x: number; y: number; s?: number; g: number; seed?: number; lit?: number}> = ({x, y, s = 1, g, seed = 0, lit = 1}) => {
  const f = 1 + noise1(`c${seed}`, g / 3) * 0.2;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={-150} rx={70} ry={80} fill="url(#glow)" opacity={0.7 * lit} />
      <rect x={-22} y={-110} width={44} height={110} rx={6} fill={tone(0.78)} />
      <rect x={-22} y={-110} width={10} height={110} fill={INK} opacity={0.3} />
      {lit > 0 && <path d={`M0,${-112 - 46 * f} Q16,-130 0,-112 Q-16,-130 0,${-112 - 46 * f} Z`} fill={ACCENT} opacity={lit} />}
    </g>
  );
};

/** Prison bars panel. */
export const BarsPanel: React.FC<{x: number; y: number; w: number; h: number; n?: number; o?: number}> = ({x, y, w, h, n = 7, o = 1}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const bx = x + (i / (n - 1)) * w;
      return (
        <g key={i}>
          <rect x={bx - 14} y={y} width={28} height={h} fill={tone(0.24)} />
          <rect x={bx - 14} y={y} width={7} height={h} fill={ACCENT} opacity={0.5} />
        </g>
      );
    })}
    <rect x={x - 30} y={y + h * 0.15} width={w + 60} height={24} fill={tone(0.26)} />
    <rect x={x - 30} y={y + h * 0.8} width={w + 60} height={24} fill={tone(0.26)} />
  </g>
);

/** Low concrete prison block with watchtower. Origin = bottom centre. */
export const PrisonBlock: React.FC<{x: number; y: number; s?: number; g: number; label?: string; search?: number}> = ({x, y, s = 1, g, label, search = 1}) => {
  const sw = Math.sin(g / 22) * 30;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={560} ry={40} fill="#000" opacity={0.6} filter="url(#blur10)" />
      <rect x={-460} y={-250} width={920} height={250} fill={tone(0.12)} />
      <rect x={-460} y={-262} width={920} height={16} fill={tone(0.2)} />
      {Array.from({length: 9}).map((_, i) => (
        <rect key={i} x={-410 + i * 100} y={-200} width={36} height={60} fill={noise1(`pw${i}`, g / 80) > 0 ? acc(0.45) : tone(0.05)} />
      ))}
      {/* wall + razor wire */}
      <rect x={-540} y={-120} width={1080} height={120} fill={tone(0.16)} />
      {Array.from({length: 27}).map((_, i) => (
        <circle key={i} cx={-540 + i * 41} cy={-132} r={18} fill="none" stroke={tone(0.35)} strokeWidth={3} />
      ))}
      {/* tower */}
      <rect x={380} y={-560} width={40} height={440} fill={tone(0.16)} />
      <rect x={330} y={-640} width={140} height={90} fill={tone(0.2)} />
      <path d={`M400,-600 L${400 - 380 + sw * 6},0 L${400 - 180 + sw * 6},0 Z`} fill={ACCENT} opacity={0.1 * search} />
      <circle cx={400} cy={-600} r={14} fill={ACCENT} opacity={search} />
      {label && (
        <text x={0} y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.22em" fill={INK} opacity={0.85}>
          {label}
        </text>
      )}
    </g>
  );
};

/** CCTV camera on a wall bracket, looking left/down; `rec` blinks. Origin = mount. */
export const CCTV: React.FC<{x: number; y: number; s?: number; r?: number; g: number; flip?: boolean}> = ({x, y, s = 1, r = 20, g, flip}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <rect x={-10} y={-10} width={20} height={70} fill={tone(0.3)} />
    <g transform={`translate(0,60) rotate(${r})`}>
      <rect x={-150} y={-36} width={170} height={72} rx={12} fill={tone(0.26)} />
      <rect x={-170} y={-28} width={30} height={56} rx={8} fill={tone(0.12)} />
      <circle cx={-160} cy={0} r={14} fill={tone(0.05)} />
      <circle cx={-10} cy={-16} r={7} fill={RED} opacity={Math.sin(g / 4) > 0 ? 1 : 0.2} />
    </g>
  </g>
);

/** CCTV monitor frame with REC label and timestamp; children drawn inside (local coords 0..w, 0..h). */
export const Monitor: React.FC<{x: number; y: number; w: number; h: number; g: number; stamp: string; children?: React.ReactNode; noise?: number}> = ({x, y, w, h, g, stamp, children, noise = 0}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-24} y={-24} width={w + 48} height={h + 48} rx={18} fill={tone(0.14)} />
    <svg x={0} y={0} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <rect width={w} height={h} fill={LOOK.depth ? shade(COOL, 0.09) : tone(0.06)} />
      {children}
      <rect width={w} height={h} fill="url(#scan)" />
      {noise > 0 &&
        Array.from({length: 40}).map((_, i) => (
          <rect key={i} x={((i * 97 + g * 53) % w)} y={((i * 61 + g * 37) % h)} width={30 + (i % 4) * 20} height={3} fill={INK} opacity={0.25 * noise} />
        ))}
    </svg>
    <circle cx={34} cy={34} r={10} fill={RED} opacity={Math.sin(g / 5) > 0 ? 1 : 0.3} />
    <text x={54} y={44} fontFamily={FONT} fontWeight={800} fontSize={28} letterSpacing="0.12em" fill={INK}>
      REC
    </text>
    <rect x={w - 20 - stamp.length * 17.5} y={h - 56} width={stamp.length * 17.5 + 12} height={44} rx={6} fill={BG} opacity={0.72} />
    <text x={w - 20} y={h - 22} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing="0.06em" fill={INK} opacity={0.85} style={{fontVariantNumeric: 'tabular-nums'}}>
      {stamp}
    </text>
  </g>
);

/** Earth cross-section: surface at y0, darker earth below. */
export const Earth: React.FC<{y0: number}> = ({y0}) => (
  <g>
    <rect x={-800} y={y0} width={2680} height={2400} fill={tone(0.07)} />
    {Array.from({length: 60}).map((_, i) => (
      <ellipse key={i} cx={-300 + ((i * 173) % 1700)} cy={y0 + 60 + ((i * 89) % 1200)} rx={14 + (i % 4) * 8} ry={8 + (i % 3) * 4} fill={tone(0.1)} />
    ))}
    <rect x={-800} y={y0 - 6} width={2680} height={10} fill={tone(0.18)} />
  </g>
);

/** Small motorcycle on a rail cart (side view, facing right). Origin = rail contact centre. */
export const RailBike: React.FC<{x: number; y: number; s?: number; g: number}> = ({x, y, s = 1, g}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-150} y={-46} width={300} height={22} rx={6} fill={tone(0.22)} />
    {[-110, 110].map((wx) => (
      <g key={wx}>
        <circle cx={wx} cy={-20} r={22} fill={tone(0.12)} stroke={ACCENT} strokeWidth={3} />
        <line x1={wx} y1={-20} x2={wx + 18 * Math.cos(g / 2)} y2={-20 + 18 * Math.sin(g / 2)} stroke={tone(0.4)} strokeWidth={3} />
      </g>
    ))}
    <circle cx={-70} cy={-96} r={40} fill={tone(0.16)} stroke={tone(0.3)} strokeWidth={4} />
    <circle cx={80} cy={-96} r={40} fill={tone(0.16)} stroke={tone(0.3)} strokeWidth={4} />
    <path d="M-70,-96 L-10,-150 L60,-150 L80,-96 M60,-150 L90,-190" fill="none" stroke={tone(0.3)} strokeWidth={12} strokeLinecap="round" />
    <rect x={-30} y={-176} width={80} height={24} rx={10} fill={tone(0.24)} />
    <circle cx={98} cy={-188} r={8} fill={ACCENT} />
  </g>
);

/** Row of flat rooftops. */
export const Rooftops: React.FC<{g: number; base: number; seed?: string}> = ({g, base, seed = 'r'}) => (
  <g>
    {Array.from({length: 8}).map((_, i) => {
      const h = 260 + ((i * 131) % 5) * 70;
      const x = -120 + i * 170;
      return (
        <g key={i}>
          <rect x={x} y={base - h} width={176} height={h + 400} fill={tone(0.1 + (i % 2) * 0.03)} />
          <path d={`M${x - 6},${base - h} L${x + 88},${base - h - 50} L${x + 182},${base - h} Z`} fill={tone(0.16)} />
          <path d={`M${x - 6},${base - h} L${x + 88},${base - h - 50}`} stroke={ACCENT} strokeWidth={3} opacity={0.5} />
          <rect x={x + 40} y={base - h + 60} width={36} height={50} fill={noise1(`${seed}${i}`, g / 90) > 0.1 ? acc(0.4) : tone(0.05)} />
          <rect x={x + 100} y={base - h + 60} width={36} height={50} fill={noise1(`${seed}${i}b`, g / 90) > 0.1 ? (LOOK.depth && i % 2 ? rgba(COOL, 0.45) : acc(0.4)) : tone(0.05)} />
        </g>
      );
    })}
  </g>
);

/** Concentric signal waves around a point (0..1 phase). */
export const Waves: React.FC<{x: number; y: number; g: number; r?: number; o?: number}> = ({x, y, g, r = 120, o = 1}) => (
  <g opacity={o}>
    {[0, 1, 2].map((i) => {
      const t = ((g / 30 + i / 3) % 1);
      return <circle key={i} cx={x} cy={y} r={20 + r * t} fill="none" stroke={LOOK.depth ? COOL : ACCENT} strokeWidth={4} opacity={1 - t} />;
    })}
  </g>
);

export const Label: React.FC<{x: number; y: number; text: string; size?: number; fill?: string; o?: number}> = ({x, y, text, size = 30, fill = INK, o = 1}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} letterSpacing="0.14em" fill={fill} opacity={o}>
    {text}
  </text>
);

export {BG};
