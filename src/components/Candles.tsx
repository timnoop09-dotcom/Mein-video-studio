import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, fg, moon, red } from "../theme";
import { flicker } from "../lib/anim";
import { Flame } from "./characters/TallowMan";
import { MonsterIcon } from "./MonsterIcons";
import { Wanderer } from "./characters/Wanderer";

/** Episode 10 (Tallow Man) set pieces: candle shop, face candles, shelves, counter, clock, cage wheel. */

/** A candle carved as a human face. face "closed" (sleeping) | "you" (your features). Origin = base centre. Height ≈ 220. */
export const FaceCandle: React.FC<{ x: number; y: number; scale?: number; lit?: number; face?: "closed" | "you"; tone?: number; seed?: number; smoke?: number }> = ({
  x, y, scale = 1, lit = 0, face = "closed", tone = 0.5, seed = 0, smoke = 0,
}) => {
  const f = useCurrentFrame();
  const wax = `rgba(${Math.round(220 + 20 * tone)},${Math.round(200 + 10 * tone)},${Math.round(150 + 30 * tone)},1)`;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={0} rx={70} ry={14} fill={bg(0.4)} />
      <path d="M -54 0 L -54 -150 C -54 -210 54 -210 54 -150 L 54 0 Z" fill={wax} filter="url(#rim)" />
      <path d="M -54 -150 C -54 -120 -46 -110 -44 -80 M 40 -170 C 50 -140 46 -120 48 -100" stroke={fg(0.4)} strokeWidth={6} fill="none" strokeLinecap="round" />
      {face === "closed" ? (
        <g>
          <path d="M -30 -120 Q -18 -112 -6 -120 M 6 -120 Q 18 -112 30 -120" stroke={bg(0.55)} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M 0 -112 L -4 -90 L 4 -88" stroke={bg(0.35)} strokeWidth={3} fill="none" />
          <path d="M -14 -66 Q 0 -60 14 -66" stroke={bg(0.5)} strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          {/* your hood rim, eyes open, brows */}
          <path d="M -54 -150 C -50 -200 50 -200 54 -150 L 54 -120 C 40 -170 -40 -170 -54 -120 Z" fill={bg(0.4)} />
          <path d="M -32 -122 Q -18 -132 -4 -122 Q -18 -114 -32 -122 Z M 4 -122 Q 18 -132 32 -122 Q 18 -114 4 -122 Z" fill={fg(0.9)} />
          <circle cx={-18} cy={-122} r={4} fill={C.bg} />
          <circle cx={18} cy={-122} r={4} fill={C.bg} />
          <path d="M -34 -138 Q -20 -146 -6 -138 M 6 -138 Q 20 -146 34 -138" stroke={bg(0.6)} strokeWidth={4} fill="none" />
          <path d="M 0 -114 L -6 -90 L 4 -88" stroke={bg(0.5)} strokeWidth={3} fill="none" />
          <path d="M -12 -66 L 12 -66" stroke={bg(0.6)} strokeWidth={4} strokeLinecap="round" />
        </g>
      )}
      <path d="M 0 -196 L 0 -216" stroke="#16120E" strokeWidth={5} />
      <Flame x={0} y={-216} scale={0.8} lit={lit} seed={seed} />
      {smoke > 0 &&
        [0, 1, 2].map((i) => {
          const ph = (f * 0.02 + i / 3) % 1;
          return <path key={i} d={`M ${Math.sin(ph * 6 + i) * 10} ${-220 - ph * 160} q 12 -20 0 -40`} stroke={fg(0.35 * smoke * (1 - ph))} strokeWidth={4} fill="none" />;
        })}
    </g>
  );
};

/** Wooden shelves filled with face candles. rows from y0 downward, row gap 300. you = [row, col] of your candle. */
export const CandleShelves: React.FC<{ x0?: number; x1?: number; y0?: number; rows?: number; lit?: number; you?: [number, number]; youLit?: number; youSmoke?: number; spacing?: number }> = ({
  x0 = -600, x1 = 1700, y0 = 700, rows = 4, lit = 0, you, youLit = 0, youSmoke = 0, spacing = 150,
}) => {
  const cols = Math.floor((x1 - x0) / spacing);
  return (
    <g>
      <rect x={x0} y={y0 - 320} width={x1 - x0} height={rows * 300 + 60} fill="#1E1610" />
      {Array.from({ length: rows }).map((_, r) => (
        <g key={r}>
          {Array.from({ length: cols }).map((__, c) => {
            const isYou = you && you[0] === r && you[1] === c;
            const cx = x0 + spacing / 2 + c * spacing;
            return (
              <FaceCandle
                key={c}
                x={cx}
                y={y0 + r * 300}
                scale={0.62 + random(`fc${r}-${c}`) * 0.12}
                tone={random(`ft${r}-${c}`)}
                face={isYou ? "you" : "closed"}
                lit={isYou ? youLit : random(`fl${r}-${c}`) < lit ? 1 : 0}
                seed={r * 10 + c}
                smoke={isYou ? youSmoke : 0}
              />
            );
          })}
          <rect x={x0} y={y0 + r * 300} width={x1 - x0} height={22} fill="#3A2A1C" filter="url(#rim)" />
        </g>
      ))}
    </g>
  );
};

/** Crooked candle-shop front on a cobbled street. Origin = bottom centre of the shop. */
export const ShopFront: React.FC<{ x: number; y: number; scale?: number; glow?: number }> = ({ x, y, scale = 1, glow = 1 }) => {
  const f = useCurrentFrame();
  const fl = flicker(f, 4);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={-300} rx={520 * fl} ry={380 * fl} fill="url(#halo)" opacity={0.7 * glow} />
      <g filter="url(#rim)">
        <path d="M -300 0 L -310 -760 L 0 -900 L 320 -770 L 300 0 Z" fill="#2A2018" />
      </g>
      <rect x={-250} y={-520} width={500} height={300} fill={amber(0.35 + 0.4 * glow * fl)} stroke="#4A3826" strokeWidth={16} />
      {Array.from({ length: 18 }).map((_, i) => (
        <g key={i} transform={`translate(${-220 + (i % 9) * 55} ${-380 + Math.floor(i / 9) * 130})`}>
          <rect x={-10} y={-50} width={20} height={50} fill={fg(0.8)} />
          <path d="M 0 -50 C -6 -60 -4 -72 0 -80 C 4 -72 6 -60 0 -50 Z" fill={amber(0.95)} />
        </g>
      ))}
      <path d="M 0 -520 L 0 -220 M -250 -370 L 250 -370" stroke="#4A3826" strokeWidth={10} />
      <rect x={-80} y={-200} width={160} height={200} fill="#140E0A" stroke="#4A3826" strokeWidth={10} />
      <rect x={-220} y={-640} width={440} height={80} fill="#4A3826" />
      <text x={0} y={-588} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} letterSpacing={6} fill={amber(0.9)}>
        WICK &amp; SONS
      </text>
    </g>
  );
};

/** Shop counter (front face) spanning x0..x1 with top at y. */
export const Counter: React.FC<{ x0?: number; x1?: number; y: number }> = ({ x0 = -600, x1 = 1700, y }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={40} fill="#4A3424" filter="url(#rim)" />
    <rect x={x0} y={y + 40} width={x1 - x0} height={900} fill="#2A1C12" />
    {Array.from({ length: Math.floor((x1 - x0) / 240) }).map((_, i) => (
      <rect key={i} x={x0 + 30 + i * 240} y={y + 80} width={180} height={300} fill="none" stroke={fg(0.06)} strokeWidth={5} />
    ))}
  </g>
);

/** Round wall clock. h, m = hands. */
export const WallClock: React.FC<{ x: number; y: number; r?: number; h: number; m: number }> = ({ x, y, r = 90, h, m }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={0} cy={0} r={r + 14} fill="#3A2A1C" filter="url(#rim)" />
    <circle cx={0} cy={0} r={r} fill="#E9E1CC" />
    {Array.from({ length: 12 }).map((_, i) => (
      <path key={i} d={`M 0 ${-r + 8} L 0 ${-r + 20}`} stroke={C.bg} strokeWidth={4} transform={`rotate(${i * 30})`} />
    ))}
    <path d={`M 0 0 L 0 ${-r * 0.5}`} stroke={C.bg} strokeWidth={8} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <path d={`M 0 0 L 0 ${-r * 0.78}`} stroke={C.bg} strokeWidth={5} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle cx={0} cy={0} r={7} fill={C.red} />
  </g>
);

/** The containment wheel as ten cages. open 0..1 swings doors open; human 0..1 turns each silhouette into a wanderer (staggered). spin degrees. extra 0..1 shows an 11th slot. */
export const CageWheel: React.FC<{ x: number; y: number; r?: number; open?: number; human?: number; spin?: number; empty?: number; extra?: number; icons: string[]; names: string[] }> = ({
  x, y, r = 380, open = 0, human = 0, spin = 0, empty = 0, extra, icons, names,
}) => {
  const n = extra === undefined ? 10 : 11;
  const ex = extra ?? 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${spin})`}>
      <circle cx={0} cy={0} r={r + 70} fill="none" stroke={fg(0.25)} strokeWidth={4} />
      <circle cx={0} cy={0} r={60} fill={bg(1)} stroke={fg(0.4)} strokeWidth={4} />
      <circle cx={0} cy={0} r={14} fill={C.red} />
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        const cx = Math.sin(a) * r;
        const cy = -Math.cos(a) * r;
        const isExtra = i === 10;
        const hu = Math.max(0, Math.min(1, human * 10 - i));
        return (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${-spin})`} opacity={isExtra ? ex : 1}>
            <path d={`M 0 ${-60} L ${-Math.sin(a) * (r - 120)} ${Math.cos(a) * (r - 120) - 60}`} stroke={fg(0.12)} strokeWidth={3} transform={`rotate(${spin})`} />
            <rect x={-62} y={-130} width={124} height={150} rx={8} fill={isExtra ? red(0.18) : open > 0 ? "#2A1A1C" : bg(0.85)} stroke={isExtra ? C.red : fg(0.5)} strokeWidth={4} />
            {!isExtra && hu > 0 && <rect x={-58} y={-126} width={116} height={142} rx={6} fill={moon(0.28 * hu)} />}
            {!isExtra && empty < 1 && hu < 1 && (
              <g transform="translate(0 -56) scale(0.5)" opacity={(1 - empty) * (1 - hu)}>
                <MonsterIcon kind={icons[i]} color={fg(0.85)} hole={C.bg} />
              </g>
            )}
            {!isExtra && hu > 0 && (
              <g opacity={hu}>
                <Wanderer x={0} y={14} scale={0.24} rim="rimR" />
              </g>
            )}
            {isExtra && (
              <text x={0} y={-36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.red}>
                ?
              </text>
            )}
            {/* bars */}
            {[-40, -14, 14, 40].map((bx) => (
              <path key={bx} d={`M ${bx} -128 L ${bx} 18`} stroke={fg(0.55)} strokeWidth={4} opacity={1 - open} />
            ))}
            {/* swung door: hinged on the right, swinging outward */}
            {open > 0 && (
              <g>
                <path d={`M 62 -130 L ${62 + 70 * open} ${-140 + 4 * open} L ${62 + 70 * open} ${30 - 4 * open} L 62 20 Z`} fill={bg(0.5)} stroke={fg(0.6)} strokeWidth={4} />
                {[0.3, 0.6].map((k) => (
                  <path key={k} d={`M ${62 + 70 * open * k} ${-132 - 8 * k} L ${62 + 70 * open * k} ${22 + 8 * k}`} stroke={fg(0.55)} strokeWidth={4} />
                ))}
              </g>
            )}
            <text x={0} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={18} letterSpacing={1.5} fill={isExtra ? C.red : fg(0.7)}>
              {isExtra ? "M-11 · YOU" : names[i]}
            </text>
          </g>
        );
      })}
      {open > 0 &&
        Array.from({ length: 10 }).map((_, i) => (
          <circle key={i} cx={Math.sin((i / 10) * Math.PI * 2) * r} cy={-Math.cos((i / 10) * Math.PI * 2) * r - 50} r={80} fill="url(#haloRed)" opacity={0.25 * open} />
        ))}
    </g>
  );
};

/** cold blue night outside the shop window */
export const NightTint: React.FC = () => <rect x={-600} y={-300} width={2300} height={2600} fill={moon(0.05)} />;
