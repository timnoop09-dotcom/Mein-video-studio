import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing, random} from 'remotion';

export const W = 1080;
export const H = 1920;

export const ease = Easing.bezier(0.45, 0, 0.55, 1);
export const lerp = (f: number, inp: number[], out: number[]) =>
  interpolate(f, inp, out, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const lin = (f: number, inp: number[], out: number[]) =>
  interpolate(f, inp, out, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Kamera: Zoom auf einen Punkt (cx, cy) im 1080x1920-Raster */
export const Camera: React.FC<{scale: number; cx: number; cy: number; x?: number; y?: number; rot?: number; children: React.ReactNode}> = ({
  scale, cx, cy, x = 0, y = 0, rot = 0, children,
}) => (
  <g transform={`translate(${W / 2 + x} ${H / 2 + y}) rotate(${rot}) scale(${scale}) translate(${-cx} ${-cy})`}>{children}</g>
);

export const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

// ---------- Figur (Profilansicht, Ursprung = Hüfte) ----------
export type Look = {
  skin: string; hair: string; jacket: string; shirt: string; pants: string; shoes: string;
  hairStyle?: 'short' | 'messy' | 'curly'; beard?: boolean; mustache?: boolean; chain?: boolean;
  shades?: boolean; tie?: string; hood?: boolean; build?: number; watch?: boolean;
};

export type Pose = {
  lean?: number; // Oberkörper-Neigung (Grad, + = nach vorn)
  head?: number; // Kopfneigung (+ = nach unten)
  thighF?: number; shinF?: number; thighB?: number; shinB?: number; // Beinwinkel (0 = gerade nach unten, + = nach vorn)
  armF?: number; foreF?: number; armB?: number; foreB?: number; // Armwinkel (0 = hängend, + = nach vorn)
  handItem?: React.ReactNode; // Objekt in vorderer Hand
  backItem?: React.ReactNode; // Objekt in hinterer Hand
};

const TH = 160, SH = 155, UA = 120, FA = 112, TORSO = 205;

const Limb: React.FC<{a1: number; a2: number; l1: number; l2: number; w1: number; w2: number; c1: string; c2: string; end?: React.ReactNode; foot?: string}> = ({
  a1, a2, l1, l2, w1, w2, c1, c2, end, foot,
}) => (
  <g transform={`rotate(${-a1})`}>
    <rect x={-w1 / 2} y={-6} width={w1} height={l1 + 12} rx={w1 / 2} fill={c1} />
    <g transform={`translate(0 ${l1}) rotate(${-a2})`}>
      <rect x={-w2 / 2} y={-4} width={w2} height={l2 + 8} rx={w2 / 2} fill={c2} />
      {foot && <path d={`M ${-w2 / 2 - 4} ${l2 - 6} h ${w2 + 34} q 8 0 8 10 v 6 h ${-(w2 + 42)} z`} fill={foot} />}
      {end && <g transform={`translate(0 ${l2})`}>{end}</g>}
    </g>
  </g>
);

export const Person: React.FC<{look: Look; pose: Pose; x: number; y: number; s?: number; flip?: boolean; shade?: number}> = ({
  look, pose, x, y, s = 1, flip = false, shade = 0,
}) => {
  const b = look.build ?? 1;
  const {lean = 0, head = 0, thighF = 0, shinF = 0, thighB = 0, shinB = 0, armF = 0, foreF = 0, armB = 0, foreB = 0} = pose;
  const hand = <circle r={13} fill={look.skin} />;
  const legW = 46 * b;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {/* hinteres Bein */}
      <Limb a1={thighB} a2={shinB - thighB} l1={TH} l2={SH} w1={legW} w2={legW * 0.85} c1={shadeC(look.pants, 0.25)} c2={shadeC(look.pants, 0.25)} foot={shadeC(look.shoes, 0.25)} />
      <g transform={`rotate(${lean})`}>
        {/* hinterer Arm */}
        <g transform={`translate(${4} ${-TORSO + 18})`}>
          <Limb a1={armB} a2={foreB} l1={UA} l2={FA} w1={34 * b} w2={30 * b} c1={shadeC(look.jacket, 0.25)} c2={shadeC(look.jacket, 0.25)} end={<g>{hand}{pose.backItem}</g>} />
        </g>
        {/* Torso */}
        <path d={`M ${-34 * b} 8 L ${-40 * b} ${-TORSO + 20} Q ${-38 * b} ${-TORSO - 4} ${-8} ${-TORSO - 4} L ${22 * b} ${-TORSO - 2} Q ${44 * b} ${-TORSO + 8} ${40 * b} ${-TORSO + 40} L ${34 * b} 8 Z`} fill={look.jacket} />
        {/* Shirt-Ausschnitt vorn */}
        <path d={`M ${28 * b} ${-TORSO + 6} L ${38 * b} ${-TORSO + 70} L ${30 * b} ${-60} L ${36 * b} 6 L ${26 * b} 6 Z`} fill={look.shirt} opacity={look.hood ? 0 : 1} />
        {look.tie && <path d={`M ${34 * b} ${-TORSO + 14} l 6 10 l -2 90 l -6 8 l -4 -10 l 2 -88 z`} fill={look.tie} />}
        {look.chain && <path d={`M ${14} ${-TORSO + 4} Q ${30} ${-TORSO + 50} ${40 * b} ${-TORSO + 30}`} stroke="#d9b45a" strokeWidth={3} fill="none" />}
        {look.hood && <path d={`M ${-30} ${-TORSO - 2} q -26 -10 -20 -40 q 20 10 40 30 z`} fill={shadeC(look.jacket, 0.1)} />}
        {/* Kopf */}
        <g transform={`translate(4 ${-TORSO - 18}) rotate(${head})`}>
          <rect x={-12} y={-14} width={26} height={26} fill={shadeC(look.skin, 0.15)} />
          <g transform="translate(4 -46)">
            <ellipse cx={0} cy={0} rx={34} ry={40} fill={look.skin} />
            {/* Nase, Lippen, Kinn */}
            <path d="M 31 -6 q 10 10 2 16 l -4 2 z" fill={look.skin} />
            <path d="M 26 18 q 8 6 0 12 q -6 4 -14 6" stroke={shadeC(look.skin, 0.4)} strokeWidth={2} fill="none" />
            {/* Auge */}
            <ellipse cx={20} cy={-8} rx={4} ry={2.6} fill="#e9dccc" />
            <circle cx={21.5} cy={-8} r={1.8} fill="#140c08" />
            <path d="M 12 -16 q 8 -4 16 0" stroke="#120c0a" strokeWidth={3} fill="none" />
            {look.shades && <rect x={8} y={-15} width={28} height={13} rx={4} fill="#0c0c0e" />}
            {look.mustache && <path d="M 18 12 q 8 -2 14 2" stroke="#120c0a" strokeWidth={3.5} fill="none" />}
            {look.beard && <path d="M -6 10 q 10 30 34 22 q 6 -4 4 -10 q -14 8 -30 -12 z" fill="#1a1210" opacity={0.75} />}
            {/* Ohr */}
            <ellipse cx={-6} cy={0} rx={6} ry={9} fill={shadeC(look.skin, 0.12)} />
            {/* Haare */}
            {look.hairStyle === 'messy' ? (
              <path d="M -36 4 q -6 -40 22 -48 q 30 -8 46 18 q -8 -4 -12 2 q -10 -10 -18 -4 q -8 -6 -16 4 q -10 -2 -14 12 q -4 6 -8 16 z" fill={look.hair} />
            ) : look.hairStyle === 'curly' ? (
              <path d="M -36 6 q -10 -46 26 -52 q 40 -4 44 26 q -10 -6 -18 -4 q -16 -10 -30 0 q -12 4 -14 20 z" fill={look.hair} stroke={look.hair} strokeWidth={6} strokeLinejoin="round" />
            ) : (
              <path d="M -35 2 q -4 -38 26 -42 q 26 -2 40 16 l -2 4 q -22 -10 -44 -2 q -12 6 -14 24 z" fill={look.hair} />
            )}
          </g>
        </g>
        {/* vorderer Arm */}
        <g transform={`translate(${2} ${-TORSO + 22})`}>
          <Limb a1={armF} a2={foreF} l1={UA} l2={FA} w1={36 * b} w2={32 * b} c1={look.jacket} c2={look.jacket}
            end={<g>{hand}{look.watch && <rect x={-14} y={-24} width={28} height={8} fill="#d9b45a" />}{pose.handItem}</g>} />
        </g>
      </g>
      {/* vorderes Bein */}
      <Limb a1={thighF} a2={shinF - thighF} l1={TH} l2={SH} w1={legW} w2={legW * 0.85} c1={look.pants} c2={look.pants} foot={look.shoes} />
      {shade > 0 && <rect x={-200} y={-700} width={400} height={1000} fill="#000" opacity={0} />}
    </g>
  );
};

export function shadeC(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * (1 - amt));
  const g = Math.round(((n >> 8) & 255) * (1 - amt));
  const b = Math.round((n & 255) * (1 - amt));
  return `rgb(${r},${g},${b})`;
}

// ---------- Figuren-Looks ----------
export const FRANKLIN: Look = {skin: '#5a3825', hair: '#0e0b0a', jacket: '#7f9fc4', shirt: '#f2efe8', pants: '#1f2738', shoes: '#f4f2ee', chain: true, mustache: true};
export const FRANKLIN_LATER: Look = {skin: '#583624', hair: '#0e0b0a', jacket: '#1c1d24', shirt: '#f1efea', pants: '#1c1d24', shoes: '#0d0d0f', mustache: true, beard: false, watch: true};
export const FRANKLIN_END: Look = {skin: '#523222', hair: '#0e0b0a', jacket: '#6f6e6a', shirt: '#6f6e6a', pants: '#3b4250', shoes: '#9a958a', hairStyle: 'messy', beard: true, hood: true, build: 0.9};
export const AGENT: Look = {skin: '#d7a98c', hair: '#5a3b24', jacket: '#7b7c80', shirt: '#e8e6e0', pants: '#6d6e72', shoes: '#1b1715', mustache: true, shades: true, tie: '#252830', build: 1.05};
export const LEON: Look = {skin: '#4e2f1f', hair: '#0e0b0a', jacket: '#b3262a', shirt: '#f2efe8', pants: '#b3262a', shoes: '#efefef', hairStyle: 'curly', build: 1.15};

/** Gehzyklus */
export const walkPose = (t: number, amp = 1): Pose => {
  const s = Math.sin(t);
  return {
    thighF: 24 * s * amp, shinF: 24 * s * amp - Math.max(0, -Math.cos(t)) * 30 * amp,
    thighB: -24 * s * amp, shinB: -24 * s * amp - Math.max(0, Math.cos(t)) * 30 * amp,
    armF: -18 * s * amp, foreF: 12, armB: 18 * s * amp, foreB: 12, lean: 3,
  };
};

// ---------- Film-Look ----------
export const FilmLook: React.FC<{tint?: string; tintOpacity?: number; vignette?: number; flicker?: number}> = ({
  tint = '#c79a5b', tintOpacity = 0.12, vignette = 0.75, flicker = 0.03,
}) => {
  const f = useCurrentFrame();
  const fl = 1 - flicker * random(`fl${f}`);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: tint, opacity: tintOpacity, mixBlendMode: 'soft-light'}} />
      {/* ausgewaschene Highlights */}
      <AbsoluteFill style={{background: '#f4e6cf', opacity: 0.06, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,${vignette}) 100%)`}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.22, mixBlendMode: 'overlay'}}>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 24} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
      {/* Staub / Kratzer */}
      {random(`sc${f}`) > 0.82 && (
        <div style={{position: 'absolute', left: random(`sx${f}`) * W, top: 0, width: 2, height: H, background: 'rgba(255,255,255,0.18)'}} />
      )}
      {random(`dust${f}`) > 0.7 && (
        <div style={{position: 'absolute', left: random(`dx${f}`) * W, top: random(`dy${f}`) * H, width: 5, height: 5, borderRadius: 3, background: 'rgba(20,15,10,0.6)'}} />
      )}
      <AbsoluteFill style={{background: '#000', opacity: 1 - fl}} />
    </AbsoluteFill>
  );
};

/** Leichtes Bildstand-Wackeln (Gate Weave) */
export const Weave: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const x = Math.sin(f * 0.37) * 1.2 + (random(`wx${f}`) - 0.5) * 1.2;
  const y = Math.cos(f * 0.29) * 1.5 + (random(`wy${f}`) - 0.5) * 1.2;
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(1.01)`}}>{children}</AbsoluteFill>;
};
