import React from 'react';
import {flicker, noise1} from '../anim';
import {ACCENT, FONT, INK, acc, gold, ink, tone} from '../theme';

// ── money ─────────────────────────────────────────────────────

/** One banded brick of notes in oblique 2.5D (front, top and side faces). Origin = front-bottom-left. */
export const CashBrick: React.FC<{x: number; y: number; w?: number; h?: number; dirty?: number; lit?: number}> = ({x, y, w = 200, h = 54, dirty = 0, lit = 1}) => {
  const dx = w * 0.16;
  const dy = h * 0.95;
  const l = (t: number) => tone(t * (0.55 + 0.45 * lit));
  return (
    <g transform={`translate(${x},${y})`}>
      {/* side */}
      <path d={`M${w},0 L${w + dx},${-dy} L${w + dx},${-dy - h} L${w},${-h} Z`} fill={l(0.38)} />
      {/* front: stacked edges */}
      <rect x={0} y={-h} width={w} height={h} fill={l(0.66)} />
      {[0.25, 0.5, 0.75].map((k) => (
        <line key={k} x1={0} y1={-h * k} x2={w} y2={-h * k} stroke={l(0.5)} strokeWidth={2} />
      ))}
      <rect x={w * 0.41} y={-h} width={w * 0.18} height={h} fill={gold(0.5 + 0.4 * lit)} />
      {/* top: printed note */}
      <path d={`M0,${-h} L${dx},${-h - dy} L${w + dx},${-h - dy} L${w},${-h} Z`} fill={l(0.82)} />
      <path d={`M${w * 0.06 + dx * 0.15},${-h - dy * 0.15} L${dx * 0.85 + w * 0.06},${-h - dy * 0.85} L${w * 0.94 + dx * 0.85},${-h - dy * 0.85} L${w * 0.94 + dx * 0.15},${-h - dy * 0.15} Z`} fill="none" stroke={l(0.55)} strokeWidth={2.5} />
      <ellipse cx={w * 0.25 + dx * 0.5} cy={-h - dy * 0.5} rx={w * 0.08} ry={dy * 0.28} fill="none" stroke={l(0.55)} strokeWidth={2.5} />
      <path d={`M${w * 0.41},${-h} L${w * 0.41 + dx},${-h - dy} L${w * 0.59 + dx},${-h - dy} L${w * 0.59},${-h} Z`} fill={gold(0.6 + 0.4 * lit)} />
      {dirty > 0 && (
        <g opacity={dirty}>
          <ellipse cx={w * 0.7} cy={-h * 0.5} rx={w * 0.18} ry={h * 0.35} fill={tone(0.05)} opacity={0.6} />
          <ellipse cx={w * 0.2 + dx} cy={-h - dy * 0.4} rx={w * 0.14} ry={dy * 0.3} fill={tone(0.05)} opacity={0.5} />
        </g>
      )}
    </g>
  );
};

/** Pyramid of bricks; `drop` (0..1 per brick index) animates them falling into place. */
export const CashStack: React.FC<{x: number; y: number; s?: number; levels?: number[]; drop?: (i: number) => number; dirty?: number; lit?: number}> = ({
  x,
  y,
  s = 1,
  levels = [4, 3, 2],
  drop = () => 1,
  dirty = 0,
  lit = 1,
}) => {
  const w = 200;
  const h = 54;
  const items: {bx: number; by: number; i: number}[] = [];
  let i = 0;
  levels.forEach((n, lv) => {
    for (let k = 0; k < n; k++) {
      items.push({bx: (k - n / 2) * (w + 6) + lv * 0, by: -lv * h, i: i++});
    }
  });
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={20} cy={10} rx={levels[0] * 120} ry={40} fill="#000" opacity={0.6} filter="url(#blur10)" />
      {items.map(({bx, by, i: idx}) => {
        const d = drop(idx);
        if (d <= 0) return null;
        return (
          <g key={idx} transform={`translate(0,${(1 - d) * -260})`} opacity={Math.min(1, d * 3)}>
            <CashBrick x={bx} y={by} w={w} h={h} dirty={dirty} lit={lit} />
          </g>
        );
      })}
    </g>
  );
};

/** Single flat note. */
export const Bill: React.FC<{x: number; y: number; r?: number; s?: number; dirty?: number; glow?: number; opacity?: number}> = ({x, y, r = 0, s = 1, dirty = 0, glow = 0, opacity = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} opacity={opacity}>
    {glow > 0 && <rect x={-130} y={-66} width={260} height={132} rx={14} fill={ACCENT} opacity={0.35 * glow} filter="url(#blur10)" />}
    <rect x={-120} y={-56} width={240} height={112} rx={6} fill={tone(0.8)} />
    <rect x={-108} y={-45} width={216} height={90} rx={4} fill="none" stroke={tone(0.5)} strokeWidth={3} />
    <ellipse cx={0} cy={0} rx={30} ry={36} fill="none" stroke={tone(0.5)} strokeWidth={3} />
    <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={tone(0.45)}>
      $
    </text>
    <circle cx={-80} cy={-24} r={10} fill={gold(0.7)} />
    <circle cx={80} cy={24} r={10} fill={gold(0.7)} />
    {dirty > 0 && (
      <g opacity={dirty}>
        <ellipse cx={-50} cy={10} rx={46} ry={30} fill={tone(0.06)} opacity={0.55} />
        <ellipse cx={60} cy={-20} rx={34} ry={22} fill={tone(0.06)} opacity={0.45} />
        <ellipse cx={20} cy={30} rx={20} ry={14} fill={tone(0.06)} opacity={0.5} />
      </g>
    )}
  </g>
);

// ── room ──────────────────────────────────────────────────────

/** Hanging lamp with a light cone. (x, y) = bulb position; swing in degrees around the ceiling mount. */
export const Lamp: React.FC<{x: number; y: number; g: number; swing?: number; power?: number; cone?: number; spread?: number}> = ({x, y, g, swing = 0, power = 1, cone = 1300, spread = 520}) => {
  const fl = flicker('lamp', g, 0.06) * power;
  return (
    <g transform={`rotate(${swing} ${x} -40)`}>
      <line x1={x} y1={-40} x2={x} y2={y - 60} stroke={tone(0.2)} strokeWidth={5} />
      <path d={`M${x},${y + 10} L${x - spread},${y + cone} L${x + spread},${y + cone} Z`} fill="url(#cone)" opacity={0.85 * fl} />
      <circle cx={x} cy={y} r={160} fill="url(#glow)" opacity={fl} />
      <path d={`M${x - 26},${y - 64} L${x + 26},${y - 64} L${x + 96},${y + 6} L${x - 96},${y + 6} Z`} fill={tone(0.13)} />
      <path d={`M${x - 96},${y + 6} L${x + 96},${y + 6}`} stroke={gold(0.9 * fl)} strokeWidth={5} />
      <ellipse cx={x} cy={y + 8} rx={30} ry={12} fill={INK} opacity={0.95 * fl} />
    </g>
  );
};

/** Dark back wall + floor; `horizon` = y of the wall/floor seam. */
export const Room: React.FC<{horizon?: number}> = ({horizon = 1250}) => (
  <g>
    <rect x={-600} y={-600} width={2280} height={horizon + 600} fill="url(#wall)" />
    {[-200, 260, 720, 1180].map((px) => (
      <rect key={px} x={px} y={-600} width={6} height={horizon + 600} fill={tone(0.05)} />
    ))}
    <rect x={-600} y={horizon} width={2280} height={1400} fill="url(#floor)" />
    <rect x={-600} y={horizon - 4} width={2280} height={8} fill={tone(0.11)} />
  </g>
);

/** Table in oblique view: top surface y = top. */
export const Table: React.FC<{x: number; y: number; w: number; depth?: number; lit?: number}> = ({x, y, w, depth = 170, lit = 1}) => (
  <g>
    <path d={`M${x - w / 2 + 70},${y - depth} L${x + w / 2 - 70},${y - depth} L${x + w / 2},${y} L${x - w / 2},${y} Z`} fill={tone(0.13)} />
    <ellipse cx={x} cy={y - depth * 0.45} rx={w * 0.42} ry={depth * 0.75} fill="url(#pool)" opacity={0.65 * lit} />
    <rect x={x - w / 2} y={y} width={w} height={34} fill={tone(0.07)} />
    <rect x={x - w / 2 + 30} y={y + 34} width={30} height={420} fill={tone(0.05)} />
    <rect x={x + w / 2 - 60} y={y + 34} width={30} height={420} fill={tone(0.05)} />
  </g>
);

/** Floating dust motes in a light cone. */
export const Dust: React.FC<{g: number; cx: number; cy: number; w: number; h: number; n?: number; amt?: number}> = ({g, cx, cy, w, h, n = 28, amt = 1}) => (
  <g opacity={amt}>
    {Array.from({length: n}).map((_, i) => {
      const px = cx + (((i * 97) % 100) / 100 - 0.5) * w + noise1(`dx${i}`, g / 50) * 30;
      const py = cy + (((i * 61) % 100) / 100 - 0.5) * h + noise1(`dy${i}`, g / 60) * 40 - (g * 0.3 * (1 + (i % 3))) % 80;
      const r = 1.5 + (i % 4);
      return <circle key={i} cx={px} cy={py} r={r} fill={INK} opacity={0.15 + 0.35 * (0.5 + 0.5 * Math.sin(g / 9 + i))} />;
    })}
  </g>
);

// ── buildings & objects ───────────────────────────────────────

/** Classical facade (bank / authority). Origin = bottom centre. */
export const Building: React.FC<{x: number; y: number; s?: number; label: string; glow?: number; dome?: boolean}> = ({x, y, s = 1, label, glow = 0.6, dome}) => {
  const cols = [-200, -100, 0, 100, 200];
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={420} ry={40} fill="#000" opacity={0.6} filter="url(#blur10)" />
      {dome && <path d="M-150,-520 Q-150,-700 0,-700 Q150,-700 150,-520 Z" fill={tone(0.16)} />}
      {dome && <path d="M-150,-520 Q-150,-700 0,-700" fill="none" stroke={ACCENT} strokeWidth={4} opacity={0.7} />}
      <path d="M-300,-430 L0,-560 L300,-430 Z" fill={tone(0.2)} />
      <path d="M-300,-430 L0,-560" stroke={ACCENT} strokeWidth={5} opacity={0.8} />
      <rect x={-300} y={-430} width={600} height={60} fill={tone(0.24)} />
      <text x={0} y={-387} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.3em" fill={INK}>
        {label}
      </text>
      <rect x={-290} y={-370} width={580} height={300} fill={tone(0.09)} />
      <rect x={-60} y={-250} width={120} height={180} fill={ACCENT} opacity={0.25 + 0.5 * glow} />
      <rect x={-60} y={-250} width={120} height={180} fill="url(#glow)" opacity={glow} />
      {cols.map((c) => (
        <g key={c}>
          <rect x={c - 26} y={-370} width={52} height={300} fill={tone(0.22)} />
          <rect x={c - 26} y={-370} width={12} height={300} fill={tone(0.32)} />
          <rect x={c - 34} y={-370} width={68} height={16} fill={tone(0.28)} />
        </g>
      ))}
      <rect x={-330} y={-70} width={660} height={24} fill={tone(0.26)} />
      <rect x={-360} y={-46} width={720} height={24} fill={tone(0.2)} />
      <rect x={-390} y={-22} width={780} height={24} fill={tone(0.15)} />
    </g>
  );
};

/** Paper document with title and rows. rows: label strings; `hi` = highlighted row index. */
export const Doc: React.FC<{x: number; y: number; w?: number; h?: number; r?: number; s?: number; title: string; rows?: string[]; hi?: number; hiAmt?: number; fill?: number[]}> = ({
  x,
  y,
  w = 520,
  h = 660,
  r = 0,
  s = 1,
  title,
  rows = [],
  hi = -1,
  hiAmt = 0,
  fill = [],
}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-w / 2 + 14} y={-h / 2 + 22} width={w} height={h} rx={10} fill="#000" opacity={0.55} filter="url(#blur10)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="url(#paper)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={86} rx={10} fill={tone(0.16)} />
    <rect x={-w / 2} y={-h / 2 + 60} width={w} height={26} fill={tone(0.16)} />
    <text x={0} y={-h / 2 + 56} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={w > 420 ? 32 : 26} letterSpacing="0.12em" fill={INK}>
      {title}
    </text>
    {rows.map((row, i) => {
      const ry = -h / 2 + 150 + i * ((h - 190) / Math.max(rows.length, 1));
      const isHi = i === hi;
      return (
        <g key={i}>
          {isHi && <rect x={-w / 2 + 20} y={ry - 44} width={w - 40} height={72} rx={8} fill={ACCENT} opacity={0.28 * hiAmt} />}
          {isHi && <rect x={-w / 2 + 20} y={ry - 44} width={w - 40} height={72} rx={8} fill="none" stroke={ACCENT} strokeWidth={4} opacity={hiAmt} />}
          <text x={-w / 2 + 40} y={ry} fontFamily={FONT} fontWeight={700} fontSize={30} fill={tone(0.18)}>
            {row}
          </text>
          <rect x={w * 0.02} y={ry - 22} width={(w * 0.42) * (fill[i] ?? 1)} height={20} rx={10} fill={isHi ? gold(0.5 + 0.5 * hiAmt) : tone(0.45)} />
        </g>
      );
    })}
  </g>
);

/** Magnifying glass; (x, y) = lens centre. */
export const Magnifier: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 35}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-16} y={84} width={32} height={150} rx={14} fill={tone(0.14)} />
    <rect x={-16} y={84} width={8} height={150} rx={4} fill={ACCENT} opacity={0.6} />
    <circle r={90} fill={ink(0.08)} />
    <circle r={90} fill="none" stroke={tone(0.18)} strokeWidth={22} />
    <circle r={90} fill="none" stroke={ACCENT} strokeWidth={4} opacity={0.85} />
    <path d="M-50,-40 Q-30,-66 4,-70" stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.45} />
  </g>
);

/** Small gold flag on a pole; p = 0..1 raise. Origin = pole foot. */
export const Flag: React.FC<{x: number; y: number; p: number; g: number; s?: number}> = ({x, y, p, g, s = 1}) => {
  if (p <= 0) return null;
  const wave = Math.sin(g / 4) * 10;
  return (
    <g transform={`translate(${x},${y}) scale(${s * p},${s})`}>
      <rect x={-5} y={-240} width={10} height={240} fill={tone(0.5)} />
      <path d={`M5,-236 Q70,${-250 + wave} 130,${-226 - wave} L130,${-150 - wave} Q70,${-174 + wave} 5,-160 Z`} fill={ACCENT} filter="url(#goldGlow)" />
    </g>
  );
};

/** Simple house silhouette. Origin = bottom centre. */
export const House: React.FC<{x: number; y: number; s?: number; lit?: number}> = ({x, y, s = 1, lit = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-230,0 L-230,-220 L0,-380 L230,-220 L230,0 Z" fill={tone(0.15)} />
    <path d="M-260,-200 L0,-400 L260,-200" fill="none" stroke={ACCENT} strokeWidth={8} strokeLinejoin="round" />
    <rect x={120} y={-370} width={46} height={110} fill={tone(0.15)} />
    {[-150, 70].map((wx) => (
      <rect key={wx} x={wx} y={-180} width={80} height={80} fill={ACCENT} opacity={0.35 + 0.5 * lit} />
    ))}
    <rect x={-40} y={-150} width={80} height={150} fill={tone(0.08)} />
  </g>
);

/** Sports car silhouette. Origin = bottom centre. */
export const Car: React.FC<{x: number; y: number; s?: number; g?: number}> = ({x, y, s = 1, g = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={300} ry={20} fill="#000" opacity={0.6} />
    <path d="M-290,-40 Q-290,-90 -230,-100 L-120,-110 Q-60,-170 40,-170 Q120,-168 170,-112 L260,-96 Q300,-88 296,-40 Z" fill={tone(0.16)} />
    <path d="M-100,-112 Q-50,-158 30,-158 Q100,-156 140,-112 Z" fill={tone(0.3)} />
    <path d="M-290,-60 L296,-60" stroke={ACCENT} strokeWidth={4} opacity={0.75} />
    <ellipse cx={270} cy={-74} rx={18} ry={9} fill={INK} opacity={0.9} />
    {[-170, 170].map((wx) => (
      <g key={wx} transform={`translate(${wx},-34) rotate(${g * 6})`}>
        <circle r={46} fill={tone(0.05)} />
        <circle r={24} fill={tone(0.3)} />
        <rect x={-3} y={-24} width={6} height={48} fill={tone(0.12)} />
      </g>
    ))}
  </g>
);

/** Storefront silhouette with awning. Origin = bottom centre. */
export const Shop: React.FC<{x: number; y: number; s?: number; label?: string}> = ({x, y, s = 1, label = 'OPEN'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-220} y={-400} width={440} height={400} fill={tone(0.14)} />
    <rect x={-220} y={-400} width={440} height={70} fill={tone(0.22)} />
    {Array.from({length: 6}).map((_, i) => (
      <path key={i} d={`M${-220 + i * 73.3},-330 L${-220 + (i + 1) * 73.3},-330 L${-220 + (i + 1) * 73.3 - 10},-270 L${-220 + i * 73.3 - 10},-270 Z`} fill={i % 2 ? tone(0.3) : ACCENT} opacity={i % 2 ? 1 : 0.85} />
    ))}
    <rect x={-180} y={-240} width={220} height={180} fill={ACCENT} opacity={0.4} />
    <rect x={80} y={-240} width={100} height={240} fill={tone(0.07)} />
    <text x={-70} y={-140} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} letterSpacing="0.1em" fill={INK}>
      {label}
    </text>
  </g>
);

/** Icon nodes for money-flow diagrams. */
export const NodeIcon: React.FC<{x: number; y: number; kind: 'account' | 'company' | 'person' | 'bank' | 'cash'; s?: number; on?: number; label?: string}> = ({x, y, kind, s = 1, on = 1, label}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle r={78} fill={tone(0.1)} />
    <circle r={78} fill={ACCENT} opacity={0.18 * on} />
    <circle r={78} fill="none" stroke={on > 0.5 ? ACCENT : tone(0.35)} strokeWidth={5} />
    {kind === 'account' && (
      <g>
        <rect x={-42} y={-28} width={84} height={56} rx={8} fill="none" stroke={INK} strokeWidth={6} />
        <rect x={-42} y={-14} width={84} height={10} fill={INK} />
        <rect x={-30} y={10} width={26} height={6} fill={INK} />
      </g>
    )}
    {kind === 'company' && (
      <g fill="none" stroke={INK} strokeWidth={6}>
        <rect x={-34} y={-40} width={44} height={78} />
        <rect x={10} y={-12} width={28} height={50} />
        {[-26, -8, 10].map((wy) => (
          <line key={wy} x1={-24} y1={wy} x2={0} y2={wy} />
        ))}
      </g>
    )}
    {kind === 'person' && (
      <g fill={INK}>
        <circle cy={-16} r={20} />
        <path d="M-38,40 Q-38,6 0,6 Q38,6 38,40 Z" />
      </g>
    )}
    {kind === 'bank' && (
      <g fill={INK}>
        <path d="M-42,-18 L0,-44 L42,-18 Z" />
        {[-30, -10, 10, 30].map((cx) => (
          <rect key={cx} x={cx - 5} y={-14} width={10} height={40} />
        ))}
        <rect x={-46} y={28} width={92} height={10} />
      </g>
    )}
    {kind === 'cash' && (
      <g>
        <rect x={-46} y={-26} width={92} height={52} rx={6} fill="none" stroke={INK} strokeWidth={6} />
        <circle r={12} fill="none" stroke={INK} strokeWidth={5} />
      </g>
    )}
    {label && (
      <text y={124} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing="0.14em" fill={INK} opacity={0.8}>
        {label}
      </text>
    )}
  </g>
);

/** Push pin. */
export const Pin: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle r={14} fill={ACCENT} />
    <circle r={5} cx={-4} cy={-4} fill={INK} opacity={0.7} />
  </g>
);

/** Photo card (portrait silhouette) for the investigation board. */
export const PhotoCard: React.FC<{x: number; y: number; r?: number; s?: number; label?: string; hat?: boolean}> = ({x, y, r = 0, s = 1, label, hat}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-96} y={-116} width={200} height={250} fill="#000" opacity={0.5} filter="url(#blur4)" />
    <rect x={-100} y={-120} width={200} height={250} fill={tone(0.85)} />
    <rect x={-84} y={-104} width={168} height={170} fill={tone(0.25)} />
    <circle cx={0} cy={-38} r={34} fill={tone(0.08)} />
    {hat && <path d="M-56,-62 L56,-62 L36,-72 Q30,-112 0,-110 Q-30,-112 -36,-72 Z" fill={tone(0.08)} />}
    <path d="M-62,66 Q-62,4 0,4 Q62,4 62,66 Z" fill={tone(0.08)} />
    {label && (
      <text x={0} y={108} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing="0.1em" fill={tone(0.15)}>
        {label}
      </text>
    )}
    <Pin x={0} y={-112} />
  </g>
);

export {acc};
