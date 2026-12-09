import React from 'react';
import {useCurrentFrame} from 'remotion';
import {noise1} from '../anim';
import {ACCENT, LOOK, gold, tone} from '../theme';

// Stylised 2D silhouette with a gold rim light. Origin = between the feet, ~600 units tall at s=1.
// Arm/leg angles are absolute degrees from straight down; positive = away from the body's centre line.

export type Pose = {
  la?: [number, number]; // left arm (screen left): upper, fore
  ra?: [number, number];
  ll?: [number, number]; // left leg: thigh, shin
  rl?: [number, number];
  lean?: number; // torso lean in degrees
  head?: number; // head tilt in degrees
  bob?: number; // vertical body offset (breathing / walking)
};

type Props = {
  x: number;
  y: number;
  s?: number;
  pose?: Pose;
  coat?: 'coat' | 'suit' | 'jacket';
  hat?: boolean;
  bag?: 'briefcase' | 'duffel' | null;
  rim?: number; // rim light strength 0..1
  rimSide?: 1 | -1; // which side the light comes from
  body?: string;
  flip?: boolean;
  opacity?: number;
  blur?: boolean;
};

const rad = (d: number) => (d * Math.PI) / 180;
const limb = (sx: number, sy: number, side: number, a1: number, a2: number, l1: number, l2: number) => {
  const ex = sx + side * Math.sin(rad(a1)) * l1;
  const ey = sy + Math.cos(rad(a1)) * l1;
  const hx = ex + side * Math.sin(rad(a2)) * l2;
  const hy = ey + Math.cos(rad(a2)) * l2;
  return {ex, ey, hx, hy, d: `M${sx},${sy} L${ex},${ey} L${hx},${hy}`};
};

const Figure: React.FC<{p: Required<Pose>; coat: string; hat: boolean; bag: Props['bag']; c: string; detail: string | null}> = ({p, coat, hat, bag, c, detail}) => {
  const top = -490 + p.bob;
  const hip = -268 + p.bob * 0.6;
  const la = limb(-66, top + 14, -1, p.la[0], p.la[1], 124, 118);
  const ra = limb(66, top + 14, 1, p.ra[0], p.ra[1], 124, 118);
  const ll = limb(-30, hip, -1, p.ll[0], p.ll[1], 136, 132);
  const rl = limb(30, hip, 1, p.rl[0], p.rl[1], 136, 132);
  const coatLen = coat === 'coat' ? -110 : coat === 'suit' ? hip + 30 : hip + 10;
  const flare = coat === 'coat' ? 92 : 62;
  const torso = `M-74,${top + 20} Q-80,${top - 6} -50,${top - 10} L50,${top - 10} Q80,${top - 6} 74,${top + 20} L${flare},${coatLen} Q0,${coatLen + 14} ${-flare},${coatLen} Z`;
  const bagEl = bag === 'briefcase' ? (
    <g transform={`translate(${ra.hx},${ra.hy})`}>
      <rect x={-46} y={8} width={92} height={70} rx={8} fill={c} />
      <path d="M-16,10 L-16,-2 L16,-2 L16,10" fill="none" stroke={c} strokeWidth={8} />
    </g>
  ) : bag === 'duffel' ? (
    <g transform={`translate(${ra.hx},${ra.hy})`}>
      <rect x={-70} y={4} width={140} height={78} rx={34} fill={c} />
    </g>
  ) : null;
  return (
    <g>
      <path d={la.d} stroke={c} strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={la.hx} cy={la.hy} r={20} fill={c} />
      <path d={ll.d} stroke={c} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={rl.d} stroke={c} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx={ll.hx - 10} cy={ll.hy + 6} rx={34} ry={14} fill={c} />
      <ellipse cx={rl.hx + 10} cy={rl.hy + 6} rx={34} ry={14} fill={c} />
      <g transform={`rotate(${p.lean} 0 ${hip})`}>
        <path d={torso} fill={c} />
        {detail && coat !== 'jacket' && <path d={`M-20,${top - 8} L0,${top + 60} L20,${top - 8} Z`} fill={detail} />}
        {detail && coat !== 'jacket' && <path d={`M-6,${top + 4} L0,${top + 64} L6,${top + 4} Z`} fill={gold(0.55)} />}
        <rect x={-18} y={top - 44} width={36} height={44} fill={c} />
        <g transform={`rotate(${p.head} 0 ${top - 40})`}>
          <ellipse cx={0} cy={top - 82} rx={42} ry={50} fill={c} />
          {hat && (
            <g>
              <ellipse cx={0} cy={top - 108} rx={78} ry={14} fill={c} />
              <path d={`M-44,${top - 108} Q-46,${top - 168} 0,${top - 164} Q46,${top - 168} 44,${top - 108} Z`} fill={c} />
              {detail && <rect x={-44} y={top - 124} width={88} height={10} fill={detail} opacity={0.6} />}
            </g>
          )}
        </g>
        <path d={ra.d} stroke={c} strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx={ra.hx} cy={ra.hy} r={20} fill={c} />
        {bagEl}
      </g>
    </g>
  );
};

export const Person: React.FC<Props> = ({x, y, s = 1, pose = {}, coat = 'suit', hat = false, bag = null, rim = 1, rimSide = -1, body, flip, opacity = 1, blur}) => {
  const f = useCurrentFrame();
  const p0: Required<Pose> = {la: [8, 4], ra: [8, 4], ll: [3, 2], rl: [3, 2], lean: 0, head: 0, bob: 0, ...pose};
  // idle life (dynamics.md): never a frozen statue — breathing, head drift, arm sway, weight shift
  const sd = `${Math.round(x)}`;
  const p: Required<Pose> = LOOK.motion
    ? {
        ...p0,
        head: p0.head + 3 * noise1(`hd${sd}`, f / 24),
        lean: p0.lean + 1.2 * noise1(`ln${sd}`, f / 40),
        la: [p0.la[0] + 3 * noise1(`la${sd}`, f / 20), p0.la[1] + 4 * noise1(`lf${sd}`, f / 17)],
        ra: [p0.ra[0] + 3 * noise1(`ra${sd}`, f / 21), p0.ra[1] + 4 * noise1(`rf${sd}`, f / 18)],
        bob: p0.bob + 2.5 * Math.sin(f / 15 + x),
      }
    : p0;
  const c = body ?? tone(0.1);
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} opacity={opacity} filter={blur ? 'url(#blur4)' : undefined}>
      <ellipse cx={0} cy={8} rx={120} ry={20} fill="#000" opacity={0.55} />
      {rim > 0 && (
        <g transform={`translate(${rimSide * 5},-3)`} opacity={rim}>
          <Figure p={p} coat={coat} hat={hat} bag={bag} c={ACCENT} detail={null} />
        </g>
      )}
      <Figure p={p} coat={coat} hat={hat} bag={bag} c={c} detail={tone(0.42)} />
    </g>
  );
};

/** Breathing helper: a few px of body bob. */
export const breath = (g: number, seed = 0) => Math.sin(g / 16 + seed) * 4;
/** Walk cycle pose. */
export const walkPose = (g: number, speed = 4, amt = 1): Pose => {
  const ph = Math.sin(g / speed);
  return {
    ll: [ph * 22 * amt, ph * 10 * amt + 6],
    rl: [ph * 22 * amt, ph * 10 * amt + 6],
    la: [8 - ph * 18 * amt, 2 - ph * 22 * amt],
    ra: [8 - ph * 18 * amt, 2 - ph * 22 * amt],
    bob: -Math.abs(Math.cos(g / speed)) * 10 * amt,
  };
};
