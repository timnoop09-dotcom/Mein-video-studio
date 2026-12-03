import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, cyan, fg, moon } from "../theme";
import { flicker } from "../lib/anim";

/** Episode 8 (Rain Deacon) set pieces: flooded village, water, in-world rain, sunken bell, station, clear window. */

/** Rain streaks in world space, limited to a box. */
export const StageRain: React.FC<{ x0?: number; x1?: number; y0?: number; y1?: number; n?: number; seed?: string; opacity?: number; slant?: number }> = ({
  x0 = -600, x1 = 1700, y0 = -200, y1 = 2300, n = 140, seed = "sr", opacity = 1, slant = 0.12,
}) => {
  const f = useCurrentFrame();
  const H = y1 - y0;
  return (
    <g opacity={opacity}>
      {Array.from({ length: n }).map((_, i) => {
        const sp = 40 + random(`${seed}s${i}`) * 26;
        const x = x0 + random(`${seed}x${i}`) * (x1 - x0);
        const y = y0 + ((random(`${seed}y${i}`) * H + f * sp) % H);
        return <line key={i} x1={x - (y - y0) * slant * 0.1} y1={y} x2={x - (y - y0) * slant * 0.1 - 70 * slant} y2={Math.min(y1, y + 70)} stroke={i % 5 === 0 ? cyan(0.45) : fg(0.3)} strokeWidth={i % 7 === 0 ? 3 : 2} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Water surface from y downward, with rain rings. */
export const Water: React.FC<{ y: number; x0?: number; x1?: number; rings?: number; seed?: string; tint?: string }> = ({ y, x0 = -600, x1 = 1700, rings = 24, seed = "w", tint = "#0E1A22" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={x0} y={y} width={x1 - x0} height={1600} fill={tint} />
      <rect x={x0} y={y} width={x1 - x0} height={1600} fill={moon(0.06)} />
      <path d={`M ${x0} ${y} L ${x1} ${y}`} stroke={moon(0.35)} strokeWidth={3} />
      {Array.from({ length: 8 }).map((_, i) => (
        <path key={i} d={`M ${x0} ${y + 20 + i * i * 9} Q ${(x0 + x1) / 2} ${y + 14 + i * i * 9 + Math.sin(f * 0.05 + i) * 4} ${x1} ${y + 20 + i * i * 9}`} stroke={moon(0.08)} strokeWidth={3} fill="none" />
      ))}
      {Array.from({ length: rings }).map((_, i) => {
        const ph = (f * 0.035 + random(`${seed}p${i}`)) % 1;
        const rx = x0 + random(`${seed}x${i}`) * (x1 - x0);
        const ry = y + 20 + random(`${seed}y${i}`) * 700;
        const k = 0.4 + (ry - y) / 700;
        return <ellipse key={i} cx={rx} cy={ry} rx={(6 + ph * 40) * k} ry={(2 + ph * 10) * k} fill="none" stroke={fg(0.35 * (1 - ph))} strokeWidth={2} />;
      })}
    </g>
  );
};

/** A drowned house: only the upper part above water y. Origin = bottom centre at the (hidden) ground. */
const DrownedHouse: React.FC<{ x: number; base: number; w: number; h: number; lit?: number; seed: string }> = ({ x, base, w, h, lit = 0, seed }) => {
  const f = useCurrentFrame();
  const fl = flicker(f, x);
  return (
    <g>
      <rect x={x - w / 2} y={base - h} width={w} height={h} fill="#1C2026" filter="url(#rim)" />
      <path d={`M ${x - w / 2 - 20} ${base - h} L ${x} ${base - h - w * 0.45} L ${x + w / 2 + 20} ${base - h} Z`} fill="#121418" filter="url(#rim)" />
      {[0, 1].map((i) => (
        <rect key={i} x={x - w / 2 + 30 + i * (w - 110)} y={base - h + 60} width={50} height={70} fill={lit && i === 0 ? amber(0.3 + 0.5 * lit * fl) : bg(0.9)} stroke={fg(0.2)} strokeWidth={3} />
      ))}
      {random(seed) > 0.5 && <rect x={x - 22} y={base - h + 200} width={44} height={70} fill={bg(0.9)} stroke={fg(0.2)} strokeWidth={3} />}
    </g>
  );
};

/** Flooded village street with church spire; water line at wy. */
export const FloodTown: React.FC<{ wy?: number; lit?: number }> = ({ wy = 1500, lit = 1 }) => (
  <g>
    <rect x={-600} y={-300} width={2300} height={2600} fill="#141820" />
    <rect x={-600} y={-300} width={2300} height={2600} fill="url(#sky)" opacity={0.6} />
    {/* church */}
    <g filter="url(#rim)">
      <rect x={720} y={760} width={170} height={800} fill="#161A20" />
      <path d="M 700 770 L 805 420 L 910 770 Z" fill="#101318" />
    </g>
    <path d="M 805 420 L 805 360 M 785 384 L 825 384" stroke={fg(0.35)} strokeWidth={6} />
    <circle cx={805} cy={850} r={40} fill={bg(1)} stroke={fg(0.3)} strokeWidth={4} />
    <DrownedHouse x={-80} base={wy + 140} w={300} h={420} lit={lit} seed="a" />
    <DrownedHouse x={300} base={wy + 160} w={260} h={380} seed="b" />
    <DrownedHouse x={1080} base={wy + 150} w={300} h={430} lit={lit * 0.6} seed="c" />
    <Water y={wy} />
    {/* reflections */}
    <g opacity={0.2} transform={`translate(0 ${2 * wy}) scale(1 -1)`}>
      <rect x={720} y={wy - 400} width={170} height={400} fill="#3A4250" />
    </g>
  </g>
);

/** Sunken bell tower cross-section (under water). swing: bell angle in degrees. */
export const SunkBell: React.FC<{ x: number; y: number; scale?: number; swing?: number }> = ({ x, y, scale = 1, swing = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g filter="url(#rim)">
        <rect x={-260} y={-200} width={520} height={900} fill="#16222A" />
        <path d="M -280 -190 L 0 -600 L 280 -190 Z" fill="#101A20" />
      </g>
      <path d="M -180 -160 L -180 400 Q 0 300 180 400 L 180 -160 Q 0 -260 -180 -160 Z" fill="#0A1218" />
      <path d="M -200 -170 L 200 -170" stroke="#2A3A44" strokeWidth={24} />
      <g transform={`rotate(${swing} 0 -150)`}>
        <path d="M 0 -150 L 0 -110" stroke="#5A4A2A" strokeWidth={10} />
        <path d="M -40 -110 C -50 -60 -60 40 -120 110 L 120 110 C 60 40 50 -60 40 -110 Q 0 -126 -40 -110 Z" fill="#8A6A2A" filter="url(#rim)" />
        <path d="M -120 110 Q 0 130 120 110" stroke={amber(0.6)} strokeWidth={6} fill="none" />
        <circle cx={0} cy={140} r={18} fill="#6A5020" />
      </g>
      {Array.from({ length: 10 }).map((_, i) => {
        const ph = (f * 0.02 + i * 0.13) % 1;
        return <circle key={i} cx={-120 + ((i * 47) % 240) + Math.sin(ph * 8 + i) * 12} cy={60 - ph * 900} r={4 + (i % 3) * 3} fill="none" stroke={moon(0.5 * (1 - ph))} strokeWidth={2} />;
      })}
      {/* seaweed */}
      {[-240, -200, 220, 250].map((sx, i) => (
        <path key={i} d={`M ${sx} 700 q ${20 + Math.sin(f * 0.05 + i) * 20} -150 0 -300 q -20 -100 10 -200`} stroke="#1E3A2A" strokeWidth={12} fill="none" />
      ))}
    </g>
  );
};

/** Railway station platform with roof, lamp, clock and sign. */
export const Station: React.FC<{ y?: number }> = ({ y = 1500 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-600} y={-300} width={2300} height={2600} fill="#141820" />
      <rect x={-600} y={y} width={2300} height={1000} fill="#1A1C22" />
      <rect x={-600} y={y} width={2300} height={18} fill={amber(0.4)} />
      <rect x={-600} y={y + 160} width={2300} height={1000} fill="#0C0E12" />
      {/* roof */}
      <path d={`M -600 ${y - 860} L 700 ${y - 860} L 760 ${y - 800} L -600 ${y - 800} Z`} fill="#2A2C34" filter="url(#rim)" />
      {[-200, 300].map((px) => (
        <rect key={px} x={px} y={y - 800} width={24} height={800} fill="#2A2C34" />
      ))}
      <ellipse cx={100} cy={y - 700} rx={500} ry={380} fill="url(#halo)" opacity={0.6 * flicker(f, 9)} />
      <circle cx={100} cy={y - 760} r={16} fill={amber(0.9)} />
      {/* sign */}
      <rect x={-120} y={y - 640} width={440} height={80} rx={6} fill={fg(0.85)} />
      <text x={100} y={y - 586} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing={4} fill={C.bg}>
        MARROWFEN
      </text>
      {/* bench */}
      <rect x={-140} y={y - 120} width={300} height={20} fill="#3A2C20" />
      <rect x={-130} y={y - 100} width={14} height={100} fill="#2A2018" />
      <rect x={140} y={y - 100} width={14} height={100} fill="#2A2018" />
    </g>
  );
};

/** A night window with a perfectly clear sky. */
export const ClearWindow: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 560, h = 760 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#0E1626" />
    {Array.from({ length: 50 }).map((_, i) => (
      <circle key={i} cx={x + random(`cw${i}`) * w} cy={y + random(`ch${i}`) * h * 0.75} r={1.5 + random(`cr${i}`) * 2.5} fill={fg(0.4 + random(`ca${i}`) * 0.5)} />
    ))}
    <circle cx={x + w * 0.7} cy={y + h * 0.25} r={56} fill={moon(0.95)} />
    <circle cx={x + w * 0.7} cy={y + h * 0.25} r={180} fill="url(#haloCold)" opacity={0.7} />
    <path d={`M ${x} ${y + h} L ${x} ${y + h - 120} L ${x + 120} ${y + h - 160} L ${x + 220} ${y + h - 110} L ${x + 330} ${y + h - 180} L ${x + w} ${y + h - 130} L ${x + w} ${y + h} Z`} fill="#0A0C12" />
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#3A3440" strokeWidth={30} />
    <path d={`M ${x + w / 2} ${y} L ${x + w / 2} ${y + h} M ${x} ${y + h / 2} L ${x + w} ${y + h / 2}`} stroke="#3A3440" strokeWidth={18} />
  </g>
);
