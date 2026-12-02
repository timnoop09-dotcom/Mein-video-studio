import React from "react";
import { C, fg } from "../../theme";

/**
 * Main character: hooded raincoat + backpack, side view facing right.
 * Origin = between the feet on the ground. Height ≈ 430 units.
 * phase: walk cycle (radians), stride 0..1, run adds lean, look: -1 = looks back over shoulder.
 */
export const Wanderer: React.FC<{
  x: number;
  y: number;
  scale?: number;
  phase?: number;
  stride?: number;
  run?: number;
  look?: number;
  breath?: number;
  flip?: boolean;
  rim?: "rim" | "rimR" | "rimRed" | "none";
  lantern?: boolean;
}> = ({ x, y, scale = 1, phase = 0, stride = 0, run = 0, look = 0, breath = 0, flip, rim = "rim" }) => {
  const sw = Math.sin(phase) * (24 + run * 20) * stride;
  const sw2 = Math.sin(phase + Math.PI) * (24 + run * 20) * stride;
  const bob = Math.abs(Math.cos(phase)) * 6 * stride;
  const lean = run * 12;
  const leg = (ang: number, knee: number) => {
    const a = (ang * Math.PI) / 180;
    const kx = Math.sin(a) * 85;
    const ky = Math.cos(a) * 85;
    const b = a - (knee * Math.PI) / 180;
    const fx = kx + Math.sin(b) * 88;
    const fy = ky + Math.cos(b) * 88;
    return { d: `M0 0 L ${kx} ${ky} L ${fx} ${fy}`, fx, fy };
  };
  const knee1 = Math.max(0, -Math.sin(phase)) * 35 * stride + 4;
  const knee2 = Math.max(0, -Math.sin(phase + Math.PI)) * 35 * stride + 4;
  const l1 = leg(sw, knee1);
  const l2 = leg(sw2, knee2);
  const arm = (ang: number) => {
    const a = (ang * Math.PI) / 180;
    const ex = -Math.sin(a) * 70;
    const ey = Math.cos(a) * 70;
    const hx = ex - Math.sin(a - 0.35) * 66;
    const hy = ey + Math.cos(a - 0.35) * 66;
    return { d: `M0 0 L ${ex} ${ey} L ${hx} ${hy}`, hx, hy };
  };
  const a1 = arm(sw * 1.1);
  const a2 = arm(sw2 * 1.1);
  const headRot = look * 12;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <g transform={`translate(0 ${-bob}) rotate(${lean} 0 -170)`} filter={rim === "none" ? undefined : `url(#${rim})`}>
        {/* back leg + arm */}
        <g transform="translate(0 -176)">
          <path d={l2.d} stroke={C.bg} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${l2.fx - 6} ${l2.fy} l 34 0`} stroke={C.bg} strokeWidth={22} strokeLinecap="round" />
        </g>
        <g transform="translate(4 -322)">
          <path d={a2.d} stroke={C.bg} strokeWidth={24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* backpack */}
        <rect x={-74} y={-330 + breath} width={54} height={122} rx={18} fill={C.bg} />
        <rect x={-80} y={-262 + breath} width={18} height={40} rx={6} fill={C.bg} />
        {/* coat */}
        <path
          d={`M -34 ${-338 + breath} C -46 -290 -50 -220 -56 -152 Q 0 -138 52 -152 C 46 -220 44 -290 38 ${-338 + breath} Q 2 ${-352 + breath} -34 ${-338 + breath} Z`}
          fill={C.bg}
        />
        {/* front leg */}
        <g transform="translate(0 -176)">
          <path d={l1.d} stroke={C.bg} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${l1.fx - 6} ${l1.fy} l 34 0`} stroke={C.bg} strokeWidth={22} strokeLinecap="round" />
        </g>
        {/* head + hood */}
        <g transform={`translate(2 ${-352 + breath}) rotate(${headRot} 0 0)`}>
          <g transform={look < -0.5 ? "scale(-1 1)" : undefined}>
            <path d="M -36 6 C -46 -30 -30 -70 6 -74 C 34 -76 50 -52 46 -24 C 46 -8 40 4 30 12 Z" fill={C.bg} />
            <path d="M -42 -10 C -60 -14 -58 -44 -40 -54 C -38 -40 -40 -24 -42 -10 Z" fill={C.bg} />
            {/* face sliver lit inside hood */}
            <path d="M 30 -52 C 44 -44 48 -30 46 -22 L 54 -18 L 46 -12 C 44 -4 38 2 30 6 C 34 -14 34 -34 30 -52 Z" fill={fg(0.18)} />
          </g>
        </g>
        {/* front arm */}
        <g transform="translate(4 -322)">
          <path d={a1.d} stroke={C.bg} strokeWidth={24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={a1.hx} cy={a1.hy} r={13} fill={C.bg} />
        </g>
      </g>
    </g>
  );
};
