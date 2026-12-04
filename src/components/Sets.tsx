import React from "react";
import { useCurrentFrame } from "remotion";
import { C, N, amber, bg, cool, fg } from "../theme";
import { flicker } from "../lib/anim";
import { Dust, GlassDrops, Rain, rnd } from "./Atmosphere";
import { Figure, SeatedPerson } from "./People";

/* ------------------------------------------------------------------ the room (scene 1) */

/** Dim room at dusk: high window with rain, desk lamp with dust in its cone, person behind a dark table. */
export const Room: React.FC<{ lamp?: number; person?: boolean; personGaze?: number; children?: React.ReactNode }> = ({
  lamp = 1, person = true, personGaze = 0, children,
}) => {
  const f = useCurrentFrame();
  const fl = flicker(f * 0.6, 2) * lamp;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={N.n2} />
          <stop offset="100%" stopColor={N.n0} />
        </linearGradient>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={N.n5} />
          <stop offset="70%" stopColor={N.n4} />
          <stop offset="100%" stopColor={N.n3} />
        </linearGradient>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.amber} stopOpacity={0.34} />
          <stop offset="100%" stopColor={C.amber} stopOpacity={0.03} />
        </linearGradient>
        <radialGradient id="pool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={C.amber} stopOpacity={0.36} />
          <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
        </radialGradient>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={N.n1} />
          <stop offset="100%" stopColor={N.n0} />
        </linearGradient>
        <clipPath id="win">
          <rect x={110} y={420} width={360} height={640} rx={6} />
        </clipPath>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={30} />
        </filter>
      </defs>
      <rect x={-600} y={-400} width={2280} height={3000} fill="url(#wall)" />
      {/* window */}
      <g clipPath="url(#win)">
        <rect x={110} y={420} width={360} height={640} fill="url(#dusk)" />
        <path d="M 110 980 L 150 980 L 150 930 L 200 930 L 200 960 L 260 960 L 260 900 L 300 900 L 300 950 L 360 950 L 360 915 L 420 915 L 420 970 L 470 970 L 470 1060 L 110 1060 Z"
          fill={N.n2} />
        {[[170, 945], [280, 920], [380, 935], [440, 985]].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width={8} height={10} fill={amber(0.7)} />
        ))}
        <Rain x={80} y={420} w={420} h={640} count={70} speed={34} len={60} color={fg(0.32)} />
        <GlassDrops x={110} y={420} w={360} h={640} count={40} />
      </g>
      <rect x={110} y={420} width={360} height={640} rx={6} fill="none" stroke={N.n0} strokeWidth={18} />
      <line x1={290} y1={420} x2={290} y2={1060} stroke={N.n0} strokeWidth={12} />
      <line x1={110} y1={740} x2={470} y2={740} stroke={N.n0} strokeWidth={12} />
      <rect x={90} y={1060} width={400} height={22} fill={N.n1} />
      {/* cool light shaft from the window */}
      <path d="M 110 1060 L 470 1060 L 980 1700 L 300 1700 Z" fill={cool(0.07)} />
      {/* lamp */}
      <path d="M 935 1300 L 900 1000 L 820 960" fill="none" stroke={N.n0} strokeWidth={14} strokeLinejoin="round" />
      <path d="M 935 1300 L 900 1000 L 820 960" fill="none" stroke={amber(0.35)} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M 690 1050 L 760 1050 L 1000 1560 L 380 1560 Z`} fill="url(#cone)" opacity={fl} />
      <Dust ax={725} ay={1050} x0={420} x1={980} by={1540} count={70} />
      <ellipse cx={725} cy={1048} rx={36} ry={12} fill={C.amber} opacity={fl} filter="url(#soft)" />
      <path d="M 670 1050 L 700 960 L 800 940 L 790 1050 Z" fill={N.n1} stroke={amber(0.4)} strokeWidth={3} transform="rotate(-8 735 1000)" />
      <ellipse cx={728} cy={1046} rx={52} ry={10} fill={amber(0.9 * fl)} transform="rotate(-8 735 1000)" />
      {/* person behind the table */}
      {person && <SeatedPerson x={560} y={1080} s={1.15} gaze={personGaze} />}
      {/* table */}
      <path d="M -500 1290 L 1580 1290 L 1900 2300 L -820 2300 Z" fill="url(#wood)" />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M ${-500 + i * 160} 1290 Q ${-560 + i * 170} 1700 ${-700 + i * 190} 2300`} fill="none" stroke={amber(0.05 + (i % 3) * 0.015)}
          strokeWidth={2 + (i % 2)} />
      ))}
      <line x1={-500} y1={1290} x2={1580} y2={1290} stroke={amber(0.3)} strokeWidth={3} />
      <ellipse cx={700} cy={1520} rx={520} ry={190} fill="url(#pool)" opacity={fl} />
      {children}
    </svg>
  );
};

/* ------------------------------------------------------------------ memory: rainy platform (scenes 3-4) */

export const Platform: React.FC<{ t: number; rainDir?: number; freezeAt?: number; walkFrom?: number; dim?: number }> = ({
  t, rainDir = 1, freezeAt, walkFrom = 9999, dim = 0,
}) => {
  const vp = { x: 700, y: 1130 };
  const wt = Math.max(0, Math.min(t, freezeAt ?? t) - walkFrom);
  const k = Math.min(1, wt / 70);
  // the other person turns and walks away towards the vanishing point
  const bx = 600 + (vp.x - 40 - 600) * k * 0.55;
  const by = 1560 - (1560 - vp.y) * k * 0.45;
  const bh = 400 - 240 * k;
  const lamps = [0, 1, 2, 3, 4, 5];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="psky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={N.n3} />
          <stop offset="65%" stopColor={N.n4} />
          <stop offset="100%" stopColor={N.n5} />
        </linearGradient>
        <radialGradient id="plamp">
          <stop offset="0%" stopColor={C.amber} stopOpacity={0.7} />
          <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
        </radialGradient>
        <linearGradient id="prefl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.amber} stopOpacity={0.45} />
          <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="pfloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={N.n3} />
          <stop offset="100%" stopColor={N.n1} />
        </linearGradient>
      </defs>
      <rect x={-600} y={-400} width={2280} height={1540} fill="url(#psky)" />
      <rect x={-600} y={1100} width={2280} height={40} fill={amber(0.18)} />
      {/* distant skyline */}
      <path d="M -600 1140 L -600 1080 L -200 1080 L -200 1050 L 100 1050 L 100 1090 L 400 1090 L 400 1060 L 820 1060 L 820 1095 L 1100 1095 L 1100 1040 L 1680 1040 L 1680 1140 Z"
        fill={N.n2} />
      {/* ground */}
      <rect x={-600} y={1130} width={2280} height={1500} fill={N.n1} />
      {/* rails into the vanishing point */}
      {[880, 1010, 1240, 1370].map((x, i) => (
        <line key={i} x1={x} y1={2300} x2={vp.x + 30 + i * 10} y2={vp.y} stroke={fg(0.28)} strokeWidth={4} />
      ))}
      {Array.from({ length: 16 }, (_, i) => {
        const z = Math.pow(i / 16, 2.2);
        const y = vp.y + (2300 - vp.y) * z;
        return <line key={i} x1={vp.x + 30 + (860 - vp.x) * z} y1={y} x2={vp.x + 60 + (1400 - vp.x) * z} y2={y} stroke={bg(0.6)} strokeWidth={2 + 10 * z} />;
      })}
      {/* platform floor (wet) */}
      <path d={`M -600 2300 L 830 2300 L ${vp.x} ${vp.y} L -600 ${vp.y + 30} Z`} fill="url(#pfloor)" />
      <path d={`M 760 2300 L ${vp.x - 6} ${vp.y} L ${vp.x} ${vp.y} L 830 2300 Z`} fill={amber(0.8)} />
      {/* reflections of the lamps on the wet stone */}
      {lamps.map((i) => {
        const z = Math.pow(1 - i / 6, 1.8);
        const x = vp.x + (-300 - vp.x) * z * 0.6 + 60;
        return <rect key={i} x={x - 2 - 7 * z} y={vp.y + 30 + 280 * z} width={4 + 14 * z} height={60 + 420 * z} fill="url(#prefl)" opacity={0.5 + 0.5 * z} />;
      })}
      {/* canopy roof + pillars */}
      <path d={`M -600 300 L 1100 300 L ${vp.x + 80} ${vp.y - 120} L -600 ${vp.y - 80} Z`} fill={N.n0} />
      <path d={`M 1100 300 L ${vp.x + 80} ${vp.y - 120}`} stroke={amber(0.35)} strokeWidth={4} />
      {lamps.map((i) => {
        const z = Math.pow(1 - i / 6, 1.8);
        const x = vp.x + (-300 - vp.x) * z * 0.6 + 60;
        const y = vp.y - 120 + (600 - (vp.y - 120)) * z * 0.9;
        const r = 8 + 26 * z;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r * 6} fill="url(#plamp)" opacity={0.7} />
            <line x1={x} y1={y - r * 3} x2={x} y2={y - r} stroke={N.n0} strokeWidth={2 + 3 * z} />
            <circle cx={x} cy={y} r={r} fill={C.amber} />
          </g>
        );
      })}
      {[0, 1, 2, 3].map((i) => {
        const z = Math.pow(1 - i / 4, 1.6);
        const x = vp.x - 60 + (-120 - vp.x) * z;
        return <rect key={i} x={x} y={vp.y - 120 + (300 - (vp.y - 120)) * z} width={10 + 50 * z} height={(1130 + 600 * z) - (vp.y - 120 + (300 - (vp.y - 120)) * z)} fill={N.n0} />;
      })}
      {/* two people: the moment */}
      <Figure x={380} y={1660} h={470} rimSide={1} head={8} />
      <Figure x={bx} y={by} h={bh} view={k > 0 ? "back" : "front"} walk={k > 0 && k < 1 ? wt / 26 : 0} rimSide={-1} rim={amber(0.7)} hair umbrella={false} />
      {/* rain (runs upward while rewinding) */}
      <Rain x={-200} y={-100} w={1500} h={2200} count={150} speed={44} dir={rainDir} freezeAt={freezeAt} len={80} color={fg(0.22)} slant={0.1} />
      {dim > 0 && <rect x={-600} y={-400} width={2280} height={3000} fill={bg(dim)} />}
    </svg>
  );
};

/* ------------------------------------------------------------------ the future city (scenes 5-6) */

const buildings = Array.from({ length: 22 }, (_, i) => {
  const w = 60 + rnd(i, 1) * 110;
  const h = 200 + rnd(i, 2) * 520;
  return { x: -500 + i * 100 + rnd(i, 3) * 40, w, h };
});

export const City: React.FC<{ t: number; leaveFrom?: number; petrify?: number; showYou?: boolean }> = ({
  t, leaveFrom = 9999, petrify = 0, showYou = true,
}) => {
  const vp = { x: 560, y: 1180 };
  const wt = Math.max(0, t - leaveFrom);
  const k = Math.min(1, wt / 60);
  const lx = 620 + (vp.x + 10 - 620) * k;
  const ly = 1520 + (vp.y + 20 - 1520) * Math.pow(k, 0.8);
  const lh = 300 * (1 - k * 0.85);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="csky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={N.n0} />
          <stop offset="70%" stopColor={N.n2} />
          <stop offset="100%" stopColor={N.n3} />
        </linearGradient>
        <radialGradient id="clamp">
          <stop offset="0%" stopColor={C.amber} stopOpacity={0.55} />
          <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="youGlow">
          <stop offset="0%" stopColor={N.n5} stopOpacity={0.55} />
          <stop offset="100%" stopColor={N.n5} stopOpacity={0} />
        </radialGradient>
        <filter id="stoneTex" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="4" seed={4} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.18  0 0 0 0 0.28  0 0 0 0.9 0" />
        </filter>
      </defs>
      <rect x={-600} y={-400} width={2280} height={1620} fill="url(#csky)" />
      {/* far towers */}
      {buildings.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={vp.y - b.h * 0.9} width={b.w} height={b.h} fill={i % 2 ? N.n2 : N.n1} />
          {Array.from({ length: Math.floor(b.h / 34) * 3 }, (_, j) => {
            const on = rnd(i * 100 + j, 7) > 0.68;
            if (!on) return null;
            const col = j % 3;
            const row = Math.floor(j / 3);
            return <rect key={j} x={b.x + 10 + col * (b.w - 20) / 3} y={vp.y - b.h * 0.9 + 14 + row * 34} width={(b.w - 30) / 3} height={10}
              fill={rnd(i * 100 + j, 8) > 0.35 ? amber(0.55) : cool(0.6)} />;
          })}
        </g>
      ))}
      {/* two futuristic spires */}
      <path d="M 180 1180 L 210 420 L 230 380 L 250 420 L 280 1180 Z" fill={N.n1} />
      <line x1={230} y1={400} x2={230} y2={1180} stroke={N.n6} strokeWidth={4} opacity={0.8} />
      <path d="M 820 1180 L 840 560 Q 880 470 920 560 L 940 1180 Z" fill={N.n1} />
      <ellipse cx={880} cy={640} rx={90} ry={16} fill="none" stroke={N.n6} strokeWidth={4} opacity={0.9} />
      <ellipse cx={880} cy={760} rx={70} ry={12} fill="none" stroke={amber(0.8)} strokeWidth={3} />
      <circle cx={230} cy={372} r={6 + Math.sin(t * 0.2) * 2} fill={C.amber} />
      {/* street */}
      <rect x={-600} y={vp.y} width={2280} height={1400} fill={N.n0} />
      <path d={`M -100 2300 L ${vp.x - 10} ${vp.y} L ${vp.x + 10} ${vp.y} L 1180 2300 Z`} fill={N.n1} />
      {[0.2, 0.4, 0.6, 0.8].map((z, i) => (
        <line key={i} x1={vp.x} y1={vp.y + (2300 - vp.y) * z * z} x2={vp.x} y2={vp.y + (2300 - vp.y) * (z * z + 0.04)} stroke={fg(0.35)}
          strokeWidth={2 + 10 * z} />
      ))}
      {/* streetlamps both sides */}
      {[0, 1, 2, 3, 4].map((i) => {
        const z = Math.pow(1 - i / 5, 2);
        return [-1, 1].map((side) => {
          const x = vp.x + side * (40 + 640 * z);
          const base = vp.y + 30 + 700 * z;
          const h = 40 + 520 * z;
          return (
            <g key={`${i}${side}`}>
              <rect x={x - side * 0} y={base - 6 + 10} width={20 * z + 4} height={140 * z + 20} fill={amber(0.18)} transform={`translate(${-10 * z} 0)`} />
              <line x1={x} y1={base} x2={x} y2={base - h} stroke={N.n0} strokeWidth={2 + 8 * z} />
              <line x1={x} y1={base - h} x2={x - side * (14 + 50 * z)} y2={base - h} stroke={N.n0} strokeWidth={2 + 6 * z} />
              <circle cx={x - side * (14 + 50 * z)} cy={base - h + 6} r={50 + 160 * z} fill="url(#clamp)" />
              <circle cx={x - side * (14 + 50 * z)} cy={base - h + 6} r={3 + 9 * z} fill={C.amber} />
            </g>
          );
        });
      })}
      {/* people: the one who stays (under the lamp), the one who leaves (walks into the distance), you */}
      <Figure x={250} y={1560} h={330} rimSide={1} />
      <Figure x={lx} y={ly} h={lh} view="back" walk={k > 0 && k < 1 ? wt / 24 : 0} rimSide={-1} opacity={1 - Math.max(0, k - 0.75) * 4} hair />
      {showYou && (
        <g>
          {/* you: back of head and shoulders in the foreground, lifted off the street by a cool backglow */}
          <ellipse cx={880} cy={1620} rx={380} ry={330} fill="url(#youGlow)" />
          <path d="M 560 2400 C 570 1900 650 1745 790 1705 L 822 1630 L 938 1630 L 970 1705 C 1110 1745 1190 1900 1200 2400 Z" fill={N.n0} />
          <ellipse cx={880} cy={1530} rx={92} ry={110} fill={N.n0} />
          <path d="M 812 1440 A 92 110 0 0 0 790 1580" fill="none" stroke={cool(0.9)} strokeWidth={7} strokeLinecap="round" />
          <path d="M 790 1705 C 650 1745 570 1900 560 2400" fill="none" stroke={cool(0.8)} strokeWidth={7} />
          <path d="M 970 1705 C 1110 1745 1190 1900 1200 2400" fill="none" stroke={cool(0.5)} strokeWidth={5} />
          <path d="M 948 1440 A 92 110 0 0 1 970 1560" fill="none" stroke={amber(0.5)} strokeWidth={4} strokeLinecap="round" />
        </g>
      )}
      {/* stone creeping over the image */}
      {petrify > 0 && (
        <g>
          <clipPath id="petri">
            <path d={`M -600 2400 L -600 ${2300 - petrify * 2700} ${Array.from({ length: 24 }, (_, i) => `L ${-600 + i * 100} ${2300 - petrify * 2700 + rnd(i, 3) * 120}`).join(" ")} L 1700 ${2300 - petrify * 2700} L 1700 2400 Z`} />
          </clipPath>
          <g clipPath="url(#petri)">
            <rect x={-600} y={-400} width={2280} height={2800} fill={N.n3} />
            <rect x={-600} y={-400} width={2280} height={2800} filter="url(#stoneTex)" />
          </g>
        </g>
      )}
      {/* rain on the glass we look through */}
      <Rain x={-200} y={-100} w={1500} h={2300} count={110} speed={26} len={110} color={fg(0.16)} slant={0.03} seed={5} />
      <GlassDrops x={-100} y={300} w={1280} h={1700} count={70} seed={8} color={fg(0.45)} />
      <rect x={-600} y={-400} width={640} height={2800} fill={N.n0} />
      <rect x={36} y={-400} width={8} height={2800} fill={cool(0.35)} />
    </svg>
  );
};

/* ------------------------------------------------------------------ set in stone (scene 6) */

const Carved: React.FC<{ d: string; depth?: number }> = ({ d, depth = 4 }) => (
  <g>
    <path d={d} fill={bg(0.55)} transform={`translate(${-depth} ${-depth})`} />
    <path d={d} fill={fg(0.16)} transform={`translate(${depth} ${depth})`} />
    <path d={d} fill={N.n2} />
  </g>
);

export const StoneRelief: React.FC<{ glow?: number }> = ({ glow = 0 }) => {
  const person = (x: number, y: number, h: number) => {
    const s = h / 100;
    return `M ${x - 7 * s} ${y - 94 * s} a ${7 * s} ${8 * s} 0 1 1 ${14 * s} 0 a ${7 * s} ${8 * s} 0 1 1 ${-14 * s} 0 Z M ${x - 13 * s} ${y - 80 * s} L ${x + 13 * s} ${y - 80 * s} L ${x + 17 * s} ${y - 40 * s} L ${x + 9 * s} ${y - 40 * s} L ${x + 9 * s} ${y} L ${x - 9 * s} ${y} L ${x - 9 * s} ${y - 40 * s} L ${x - 17 * s} ${y - 40 * s} Z`;
  };
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ overflow: "visible" }}>
      <defs>
        <filter id="rock" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.01 0.025" numOctaves="5" seed={9} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.22  0 0 0 0 0.33  0 0 0 0.85 0" />
        </filter>
        <radialGradient id="slabLight" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={C.fg} stopOpacity={0.12} />
          <stop offset="100%" stopColor={C.bg} stopOpacity={0.5} />
        </radialGradient>
      </defs>
      <rect x={-600} y={-400} width={2280} height={3000} fill={N.n0} />
      <g>
        <rect x={90} y={640} width={900} height={1160} rx={24} fill={N.n3} />
        <rect x={90} y={640} width={900} height={1160} rx={24} filter="url(#rock)" />
        <rect x={90} y={640} width={900} height={1160} rx={24} fill="url(#slabLight)" />
        <rect x={90} y={640} width={900} height={1160} rx={24} fill="none" stroke={fg(0.18)} strokeWidth={4} />
        {/* bevelled inner frame */}
        <rect x={140} y={690} width={800} height={1060} rx={10} fill="none" stroke={bg(0.5)} strokeWidth={10} />
        <rect x={146} y={696} width={800} height={1060} rx={10} fill="none" stroke={fg(0.1)} strokeWidth={4} />
        {/* carved year */}
        <text x={540} y={900} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={190} letterSpacing={12}
          fill={bg(0.55)} transform="translate(-5 -5)">2076</text>
        <text x={540} y={900} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={190} letterSpacing={12}
          fill={fg(0.2)} transform="translate(5 5)">2076</text>
        <text x={540} y={900} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={190} letterSpacing={12} fill={N.n2}>2076</text>
        {/* carved skyline and the three people */}
        <Carved d="M 170 1420 L 170 1300 L 240 1300 L 240 1240 L 300 1240 L 320 1080 L 340 1240 L 420 1240 L 420 1320 L 520 1320 L 520 1260 L 640 1260 L 660 1160 Q 700 1120 740 1160 L 760 1260 L 840 1260 L 840 1330 L 910 1330 L 910 1420 Z" depth={3} />
        <line x1={170} y1={1440} x2={910} y2={1440} stroke={bg(0.6)} strokeWidth={6} />
        <Carved d={person(300, 1690, 230)} />
        <Carved d={person(560, 1560, 90)} />
        <Carved d={person(780, 1700, 260)} />
        {/* cracks */}
        <path d="M 990 1000 L 930 1040 L 950 1090 L 900 1140" fill="none" stroke={bg(0.7)} strokeWidth={4} />
        <path d="M 90 1500 L 150 1520 L 140 1570 L 190 1600" fill="none" stroke={bg(0.7)} strokeWidth={4} />
        {glow > 0 && <rect x={90} y={640} width={900} height={1160} rx={24} fill="none" stroke={C.amber} strokeWidth={6} opacity={glow} />}
      </g>
    </svg>
  );
};
