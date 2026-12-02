import React from "react";
import { useCurrentFrame, useVideoConfig, spring, random } from "remotion";
import { tone } from "./tone";
import { C, fgA, prog } from "../../theme";

export type Pose = "stand" | "phone" | "sit" | "sitphone" | "strap" | "coffee" | "read" | "flashlight" | "walk";
export type PersonSpec = {
  x: number; y: number; size: number; tone?: number; facing?: 1 | -1; pose?: Pose;
  hair?: "short" | "long" | "bun" | "cap" | "hood"; coat?: boolean; dress?: boolean;
  bag?: "shoulder" | "backpack" | "briefcase"; tag?: string;
};

/**
 * Stylised 2D human silhouette (side view, feet at x/y, `size` px tall).
 * Built from a few solid shapes + round-capped limb strokes, with a top rim light
 * and an optional glowing smartphone that lights the face.
 */
export const Person: React.FC<PersonSpec & { appear?: number; vanish?: number; opacity?: number; phoneGlow?: number; walkPhase?: number; blur?: number }> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { x, y, size, facing = 1, pose = "stand", hair = "short", coat, dress, bag, appear = -999, vanish, opacity = 1, phoneGlow = 1, walkPhase = 0 } = p;
  const k = size / 170;
  const pop = spring({ frame: frame - appear, fps, config: { damping: 14, stiffness: 150 } });
  let op = opacity * Math.min(1, pop * 1.5);
  let redFlash = false;
  if (vanish !== undefined) {
    const d = frame - vanish;
    if (d >= 0) op = 0;
    else if (d > -7) { const r = random(`v${x}${frame}`); op *= r > 0.45 ? 1 : 0.15; redFlash = d > -3; }
  }
  if (op <= 0.001) return null;

  const fill = tone(p.tone ?? 0.22);
  const rim = tone((p.tone ?? 0.22) + 0.32);
  const sitting = pose === "sit" || pose === "sitphone" || pose === "read";
  const U = sitting ? 26 : 0;
  const sh = -140 + U;
  const hip = sitting ? -62 : -86;
  const phoneLike = pose === "phone" || pose === "sitphone";
  const hx = phoneLike ? 4 : 0, hy = -157 + U + (phoneLike ? 3 : 0);
  const sw = (n: number) => ({ stroke: "currentColor", strokeWidth: n, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" });

  const legs = () => {
    if (sitting) return (<>
      <path d={`M-2,${hip} L26,${hip} L27,-5`} {...sw(12)} />
      <path d={`M3,${hip + 2} L29,${hip + 2} L32,-5`} {...sw(12)} />
      <path d="M27,-3 L36,-3 M32,-3 L41,-3" {...sw(6)} />
    </>);
    if (pose === "walk") {
      const a = Math.sin(walkPhase) * 14;
      return (<>
        <path d={`M0,${hip} L${a * 0.5},-45 L${a},-5`} {...sw(12)} />
        <path d={`M0,${hip} L${-a * 0.5},-45 L${-a},-5`} {...sw(12)} />
      </>);
    }
    return (<>
      <path d={`M-5,${hip} L-6,-45 L-6,-5`} {...sw(12)} />
      <path d={`M5,${hip} L6,-45 L6,-5`} {...sw(12)} />
      <path d="M-6,-3 L2,-3 M6,-3 L14,-3" {...sw(6)} />
    </>);
  };
  const torso = () => {
    const bottom = coat && !sitting ? hip + 34 : dress && !sitting ? hip + 28 : hip;
    const flare = coat || dress ? (sitting ? 14 : 19) : 13;
    return <path d={`M-15,${sh + 3} Q-15,${sh} 0,${sh - 2} Q15,${sh} 15,${sh + 3} L${flare},${bottom} Q0,${bottom + 3} ${-flare},${bottom} Z`} fill="currentColor" />;
  };
  const head = () => (<>
    <rect x={hx - 4} y={hy + 8} width={8} height={sh - hy - 6} fill="currentColor" />
    {hair === "hood" ? <ellipse cx={hx - 2} cy={hy} rx={13.5} ry={14.5} fill="currentColor" /> : <ellipse cx={hx} cy={hy} rx={10.5} ry={12} fill="currentColor" />}
    {hair === "long" && <path d={`M${hx - 10},${hy - 6} Q${hx - 15},${hy + 18} ${hx - 13},${hy + 34} L${hx + 1},${hy + 34} Q${hx - 3},${hy + 12} ${hx + 6},${hy - 9} Z`} fill="currentColor" />}
    {hair === "bun" && <circle cx={hx - 9} cy={hy - 10} r={6} fill="currentColor" />}
    {hair === "cap" && <path d={`M${hx - 11},${hy - 6} L${hx - 10},${hy - 15} Q${hx},${hy - 19} ${hx + 10},${hy - 15} L${hx + 11},${hy - 7} L${hx + 20},${hy - 4} L${hx + 11},${hy - 3} Z`} fill="currentColor" />}
  </>);
  const backArm = () => pose === "read" ? <path d={`M-10,${sh + 6} L14,${sh + 32} L26,${sh + 18}`} {...sw(9)} /> : <path d={`M-11,${sh + 5} L-15,${sh + 32} L-14,${sh + 56}`} {...sw(9)} />;
  const frontArm = () => {
    switch (pose) {
      case "phone": case "sitphone": return <path d={`M11,${sh + 6} L14,${sh + 31} L23,${sh + 17}`} {...sw(9)} />;
      case "strap": return <path d={`M10,${sh + 4} L15,${sh - 26} L13,${sh - 54}`} {...sw(9)} />;
      case "coffee": return <path d={`M11,${sh + 6} L15,${sh + 32} L25,${sh + 27}`} {...sw(9)} />;
      case "read": return <path d={`M11,${sh + 6} L23,${sh + 30} L31,${sh + 16}`} {...sw(9)} />;
      case "flashlight": return <path d={`M11,${sh + 6} L20,${sh + 28} L34,${sh + 26}`} {...sw(9)} />;
      default: return <path d={`M11,${sh + 5} L15,${sh + 32} L14,${sh + 56}`} {...sw(9)} />;
    }
  };
  const bagShape = () => {
    if (bag === "backpack") return <rect x={-27} y={sh + 3} width={14} height={42} rx={5} fill="currentColor" />;
    if (bag === "shoulder") return <><path d={`M9,${sh + 2} L-14,${hip - 6}`} {...sw(2.2)} /><rect x={-24} y={hip - 18} width={17} height={19} rx={4} fill="currentColor" /></>;
    if (bag === "briefcase") return <rect x={-25} y={sh + 54} width={19} height={14} rx={2} fill="currentColor" />;
    return null;
  };
  const body = (col: string) => (
    <g style={{ color: col }}>
      {bag === "backpack" && bagShape()}
      {backArm()}
      {legs()}
      {torso()}
      {head()}
      {bag !== "backpack" && bagShape()}
      {frontArm()}
      {pose === "coffee" && <path d={`M22,${sh + 30} L21,${sh + 16} L31,${sh + 16} L30,${sh + 30} Z`} fill={tone(0.75)} />}
    </g>
  );
  const phonePos = { x: 22, y: sh + 11 };
  const gid = `pg${Math.round(x)}_${Math.round(y)}`;

  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${facing * k} ${k * pop})`} style={p.blur ? { filter: `blur(${p.blur}px)` } : undefined}>
      <ellipse cx={4} cy={0} rx={sitting ? 34 : 22} ry={4} fill={fgA(0.07)} />
      <g transform="translate(0.6 -1.6)">{body(redFlash ? C.red : rim)}</g>
      {body(redFlash ? C.red : fill)}
      {phoneLike && (
        <g opacity={phoneGlow}>
          <defs>
            <radialGradient id={gid}>
              <stop offset="0" stopColor={C.fg} stopOpacity={0.45} />
              <stop offset="1" stopColor={C.fg} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={phonePos.x - 4} cy={phonePos.y - 10} r={30} fill={`url(#${gid})`} />
          <rect x={phonePos.x - 3} y={phonePos.y - 7} width={6.5} height={11} rx={1.2} fill={C.fg} transform={`rotate(-24 ${phonePos.x} ${phonePos.y})`} />
          {/* face lit by the screen */}
          <path d={`M${hx + 7},${hy - 9} Q${hx + 12},${hy} ${hx + 7},${hy + 10}`} stroke={fgA(0.85)} strokeWidth={2.2} fill="none" />
        </g>
      )}
      {pose === "read" && (
        <g>
          <rect x={22} y={sh - 28} width={30} height={44} fill={tone(0.82)} transform={`rotate(4 37 ${sh - 6})`} />
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={26} x2={48} y1={sh - 18 + i * 7} y2={sh - 17 + i * 7} stroke={tone(0.4)} strokeWidth={1.6} />)}
          <rect x={26} y={sh - 25} width={22} height={4} fill={tone(0.3)} />
        </g>
      )}
      {pose === "flashlight" && (
        <g>
          <path d={`M36,${sh + 24} L170,${sh + 70} L150,${sh + 120} Z`} fill={fgA(0.06)} />
          <rect x={31} y={sh + 22} width={10} height={6} rx={1} fill={tone(0.7)} />
        </g>
      )}
    </g>
  );
};
