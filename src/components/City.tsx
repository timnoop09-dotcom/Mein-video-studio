import React from 'react';
import {random} from 'remotion';
import {C} from '../theme';

type Building = {x: number; w: number; h: number; windows: {x: number; y: number; on: number; red: boolean}[]; antenna: boolean};

const makeBuildings = (seed: string, x0: number, x1: number, minH: number, maxH: number, gap = 6) => {
  const out: Building[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = 70 + random(`${seed}w${i}`) * 140;
    const h = minH + random(`${seed}h${i}`) * (maxH - minH);
    const windows: Building['windows'] = [];
    const cols = Math.floor((w - 16) / 18);
    const rows = Math.floor((h - 30) / 26);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = random(`${seed}win${i}-${r}-${c}`);
        if (v > 0.55) windows.push({x: 10 + c * 18, y: 18 + r * 26, on: v, red: v > 0.965});
      }
    }
    out.push({x, w, h, windows, antenna: random(`${seed}a${i}`) > 0.7});
    x += w + gap;
    i++;
  }
  return out;
};

/** A row of building silhouettes standing on baseY. */
export const Skyline: React.FC<{
  seed: string;
  baseY: number;
  x0?: number;
  x1?: number;
  minH: number;
  maxH: number;
  fill: string;
  windowOpacity?: number;
  /** 0..1 – flicker / power-up of windows */
  t?: number;
  redWash?: number;
  /** 0..1 share of windows switched off (the town going to sleep) */
  off?: number;
}> = ({seed, baseY, x0 = -500, x1 = 1600, minH, maxH, fill, windowOpacity = 0.5, t = 0, redWash = 0, off = 0}) => {
  const bs = React.useMemo(() => makeBuildings(seed, x0, x1, minH, maxH), [seed, x0, x1, minH, maxH]);
  return (
    <g>
      {bs.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${baseY - b.h})`}>
          <rect width={b.w} height={b.h + 4} fill={fill} />
          <rect width={b.w} height={b.h + 4} fill="url(#shadeSide)" opacity={0.6} />
          {b.antenna && <rect x={b.w / 2 - 2} y={-40} width={4} height={40} fill={fill} />}
          {b.antenna && <circle cx={b.w / 2} cy={-42} r={3} fill={C.accent} opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />}
          {b.windows.map((w, j) => {
            const flick = random(`${seed}f${i}-${j}-${Math.floor(t * 2)}`) > 0.985 ? 0.2 : 1;
            if (off > 0 && random(`${seed}off${i}-${j}`) < off) return null;
            return (
              <rect
                key={j}
                x={w.x}
                y={w.y}
                width={9}
                height={13}
                fill={w.red || redWash > random(`${seed}rw${i}-${j}`) ? C.accent : C.light}
                opacity={windowOpacity * (0.35 + w.on * 0.65) * flick}
              />
            );
          })}
        </g>
      ))}
    </g>
  );
};

/** Vertical or horizontal neon sign with glow + flicker. */
export const NeonSign: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  t: number;
  seed: string;
  label?: string;
  vertical?: boolean;
}> = ({x, y, w, h, color, t, seed, label, vertical}) => {
  const flick = random(`${seed}-${Math.floor(t * 12)}`) > 0.93 ? 0.35 : 1;
  return (
    <g opacity={flick}>
      <ellipse cx={x + w / 2} cy={y + h / 2} rx={w * 1.6} ry={h * 1.1} fill={color === C.accent ? 'url(#redGlow)' : 'url(#blueGlow)'} opacity={0.55} />
      <rect x={x} y={y} width={w} height={h} rx={6} fill="#05070C" stroke={color} strokeWidth={4} filter="url(#glowRed)" />
      {label && (
        <text
          x={x + w / 2}
          y={y + h / 2}
          fill={color === C.accent ? C.accent : C.light}
          fontFamily="Inter"
          fontWeight={800}
          fontSize={vertical ? w * 0.55 : h * 0.5}
          textAnchor="middle"
          dominantBaseline="central"
          filter="url(#glowSoft)"
          style={vertical ? {writingMode: 'vertical-rl', letterSpacing: 4} : {letterSpacing: 3}}
        >
          {label}
        </text>
      )}
    </g>
  );
};

/** Sky with soft moon-haze. */
export const Sky: React.FC<{red?: number}> = ({red = 0}) => (
  <g>
    <rect x={-1200} y={-1200} width={3480} height={4400} fill="url(#skyGrad)" />
    <ellipse cx={760} cy={520} rx={520} ry={360} fill="url(#blueGlow)" opacity={0.35} />
    {red > 0 && <ellipse cx={540} cy={1000} rx={1100} ry={700} fill="url(#redGlow)" opacity={red * 0.55} />}
  </g>
);

/** Flat wet street from y=top to bottom with neon reflections and puddles. */
export const WetStreet: React.FC<{top: number; t: number; reflections?: {x: number; color: string; w?: number}[]; curb?: boolean}> = ({
  top,
  t,
  reflections = [],
  curb = true,
}) => (
  <g>
    <rect x={-1200} y={top} width={3480} height={2400} fill="url(#streetGrad)" />
    {curb && <rect x={-1200} y={top} width={3480} height={18} fill={C.dark3} />}
    {curb && <rect x={-1200} y={top + 18} width={3480} height={6} fill={C.light} opacity={0.08} />}
    {reflections.map((r, i) => (
      <rect
        key={i}
        x={r.x - (r.w ?? 40) / 2 + Math.sin(t * 2 + i) * 4}
        y={top + 30}
        width={r.w ?? 40}
        height={520}
        fill={r.color}
        opacity={0.22 + 0.06 * Math.sin(t * 3 + i * 2)}
        filter="url(#blur20)"
      />
    ))}
    {[
      [180, top + 160, 140, 18],
      [760, top + 120, 190, 20],
      [460, top + 330, 260, 30],
      [900, top + 420, 200, 26],
      [80, top + 520, 240, 32],
    ].map(([x, y, rx, ry], i) => (
      <g key={i}>
        <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={C.dark4} opacity={0.35} />
        <ellipse cx={x + Math.sin(t + i) * 10} cy={y} rx={rx * 0.5} ry={ry * 0.35} fill={i % 2 ? C.accent : C.dark5} opacity={0.35} filter="url(#blur8)" />
      </g>
    ))}
  </g>
);

/** Drifting volumetric fog bands. */
export const Fog: React.FC<{t: number; y: number; opacity?: number; tint?: string}> = ({t, y, opacity = 0.35, tint = C.dark4}) => (
  <g opacity={opacity}>
    {[0, 1, 2].map((i) => (
      <ellipse
        key={i}
        cx={((t * (18 + i * 9) + i * 500) % 2200) - 500}
        cy={y + i * 60}
        rx={700}
        ry={110 + i * 30}
        fill={tint}
        filter="url(#blur20)"
        opacity={0.7}
      />
    ))}
  </g>
);

/** Street-level city block used in most wide shots. */
export const CityStreet: React.FC<{t: number; horizon: number; redWash?: number; signs?: boolean}> = ({t, horizon, redWash = 0, signs = true}) => (
  <g>
    <Sky red={redWash} />
    <Skyline seed="far" baseY={horizon} minH={380} maxH={760} fill={C.dark1} windowOpacity={0.25} t={t} redWash={redWash * 0.5} />
    <Fog t={t} y={horizon - 260} opacity={0.3} />
    <Skyline seed="mid" baseY={horizon} minH={200} maxH={480} fill={C.dark2} windowOpacity={0.45} t={t} redWash={redWash * 0.7} />
    {signs && (
      <g>
        <NeonSign x={70} y={horizon - 420} w={64} h={250} color={C.accent} t={t} seed="s1" label="HOTEL" vertical />
        <NeonSign x={820} y={horizon - 330} w={190} h={62} color={C.dark5} t={t} seed="s2" label="OPEN 24" />
        <NeonSign x={600} y={horizon - 210} w={120} h={44} color={C.accent} t={t + 3} seed="s3" label="BAR" />
      </g>
    )}
    <WetStreet
      top={horizon}
      t={t}
      reflections={[
        {x: 102, color: C.accent, w: 60},
        {x: 915, color: C.dark5, w: 160},
        {x: 660, color: C.accent, w: 90},
      ]}
    />
    <Fog t={t + 20} y={horizon + 40} opacity={0.22} />
  </g>
);
