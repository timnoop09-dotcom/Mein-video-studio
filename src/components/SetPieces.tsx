import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, fg, red } from "../theme";
import { flicker, wobble } from "../lib/anim";

/** Lonely cliff cabin. window 0..1 = glow, door 0..1 = open amount. Origin at ground centre. */
export const Cabin: React.FC<{ x: number; y: number; scale?: number; window?: number; smoke?: number }> = ({ x, y, scale = 1, window = 1, smoke = 1 }) => {
  const f = useCurrentFrame();
  const fl = flicker(f, 4) * window;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {window > 0.01 && <ellipse cx={-70} cy={-150} rx={300 * fl} ry={220 * fl} fill="url(#halo)" opacity={1.3 * fl} />}
      <g filter="url(#rim)">
        {/* chimney */}
        <rect x={90} y={-390} width={46} height={120} fill={C.bg} />
        {/* roof + walls */}
        <path d="M -260 -250 L 0 -420 L 260 -250 L 230 -250 L 230 0 L -230 0 L -230 -250 Z" fill={C.bg} />
      </g>
      {/* roof planks + wall boards */}
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={-230 + i * 57} y1={-246} x2={-230 + i * 57} y2={0} stroke={fg(0.06)} strokeWidth={3} />
      ))}
      <path d="M -250 -256 L 0 -414 L 250 -256" stroke={fg(0.3)} strokeWidth={4} fill="none" />
      {/* window */}
      <rect x={-150} y={-200} width={130} height={110} fill={amber(0.08 + 0.85 * fl)} stroke={fg(0.5)} strokeWidth={6} />
      <line x1={-85} y1={-200} x2={-85} y2={-90} stroke={C.bg} strokeWidth={8} />
      <line x1={-150} y1={-145} x2={-20} y2={-145} stroke={C.bg} strokeWidth={8} />
      {/* door */}
      <rect x={50} y={-180} width={90} height={180} fill={C.bg} stroke={fg(0.45)} strokeWidth={4} />
      <circle cx={124} cy={-90} r={5} fill={fg(0.6)} />
      {/* chimney smoke */}
      {smoke > 0 && (
        <path
          d={`M 113 -400 C ${90 + wobble(f, 1) * 20} -470 ${140 + wobble(f, 2) * 24} -520 ${110 + wobble(f, 3) * 30} -600 C ${80} -660 ${130 + wobble(f, 5) * 30} -720 ${100} -800`}
          stroke={fg(0.18 * smoke)}
          strokeWidth={26}
          fill="none"
          strokeLinecap="round"
          filter="url(#blur12)"
        />
      )}
    </g>
  );
};

/** Two stacked waveforms: "yours" and "theirs". match 0..1 morphs theirs into a copy of yours; red flags it. */
export const VoiceCompare: React.FC<{
  x: number;
  y: number;
  w?: number;
  match: number;
  redOn: number;
  labelA: string;
  labelB: string;
  appear?: number;
}> = ({ x, y, w = 900, match, redOn, labelA, labelB, appear = 1 }) => {
  const f = useCurrentFrame();
  const N = 64;
  const base = (i: number) => Math.abs(Math.sin(i * 0.55 + f * 0.25) * Math.sin(i * 0.13 + 1.3) + 0.35 * Math.sin(i * 1.7 + f * 0.4));
  const other = (i: number) => Math.abs(Math.sin(i * 1.31 + f * 0.6) * Math.cos(i * 0.37 + f * 0.11));
  const bars = (fn: (i: number) => number, col: string, oy: number) =>
    Array.from({ length: N }).map((_, i) => {
      const h = 8 + fn(i) * 70;
      return <rect key={i} x={x + (i * w) / N} y={oy - h / 2} width={w / N - 5} height={h} rx={3} fill={col} />;
    });
  const theirs = (i: number) => base(i) * match + other(i) * (1 - match);
  return (
    <g opacity={appear}>
      <rect x={x - 30} y={y - 80} width={w + 60} height={330} rx={14} fill={bg(0.82)} stroke={fg(0.25)} strokeWidth={2} />
      <text x={x} y={y - 36} fontFamily={FONT} fontWeight={800} fontSize={24} letterSpacing={3} fill={fg(0.8)}>{labelA}</text>
      {bars(base, fg(0.9), y + 22)}
      <text x={x} y={y + 108} fontFamily={FONT} fontWeight={800} fontSize={24} letterSpacing={3} fill={redOn > 0.5 ? C.red : fg(0.8)}>{labelB}</text>
      {bars(theirs, redOn > 0.5 ? C.red : fg(0.55), y + 168)}
    </g>
  );
};

/** Leaning standing stone with rim light. Origin bottom centre. */
export const Stone: React.FC<{ x: number; y: number; h: number; w?: number; lean?: number }> = ({ x, y, h, w = h * 0.32, lean = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${lean})`} filter="url(#rim)">
    <path d={`M ${-w / 2} 0 C ${-w / 2 - 6} ${-h * 0.5} ${-w * 0.35} ${-h * 0.95} ${-w * 0.05} ${-h} C ${w * 0.3} ${-h * 0.98} ${w * 0.5} ${-h * 0.6} ${w / 2} 0 Z`} fill={C.bg} />
  </g>
);

/** Hearth fire in Blood Red with a Cold White core. Origin at base centre. */
export const Fire: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => {
  const f = useCurrentFrame();
  const flame = (i: number, hgt: number, col: string, wdt: number) => {
    const sway = Math.sin(f * 0.35 + i * 2) * 10 + Math.sin(f * 0.8 + i) * 5;
    const hh = hgt * (0.85 + 0.15 * Math.sin(f * 0.5 + i * 1.3));
    return <path key={`${col}${i}`} d={`M ${-wdt} 0 C ${-wdt} ${-hh * 0.5} ${sway * 0.5} ${-hh * 0.7} ${sway} ${-hh} C ${sway * 0.3 + wdt * 0.4} ${-hh * 0.6} ${wdt} ${-hh * 0.4} ${wdt} 0 Z`} fill={col} transform={`translate(${(i - 1) * 34} 0)`} />;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={-60} rx={260} ry={200} fill="url(#haloRed)" opacity={0.8 + 0.2 * Math.sin(f * 0.7)} />
      <ellipse cx={0} cy={-80} rx={340} ry={260} fill="url(#halo)" opacity={0.6 + 0.15 * Math.sin(f * 0.9)} />
      {[0, 1, 2].map((i) => flame(i, 170 - Math.abs(i - 1) * 50, red(0.95), 40))}
      {[0, 1, 2].map((i) => flame(i, 120 - Math.abs(i - 1) * 35, amber(0.95), 28))}
      {[0, 1, 2].map((i) => flame(i, 60 - Math.abs(i - 1) * 20, fg(0.9), 12))}
      <path d="M -110 4 L 110 -10 M -100 -8 L 100 6" stroke={C.bg} strokeWidth={22} strokeLinecap="round" />
    </g>
  );
};
