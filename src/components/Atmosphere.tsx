import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, amber, bg, fg, moon, red } from "../theme";
import { flicker, wobble } from "../lib/anim";

/** Shared SVG filters: rim light (light from upper-left), soft glow, blur levels. */
export const Defs: React.FC<{ id?: string }> = ({ id = "" }) => (
  <defs>
    <filter id={`rim${id}`} x="-20%" y="-20%" width="140%" height="140%">
      <feOffset in="SourceAlpha" dx="6" dy="4" result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="edge" />
      <feGaussianBlur in="edge" stdDeviation="1.2" result="edgeb" />
      <feFlood floodColor={C.fg} floodOpacity="0.85" />
      <feComposite in2="edgeb" operator="in" result="rim" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="rim" />
      </feMerge>
    </filter>
    <filter id={`rimR${id}`} x="-20%" y="-20%" width="140%" height="140%">
      <feOffset in="SourceAlpha" dx="-6" dy="4" result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="edge" />
      <feGaussianBlur in="edge" stdDeviation="1.2" result="edgeb" />
      <feFlood floodColor={C.fg} floodOpacity="0.85" />
      <feComposite in2="edgeb" operator="in" result="rim" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="rim" />
      </feMerge>
    </filter>
    <filter id={`rimRed${id}`} x="-20%" y="-20%" width="140%" height="140%">
      <feOffset in="SourceAlpha" dx="-7" dy="2" result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="edge" />
      <feGaussianBlur in="edge" stdDeviation="1.5" result="edgeb" />
      <feFlood floodColor={C.red} floodOpacity="0.95" />
      <feComposite in2="edgeb" operator="in" result="rim" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="rim" />
      </feMerge>
    </filter>
    <filter id={`glow${id}`} x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="14" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id={`blur4${id}`}><feGaussianBlur stdDeviation="4" /></filter>
    <filter id={`blur12${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" /></filter>
    <filter id={`blur30${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30" /></filter>
    <radialGradient id={`halo${id}`}>
      <stop offset="0%" stopColor={C.amber} stopOpacity="0.7" />
      <stop offset="35%" stopColor={C.amber} stopOpacity="0.2" />
      <stop offset="100%" stopColor={C.amber} stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`haloCold${id}`}>
      <stop offset="0%" stopColor={C.moon} stopOpacity="0.6" />
      <stop offset="35%" stopColor={C.moon} stopOpacity="0.18" />
      <stop offset="100%" stopColor={C.moon} stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`haloRed${id}`}>
      <stop offset="0%" stopColor={C.red} stopOpacity="0.7" />
      <stop offset="40%" stopColor={C.red} stopOpacity="0.2" />
      <stop offset="100%" stopColor={C.red} stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`haloMagenta${id}`}>
      <stop offset="0%" stopColor={C.magenta} stopOpacity="0.75" />
      <stop offset="35%" stopColor={C.magenta} stopOpacity="0.22" />
      <stop offset="100%" stopColor={C.magenta} stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`haloCyan${id}`}>
      <stop offset="0%" stopColor={C.cyan} stopOpacity="0.75" />
      <stop offset="35%" stopColor={C.cyan} stopOpacity="0.22" />
      <stop offset="100%" stopColor={C.cyan} stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`haloViolet${id}`}>
      <stop offset="0%" stopColor={C.violet} stopOpacity="0.75" />
      <stop offset="35%" stopColor={C.violet} stopOpacity="0.22" />
      <stop offset="100%" stopColor={C.violet} stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`haloDawn${id}`}>
      <stop offset="0%" stopColor={C.dawn} stopOpacity="0.75" />
      <stop offset="35%" stopColor={C.dawn} stopOpacity="0.22" />
      <stop offset="100%" stopColor={C.dawn} stopOpacity="0" />
    </radialGradient>
    <linearGradient id={`skyNeon${id}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={C.bg} />
      <stop offset="55%" stopColor={C.violet} stopOpacity="0.16" />
      <stop offset="100%" stopColor={C.magenta} stopOpacity="0.22" />
    </linearGradient>
    <linearGradient id={`wingGrad${id}`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor={C.violet} stopOpacity="0.95" />
      <stop offset="55%" stopColor={C.magenta} stopOpacity="0.75" />
      <stop offset="100%" stopColor={C.amber} stopOpacity="0.85" />
    </linearGradient>
    {/* episode 3: light from the cinema screen in front (top edge rim, cyan) */}
    <filter id={`rimScreen${id}`} x="-20%" y="-20%" width="140%" height="140%">
      <feOffset in="SourceAlpha" dx="0" dy="7" result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="edge" />
      <feGaussianBlur in="edge" stdDeviation="1.4" result="edgeb" />
      <feFlood floodColor={C.cyan} floodOpacity="0.9" />
      <feComposite in2="edgeb" operator="in" result="rim" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="rim" />
      </feMerge>
    </filter>
    <radialGradient id={`haloTeal${id}`}>
      <stop offset="0%" stopColor={C.teal} stopOpacity="0.75" />
      <stop offset="35%" stopColor={C.teal} stopOpacity="0.22" />
      <stop offset="100%" stopColor={C.teal} stopOpacity="0" />
    </radialGradient>
    <linearGradient id={`waterGrad${id}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={C.cyan} stopOpacity="0.55" />
      <stop offset="25%" stopColor={C.teal} stopOpacity="0.45" />
      <stop offset="100%" stopColor={C.bg} stopOpacity="0.95" />
    </linearGradient>
    <linearGradient id={`velvet${id}`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor={C.red} stopOpacity="0.28" />
      <stop offset="50%" stopColor={C.red} stopOpacity="0.62" />
      <stop offset="100%" stopColor={C.red} stopOpacity="0.28" />
    </linearGradient>
    <linearGradient id={`beamGrad${id}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={C.cyan} stopOpacity="0.32" />
      <stop offset="100%" stopColor={C.fg} stopOpacity="0.04" />
    </linearGradient>
    <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={C.bg} />
      <stop offset="55%" stopColor={C.moon} stopOpacity="0.13" />
      <stop offset="100%" stopColor={C.moon} stopOpacity="0.24" />
    </linearGradient>
  </defs>
);

/** Rolling fog: big blurred drifting ellipses. density 0..1.6 */
export const Fog: React.FC<{ density?: number; seed?: number; y?: number; height?: number; speed?: number; front?: boolean }> = ({
  density = 0.6,
  seed = 1,
  y = 900,
  height = 1100,
  speed = 1,
  front,
}) => {
  const f = useCurrentFrame();
  const n = 9;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <filter id={`fogblur${seed}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={front ? 50 : 38} />
        </filter>
      </defs>
      <g filter={`url(#fogblur${seed})`}>
        {Array.from({ length: n }).map((_, i) => {
          const r = random(`fog${seed}-${i}`);
          const r2 = random(`fogb${seed}-${i}`);
          const w = 380 + r * 520;
          const x = ((r2 * 1800 + f * (0.6 + r * 1.4) * speed) % 2000) - 460;
          const yy = y + (r - 0.5) * height + wobble(f, i + seed, 0.5) * 30;
          return (
            <ellipse key={i} cx={x} cy={yy} rx={w} ry={w * (0.22 + r2 * 0.12)} fill={C.moon} opacity={Math.min(0.6, density * (0.11 + r2 * 0.12))} />
          );
        })}
      </g>
    </svg>
  );
};

/** Film grain + vignette + optional red heartbeat pulse. Always on top. */
export const Grade: React.FC<{ vignette?: number; pulse?: number; tone?: "cold" | "warm" }> = ({ vignette = 0.75, pulse = 0, tone = "cold" }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background:
            tone === "warm"
              ? `radial-gradient(ellipse 90% 60% at 30% 85%, ${amber(0.16)} 0%, ${amber(0)} 70%)`
              : `linear-gradient(180deg, ${moon(0)} 25%, ${moon(0.08)} 60%, ${moon(0.04)} 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 60% at 50% 55%, ${bg(0)} 40%, ${bg(vignette)} 100%)`,
        }}
      />
      {pulse > 0 && (
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 65% at 50% 55%, ${red(0)} 50%, ${red(0.35 * pulse)} 100%)` }} />
      )}
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "screen" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={1080} height={1920} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Iron lantern on a stone cairn. lit 0..1 (smoke curls when going out). */
export const Lantern: React.FC<{ x: number; y: number; scale?: number; lit?: number; seed?: number; smoke?: number; red?: boolean; cairn?: boolean }> = ({
  x,
  y,
  scale = 1,
  lit = 1,
  seed = 0,
  smoke = 0,
  red: isRed,
  cairn = true,
}) => {
  const f = useCurrentFrame();
  const fl = flicker(f, seed) * lit;
  const col = isRed ? C.red : C.amber;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {lit > 0.01 && <circle cx={0} cy={-118} r={150 * fl} fill={isRed ? "url(#haloRed)" : "url(#halo)"} opacity={fl} />}
      {cairn && (
        <g fill={C.bg} stroke={fg(0.35)} strokeWidth={2.5}>
          <ellipse cx={0} cy={-8} rx={46} ry={16} />
          <path d="M-40 -10 Q -44 -34 -20 -38 L 22 -38 Q 44 -34 40 -10 Z" />
          <path d="M-28 -38 Q -32 -58 -10 -60 L 14 -60 Q 32 -56 28 -38 Z" />
        </g>
      )}
      {/* post + lantern cage */}
      <rect x={-4} y={-90} width={8} height={32} fill={C.bg} stroke={fg(0.45)} strokeWidth={2} />
      <path d="M-20 -150 L 20 -150 L 16 -92 L -16 -92 Z" fill={C.bg} stroke={fg(0.6)} strokeWidth={3} />
      <rect x={-14} y={-145} width={28} height={48} fill={col} opacity={0.12 + 0.75 * fl} />
      {lit > 0.05 && (
        <path
          d={`M0 ${-106} C -7 -116 -4 -126 ${0 + Math.sin(f * 0.7 + seed) * 2} ${-136 - 4 * fl} C 4 -126 7 -116 0 -106 Z`}
          fill={isRed ? C.fg : "#FFE3A3"}
          opacity={fl}
        />
      )}
      <path d="M-26 -150 L 0 -170 L 26 -150 Z" fill={C.bg} stroke={fg(0.6)} strokeWidth={3} />
      <circle cx={0} cy={-176} r={6} fill="none" stroke={fg(0.6)} strokeWidth={3} />
      {smoke > 0 && (
        <path
          d={`M0 -170 C ${-14} ${-200} ${16} ${-224} ${-4 + Math.sin(f * 0.15) * 8} ${-260} C ${-20} ${-290} ${14} ${-310} ${4} ${-340}`}
          fill="none"
          stroke={fg(0.45 * smoke)}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray="400"
          strokeDashoffset={400 - 400 * Math.min(1, smoke * 1.5)}
          filter="url(#blur4)"
        />
      )}
    </g>
  );
};

/** Night sea with moving wave lines, drawn in screen space band [y, y+h]. */
export const Sea: React.FC<{ y: number; h?: number; opacity?: number }> = ({ y, h = 500, opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={opacity}>
      <rect x={-600} y={y} width={2400} height={h} fill={moon(0.07)} />
      {Array.from({ length: 10 }).map((_, i) => {
        const yy = y + 12 + i * i * 4.5;
        const amp = 3 + i * 0.8;
        const ph = f * (0.04 + i * 0.006) + i;
        let d = `M -600 ${yy}`;
        for (let xx = -600; xx <= 1800; xx += 60) d += ` L ${xx} ${yy + Math.sin(xx * 0.012 + ph) * amp}`;
        return <path key={i} d={d} fill="none" stroke={moon(0.08 + i * 0.02)} strokeWidth={1.5 + i * 0.25} />;
      })}
    </g>
  );
};

export const Moon: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 70 }) => (
  <g>
    <circle cx={x} cy={y} r={r * 3.6} fill="url(#haloCold)" opacity={0.85} />
    <circle cx={x} cy={y} r={r} fill={moon(1)} />
    <circle cx={x - r * 0.15} cy={y - r * 0.15} r={r * 0.8} fill={fg(0.35)} />
    <circle cx={x + r * 0.3} cy={y + r * 0.2} r={r * 0.22} fill={moon(0.9)} />
    <circle cx={x - r * 0.35} cy={y + r * 0.35} r={r * 0.14} fill={moon(0.9)} />
  </g>
);
