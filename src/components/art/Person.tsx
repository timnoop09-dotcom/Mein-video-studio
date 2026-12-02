import React from "react";
import { useCurrentFrame, useVideoConfig, spring, random } from "remotion";
import { C, PAL, mixHex } from "../../theme";

export type Pose = "stand" | "phone" | "sit" | "sitphone" | "strap" | "coffee" | "read" | "flashlight" | "walk";
export type PersonSpec = {
  x: number; y: number; size: number; tone?: number; facing?: 1 | -1; pose?: Pose;
  hair?: "short" | "long" | "bun" | "cap" | "hood"; coat?: boolean; dress?: boolean;
  bag?: "shoulder" | "backpack" | "briefcase"; tag?: string;
  colors?: { skin?: string; hair?: string; top?: string; pants?: string; bag?: string };
  fog?: number; // 0 = full colour, 1 = melted into the dark
};

type Pt = [number, number];
const pathOf = (pts: Pt[]) => "M" + pts.map((p) => p.join(",")).join(" L");

/**
 * Stylised 2D person (side view, feet at x/y, `size` px tall) in colour:
 * skin, hair, clothing, trousers, shoes, bags; soft top rim light; optional phone that lights the face.
 */
export const Person: React.FC<PersonSpec & { appear?: number; vanish?: number; opacity?: number; phoneGlow?: number; walkPhase?: number; blur?: number; ghost?: boolean }> = (p) => {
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
    else if (d > -7) { op *= random(`v${x}${frame}`) > 0.45 ? 1 : 0.15; redFlash = d > -3; }
  }
  if (op <= 0.001) return null;

  // deterministic wardrobe per person
  const r = (n: string, m: number) => Math.floor(random(`${n}${Math.round(x)}${Math.round(y)}`) * m);
  const fog = p.fog ?? (p.tone === undefined ? 0 : p.tone < 0.18 ? 0.42 : p.tone < 0.3 ? 0.1 : 0);
  const f = (c: string) => (redFlash ? C.red : p.ghost ? mixHex(PAL.night, "#9AA4B8", 0.5) : mixHex(c, PAL.night, fog));
  const isGuard = hair === "cap";
  const col = {
    skin: f(p.colors?.skin ?? PAL.skin[r("s", PAL.skin.length)]),
    hair: f(p.colors?.hair ?? PAL.hair[r("h", PAL.hair.length)]),
    top: f(p.colors?.top ?? (isGuard ? "#1F2E55" : PAL.cloth[r("c", PAL.cloth.length)])),
    pants: f(p.colors?.pants ?? (isGuard ? "#1A2340" : PAL.pants[r("p", PAL.pants.length)])),
    bag: f(p.colors?.bag ?? PAL.cloth[r("b", PAL.cloth.length)]),
    shoe: f(PAL.shoe),
    hood: "",
  };
  col.hood = col.top;
  const dressCol = dress ? col.top : col.pants;

  const sitting = pose === "sit" || pose === "sitphone" || pose === "read";
  const U = sitting ? 26 : 0;
  const sh = -140 + U;
  const hip = sitting ? -62 : -86;
  const phoneLike = pose === "phone" || pose === "sitphone";
  const hx = phoneLike ? 4 : 0, hy = -157 + U + (phoneLike ? 3 : 0);

  // limb geometry
  let legA: Pt[], legB: Pt[], feet: Pt[][];
  if (sitting) { legA = [[-2, hip], [26, hip], [27, -5]]; legB = [[3, hip + 2], [29, hip + 2], [32, -5]]; feet = [[[27, -3], [36, -3]], [[32, -3], [41, -3]]]; }
  else if (pose === "walk") { const a = Math.sin(walkPhase) * 14; legA = [[0, hip], [a * 0.5, -45], [a, -5]]; legB = [[0, hip], [-a * 0.5, -45], [-a, -5]]; feet = [[[a, -3], [a + 8, -3]], [[-a, -3], [-a + 8, -3]]]; }
  else { legA = [[-5, hip], [-6, -45], [-6, -5]]; legB = [[5, hip], [6, -45], [6, -5]]; feet = [[[-6, -3], [2, -3]], [[6, -3], [14, -3]]]; }
  const back: Pt[] = pose === "read" ? [[-10, sh + 6], [14, sh + 32], [26, sh + 18]] : [[-11, sh + 5], [-15, sh + 32], [-14, sh + 56]];
  const front: Pt[] = (() => {
    switch (pose) {
      case "phone": case "sitphone": return [[11, sh + 6], [14, sh + 31], [23, sh + 17]];
      case "strap": return [[10, sh + 4], [15, sh - 26], [13, sh - 54]];
      case "coffee": return [[11, sh + 6], [15, sh + 32], [25, sh + 27]];
      case "read": return [[11, sh + 6], [23, sh + 30], [31, sh + 16]];
      case "flashlight": return [[11, sh + 6], [20, sh + 28], [34, sh + 26]];
      default: return [[11, sh + 5], [15, sh + 32], [14, sh + 56]];
    }
  })() as Pt[];
  const limb = (pts: Pt[], c: string, w: number) => <path d={pathOf(pts)} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
  const hand = (pts: Pt[]) => { const e = pts[pts.length - 1]; return <circle cx={e[0]} cy={e[1]} r={4.6} fill={col.skin} />; };

  const bottom = coat && !sitting ? hip + 34 : dress && !sitting ? hip + 28 : hip;
  const flare = coat || dress ? (sitting ? 14 : 19) : 13;
  const torsoD = `M-15,${sh + 3} Q-15,${sh} 0,${sh - 2} Q15,${sh} 15,${sh + 3} L${flare},${bottom} Q0,${bottom + 3} ${-flare},${bottom} Z`;

  const figure = (mono?: string) => {
    const c = (v: string) => mono ?? v;
    return (
      <g>
        {bag === "backpack" && <rect x={-27} y={sh + 3} width={14} height={42} rx={5} fill={c(col.bag)} />}
        {limb(back, c(col.top), 9)}
        {!mono && hand(back)}
        {limb(legA, c(dressCol === col.top ? col.pants : col.pants), 12)}
        {limb(legB, c(col.pants), 12)}
        {feet.map((ft, i) => <React.Fragment key={i}>{limb(ft, c(col.shoe), 6)}</React.Fragment>)}
        <path d={torsoD} fill={c(col.top)} />
        {coat && !sitting && !mono && <line x1={0} y1={sh + 2} x2={0} y2={bottom - 2} stroke={mixHex(col.top, "#000000", 0.35)} strokeWidth={1.4} />}
        <rect x={hx - 4} y={hy + 8} width={8} height={sh - hy - 6} fill={c(col.skin)} />
        {hair === "long" && <path d={`M${hx - 10},${hy - 6} Q${hx - 15},${hy + 18} ${hx - 13},${hy + 34} L${hx + 1},${hy + 34} Q${hx - 3},${hy + 12} ${hx + 6},${hy - 9} Z`} fill={c(col.hair)} />}
        {hair === "hood" ? (
          <>
            <ellipse cx={hx - 2} cy={hy} rx={13.5} ry={14.5} fill={c(col.hood)} />
            <ellipse cx={hx + 3.5} cy={hy + 1.5} rx={7} ry={9.5} fill={c(col.skin)} />
          </>
        ) : (
          <>
            <ellipse cx={hx} cy={hy} rx={10.5} ry={12} fill={c(col.skin)} />
            {hair !== "cap" && <path d={`M${hx - 10.8},${hy - 1} Q${hx - 12},${hy - 14} ${hx},${hy - 13.5} Q${hx + 10},${hy - 13} ${hx + 10.6},${hy - 5} Q${hx + 2},${hy - 9} ${hx - 6},${hy - 6} L${hx - 8},${hy + 2} Z`} fill={c(col.hair)} />}
          </>
        )}
        {hair === "bun" && <circle cx={hx - 9} cy={hy - 10} r={6} fill={c(col.hair)} />}
        {hair === "cap" && <path d={`M${hx - 11},${hy - 6} L${hx - 10},${hy - 15} Q${hx},${hy - 19} ${hx + 10},${hy - 15} L${hx + 11},${hy - 7} L${hx + 20},${hy - 4} L${hx + 11},${hy - 3} Z`} fill={c(f("#1A2340"))} />}
        {bag === "shoulder" && <><path d={`M9,${sh + 2} L-14,${hip - 6}`} stroke={c(col.bag)} strokeWidth={2.2} /><rect x={-24} y={hip - 18} width={17} height={19} rx={4} fill={c(col.bag)} /></>}
        {bag === "briefcase" && <rect x={-25} y={sh + 54} width={19} height={14} rx={2} fill={c(f("#4B3A2E"))} />}
        {limb(front, c(col.top), 9)}
        {!mono && hand(front)}
        {pose === "coffee" && <path d={`M22,${sh + 30} L21,${sh + 16} L31,${sh + 16} L30,${sh + 30} Z`} fill={c(f("#B98A5A"))} />}
      </g>
    );
  };
  const phonePos = { x: 22, y: sh + 11 };
  const gid = `pg${Math.round(x)}_${Math.round(y)}`;

  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${facing * k} ${k * pop})`} style={p.blur ? { filter: `blur(${p.blur}px)` } : undefined}>
      <ellipse cx={4} cy={0} rx={sitting ? 34 : 22} ry={4} fill="rgba(0,0,0,0.35)" />
      <g transform="translate(0.6 -1.6)" opacity={0.45 * (1 - fog)}>{figure("#FFF4DE")}</g>
      {figure()}
      {phoneLike && !redFlash && (
        <g opacity={phoneGlow}>
          <defs>
            <radialGradient id={gid}>
              <stop offset="0" stopColor={PAL.phoneGlow} stopOpacity={0.55} />
              <stop offset="1" stopColor={PAL.phoneGlow} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={phonePos.x - 4} cy={phonePos.y - 10} r={30} fill={`url(#${gid})`} />
          <rect x={phonePos.x - 3} y={phonePos.y - 7} width={6.5} height={11} rx={1.2} fill={PAL.phone} transform={`rotate(-24 ${phonePos.x} ${phonePos.y})`} />
          <path d={`M${hx + 7},${hy - 9} Q${hx + 12},${hy} ${hx + 7},${hy + 10}`} stroke={PAL.phone} strokeWidth={2.2} fill="none" opacity={0.85} />
        </g>
      )}
      {pose === "read" && (
        <g>
          <rect x={22} y={sh - 28} width={30} height={44} fill={f(PAL.cream)} transform={`rotate(4 37 ${sh - 6})`} />
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={26} x2={48} y1={sh - 18 + i * 7} y2={sh - 17 + i * 7} stroke={f("#8A8172")} strokeWidth={1.6} />)}
          <rect x={26} y={sh - 25} width={22} height={4} fill={f("#3A3530")} />
        </g>
      )}
      {pose === "flashlight" && (
        <g>
          <path d={`M36,${sh + 24} L170,${sh + 70} L150,${sh + 120} Z`} fill="rgba(255,214,120,0.16)" />
          <rect x={31} y={sh + 22} width={10} height={6} rx={1} fill={f("#2B2F3A")} />
        </g>
      )}
    </g>
  );
};
