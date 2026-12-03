import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, cyan, fg, magenta, red, violet } from "../theme";
import { flicker } from "../lib/anim";

/** per-letter neon state: 1 lit, ~0 dead (deterministic stutter when `flick`) */
const letterOn = (f: number, i: number, flick: boolean) => {
  if (!flick) return 1;
  const r = random(`n${i}-${Math.floor(f / 3)}`);
  return r < 0.22 ? 0.08 : 1;
};

export const NeonText: React.FC<{ text: string; x: number; y: number; size: number; color: string; on: number; flick?: boolean; seed?: number; spacing?: number }> = ({
  text, x, y, size, color, on, flick = false, seed = 0, spacing = 0.68,
}) => {
  const f = useCurrentFrame();
  // proportional advance so narrow letters (I) don't leave gaps
  // approximate Inter Black advance widths (em), scaled by `spacing`
  const W: Record<string, number> = { S: 0.64, T: 0.6, A: 0.74, R: 0.68, L: 0.56, I: 0.32, E: 0.6, M: 0.92, O: 0.78, V: 0.72, C: 0.7, N: 0.76, Y: 0.7 };
  const adv = (ch: string) => size * (W[ch] ?? 0.68) * (spacing / 0.68) * 1.05;
  const total = text.split("").reduce((a, ch) => a + adv(ch), 0);
  let run = x - total / 2;
  return (
    <g>
      {text.split("").map((ch, i) => {
        const l = on * letterOn(f, i + seed * 20, flick);
        const cx = run + adv(ch) / 2;
        run += adv(ch);
        return (
          <g key={i} opacity={0.12 + 0.88 * l}>
            <text x={cx} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} filter="url(#blur12)" opacity={l}>{ch}</text>
            <text x={cx} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill="none" stroke={color} strokeWidth={size * 0.07}>{ch}</text>
            <text x={cx} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill="none" stroke={fg(0.85)} strokeWidth={size * 0.02} opacity={l}>{ch}</text>
          </g>
        );
      })}
    </g>
  );
};

/** Roadside sign: STARLITE (magenta) / MOTEL (cyan) / VACANCY (red) on a pole. Origin at pole base. */
export const NeonSign: React.FC<{ x: number; y: number; scale?: number; on?: number; flick?: boolean }> = ({ x, y, scale = 1, on = 1, flick = false }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={-760} rx={520 * on} ry={360 * on} fill="url(#haloMagenta)" opacity={0.7 * on} />
    <rect x={-14} y={-560} width={28} height={560} fill={C.bg} stroke={fg(0.3)} strokeWidth={3} />
    <rect x={-300} y={-900} width={600} height={330} rx={26} fill={C.bg} stroke={fg(0.35)} strokeWidth={5} />
    {/* star */}
    <path d="M 250 -930 l 14 34 l 36 4 l -28 24 l 10 36 l -32 -20 l -32 20 l 10 -36 l -28 -24 l 36 -4 Z" fill="none" stroke={amber(0.3 + 0.7 * on)} strokeWidth={6} />
    <NeonText text="STARLITE" x={0} y={-765} size={104} color={C.magenta} on={on} flick={flick} />
    <NeonText text="MOTEL" x={0} y={-640} size={80} color={C.cyan} on={on} flick={flick} seed={1} />
    <rect x={-140} y={-560} width={280} height={70} rx={10} fill={C.bg} stroke={fg(0.3)} strokeWidth={3} />
    <NeonText text="VACANCY" x={0} y={-508} size={44} color={C.red} on={on} flick={flick} seed={2} spacing={0.72} />
  </g>
);

/** Row of motel rooms with an office. room7 is the 6th door. lights: amber window glow per room. */
export const MotelBuilding: React.FC<{ x: number; y: number; scale?: number; office?: number; room7?: number }> = ({ x, y, scale = 1, office = 1, room7 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g filter="url(#rim)">
        <rect x={-700} y={-260} width={1400} height={260} fill={C.bg} />
        <path d="M -740 -260 L 740 -260 L 700 -300 L -700 -300 Z" fill={C.bg} />
      </g>
      <line x1={-740} y1={-262} x2={740} y2={-262} stroke={magenta(0.6)} strokeWidth={5} />
      {/* office */}
      <rect x={-680} y={-220} width={200} height={130} fill={amber(0.15 + 0.7 * office * flicker(f, 7))} stroke={fg(0.4)} strokeWidth={4} />
      <text x={-580} y={-236} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={cyan(0.9)}>OFFICE</text>
      {[2, 3, 4, 5, 6, 7].map((n, i) => {
        const dx = -400 + i * 200;
        const lit = n === 7 ? room7 : random(`room${n}`) > 0.6 ? 0.5 : 0;
        return (
          <g key={n}>
            <rect x={dx} y={-200} width={70} height={200} fill={C.bg} stroke={fg(0.35)} strokeWidth={3} />
            <text x={dx + 35} y={-210} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={n === 7 ? C.red : fg(0.6)}>{n}</text>
            <rect x={dx + 90} y={-180} width={80} height={70} fill={lit ? amber(0.15 + 0.6 * lit) : fg(0.05)} stroke={fg(0.3)} strokeWidth={3} />
            <circle cx={dx + 35} cy={-215} r={0} />
          </g>
        );
      })}
    </g>
  );
};

/** Sedan, side view facing right. hazard: blink on/off; steam 0..1 from the hood. */
export const Car: React.FC<{ x: number; y: number; scale?: number; hazard?: boolean; steam?: number; wheelRot?: number }> = ({ x, y, scale = 1, hazard, steam = 0, wheelRot = 0 }) => {
  const f = useCurrentFrame();
  const blink = hazard && Math.floor(f / 15) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {blink && <circle cx={250} cy={-90} r={120} fill="url(#halo)" opacity={0.9} />}
      {blink && <circle cx={-250} cy={-90} r={120} fill="url(#halo)" opacity={0.9} />}
      <g filter="url(#rim)">
        <path d="M -270 -40 L -270 -110 Q -260 -130 -220 -134 L -140 -140 L -80 -200 Q -60 -214 -20 -214 L 90 -214 Q 120 -212 140 -190 L 190 -140 L 250 -132 Q 280 -126 282 -100 L 282 -40 Z" fill={C.bg} />
      </g>
      <path d="M -120 -142 L -70 -196 L 10 -196 L 10 -142 Z M 26 -142 L 26 -196 L 90 -196 Q 110 -196 124 -180 L 160 -142 Z" fill={cyan(0.18)} stroke={fg(0.35)} strokeWidth={3} />
      <rect x={258} y={-112} width={22} height={16} rx={4} fill={blink ? C.amber : amber(0.25)} />
      <rect x={-272} y={-112} width={18} height={18} rx={4} fill={blink ? C.amber : red(0.4)} />
      {[-170, 170].map((wx) => (
        <g key={wx} transform={`translate(${wx} -40) rotate(${wheelRot})`}>
          <circle r={44} fill={C.bg} stroke={fg(0.45)} strokeWidth={5} />
          <circle r={16} fill={fg(0.3)} />
          <path d="M -30 0 L 30 0 M 0 -30 L 0 30" stroke={fg(0.25)} strokeWidth={4} />
        </g>
      ))}
      {steam > 0 &&
        [0, 1, 2].map((i) => {
          const t = ((f * 0.02 + i / 3) % 1);
          return <circle key={i} cx={210 + t * 40} cy={-150 - t * 200} r={30 + t * 60} fill={fg(0.25 * steam * (1 - t))} filter="url(#blur12)" />;
        })}
    </g>
  );
};

/** Motel room #7 interior (world coords, full frame). */
export const Room: React.FC<{ lamp?: number; neon?: number; curtain?: number; children?: React.ReactNode }> = ({ lamp = 1, neon = 0.5, curtain = 1, children }) => {
  const f = useCurrentFrame();
  const fl = flicker(f, 9);
  return (
    <g>
      {/* walls: patterned wallpaper */}
      <rect x={-400} y={300} width={1900} height={1500} fill={bg(1)} />
      <rect x={-400} y={300} width={1900} height={1500} fill={amber(0.1 * lamp)} />
      {Array.from({ length: 16 }).map((_, i) => (
        <path key={i} d={`M ${-400 + i * 120} 300 l 0 1450`} stroke={magenta(0.05 + 0.04 * lamp)} strokeWidth={30} />
      ))}
      {/* window with neon spill */}
      <rect x={560} y={760} width={420} height={520} fill={C.bg} stroke={fg(0.35)} strokeWidth={8} />
      <rect x={570} y={770} width={400} height={500} fill={magenta(0.25 * neon)} />
      <rect x={570} y={1020} width={400} height={250} fill={cyan(0.2 * neon)} />
      {children}
      <line x1={770} y1={770} x2={770} y2={1270} stroke={fg(0.35)} strokeWidth={6} />
      {/* curtains */}
      <path d={`M 540 740 L ${540 + 210 * curtain} 740 C ${520 + 210 * curtain} 1000 ${560 + 200 * curtain} 1200 ${530 + 210 * curtain} 1300 L 540 1300 Z`} fill={violet(0.35)} stroke={bg(0.6)} strokeWidth={4} />
      <path d={`M 1000 740 L ${1000 - 210 * curtain} 740 C ${1020 - 210 * curtain} 1000 ${980 - 200 * curtain} 1200 ${1010 - 210 * curtain} 1300 L 1000 1300 Z`} fill={violet(0.35)} stroke={bg(0.6)} strokeWidth={4} />
      {/* neon stripes on the floor/wall */}
      <path d="M 560 1290 L 280 1900 L 420 1900 L 680 1290 Z" fill={magenta(0.12 * neon)} />
      <path d="M 780 1290 L 640 1900 L 760 1900 L 880 1290 Z" fill={cyan(0.1 * neon)} />
      {/* floor */}
      <rect x={-400} y={1700} width={1900} height={900} fill={C.bg} />
      <line x1={-400} y1={1700} x2={1500} y2={1700} stroke={fg(0.2)} strokeWidth={3} />
      {/* bed */}
      <g filter="url(#rim)">
        <rect x={-120} y={1480} width={560} height={220} rx={16} fill={C.bg} />
        <rect x={-140} y={1360} width={40} height={340} fill={C.bg} />
      </g>
      <rect x={-100} y={1460} width={520} height={60} rx={20} fill={cyan(0.25)} />
      <rect x={-90} y={1420} width={160} height={50} rx={20} fill={fg(0.35)} />
      {/* nightstand + lamp */}
      <rect x={460} y={1560} width={110} height={140} fill={C.bg} stroke={fg(0.3)} strokeWidth={3} />
      {lamp > 0.02 && <ellipse cx={515} cy={1450} rx={460 * lamp * fl} ry={380 * lamp * fl} fill="url(#halo)" opacity={lamp} />}
      <path d="M 475 1420 L 555 1420 L 540 1480 L 490 1480 Z" fill={lamp > 0.1 ? amber(0.4 + 0.6 * lamp) : fg(0.15)} stroke={fg(0.3)} strokeWidth={3} />
      <rect x={511} y={1480} width={8} height={80} fill={fg(0.3)} />
      {/* clock */}
      <rect x={-60} y={880} width={200} height={84} rx={10} fill={C.bg} stroke={fg(0.3)} strokeWidth={3} />
    </g>
  );
};

/** Close-up of the room door (inside view). shake: px offset; chain swings. */
export const Door: React.FC<{ x: number; y: number; scale?: number; shake?: number; light?: number }> = ({ x, y, scale = 1, shake = 0, light = 0.3 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x + shake} ${y}) scale(${scale})`}>
      <rect x={-260} y={-1000} width={520} height={1000} fill={C.bg} stroke={fg(0.45)} strokeWidth={8} />
      <rect x={-210} y={-940} width={420} height={380} fill="none" stroke={violet(0.35 + light * 0.3)} strokeWidth={6} />
      <rect x={-210} y={-500} width={420} height={420} fill="none" stroke={violet(0.35 + light * 0.3)} strokeWidth={6} />
      {/* light leaking under the door */}
      <rect x={-250} y={-12} width={500} height={10} fill={amber(0.5 + 0.4 * light)} filter="url(#blur4)" />
      {/* peephole */}
      <circle cx={0} cy={-700} r={16} fill={C.bg} stroke={amber(0.8)} strokeWidth={5} />
      <circle cx={0} cy={-700} r={5} fill={cyan(0.6 + 0.4 * Math.sin(f * 0.2))} />
      {/* room number */}
      <text x={0} y={-790} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.red}>7</text>
      {/* knob + chain lock */}
      <circle cx={200} cy={-470} r={22} fill={amber(0.85)} />
      <rect x={150} y={-640} width={70} height={18} rx={6} fill={fg(0.6)} />
      <path d={`M 160 -630 Q ${120 + Math.sin(f * 0.4) * shake * 0.6} -560 70 -600`} stroke={fg(0.75)} strokeWidth={6} fill="none" strokeDasharray="10 6" />
      <rect x={40} y={-612} width={40} height={24} rx={6} fill={fg(0.6)} />
    </g>
  );
};
