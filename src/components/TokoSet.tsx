import React from "react";
import { random, useCurrentFrame } from "remotion";
import { FONT } from "../theme";
import { flicker } from "../lib/anim";
import { Brick, TK } from "./characters/Tokoloshe";

const ice = (a: number) => `rgba(191,230,255,${a})`;
const warn = (a: number) => `rgba(245,197,24,${a})`;
const amb = (a: number) => `rgba(255,170,60,${a})`;

/* ================================================================= LAB */

/** yellow/black hazard floor in perspective: dark tiles + a broad diagonal-striped warning band */
export const HazardFloor: React.FC<{ y0: number; y1: number; band?: number; x0?: number; x1?: number }> = ({ y0, y1, band = 150, x0 = -700, x1 = 1800 }) => {
  const stripes: string[] = [];
  for (let i = Math.floor(x0 / 70) - 4; i < Math.ceil(x1 / 70) + 4; i++) {
    const x = i * 70;
    stripes.push(`M ${x} ${y0} L ${x + 35} ${y0} L ${x + 35 - band * 0.6} ${y0 + band} L ${x - band * 0.6} ${y0 + band} Z`);
  }
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0 + 800} fill="#121318" />
      {Array.from({ length: 9 }).map((_, i) => {
        const yy = y0 + band + 20 + i * i * 16 + i * 40;
        return <path key={"t" + i} d={`M ${x0} ${yy} L ${x1} ${yy}`} stroke="rgba(255,255,255,0.06)" strokeWidth={3} />;
      })}
      {Array.from({ length: Math.ceil((x1 - x0) / 180) }).map((_, i) => (
        <path key={"v" + i} d={`M ${x0 + i * 180} ${y0 + band} L ${x0 + i * 180 + (x0 + i * 180 - 540) * 2.5} ${y1 + 600}`} stroke="rgba(255,255,255,0.05)" strokeWidth={3} />
      ))}
      <rect x={x0} y={y0} width={x1 - x0} height={band} fill={TK.warn} />
      <path d={stripes.join(" ")} fill="#121318" />
      <rect x={x0} y={y0} width={x1 - x0} height={band} fill="url(#hzShade)" />
      <defs>
        <linearGradient id="hzShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>
    </g>
  );
};

/** glass containment cylinder. Origin = bottom centre. glow: colour of the inner light; lit 0..1 */
export const Cylinder: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  cell?: string;
  warnSign?: boolean;
  glow?: string;
  lit?: number;
  dim?: number;
  children?: React.ReactNode;
}> = ({ x, y, w = 220, h = 640, label, cell, warnSign, glow = "#5FA8D3", lit = 0.4, dim = 0, children }) => {
  const f = useCurrentFrame();
  const fl = 0.9 + 0.1 * Math.sin(f * 0.5 + x);
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* light pool on the floor */}
      <ellipse cx={0} cy={10} rx={w * 1.1} ry={40} fill={glow} opacity={0.25 * lit * fl} filter="url(#blur12)" />
      {/* base */}
      <path d={`M ${-w / 2 - 26} 0 L ${w / 2 + 26} 0 L ${w / 2 + 16} -60 L ${-w / 2 - 16} -60 Z`} fill="#2A2D36" />
      <rect x={-w / 2 - 16} y={-70} width={w + 32} height={14} fill="#3B3F4B" />
      <rect x={-w / 2 - 26} y={-8} width={w + 52} height={8} fill={TK.warn} opacity={0.8} />
      {/* liquid + content */}
      <rect x={-w / 2} y={-60 - h} width={w} height={h} fill={glow} opacity={0.12 + 0.3 * lit} />
      <g opacity={1 - dim * 0.6}>{children}</g>
      <rect x={-w / 2} y={-60 - h} width={w} height={h} fill={glow} opacity={0.08 + 0.18 * lit} />
      {/* bubbles */}
      {Array.from({ length: 7 }).map((_, i) => {
        const ph = (f * 0.012 + random(label + i)) % 1;
        return <circle key={i} cx={-w / 2 + 20 + random(label + "x" + i) * (w - 40)} cy={-70 - ph * h} r={3 + random(label + "r" + i) * 5} fill="none" stroke={ice(0.5 * (1 - ph))} strokeWidth={2} />;
      })}
      {/* glass highlights */}
      <rect x={-w / 2 + 14} y={-50 - h} width={14} height={h - 20} fill="rgba(255,255,255,0.22)" />
      <rect x={w / 2 - 34} y={-50 - h} width={6} height={h - 20} fill="rgba(255,255,255,0.12)" />
      <rect x={-w / 2} y={-60 - h} width={w} height={h} fill="none" stroke={ice(0.35 + 0.5 * lit)} strokeWidth={4} />
      {/* top cap */}
      <path d={`M ${-w / 2 - 16} ${-60 - h} L ${w / 2 + 16} ${-60 - h} L ${w / 2 + 26} ${-120 - h} L ${-w / 2 - 26} ${-120 - h} Z`} fill="#2A2D36" />
      <rect x={-w / 2 - 6} y={-74 - h} width={w + 12} height={10} fill={glow} opacity={0.4 + 0.6 * lit} />
      {/* tubes */}
      <path d={`M ${-w / 4} ${-120 - h} C ${-w / 4} ${-200 - h} ${-w} ${-220 - h} ${-w} ${-400 - h}`} stroke="#22252D" strokeWidth={18} fill="none" />
      <path d={`M ${w / 4} ${-120 - h} C ${w / 4} ${-200 - h} ${w} ${-220 - h} ${w} ${-400 - h}`} stroke="#22252D" strokeWidth={18} fill="none" />
      {/* label plate */}
      <rect x={-w / 2 - 6} y={-50} width={w + 12} height={38} rx={4} fill="#0D0F14" stroke={ice(0.4)} strokeWidth={2} />
      <text x={0} y={-24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={label.length > 10 ? 19 : 22} fill="#E8EEF5" letterSpacing={1}>
        {label}
      </text>
      {cell && (
        <g transform={`translate(0 ${-150 - h})`}>
          <rect x={-90} y={-26} width={180} height={44} rx={6} fill="#0D0F14" stroke={TK.warn} strokeWidth={3} />
          <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={TK.warn} letterSpacing={2}>
            {cell}
          </text>
        </g>
      )}
      {warnSign && (
        <g transform={`translate(${w / 2 + 40} ${-h * 0.55})`}>
          <path d="M 0 -44 L 42 30 L -42 30 Z" fill={TK.warn} stroke="#14120C" strokeWidth={5} strokeLinejoin="round" />
          <rect x={-4} y={-18} width={8} height={30} rx={3} fill="#14120C" />
          <circle cx={0} cy={20} r={5} fill="#14120C" />
        </g>
      )}
    </g>
  );
};

/** silhouettes floating inside the other cylinders. Origin = feet. */
export const KuchisakeSil: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y + Math.sin(f * 0.05) * 6}) scale(${s})`}>
      <path d="M -50 0 L -60 -260 C -64 -330 -40 -360 0 -362 C 40 -360 64 -330 60 -260 L 50 0 Z" fill="#17151C" />
      <path d="M -46 -380 C -70 -380 -80 -330 -76 -240 L -50 -250 L -40 -380 Z M 46 -380 C 70 -380 80 -330 76 -240 L 50 -250 L 40 -380 Z" fill="#0A090D" />
      <ellipse cx={0} cy={-400} rx={36} ry={44} fill="#D9D2C8" />
      <path d="M -40 -420 C -40 -460 40 -460 40 -420 L 46 -380 C 30 -410 -30 -410 -46 -380 Z" fill="#0A090D" />
      <path d="M -26 -392 L 26 -392 L 22 -366 L -22 -366 Z" fill="#F2F2F2" />
      <path d="M -24 -380 Q 0 -372 24 -380" stroke="#B91C1C" strokeWidth={2} fill="none" />
      <circle cx={-12} cy={-408} r={3} fill="#B91C1C" />
      <circle cx={12} cy={-408} r={3} fill="#B91C1C" />
    </g>
  );
};
export const DraugrSil: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y + Math.sin(f * 0.05 + 1) * 6}) scale(${s})`}>
      <path d="M -40 0 L -30 -200 L -60 -220 L -66 -330 L 66 -330 L 60 -220 L 30 -200 L 40 0 Z" fill="#232830" />
      <path d="M -66 -320 L -90 -160 M 66 -320 L 90 -160" stroke="#232830" strokeWidth={22} strokeLinecap="round" />
      <path d="M -50 -330 L -40 -290 L 40 -290 L 50 -330 Z" fill="#3A3226" />
      <ellipse cx={0} cy={-380} rx={34} ry={46} fill="#5E665F" />
      <path d="M -30 -350 C -30 -300 30 -300 30 -350 Z" fill="#8C8676" />
      <circle cx={-13} cy={-392} r={7} fill="#0A0C10" />
      <circle cx={13} cy={-392} r={7} fill="#0A0C10" />
      <circle cx={-13} cy={-392} r={3} fill="#7FD3FF" />
      <circle cx={13} cy={-392} r={3} fill="#7FD3FF" />
      <path d="M -36 -410 L -60 -460 L -30 -420 M 36 -410 L 60 -460 L 30 -420" stroke="#8C8676" strokeWidth={6} fill="none" />
    </g>
  );
};
export const MothmanSil: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const flap = Math.sin(f * 0.06) * 6;
  return (
    <g transform={`translate(${x} ${y + Math.sin(f * 0.05 + 2) * 6}) scale(${s})`}>
      <path d={`M -20 -330 C -80 ${-400 + flap} -120 ${-320 + flap} -100 -120 C -70 -200 -40 -220 -20 -200 Z`} fill="#141218" />
      <path d={`M 20 -330 C 80 ${-400 + flap} 120 ${-320 + flap} 100 -120 C 70 -200 40 -220 20 -200 Z`} fill="#141218" />
      <path d="M -26 0 L -30 -340 C -30 -380 30 -380 30 -340 L 26 0 Z" fill="#1C1A22" />
      <ellipse cx={0} cy={-370} rx={28} ry={34} fill="#1C1A22" />
      <circle cx={-12} cy={-374} r={9} fill="#EF4444" />
      <circle cx={12} cy={-374} r={9} fill="#EF4444" />
      <circle cx={0} cy={-374} r={40} fill="rgba(239,68,68,0.15)" filter="url(#blur12)" />
    </g>
  );
};

/** more dark shapes for the containment row. Origin = feet, ≈ 400–460 tall. */
export type SilKind = "wendigo" | "banshee" | "krampus" | "llorona" | "skinwalker" | "babayaga" | "jerseydevil" | "chupacabra" | "kappa" | "golem";
export const CreatureSil: React.FC<{ kind: SilKind; x: number; y: number; s?: number; seed?: number }> = ({ kind, x, y, s = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f * 0.05 + seed) * 6;
  const D = "#15141B";
  const D2 = "#22202A";
  const eye = (cx: number, cy: number, c: string, r = 5) => (
    <g>
      <circle cx={cx} cy={cy} r={r * 3} fill={c} opacity={0.25} filter="url(#blur4)" />
      <circle cx={cx} cy={cy} r={r} fill={c} />
    </g>
  );
  let body: React.ReactNode = null;
  switch (kind) {
    case "wendigo":
      body = (
        <g>
          <path d="M -24 0 L -30 -260 L -56 -300 L -50 -350 L 50 -350 L 56 -300 L 30 -260 L 24 0 Z" fill={D} />
          <path d="M -50 -340 C -80 -250 -90 -170 -84 -90 M 50 -340 C 80 -250 90 -170 84 -90" stroke={D} strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M -84 -90 l -8 30 M -84 -90 l 4 32 M 84 -90 l 8 30 M 84 -90 l -4 32" stroke="#D9D2C2" strokeWidth={4} />
          <path d="M -30 -360 C -36 -420 36 -420 30 -360 L 18 -330 L -18 -330 Z" fill="#D9D2C2" />
          <path d="M -24 -404 L -70 -460 L -96 -450 M -50 -436 L -60 -486 M 24 -404 L 70 -460 L 96 -450 M 50 -436 L 60 -486" stroke="#B9B0A0" strokeWidth={7} fill="none" strokeLinecap="round" />
          <ellipse cx={-12} cy={-382} rx={7} ry={9} fill="#0A0A0F" />
          <ellipse cx={12} cy={-382} rx={7} ry={9} fill="#0A0A0F" />
          {eye(-12, -382, "#E8F4FF", 2.5)}
          {eye(12, -382, "#E8F4FF", 2.5)}
        </g>
      );
      break;
    case "banshee":
      body = (
        <g opacity={0.9}>
          <path d={`M -40 -320 C -70 -200 -90 -100 -80 -30 Q -60 -10 -40 -40 Q -20 -10 0 -40 Q 20 -10 40 -40 Q 60 -10 80 -30 C 90 -100 70 -200 40 -320 Z`} fill="#C9D3DE" />
          <path d="M -46 -400 C -90 -380 -100 -260 -90 -170 L -50 -250 L -40 -380 Z M 46 -400 C 90 -380 100 -260 90 -170 L 50 -250 L 40 -380 Z" fill="#2A2C34" />
          <ellipse cx={0} cy={-370} rx={32} ry={40} fill="#E6ECF2" />
          <ellipse cx={-12} cy={-378} rx={6} ry={8} fill="#1A1C24" />
          <ellipse cx={12} cy={-378} rx={6} ry={8} fill="#1A1C24" />
          <ellipse cx={0} cy={-348} rx={9} ry={14} fill="#1A1C24" />
          <path d="M -40 -300 L -110 -230 M 40 -300 L 110 -230" stroke="#C9D3DE" strokeWidth={12} strokeLinecap="round" />
        </g>
      );
      break;
    case "krampus":
      body = (
        <g>
          <path d="M -60 0 L -50 -160 L -80 -200 L -80 -320 C -60 -350 60 -350 80 -320 L 80 -200 L 50 -160 L 60 0 Z" fill={D} />
          <path d="M -80 -310 C -110 -240 -120 -170 -110 -100 M 80 -310 C 110 -240 120 -170 110 -100" stroke={D} strokeWidth={24} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={-370} rx={40} ry={44} fill={D2} />
          <path d="M -30 -400 C -70 -440 -80 -500 -50 -530 C -60 -490 -40 -460 -16 -410 Z M 30 -400 C 70 -440 80 -500 50 -530 C 60 -490 40 -460 16 -410 Z" fill="#3A2E24" />
          <path d="M -6 -346 C -10 -300 10 -280 4 -240" stroke="#B91C1C" strokeWidth={10} fill="none" strokeLinecap="round" />
          {eye(-15, -380, "#F5C518", 4)}
          {eye(15, -380, "#F5C518", 4)}
          <path d="M -70 -260 Q 0 -200 70 -260" stroke="#7E838C" strokeWidth={5} strokeDasharray="10 6" fill="none" />
        </g>
      );
      break;
    case "llorona":
      body = (
        <g>
          <path d="M -36 -330 C -60 -220 -100 -80 -110 0 L 110 0 C 100 -80 60 -220 36 -330 Z" fill="#E4E7EC" />
          <path d="M -36 -330 C -40 -230 -60 -100 -50 0 L -110 0 C -100 -80 -60 -220 -36 -330 Z" fill="#B8BEC8" />
          <path d="M -44 -410 C -60 -400 -70 -330 -64 -280 L 64 -280 C 70 -330 60 -400 44 -410 C 20 -430 -20 -430 -44 -410 Z" fill="#CDD3DC" opacity={0.9} />
          <ellipse cx={0} cy={-370} rx={26} ry={32} fill="#1C1D24" />
          <path d="M -36 -320 L -20 -372 M 36 -320 L 20 -372" stroke="#E4E7EC" strokeWidth={14} strokeLinecap="round" />
          {eye(-9, -374, "#9FB8E0", 2.5)}
          {eye(9, -374, "#9FB8E0", 2.5)}
        </g>
      );
      break;
    case "skinwalker":
      body = (
        <g>
          <path d="M -40 0 L -50 -140 L -90 -220 C -80 -300 40 -330 70 -280 L 60 -150 L 40 0 Z" fill={D} />
          <path d="M -70 -260 C -120 -200 -130 -120 -120 -30 M 50 -280 C 100 -220 110 -140 100 -40" stroke={D} strokeWidth={16} fill="none" strokeLinecap="round" />
          <path d="M -120 -30 l -10 30 M -120 -30 l 6 30 M 100 -40 l 10 30 M 100 -40 l -6 30" stroke="#C8BFA8" strokeWidth={4} />
          <path d="M -60 -300 L 20 -340 L 90 -330 L 120 -300 L 60 -290 L 20 -270 Z" fill="#C9C2B2" />
          <path d="M -20 -332 L -10 -380 L 10 -334 M 10 -338 L 26 -382 L 34 -336" fill="#C9C2B2" stroke="#C9C2B2" strokeWidth={4} />
          <path d="M 60 -306 L 110 -302" stroke="#3A3226" strokeWidth={4} />
          {eye(30, -318, "#E85D3A", 3.5)}
        </g>
      );
      break;
    case "babayaga":
      body = (
        <g>
          <path d="M -70 0 C -80 -100 -70 -200 -30 -270 C 10 -300 50 -280 60 -240 C 70 -160 80 -80 70 0 Z" fill={D} />
          <path d="M -40 -270 C -60 -320 -20 -360 20 -350 C 60 -340 70 -300 50 -260 Z" fill="#4A2A2A" />
          <path d="M 30 -300 L 74 -282 L 36 -290" fill="#B59E86" />
          {eye(18, -306, "#9FE870", 3)}
          <path d="M 60 -200 L 110 -150 L 120 0" stroke="#3A2A1C" strokeWidth={10} fill="none" />
          <path d="M 120 0 L 100 -40 M 120 0 L 140 -40 M 120 0 L 120 -46" stroke="#6E5226" strokeWidth={5} />
        </g>
      );
      break;
    case "jerseydevil":
      body = (
        <g>
          <path d={`M -10 -280 C -70 -380 -150 -360 -160 -240 C -120 -270 -80 -260 -40 -220 Z M 10 -280 C 70 -380 150 -360 160 -240 C 120 -270 80 -260 40 -220 Z`} fill="#1E1A20" />
          <path d="M -30 0 L -36 -120 L -50 -150 L -40 -280 L 40 -280 L 50 -150 L 36 -120 L 30 0 Z" fill={D} />
          <path d="M -36 0 l -10 0 M 36 0 l 10 0" stroke="#2A2A2A" strokeWidth={10} />
          <path d="M 30 -160 C 90 -120 110 -60 80 -20 L 96 -10 L 70 -12" stroke={D} strokeWidth={8} fill="none" />
          <path d="M -26 -280 L -10 -330 L 40 -370 L 56 -350 L 20 -300 L 26 -280 Z" fill={D2} />
          <path d="M -10 -330 L -24 -370 M 6 -340 L 0 -382" stroke={D2} strokeWidth={7} strokeLinecap="round" />
          {eye(20, -344, "#EF4444", 3.5)}
        </g>
      );
      break;
    case "chupacabra":
      body = (
        <g>
          <path d="M -110 -60 C -110 -160 -40 -200 30 -190 C 90 -180 110 -120 100 -60 L 80 0 L 50 0 L 60 -60 L -60 -60 L -70 0 L -100 0 Z" fill={D} />
          {Array.from({ length: 9 }).map((_, i) => (
            <path key={i} d={`M ${-90 + i * 20} ${-170 - Math.sin((i / 8) * Math.PI) * 30} l 8 -34 l 8 34 Z`} fill="#3A2E3A" />
          ))}
          <path d="M 80 -170 C 110 -210 150 -200 160 -170 C 150 -150 110 -140 90 -140 Z" fill={D2} />
          <ellipse cx={128} cy={-180} rx={12} ry={9} fill="#0A0A0F" />
          {eye(128, -180, "#B5F23C", 4)}
          <path d="M -110 -80 C -150 -90 -170 -60 -180 -30" stroke={D} strokeWidth={8} fill="none" />
        </g>
      );
      break;
    case "kappa":
      body = (
        <g>
          <path d="M -50 0 L -56 -140 C -70 -200 70 -200 56 -140 L 50 0 Z" fill="#1E2A22" />
          <ellipse cx={30} cy={-140} rx={50} ry={70} fill="#2C3A30" />
          <ellipse cx={0} cy={-240} rx={50} ry={46} fill="#2A3A2E" />
          <ellipse cx={0} cy={-282} rx={34} ry={10} fill="#9FC7B8" />
          <path d="M -48 -260 L -60 -300 L -36 -276 M 48 -260 L 60 -300 L 36 -276" fill="#16201A" stroke="#16201A" strokeWidth={6} />
          <path d="M -14 -220 L 0 -200 L 14 -220 Z" fill="#C9A43A" />
          {eye(-18, -244, "#F5C518", 4)}
          {eye(18, -244, "#F5C518", 4)}
          <path d="M -56 -140 L -90 -60 M 56 -140 L 90 -60" stroke="#1E2A22" strokeWidth={14} strokeLinecap="round" />
        </g>
      );
      break;
    case "golem":
      body = (
        <g>
          <path d="M -70 0 L -60 -150 L 60 -150 L 70 0 L 20 0 L 14 -90 L -14 -90 L -20 0 Z" fill="#3A2C24" />
          <path d="M -90 -150 L -100 -320 L 100 -320 L 90 -150 Z" fill="#4A382C" />
          <path d="M -100 -310 L -140 -120 L -100 -110 L -76 -280 M 100 -310 L 140 -120 L 100 -110 L 76 -280" fill="#3A2C24" />
          <rect x={-40} y={-400} width={80} height={80} rx={8} fill="#4A382C" />
          <path d="M -40 -250 L 20 -230 L -10 -190 M 30 -300 L 60 -270" stroke="#1A120C" strokeWidth={4} fill="none" />
          <path d="M -24 -350 L 24 -350" stroke="#F59E0B" strokeWidth={5} />
          {eye(-16, -372, "#F59E0B", 4)}
          {eye(16, -372, "#F59E0B", 4)}
          <path d="M -30 -200 L -18 -176 L -6 -200 L 6 -176 L 18 -200 L 30 -176" stroke="#F59E0B" strokeWidth={4} fill="none" opacity={0.8} />
        </g>
      );
      break;
  }
  return <g transform={`translate(${x} ${y + bob}) scale(${s})`}>{body}</g>;
};

/** red radial speedlines (manga-style) around centre (cx,cy) */
export const Speedlines: React.FC<{ cx: number; cy: number; amount?: number; color?: string }> = ({ cx, cy, amount = 1, color = "#DC2626" }) => {
  const f = useCurrentFrame();
  const parts: string[] = [];
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2 + random("sl" + i + Math.floor(f / 2)) * 0.05;
    const r0 = 330 + random("r" + i + Math.floor(f / 2)) * 260;
    const r1 = 1800;
    const w = 0.012 + random("w" + i) * 0.02;
    parts.push(
      `M ${cx + Math.cos(a) * r0} ${cy + Math.sin(a) * r0} L ${cx + Math.cos(a - w) * r1} ${cy + Math.sin(a - w) * r1} L ${cx + Math.cos(a + w) * r1} ${cy + Math.sin(a + w) * r1} Z`,
    );
  }
  return <path d={parts.join(" ")} fill={color} opacity={0.75 * amount} />;
};

/* ================================================================= VILLAGE */

export const DuskSky: React.FC<{ night?: number }> = ({ night = 0 }) => (
  <g>
    <defs>
      <linearGradient id="tkDusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#120C24" />
        <stop offset="45%" stopColor="#3B2560" />
        <stop offset="75%" stopColor="#8A4A78" />
        <stop offset="100%" stopColor="#E08A5A" />
      </linearGradient>
    </defs>
    <rect x={-600} y={-400} width={2300} height={1700} fill="url(#tkDusk)" />
    <rect x={-600} y={-400} width={2300} height={1700} fill="#05060C" opacity={night * 0.8} />
  </g>
);

export const Stars: React.FC<{ n?: number; h?: number; seed?: string; y0?: number }> = ({ n = 90, h = 900, seed = "st", y0 = -300 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const tw = 0.5 + 0.5 * Math.sin(f * 0.1 + i * 1.7);
        return <circle key={i} cx={-500 + random(seed + i) * 2100} cy={y0 + random(seed + "y" + i) * h} r={1 + random(seed + "r" + i) * 2.4} fill="#F4F1FF" opacity={0.3 + 0.6 * tw * random(seed + "o" + i)} />;
      })}
    </g>
  );
};

/** round hut with conical thatch roof. Origin = bottom centre, ≈ (w × 1.15w). */
export const Rondavel: React.FC<{ x: number; y: number; w?: number; lit?: number; door?: boolean; night?: number; bricks?: boolean }> = ({ x, y, w = 200, lit = 0, door = true, night = 0, bricks = false }) => {
  const f = useCurrentFrame();
  const h = w * 0.55;
  const fl = flicker(f, x);
  const wallC = night ? "#4A3326" : "#A8714C";
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={4} rx={w * 0.62} ry={w * 0.08} fill="#000" opacity={0.35} />
      {/* wall */}
      <path d={`M ${-w / 2} ${-h} L ${-w / 2} 0 Q 0 ${w * 0.12} ${w / 2} 0 L ${w / 2} ${-h} Z`} fill={wallC} />
      <path d={`M ${w * 0.18} ${-h} L ${w * 0.18} ${w * 0.08} Q ${w * 0.36} ${w * 0.06} ${w / 2} 0 L ${w / 2} ${-h} Z`} fill="#000" opacity={0.25} />
      <path d={`M ${-w / 2} ${-h * 0.25} Q 0 ${-h * 0.25 + w * 0.12} ${w / 2} ${-h * 0.25}`} stroke={night ? "#2A1C14" : "#7C4A2E"} strokeWidth={w * 0.05} fill="none" />
      {door && (
        <g>
          <path d={`M ${-w * 0.1} ${w * 0.055} L ${-w * 0.1} ${-h * 0.72} Q 0 ${-h * 0.82} ${w * 0.1} ${-h * 0.72} L ${w * 0.1} ${w * 0.055} Z`} fill={lit > 0 ? amb(0.5 + 0.4 * lit * fl) : "#1A110C"} />
          {lit > 0 && <ellipse cx={0} cy={-h * 0.3} rx={w * 0.35} ry={h * 0.6} fill={amb(0.15 * lit)} filter="url(#blur12)" />}
        </g>
      )}
      <rect x={w * 0.24} y={-h * 0.72} width={w * 0.1} height={w * 0.08} fill={lit > 0 ? amb(0.6 * lit * fl) : "#1A110C"} />
      {/* thatch roof */}
      <path d={`M ${-w * 0.62} ${-h + w * 0.04} L 0 ${-h - w * 0.62} L ${w * 0.62} ${-h + w * 0.04} Q 0 ${-h + w * 0.14} ${-w * 0.62} ${-h + w * 0.04} Z`} fill={night ? "#3A2C18" : "#8A6A34"} />
      <path d={`M ${w * 0.1} ${-h - w * 0.52} L ${w * 0.62} ${-h + w * 0.04} Q ${w * 0.4} ${-h + w * 0.1} ${w * 0.2} ${-h + w * 0.11} Z`} fill="#000" opacity={0.25} />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M ${(i - 4) * w * 0.02} ${-h - w * 0.55} L ${(i - 4) * w * 0.15} ${-h + w * 0.08}`} stroke={night ? "#2A1E10" : "#6E5226"} strokeWidth={Math.max(1.5, w * 0.008)} />
      ))}
      <path d={`M ${-w * 0.03} ${-h - w * 0.6} L 0 ${-h - w * 0.72} L ${w * 0.03} ${-h - w * 0.6} Z`} fill={night ? "#2A1E10" : "#6E5226"} />
      {bricks && (
        <g transform={`translate(${-w * 0.36} ${w * 0.02})`}>
          {[0, 1, 2, 3].map((r) => [0, 1].map((c) => <Brick key={r + "-" + c} x={(c - 0.5) * w * 0.16 + (r % 2) * w * 0.04} y={-r * w * 0.06} w={w * 0.15} h={w * 0.06} />))}
        </g>
      )}
    </g>
  );
};

export const Hill: React.FC<{ y: number; amp: number; col: string; seed: number; x0?: number; x1?: number }> = ({ y, amp, col, seed, x0 = -600, x1 = 1700 }) => {
  let d = `M ${x0} ${y + 2000} L ${x0} ${y}`;
  for (let x = x0; x <= x1; x += 60) {
    d += ` L ${x} ${y - amp * (0.5 + 0.5 * Math.sin(x * 0.004 + seed) * Math.cos(x * 0.0017 + seed * 2))}`;
  }
  d += ` L ${x1} ${y + 2000} Z`;
  return <path d={d} fill={col} />;
};

export const GrassTufts: React.FC<{ y: number; n?: number; h?: number; col?: string; seed?: string; x0?: number; x1?: number }> = ({ y, n = 40, h = 60, col = "#8C7A3E", seed = "g", x0 = -300, x1 = 1400 }) => {
  const f = useCurrentFrame();
  const parts: string[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + random(seed + i) * (x1 - x0);
    const yy = y + random(seed + "y" + i) * 40;
    for (let k = 0; k < 5; k++) {
      const hh = h * (0.5 + random(seed + i + "h" + k) * 0.7);
      const lean = (k - 2) * 8 + Math.sin(f * 0.05 + i) * 4;
      parts.push(`M ${x + k * 4 - 10} ${yy} Q ${x + k * 4 - 10 + lean * 0.5} ${yy - hh * 0.6} ${x + k * 4 - 10 + lean} ${yy - hh} L ${x + k * 4 - 6} ${yy} Z`);
    }
  }
  return <path d={parts.join(" ")} fill={col} />;
};

/* ================================================================= HUT INTERIOR */

/** curved mud wall with cracks + packed-earth floor. floor line at fy. light 0..1 (lamp) */
export const HutRoom: React.FC<{ fy?: number; light?: number; night?: number; window?: boolean; door?: boolean }> = ({ fy = 1350, light = 1, night = 0, window = true, door = true }) => {
  const wall = "#7A5238";
  return (
    <g>
      <rect x={-700} y={-500} width={2500} height={fy + 500} fill={wall} />
      {/* curved wall shading */}
      <rect x={-700} y={-500} width={500} height={fy + 500} fill="#000" opacity={0.3} />
      <rect x={1280} y={-500} width={500} height={fy + 500} fill="#000" opacity={0.3} />
      {/* plaster texture blotches */}
      {Array.from({ length: 22 }).map((_, i) => (
        <ellipse key={i} cx={-400 + random("pl" + i) * 1900} cy={-300 + random("ply" + i) * (fy + 200)} rx={40 + random("plr" + i) * 80} ry={20 + random("plq" + i) * 30} fill="#000" opacity={0.08} />
      ))}
      {/* cracks */}
      <path d="M 120 120 L 150 220 L 130 300 L 170 400 L 160 460 M 150 220 L 200 260 M 900 300 L 870 380 L 905 470 L 880 560 M 870 380 L 830 410 M 520 -100 L 540 0 L 515 60" stroke="#2E1C12" strokeWidth={5} fill="none" strokeLinejoin="round" />
      {/* roof poles */}
      <path d="M -700 -200 Q 540 -420 1780 -200" stroke="#3A2616" strokeWidth={40} fill="none" />
      {Array.from({ length: 8 }).map((_, i) => (
        <path key={i} d={`M ${540 + (i - 3.5) * 120} -380 L ${540 + (i - 3.5) * 520} 100`} stroke="#3A2616" strokeWidth={14} opacity={0.8} />
      ))}
      {window && (
        <g transform="translate(830 330)">
          <rect x={-80} y={-70} width={160} height={140} fill="#0B0E22" />
          <rect x={-80} y={-70} width={160} height={140} fill="#28305E" opacity={0.6} />
          {Array.from({ length: 10 }).map((_, i) => (
            <circle key={i} cx={-70 + random("ws" + i) * 140} cy={-60 + random("wsy" + i) * 120} r={1.5 + random("wsr" + i) * 1.5} fill="#F4F1FF" />
          ))}
          <path d="M 0 -70 L 0 70 M -80 0 L 80 0" stroke="#3A2616" strokeWidth={10} />
          <rect x={-90} y={-80} width={180} height={160} fill="none" stroke="#3A2616" strokeWidth={14} />
        </g>
      )}
      {door && (
        <g transform="translate(120 1350)">
          <rect x={-120} y={-560} width={240} height={560} fill="#3A2616" />
          <rect x={-100} y={-540} width={200} height={540} fill="#5A3A22" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M ${-100 + i * 50} -540 L ${-100 + i * 50} 0`} stroke="#3A2616" strokeWidth={5} />
          ))}
          <circle cx={70} cy={-270} r={10} fill="#1A110C" />
        </g>
      )}
      {/* floor */}
      <rect x={-700} y={fy} width={2500} height={1400} fill="#5A3A26" />
      <rect x={-700} y={fy} width={2500} height={30} fill="#000" opacity={0.3} />
      {Array.from({ length: 30 }).map((_, i) => (
        <ellipse key={i} cx={-400 + random("fl" + i) * 1900} cy={fy + 60 + random("fly" + i) * 600} rx={30 + random("flr" + i) * 60} ry={6 + random("flq" + i) * 10} fill="#000" opacity={0.1} />
      ))}
      {/* light / darkness grading */}
      <rect x={-700} y={-500} width={2500} height={3000} fill="#06070F" opacity={(1 - light) * 0.72 + night * 0.1} />
      {night > 0 && <rect x={-700} y={-500} width={2500} height={3000} fill="#1B2A5A" opacity={0.18 * night} />}
    </g>
  );
};

/** metal bed, side view. Origin = floor under the bed's centre. bricks 0..1 raises it; tilt in deg. */
export const MetalBed: React.FC<{
  x: number;
  y: number;
  scale?: number;
  bricks?: boolean;
  missingRight?: number;
  tilt?: number;
  children?: React.ReactNode;
}> = ({ x, y, scale = 1, bricks = true, missingRight = 0, tilt = 0, children }) => {
  const lift = bricks ? 110 : 0;
  const L = 420;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={6} rx={L + 60} ry={26} fill="#000" opacity={0.45} />
      {bricks && (
        <g>
          <Brick x={-L + 14} y={-35} w={110} h={70} />
          <Brick x={-L + 14} y={-95} w={100} h={50} />
          {missingRight < 1 && (
            <g transform={`translate(${-missingRight * 300} 0)`}>
              <Brick x={L - 14} y={-35} w={110} h={70} />
              {missingRight === 0 && <Brick x={L - 14} y={-95} w={100} h={50} />}
            </g>
          )}
        </g>
      )}
      <g transform={`rotate(${tilt} ${-L} ${-lift})`}>
        {/* legs */}
        <rect x={-L} y={-lift - 300} width={16} height={300} fill="#8A8F98" />
        <rect x={L - 16} y={-lift - 260} width={16} height={260} fill="#8A8F98" />
        {/* head + foot boards (rails) */}
        <path d={`M ${-L} ${-lift - 300} L ${-L} ${-lift - 420} Q ${-L + 10} ${-lift - 440} ${-L + 30} ${-lift - 420} L ${-L + 30} ${-lift - 190}`} stroke="#9EA3AC" strokeWidth={12} fill="none" />
        {[-L + 60, -L + 100].map((xx, i) => (
          <path key={i} d={`M ${xx} ${-lift - 190} L ${xx} ${-lift - 380}`} stroke="#7E838C" strokeWidth={8} />
        ))}
        <path d={`M ${-L} ${-lift - 380} L ${-L + 130} ${-lift - 380}`} stroke="#9EA3AC" strokeWidth={10} />
        <path d={`M ${L} ${-lift - 260} L ${L} ${-lift - 340} L ${L - 100} ${-lift - 340} L ${L - 100} ${-lift - 190}`} stroke="#9EA3AC" strokeWidth={10} fill="none" />
        {/* frame + springs */}
        <rect x={-L} y={-lift - 200} width={L * 2} height={18} fill="#9EA3AC" />
        {Array.from({ length: 16 }).map((_, i) => (
          <path key={i} d={`M ${-L + 30 + i * 50} ${-lift - 182} l 12 18 l 12 -18`} stroke="#5E636C" strokeWidth={3} fill="none" />
        ))}
        {/* mattress + blanket */}
        <rect x={-L + 20} y={-lift - 260} width={L * 2 - 40} height={62} rx={20} fill="#D8D2C2" />
        <path d={`M ${-L + 150} ${-lift - 262} L ${L - 20} ${-lift - 262} L ${L - 10} ${-lift - 180} L ${-L + 160} ${-lift - 180} Z`} fill="#8E3524" />
        <path d={`M ${-L + 150} ${-lift - 262} L ${L - 20} ${-lift - 262}`} stroke="#E9C27A" strokeWidth={6} strokeDasharray="20 14" />
        <rect x={-L + 40} y={-lift - 300} width={120} height={46} rx={18} fill="#ECE6D8" />
        {children}
        {/* deep shadow under the bed */}
        <rect x={-L + 20} y={-lift - 180} width={L * 2 - 40} height={lift + 180} fill="#000" opacity={0.55} />
      </g>
    </g>
  );
};

/** red oil lantern. Origin = base centre. lit 0..1; smoke 0..1 after blow-out */
export const OilLantern: React.FC<{ x: number; y: number; scale?: number; lit?: number; smoke?: number }> = ({ x, y, scale = 1, lit = 1, smoke = 0 }) => {
  const f = useCurrentFrame();
  const fl = flicker(f, 3);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {lit > 0 && <circle cx={0} cy={-150} r={420} fill="url(#halo)" opacity={lit * fl} />}
      <path d="M -70 0 L 70 0 L 60 -60 L -60 -60 Z" fill="#B3261E" />
      <path d="M 20 0 L 70 0 L 60 -60 L 30 -60 Z" fill="#7A1712" />
      <rect x={-50} y={-70} width={100} height={14} fill="#5C1410" />
      {/* glass chimney */}
      <path d="M -40 -70 C -64 -120 -64 -190 -30 -230 L 30 -230 C 64 -190 64 -120 40 -70 Z" fill={`rgba(255,240,210,${0.18 + 0.25 * lit})`} stroke="rgba(255,255,255,0.4)" strokeWidth={3} />
      {lit > 0 && (
        <g transform={`translate(0 -100) scale(${lit}) rotate(${Math.sin(f * 0.6) * 4})`}>
          <path d="M 0 0 C -16 -20 -10 -50 0 -78 C 10 -50 16 -20 0 0 Z" fill={amb(0.95)} />
          <path d="M 0 -6 C -6 -18 -4 -34 0 -46 C 4 -34 6 -18 0 -6 Z" fill="#FFF6DA" />
        </g>
      )}
      <rect x={-34} y={-250} width={68} height={22} fill="#B3261E" />
      <path d="M -40 -250 Q 0 -330 40 -250" stroke="#5C1410" strokeWidth={8} fill="none" />
      <path d="M -50 -40 L -110 -40" stroke="#5C1410" strokeWidth={10} />
      {smoke > 0 &&
        Array.from({ length: 5 }).map((_, i) => {
          const ph = (smoke * 1.4 - i * 0.12) % 1.2;
          if (ph < 0 || ph > 1) return null;
          return <circle key={i} cx={Math.sin(ph * 6 + i) * 30} cy={-110 - ph * 360} r={10 + ph * 40} fill="rgba(200,200,210,0.25)" opacity={1 - ph} filter="url(#blur4)" />;
        })}
    </g>
  );
};

/** water bucket, side view. Origin = bottom centre. */
export const Bucket: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={4} rx={110} ry={16} fill="#000" opacity={0.4} />
    <path d="M -100 -190 L 100 -190 L 80 0 L -80 0 Z" fill="#B9B4A8" />
    <path d="M 30 -190 L 100 -190 L 80 0 L 26 0 Z" fill="#000" opacity={0.2} />
    <path d="M -96 -150 L 96 -150 M -88 -60 L 88 -60" stroke="#8C877C" strokeWidth={6} />
    <ellipse cx={0} cy={-190} rx={100} ry={22} fill="#D9D4C8" />
    <ellipse cx={0} cy={-188} rx={88} ry={16} fill="#121826" />
    <path d="M -100 -190 Q 0 -330 100 -190" stroke="#8C877C" strokeWidth={6} fill="none" />
  </g>
);

/** looking straight down into the bucket: pale rim, dark water, a circle of reflected light, ripples. */
export const BucketTop: React.FC<{ x: number; y: number; r?: number; ripple?: number; t?: number }> = ({ x, y, r = 360, ripple = 0, t = 0 }) => {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 40} fill="#000" opacity={0.4} filter="url(#blur12)" />
      <circle r={r + 30} fill="#CFC9BC" />
      <circle r={r + 30} fill="none" stroke="#A7A194" strokeWidth={10} />
      <circle r={r} fill="#8C877C" />
      <circle r={r - 14} fill="#0C121E" />
      <circle cx={-r * 0.25} cy={-r * 0.2} r={r * 0.33} fill={ice(0.22)} filter="url(#blur12)" />
      <circle cx={-r * 0.25} cy={-r * 0.2} r={r * 0.18} fill={ice(0.35)} />
      {ripple > 0 &&
        Array.from({ length: 5 }).map((_, i) => {
          const ph = (t * 0.03 - i * 0.2) % 1;
          if (ph < 0) return null;
          return <circle key={i} r={(r - 20) * ph} fill="none" stroke={ice(0.6 * (1 - ph) * ripple)} strokeWidth={6 * (1 - ph) + 1} />;
        })}
      <path d={`M ${r * 0.6} ${-r * 0.75} Q ${r * 1.2} 0 ${r * 0.6} ${r * 0.75}`} stroke="#8C877C" strokeWidth={8} fill="none" opacity={0.6} />
    </g>
  );
};

/** one small wet footprint (three-toed, clawed). Origin = centre, pointing -y */
export const Footprint: React.FC<{ x: number; y: number; rot?: number; s?: number; o?: number }> = ({ x, y, rot = 0, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={10} rx={20} ry={28} fill="rgba(20,28,40,0.8)" />
    <ellipse cx={0} cy={10} rx={20} ry={28} fill="none" stroke={ice(0.4)} strokeWidth={2} />
    {[-16, 0, 16].map((dx, i) => (
      <g key={i}>
        <ellipse cx={dx} cy={-26 - (i === 1 ? 6 : 0)} rx={7} ry={10} fill="rgba(20,28,40,0.8)" />
        <path d={`M ${dx} ${-36 - (i === 1 ? 6 : 0)} l ${dx * 0.15} -10`} stroke="rgba(20,28,40,0.8)" strokeWidth={3} />
      </g>
    ))}
    <ellipse cx={-6} cy={4} rx={6} ry={8} fill={ice(0.25)} />
  </g>
);

export const Slippers: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${i * 70} ${i * 6}) rotate(${i * 8 - 4})`}>
        <ellipse cx={0} cy={0} rx={56} ry={18} fill="#2F5A9E" />
        <path d="M -10 -14 Q 20 -30 50 -6 L 50 4 L -10 4 Z" fill="#E9E4DA" />
      </g>
    ))}
  </g>
);

/* ================================================================= NIGHT RIVER */

export const Reeds: React.FC<{ y: number; n?: number; h?: number; x0?: number; x1?: number; col?: string; seed?: string }> = ({ y, n = 40, h = 380, x0 = -300, x1 = 1400, col = "#0C1410", seed = "rd" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x = x0 + random(seed + i) * (x1 - x0);
        const hh = h * (0.5 + random(seed + "h" + i) * 0.6);
        const sw = Math.sin(f * 0.04 + i * 0.7) * 14;
        const cat = random(seed + "c" + i) > 0.6;
        return (
          <g key={i}>
            <path d={`M ${x - 5} ${y} Q ${x + sw * 0.4} ${y - hh * 0.6} ${x + sw} ${y - hh} L ${x + sw + 2} ${y - hh} Q ${x + sw * 0.4 + 4} ${y - hh * 0.6} ${x + 5} ${y} Z`} fill={col} />
            <path d={`M ${x} ${y} Q ${x - 30 + sw * 0.3} ${y - hh * 0.4} ${x - 60 + sw * 0.5} ${y - hh * 0.55}`} stroke={col} strokeWidth={5} fill="none" />
            {cat && <rect x={x + sw - 6} y={y - hh - 6} width={12} height={46} rx={6} fill={col} transform={`rotate(${sw * 0.6} ${x + sw} ${y - hh})`} />}
          </g>
        );
      })}
    </g>
  );
};

export const AcaciaTree: React.FC<{ x: number; y: number; scale?: number; col?: string }> = ({ x, y, scale = 1, col = "#0A0D14" }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} fill={col}>
    <path d="M -8 0 L -4 -140 L -60 -220 L -52 -226 L 0 -160 L 40 -240 L 50 -234 L 8 -140 L 10 0 Z" />
    <ellipse cx={-60} cy={-240} rx={120} ry={30} />
    <ellipse cx={50} cy={-256} rx={130} ry={34} />
    <ellipse cx={-10} cy={-270} rx={90} ry={24} />
  </g>
);

/* ================================================================= OUTRO */

/** stylised music-note logo (two offset colour layers + white) */
export const NoteLogo: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const d = "M 30 -120 L 30 40 C 30 80 -10 100 -40 90 C -76 78 -80 30 -50 10 C -36 0 -16 -2 0 4 L 0 -150 L 34 -150 C 40 -112 66 -94 100 -92 L 100 -60 C 74 -60 50 -70 30 -86 Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={d} fill="#25F4EE" transform="translate(-7 -6)" />
      <path d={d} fill="#FE2C55" transform="translate(7 6)" />
      <path d={d} fill="#FFFFFF" />
    </g>
  );
};

export { warn, ice, amb };
