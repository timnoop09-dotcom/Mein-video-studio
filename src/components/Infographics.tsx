import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';
import {easeOut, prog} from '../anim';
import {ACCENT, BG, FONT, INK} from '../theme';

// SVG infographic pieces (drawn inside the stage, so they move with the camera).

/** Stopwatch chip counting seconds: 0:00 -> 0:03. */
export const AnimatedCounter: React.FC<{g: number; at: number; perSec: number; to: number; x: number; y: number}> = ({g, at, perSec, to, x, y}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: g - at, fps, config: {damping: 11, stiffness: 160}});
  const n = Math.min(to, Math.max(0, Math.floor((g - at) / perSec) + 1));
  const tick = (g - at) % perSec;
  const bump = 1 + 0.1 * Math.max(0, 1 - tick / 6);
  if (g < at) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${pop * bump})`}>
      <rect x={-170} y={-62} width={340} height={124} rx={62} fill={BG} opacity={0.92} />
      <rect x={-170} y={-62} width={340} height={124} rx={62} fill="none" stroke={ACCENT} strokeWidth={6} />
      <g transform="translate(-100,0)">
        <circle r={36} fill="none" stroke={ACCENT} strokeWidth={7} />
        <rect x={-8} y={-52} width={16} height={12} rx={3} fill={ACCENT} />
        <line x1={0} y1={0} x2={0} y2={-24} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${n * 120 + tick * 4})`} />
      </g>
      <text x={40} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={INK}>{`0:0${n}`}</text>
    </g>
  );
};

/** Yellow crime-scene evidence marker. */
export const EvidenceTag: React.FC<{g: number; at: number; n: number; x: number; y: number; s?: number}> = ({g, at, n, x, y, s = 1}) => {
  const {fps} = useVideoConfig();
  if (g < at) return null;
  const p = spring({frame: g - at, fps, config: {damping: 9, stiffness: 200}});
  return (
    <g transform={`translate(${x},${y}) scale(${s * p})`}>
      <path d="M-48,0 L-30,-110 L30,-110 L48,0 Z" fill={ACCENT} />
      <path d="M-48,0 L-30,-110 L-22,-110 L-38,0 Z" fill="rgba(0,0,0,0.18)" />
      <text x={0} y={-30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={BG}>{n}</text>
    </g>
  );
};

/** Callout box with a leader line to a point. */
export const CalloutLabel: React.FC<{g: number; at: number; text: string; x: number; y: number; tx: number; ty: number; tally?: number}> = ({g, at, text, x, y, tx, ty, tally = 0}) => {
  const line = prog(g, at, at + 8, easeOut);
  const box = prog(g, at + 4, at + 12, easeOut);
  const w = 360;
  return (
    <g opacity={g < at ? 0 : 1}>
      <line x1={tx} y1={ty} x2={tx + (x - tx) * line} y2={ty + (y - ty) * line} stroke={ACCENT} strokeWidth={5} />
      <circle cx={tx} cy={ty} r={12 * line} fill={ACCENT} />
      <g transform={`translate(${x},${y}) scale(${0.8 + 0.2 * box})`} opacity={box}>
        <rect x={-w / 2} y={-70} width={w} height={140} rx={20} fill={BG} opacity={0.92} />
        <rect x={-w / 2} y={-70} width={w} height={140} rx={20} fill="none" stroke={ACCENT} strokeWidth={5} />
        <text x={0} y={-12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={INK}>{text}</text>
        {/* tally marks */}
        {Array.from({length: tally}).map((_, i) => {
          const on = prog(g, at + 10 + i * 4, at + 14 + i * 4);
          return <line key={i} x1={-40 + i * 40} y1={52} x2={-40 + i * 40 + 10 * on} y2={52 - 46 * on} stroke={ACCENT} strokeWidth={10} strokeLinecap="round" opacity={on > 0 ? 1 : 0} />;
        })}
      </g>
    </g>
  );
};

/** "Greatest discoveries in human history" timeline: FIRE, WHEEL, INTERNET ... PIZZA. */
export const HistoryTimeline: React.FC<{g: number; at: number; y: number}> = ({g, at, y}) => {
  const items = ['FIRE', 'WHEEL', 'INTERNET', 'THIS SLICE'];
  const bar = prog(g, at, at + 14, easeOut);
  if (g < at) return null;
  return (
    <g transform={`translate(0,${y})`}>
      <rect x={40} y={-100} width={1000} height={210} rx={28} fill={BG} opacity={0.9 * prog(g, at, at + 5)} />
      <line x1={120} y1={0} x2={120 + 840 * bar} y2={0} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
      {items.map((it, i) => {
        const x = 170 + i * 240;
        const p = prog(g, at + 4 + i * 5, at + 12 + i * 5, easeOut);
        const last = i === items.length - 1;
        const pulse = last ? 1 + 0.08 * Math.sin((g - at) / 3) * prog(g, at + 22, at + 30) : 1;
        return (
          <g key={it} transform={`translate(${x},0) scale(${p * pulse})`} opacity={p}>
            <circle r={last ? 22 : 14} fill={last ? ACCENT : INK} />
            <text y={64} textAnchor="middle" fontFamily={FONT} fontWeight={last ? 900 : 700} fontSize={last ? 46 : 38} fill={last ? ACCENT : INK} opacity={last ? 1 : 0.75}>
              {it}
            </text>
            {!last && (
              <line x1={-30} y1={-48} x2={30} y2={-48} stroke={INK} strokeWidth={0} />
            )}
          </g>
        );
      })}
      <text x={540} y={-48} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={INK} opacity={0.8 * prog(g, at + 2, at + 10)} letterSpacing="0.12em">
        GREATEST DISCOVERIES
      </text>
    </g>
  );
};

/** Twinkling 4-point stars. */
export const Sparkles: React.FC<{g: number; n: number; seed: number; cx: number; cy: number; rx: number; ry: number; amt: number; color?: string}> = ({g, n, seed, cx, cy, rx, ry, amt, color = '#FFE7A0'}) => (
  <g opacity={amt}>
    {Array.from({length: n}).map((_, i) => {
      const a = (i * 137.5 + seed * 31) % 360;
      const r = 0.35 + ((i * 53 + seed * 17) % 100) / 160;
      const x = cx + Math.cos((a * Math.PI) / 180) * rx * r;
      const y = cy + Math.sin((a * Math.PI) / 180) * ry * r - ((g * (1 + (i % 3))) % 120) * 0.4;
      const tw = 0.5 + 0.5 * Math.sin(g / 4 + i * 1.7);
      const s = (10 + (i % 4) * 7) * tw;
      return <path key={i} transform={`translate(${x},${y}) scale(${s / 16})`} d="M0,-16 L4,-4 L16,0 L4,4 L0,16 L-4,4 L-16,0 L-4,-4 Z" fill={color} />;
    })}
  </g>
);

/** Rotating god rays (screen blended). */
export const GodRays: React.FC<{g: number; cx: number; cy: number; amt: number; r?: number}> = ({g, cx, cy, amt, r = 1400}) => (
  <g transform={`translate(${cx},${cy}) rotate(${g * 0.6})`} opacity={amt} style={{mixBlendMode: 'screen'}}>
    {Array.from({length: 14}).map((_, i) => (
      <path key={i} transform={`rotate(${(i * 360) / 14})`} d={`M0,0 L${-r * 0.09},${-r} L${r * 0.09},${-r} Z`} fill="#FFD77A" opacity={0.22} />
    ))}
    <circle r={260} fill="url(#pizzaGlow)" />
  </g>
);

export const fadeIn = (g: number, a: number, b: number) => interpolate(g, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
