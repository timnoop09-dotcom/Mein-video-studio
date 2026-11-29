import React from 'react';

// ---------- math helpers ----------
type Pt = { x: number; y: number };
const rot = (p: Pt, o: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a), s = Math.sin(a);
  const dx = p.x - o.x, dy = p.y - o.y;
  return { x: o.x + dx * c - dy * s, y: o.y + dx * s + dy * c };
};
// 2-bone IK. bend = +1 / -1 chooses the side the middle joint bends to.
export function ik(a: Pt, target: Pt, l1: number, l2: number, bend: number): { j: Pt; b: Pt } {
  let dx = target.x - a.x, dy = target.y - a.y;
  let d = Math.hypot(dx, dy);
  const maxD = (l1 + l2) * 0.999;
  if (d > maxD) { dx *= maxD / d; dy *= maxD / d; d = maxD; }
  const minD = Math.abs(l1 - l2) + 0.001;
  if (d < minD) d = minD;
  const ang = Math.atan2(dy, dx);
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const A = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const ja = ang + bend * A;
  const j = { x: a.x + Math.cos(ja) * l1, y: a.y + Math.sin(ja) * l1 };
  return { j, b: { x: a.x + dx, y: a.y + dy } };
}

export type Palette = {
  skin: string; skinDark: string; skinLight: string;
  jersey: string; jerseyDark: string; trim: string;
  hair: string; shoe: string; shoeAccent: string; sock: string;
};

export const PLAYER: Palette = {
  skin: '#7a4528', skinDark: '#4f2a17', skinLight: '#a8673e',
  jersey: '#c4232f', jerseyDark: '#86141d', trim: '#fbf3e4',
  hair: '#1d120c', shoe: '#f6f1ea', shoeAccent: '#c4232f', sock: '#fbf3e4',
};
export const DEFENDER: Palette = {
  skin: '#c98e62', skinDark: '#94603d', skinLight: '#e6b48a',
  jersey: '#1f56b8', jerseyDark: '#123577', trim: '#e9f0ff',
  hair: '#3a2416', shoe: '#20232b', shoeAccent: '#3b78e7', sock: '#e9f0ff',
};

const limb = (a: Pt, b: Pt, w: number, color: string, key?: string) => (
  <line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={w} strokeLinecap="round" />
);

// ============ FRONT / BACK VIEW ============
export type FrontPose = {
  hipX: number; ground: number; s: number;
  hipH: number; // units
  lean: number; // deg, + = top goes screen-right
  tilt: number; // extra shoulder tilt deg
  footL: Pt; footR: Pt; // screen coords (x) + lift in units (y field = lift)
  handL: Pt; handR: Pt; // world screen coords
  gazeX?: number; // -1..1
  mouth?: number; // 0 neutral, 1 effort/open
  back?: boolean; // back view (defender)
  number?: string;
  team?: string;
  pal: Palette;
  t: number;
  idp: string;
};

export const FrontFigure: React.FC<FrontPose> = (p) => {
  const { s, pal } = p;
  const hip: Pt = { x: p.hipX, y: p.ground - p.hipH * s };
  const L1 = 23 * s, L2 = 23.5 * s;
  // left/right in SCREEN terms for drawing: for front view the player's left is screen right.
  const hipSR = { x: hip.x + 8 * s, y: hip.y }; // screen-right hip
  const hipSL = { x: hip.x - 8 * s, y: hip.y };
  const fSR = p.back ? p.footR : p.footL; // which foot is on screen right
  const fSL = p.back ? p.footL : p.footR;
  const footSR = { x: fSR.x, y: p.ground - fSR.y * 6 * s - 2.5 * s };
  const footSL = { x: fSL.x, y: p.ground - fSL.y * 6 * s - 2.5 * s };
  const legSR = ik(hipSR, footSR, L1, L2, -1);
  const legSL = ik(hipSL, footSL, L1, L2, 1);

  const angle = p.lean;
  const torsoTop = rot({ x: hip.x, y: hip.y - 32 * s }, hip, angle);
  const shTilt = angle + p.tilt;
  const shSR = rot({ x: torsoTop.x + 15.5 * s, y: torsoTop.y + 2 * s }, torsoTop, p.tilt);
  const shSL = rot({ x: torsoTop.x - 15.5 * s, y: torsoTop.y + 2 * s }, torsoTop, p.tilt);
  const hSR = p.back ? p.handR : p.handL;
  const hSL = p.back ? p.handL : p.handR;
  const armSR = ik(shSR, hSR, 17 * s, 16.5 * s, -1);
  const armSL = ik(shSL, hSL, 17 * s, 16.5 * s, 1);

  const shorts = (() => {
    const pt = (leg: { j: Pt }, h: Pt, f: number, side: number) => {
      const m = { x: h.x + (leg.j.x - h.x) * f, y: h.y + (leg.j.y - h.y) * f };
      return { x: m.x + side * 6.0 * s, y: m.y };
    };
    const wl = rot({ x: hip.x - 12 * s, y: hip.y - 5 * s }, hip, angle * 0.4);
    const wr = rot({ x: hip.x + 12 * s, y: hip.y - 5 * s }, hip, angle * 0.4);
    const oL = pt(legSL, hipSL, 0.5, -1), iL = pt(legSL, hipSL, 0.5, 1);
    const oR = pt(legSR, hipSR, 0.5, 1), iR = pt(legSR, hipSR, 0.5, -1);
    const crotch = { x: hip.x, y: hip.y + 9 * s };
    return { wl, wr, oL, iL, oR, iR, crotch };
  })();

  const skinW = 10.5 * s;
  const sh = shorts;
  const shoe = (f: Pt, key: string) => (
    <g key={key}>
      <ellipse cx={f.x} cy={f.y + 1.8 * s} rx={7.6 * s} ry={4.2 * s} fill={pal.shoe} />
      <ellipse cx={f.x} cy={f.y + 4.6 * s} rx={7.8 * s} ry={1.6 * s} fill={pal.shoeAccent} />
      <path d={`M${f.x - 5 * s},${f.y} q${5 * s},${-3 * s} ${10 * s},0`} stroke={pal.shoeAccent} strokeWidth={1.4 * s} fill="none" />
    </g>
  );
  const leg = (h: Pt, lg: { j: Pt; b: Pt }, key: string, rim: number) => (
    <g key={key}>
      {limb(h, lg.j, 12 * s, pal.skinDark)}
      {limb(lg.j, lg.b, 9 * s, pal.skinDark)}
      {limb({ x: h.x + rim * s, y: h.y }, { x: lg.j.x + rim * s, y: lg.j.y }, 7 * s, pal.skin)}
      {limb({ x: lg.j.x + rim * 0.8 * s, y: lg.j.y }, { x: lg.b.x + rim * 0.8 * s, y: lg.b.y - 2 * s }, 5.5 * s, pal.skin)}
      {/* sock */}
      {limb({ x: lg.b.x, y: lg.b.y - 6 * s }, { x: lg.b.x, y: lg.b.y - 1 * s }, 8.6 * s, pal.sock)}
      {limb({ x: lg.b.x - 4 * s, y: lg.b.y - 5 * s }, { x: lg.b.x + 4 * s, y: lg.b.y - 5 * s }, 1.2 * s, pal.shoeAccent)}
    </g>
  );
  const arm = (sh0: Pt, a: { j: Pt; b: Pt }, key: string, rim: number) => (
    <g key={key}>
      {limb(sh0, a.j, 8.6 * s, pal.skinDark)}
      {limb(a.j, a.b, 7.4 * s, pal.skinDark)}
      {limb({ x: sh0.x + rim * s, y: sh0.y }, { x: a.j.x + rim * s, y: a.j.y }, 5 * s, pal.skin)}
      {limb({ x: a.j.x + rim * s, y: a.j.y }, { x: a.b.x + rim * 0.6 * s, y: a.b.y }, 4.2 * s, pal.skin)}
      {/* wristband */}
      {limb({ x: a.j.x + (a.b.x - a.j.x) * 0.72, y: a.j.y + (a.b.y - a.j.y) * 0.72 }, { x: a.j.x + (a.b.x - a.j.x) * 0.84, y: a.j.y + (a.b.y - a.j.y) * 0.84 }, 8.2 * s, pal.trim)}
      <circle cx={a.b.x} cy={a.b.y} r={4.6 * s} fill={pal.skinDark} />
      <circle cx={a.b.x + rim * 0.5 * s} cy={a.b.y - 0.6 * s} r={3.4 * s} fill={pal.skin} />
    </g>
  );

  const T = (x: number, y: number) => `${hip.x + x * s},${hip.y + y * s}`;
  const headC = { x: hip.x, y: hip.y - 47.5 * s };
  const gx = (p.gazeX ?? 0) * 1.1 * s;

  return (
    <g>
      {leg(hipSL, legSL, 'lsl', 1.2)}
      {leg(hipSR, legSR, 'lsr', 1.6)}
      {shoe(legSL.b, 'shl')}
      {shoe(legSR.b, 'shr')}
      {/* shorts */}
      <path
        d={`M${sh.wl.x},${sh.wl.y} L${sh.wr.x},${sh.wr.y} L${sh.oR.x},${sh.oR.y} L${sh.iR.x},${sh.iR.y} L${sh.crotch.x},${sh.crotch.y} L${sh.iL.x},${sh.iL.y} L${sh.oL.x},${sh.oL.y} Z`}
        fill={pal.jersey} stroke={pal.jerseyDark} strokeWidth={1.2 * s} strokeLinejoin="round"
      />
      <path d={`M${sh.wr.x - 1.5 * s},${sh.wr.y + 2 * s} L${sh.oR.x - 1.5 * s},${sh.oR.y}`} stroke={pal.trim} strokeWidth={1.6 * s} />
      <path d={`M${sh.wl.x + 1.5 * s},${sh.wl.y + 2 * s} L${sh.oL.x + 1.5 * s},${sh.oL.y}`} stroke={pal.trim} strokeWidth={1.6 * s} />
      <path d={`M${sh.wl.x},${sh.wl.y} L${sh.wr.x},${sh.wr.y}`} stroke={pal.trim} strokeWidth={2.2 * s} />

      {/* torso (rotated group) */}
      <g transform={`rotate(${angle}, ${hip.x}, ${hip.y})`}>
        <g transform={`rotate(${p.tilt}, ${hip.x}, ${hip.y - 32 * s})`}>
          {/* shoulders skin */}
          <ellipse cx={hip.x} cy={hip.y - 29 * s} rx={16.5 * s} ry={5.5 * s} fill={pal.skinDark} />
          <circle cx={hip.x - 14 * s} cy={hip.y - 28.5 * s} r={5.6 * s} fill={pal.skinDark} />
          <circle cx={hip.x + 14 * s} cy={hip.y - 28.5 * s} r={5.6 * s} fill={pal.skinDark} />
          <circle cx={hip.x + 14.5 * s} cy={hip.y - 29.5 * s} r={4.0 * s} fill={pal.skin} />
          <circle cx={hip.x - 13.2 * s} cy={hip.y - 29.5 * s} r={3.6 * s} fill={pal.skin} />
          {/* neck */}
          <rect x={hip.x - 4.6 * s} y={hip.y - 40 * s} width={9.2 * s} height={10 * s} rx={3 * s} fill={pal.skinDark} />
          <rect x={hip.x - 2.5 * s} y={hip.y - 40 * s} width={6 * s} height={9 * s} rx={2.5 * s} fill={pal.skin} />
          {/* jersey */}
          <path
            d={`M${T(-11.5, 1)} C${T(-12.5, -8)} ${T(-13.5, -14)} ${T(-12.8, -21)} C${T(-10.5, -23)} ${T(-9.5, -27)} ${T(-9.2, -32.5)} L${T(-4.8, -32.5)} C${T(-4, -28)} ${T(4, -28)} ${T(4.8, -32.5)} L${T(9.2, -32.5)} C${T(9.5, -27)} ${T(10.5, -23)} ${T(12.8, -21)} C${T(13.5, -14)} ${T(12.5, -8)} ${T(11.5, 1)} Z`}
            fill={`url(#jersey-${p.idp})`} stroke={pal.jerseyDark} strokeWidth={0.8 * s} strokeLinejoin="round"
          />
          {/* trim */}
          <path d={`M${T(-9.2, -32.5)} L${T(-4.8, -32.5)} C${T(-4, -28)} ${T(4, -28)} ${T(4.8, -32.5)} L${T(9.2, -32.5)}`} stroke={pal.trim} strokeWidth={1.6 * s} fill="none" strokeLinecap="round" />
          <path d={`M${T(-12.8, -21)} C${T(-10.5, -23)} ${T(-9.5, -27)} ${T(-9.2, -32.5)}`} stroke={pal.trim} strokeWidth={1.6 * s} fill="none" />
          <path d={`M${T(12.8, -21)} C${T(10.5, -23)} ${T(9.5, -27)} ${T(9.2, -32.5)}`} stroke={pal.trim} strokeWidth={1.6 * s} fill="none" />
          {!p.back && p.team && (
            <>
              <path id={`arc-${p.idp}`} d={`M${T(-13, -17)} Q${T(0, -25)} ${T(13, -17)}`} fill="none" />
              <text fontFamily="DejaVu Serif, serif" fontWeight={700} fontSize={3.5 * s} fill={pal.trim} stroke={pal.jerseyDark} strokeWidth={0.2 * s} letterSpacing={0.05 * s}>
                <textPath href={`#arc-${p.idp}`} startOffset="50%" textAnchor="middle">{p.team}</textPath>
              </text>
            </>
          )}
          {p.number && (
            <text x={hip.x} y={hip.y + (p.back ? -9 : -5.5) * s} textAnchor="middle" fontFamily="DejaVu Serif, serif" fontWeight={700}
              fontSize={(p.back ? 15 : 12) * s} fill={pal.trim} stroke={pal.jerseyDark} strokeWidth={0.5 * s}>
              {p.number}
            </text>
          )}
          {/* head */}
          {p.back ? (
            <g>
              <ellipse cx={headC.x - 10.6 * s} cy={headC.y + 1 * s} rx={2.2 * s} ry={3.2 * s} fill={pal.skinDark} />
              <ellipse cx={headC.x + 10.6 * s} cy={headC.y + 1 * s} rx={2.2 * s} ry={3.2 * s} fill={pal.skin} />
              <ellipse cx={headC.x} cy={headC.y} rx={10.8 * s} ry={12 * s} fill={pal.skinDark} />
              <path d={`M${headC.x - 11 * s},${headC.y + 2 * s} C${headC.x - 12 * s},${headC.y - 14 * s} ${headC.x + 12 * s},${headC.y - 14 * s} ${headC.x + 11 * s},${headC.y + 2 * s} C${headC.x + 7 * s},${headC.y + 7 * s} ${headC.x - 7 * s},${headC.y + 7 * s} ${headC.x - 11 * s},${headC.y + 2 * s} Z`} fill={pal.hair} />
              <path d={`M${headC.x + 2 * s},${headC.y - 10 * s} C${headC.x + 8 * s},${headC.y - 8 * s} ${headC.x + 10 * s},${headC.y - 3 * s} ${headC.x + 10 * s},${headC.y + 1 * s}`} stroke="#ffd9a0" strokeOpacity={0.35} strokeWidth={1.4 * s} fill="none" />
            </g>
          ) : (
            <g>
              <ellipse cx={headC.x - 10.4 * s} cy={headC.y + 1.5 * s} rx={2.4 * s} ry={3.4 * s} fill={pal.skinDark} />
              <ellipse cx={headC.x + 10.4 * s} cy={headC.y + 1.5 * s} rx={2.4 * s} ry={3.4 * s} fill={pal.skin} />
              <ellipse cx={headC.x} cy={headC.y} rx={10.5 * s} ry={11.8 * s} fill={`url(#face-${p.idp})`} />
              {/* afro */}
              <g fill={pal.hair}>
                <ellipse cx={headC.x} cy={headC.y - 8.5 * s} rx={12.2 * s} ry={7.6 * s} />
                {Array.from({ length: 13 }).map((_, i) => {
                  const a = Math.PI * (1.02 + (i / 12) * 0.96);
                  return <circle key={i} cx={headC.x + Math.cos(a) * 11.6 * s} cy={headC.y - 6.5 * s + Math.sin(a) * 8.8 * s} r={2.6 * s} />;
                })}
                <rect x={headC.x - 11 * s} y={headC.y - 8 * s} width={2.6 * s} height={7 * s} rx={1.2 * s} />
                <rect x={headC.x + 8.4 * s} y={headC.y - 8 * s} width={2.6 * s} height={7 * s} rx={1.2 * s} />
              </g>
              <path d={`M${headC.x - 3 * s},${headC.y - 15.6 * s} C${headC.x + 4 * s},${headC.y - 16.4 * s} ${headC.x + 9 * s},${headC.y - 13 * s} ${headC.x + 11 * s},${headC.y - 8 * s}`} stroke="#ffd9a0" strokeOpacity={0.3} strokeWidth={1.5 * s} fill="none" strokeLinecap="round" />
              {/* brows */}
              <path d={`M${headC.x - 6.8 * s},${headC.y - 2.6 * s} q${2.6 * s},${-1.9 * s} ${5 * s},${-0.1 * s}`} stroke={pal.hair} strokeWidth={1.25 * s} fill="none" strokeLinecap="round" />
              <path d={`M${headC.x + 1.8 * s},${headC.y - 2.7 * s} q${2.6 * s},${-1.8 * s} ${5 * s},${0.2 * s}`} stroke={pal.hair} strokeWidth={1.25 * s} fill="none" strokeLinecap="round" />
              {/* eyes */}
              {[-4.1, 4.1].map((ex, i) => (
                <g key={i}>
                  <ellipse cx={headC.x + ex * s} cy={headC.y + 1.2 * s} rx={2.5 * s} ry={2.75 * s} fill="#fffaf2" />
                  <circle cx={headC.x + ex * s + gx} cy={headC.y + 1.6 * s} r={1.65 * s} fill="#3a1d0e" />
                  <circle cx={headC.x + ex * s + gx} cy={headC.y + 1.6 * s} r={0.85 * s} fill="#0d0604" />
                  <circle cx={headC.x + ex * s + gx + 0.6 * s} cy={headC.y + 0.9 * s} r={0.5 * s} fill="#fff" />
                  <path d={`M${headC.x + (ex - 2.6) * s},${headC.y + 0.2 * s} q${2.6 * s},${-1.9 * s} ${5.2 * s},0`} stroke={pal.skinDark} strokeWidth={0.9 * s} fill="none" />
                </g>
              ))}
              {/* nose */}
              <path d={`M${headC.x - 1.8 * s},${headC.y + 5.6 * s} q${1.8 * s},${1.3 * s} ${3.6 * s},0`} stroke={pal.skinDark} strokeWidth={1 * s} fill="none" strokeLinecap="round" />
              <ellipse cx={headC.x} cy={headC.y + 4.6 * s} rx={1.6 * s} ry={1.3 * s} fill={pal.skinLight} opacity={0.5} />
              {/* mustache */}
              <path d={`M${headC.x - 4.6 * s},${headC.y + 8.4 * s} C${headC.x - 2.5 * s},${headC.y + 6.2 * s} ${headC.x + 2.5 * s},${headC.y + 6.2 * s} ${headC.x + 4.6 * s},${headC.y + 8.4 * s} C${headC.x + 2 * s},${headC.y + 7.7 * s} ${headC.x - 2 * s},${headC.y + 7.7 * s} ${headC.x - 4.6 * s},${headC.y + 8.4 * s} Z`} fill={pal.hair} />
              {/* mouth */}
              {p.mouth && p.mouth > 0.3 ? (
                <ellipse cx={headC.x} cy={headC.y + 9.7 * s} rx={2.2 * s} ry={1.1 * s * p.mouth} fill="#2a0d08" />
              ) : (
                <path d={`M${headC.x - 2.6 * s},${headC.y + 9.6 * s} q${2.6 * s},${1.2 * s} ${5.2 * s},${-0.3 * s}`} stroke="#2a0d08" strokeWidth={0.8 * s} fill="none" strokeLinecap="round" />
              )}
              {/* rim light on cheek */}
              <path d={`M${headC.x + 9.6 * s},${headC.y - 4 * s} C${headC.x + 10.8 * s},${headC.y + 2 * s} ${headC.x + 9 * s},${headC.y + 8 * s} ${headC.x + 4.5 * s},${headC.y + 11 * s}`} stroke="#ffcf8a" strokeOpacity={0.55} strokeWidth={1.1 * s} fill="none" strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>
      {arm(shSL, armSL, 'asl', 0.9)}
      {arm(shSR, armSR, 'asr', 1.4)}
      <defs>
        <linearGradient id={`jersey-${p.idp}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={pal.jerseyDark} />
          <stop offset="0.35" stopColor={pal.jersey} />
          <stop offset="0.85" stopColor={pal.jersey} />
          <stop offset="1" stopColor="#ff8a6a" stopOpacity={p.back ? 0 : 0.9} />
        </linearGradient>
        <radialGradient id={`face-${p.idp}`} cx="0.6" cy="0.38" r="0.75">
          <stop offset="0" stopColor={pal.skinLight} />
          <stop offset="0.55" stopColor={pal.skin} />
          <stop offset="1" stopColor={pal.skinDark} />
        </radialGradient>
      </defs>
    </g>
  );
};

// ============ SIDE VIEW (facing right) ============
export type SidePose = {
  hipX: number; ground: number; s: number; hipH: number; lean: number;
  footN: Pt; footF: Pt; // near/far foot targets (world)
  handN: Pt; handF: Pt; // near (right) / far (left) hand
  headUp?: number; // deg look up
  mouth?: number;
  pal: Palette; idp: string;
  flip?: boolean; // face left (mirrored)
  hair?: 'afro' | 'short';
  mustache?: boolean;
  number?: string;
};

export const SideFigure: React.FC<SidePose> = (p) => {
  if (!p.flip) return <SideFigureInner {...p} />;
  const m = (q: Pt) => ({ x: 2 * p.hipX - q.x, y: q.y });
  return (
    <g transform={`translate(${2 * p.hipX},0) scale(-1,1)`}>
      <SideFigureInner {...p} footN={m(p.footN)} footF={m(p.footF)} handN={m(p.handN)} handF={m(p.handF)} />
    </g>
  );
};

const SideFigureInner: React.FC<SidePose> = (p) => {
  const { s, pal } = p;
  const hip: Pt = { x: p.hipX, y: p.ground - p.hipH * s };
  const L1 = 23 * s, L2 = 23.5 * s;
  const legN = ik(hip, p.footN, L1, L2, -1); // knee forward (to the right): bend sign
  const legF = ik(hip, p.footF, L1, L2, -1);
  const sh = rot({ x: hip.x, y: hip.y - 30 * s }, hip, p.lean);
  const shN = { x: sh.x + 1 * s, y: sh.y };
  const shF = { x: sh.x - 1 * s, y: sh.y - 0.5 * s };
  const armN = ik(shN, p.handN, 17 * s, 16.5 * s, 1);
  const armF = ik(shF, p.handF, 17 * s, 16.5 * s, 1);
  const headC = rot({ x: hip.x + 1.5 * s, y: hip.y - 45 * s }, hip, p.lean * 0.9);
  const hu = p.headUp ?? 0;

  const legDraw = (lg: { j: Pt; b: Pt }, dark: boolean, key: string) => {
    const c = dark ? pal.skinDark : pal.skin;
    const footAng = Math.atan2(lg.b.y - lg.j.y, lg.b.x - lg.j.x);
    return (
      <g key={key}>
        {limb(hip, lg.j, 12 * s, dark ? '#3b1f10' : pal.skinDark)}
        {limb(hip, lg.j, 9 * s, c)}
        {limb(lg.j, lg.b, 9 * s, dark ? '#3b1f10' : pal.skinDark)}
        {limb(lg.j, lg.b, 6.5 * s, c)}
        {limb({ x: lg.b.x, y: lg.b.y - 5 * s }, { x: lg.b.x, y: lg.b.y - 1 * s }, 8.4 * s, dark ? '#cfc6b8' : pal.sock)}
        <g transform={`rotate(${(footAng * 180) / Math.PI - 90}, ${lg.b.x}, ${lg.b.y})`}>
          <path d={`M${lg.b.x - 5 * s},${lg.b.y - 2 * s} q${1 * s},${-4 * s} ${7 * s},${-2 * s} q${7 * s},${2 * s} ${8 * s},${5 * s} l0,${2.6 * s} l${-15 * s},0 Z`} fill={dark ? '#cfc6b8' : pal.shoe} />
          <rect x={lg.b.x - 5.2 * s} y={lg.b.y + 2.6 * s} width={15.4 * s} height={1.8 * s} rx={0.8 * s} fill={pal.shoeAccent} />
        </g>
      </g>
    );
  };
  const armDraw = (shp: Pt, a: { j: Pt; b: Pt }, dark: boolean, key: string) => (
    <g key={key}>
      {limb(shp, a.j, 8.4 * s, dark ? '#3b1f10' : pal.skinDark)}
      {limb(shp, a.j, 6 * s, dark ? pal.skinDark : pal.skin)}
      {limb(a.j, a.b, 7 * s, dark ? '#3b1f10' : pal.skinDark)}
      {limb(a.j, a.b, 5 * s, dark ? pal.skinDark : pal.skin)}
      {limb({ x: a.j.x + (a.b.x - a.j.x) * 0.72, y: a.j.y + (a.b.y - a.j.y) * 0.72 }, { x: a.j.x + (a.b.x - a.j.x) * 0.85, y: a.j.y + (a.b.y - a.j.y) * 0.85 }, 7.6 * s, dark ? '#cfc6b8' : pal.trim)}
      <circle cx={a.b.x} cy={a.b.y} r={4.3 * s} fill={dark ? pal.skinDark : pal.skin} />
    </g>
  );
  const T = (x: number, y: number) => `${hip.x + x * s},${hip.y + y * s}`;
  return (
    <g>
      {armDraw(shF, armF, true, 'af')}
      {legDraw(legF, true, 'lf')}
      {legDraw(legN, false, 'ln')}
      {/* shorts */}
      {(() => {
        const kN = { x: hip.x + (legN.j.x - hip.x) * 0.6, y: hip.y + (legN.j.y - hip.y) * 0.6 };
        const kF = { x: hip.x + (legF.j.x - hip.x) * 0.6, y: hip.y + (legF.j.y - hip.y) * 0.6 };
        const w = rot({ x: hip.x, y: hip.y - 5 * s }, hip, p.lean * 0.5);
        return (
          <g>
            {limb(hip, kF, 14 * s, pal.jerseyDark)}
            {limb(w, hip, 15 * s, pal.jersey)}
            {limb(hip, kN, 14 * s, pal.jersey)}
            {limb({ x: hip.x - 6.4 * s, y: hip.y }, { x: kN.x - 6.4 * s, y: kN.y }, 1.5 * s, pal.trim)}
          </g>
        );
      })()}
      <g transform={`rotate(${p.lean}, ${hip.x}, ${hip.y})`}>
        {/* torso */}
        <path d={`M${T(-7.5, 0)} C${T(-9.5, -12)} ${T(-9, -24)} ${T(-6.5, -32)} L${T(5.5, -32)} C${T(9, -24)} ${T(9.5, -12)} ${T(7, 0)} Z`} fill={`url(#sjersey-${p.idp})`} stroke={pal.jerseyDark} strokeWidth={0.8 * s} />
        <path d={`M${T(-6.5, -32)} C${T(-3, -24)} ${T(3, -24)} ${T(5.5, -32)}`} fill={pal.skin} stroke={pal.trim} strokeWidth={1.5 * s} />
        <text x={hip.x + 1 * s} y={hip.y - 9 * s} transform={p.flip ? `translate(${2 * (hip.x + 1 * s)},0) scale(-1,1)` : undefined} textAnchor="middle" fontFamily="DejaVu Serif, serif" fontWeight={700} fontSize={11 * s} fill={pal.trim} stroke={pal.jerseyDark} strokeWidth={0.4 * s} opacity={0.9}>{p.number ?? '10'}</text>
        {/* neck */}
        <rect x={hip.x - 3 * s} y={hip.y - 40 * s} width={7.5 * s} height={10 * s} rx={3 * s} fill={pal.skin} />
      </g>
      {/* head */}
      <g transform={`rotate(${-hu}, ${headC.x}, ${headC.y + 6 * s})`}>
        <ellipse cx={headC.x} cy={headC.y} rx={10.6 * s} ry={11.6 * s} fill={`url(#sface-${p.idp})`} />
        <path d={`M${headC.x + 9.5 * s},${headC.y - 1 * s} q${3.6 * s},${3 * s} ${0.8 * s},${5.2 * s}`} fill={pal.skin} stroke={pal.skinDark} strokeWidth={0.6 * s} />
        {p.hair === 'short' ? (
          <path fill={pal.hair} d={`M${headC.x - 10.8 * s},${headC.y + 3 * s} C${headC.x - 12.5 * s},${headC.y - 12 * s} ${headC.x + 4 * s},${headC.y - 17 * s} ${headC.x + 9.6 * s},${headC.y - 5.5 * s} C${headC.x + 5 * s},${headC.y - 8.5 * s} ${headC.x - 2 * s},${headC.y - 7 * s} ${headC.x - 4.5 * s},${headC.y - 2 * s} C${headC.x - 6.5 * s},${headC.y + 2 * s} ${headC.x - 8 * s},${headC.y + 6 * s} ${headC.x - 10.8 * s},${headC.y + 3 * s} Z`} />
        ) : (
          <g fill={pal.hair}>
            <ellipse cx={headC.x - 2.5 * s} cy={headC.y - 7.5 * s} rx={11.5 * s} ry={8 * s} />
            {Array.from({ length: 11 }).map((_, i) => {
              const a = Math.PI * (0.85 + (i / 10) * 1.2);
              return <circle key={i} cx={headC.x - 2.5 * s + Math.cos(a) * 11 * s} cy={headC.y - 6 * s + Math.sin(a) * 8.6 * s} r={2.6 * s} />;
            })}
          </g>
        )}
        <ellipse cx={headC.x - 2 * s} cy={headC.y + 1.4 * s} rx={2.2 * s} ry={3.2 * s} fill={pal.skinDark} />
        <ellipse cx={headC.x + 5.8 * s} cy={headC.y + 0.4 * s} rx={1.5 * s} ry={2.2 * s} fill="#fffaf2" />
        <circle cx={headC.x + 6.4 * s} cy={headC.y + 0.2 * s - hu * 0.03 * s} r={1.15 * s} fill="#1a0b05" />
        <path d={`M${headC.x + 3.8 * s},${headC.y - 3.2 * s} q${2.6 * s},${-1.3 * s} ${5 * s},${0.3 * s}`} stroke={pal.hair} strokeWidth={1.2 * s} fill="none" strokeLinecap="round" />
        {p.mustache !== false && <path d={`M${headC.x + 9.3 * s},${headC.y + 7.6 * s} q${-2 * s},${-0.6 * s} ${-4.4 * s},${0.6 * s} q${2 * s},${1.4 * s} ${4.6 * s},${0.4 * s} Z`} fill={pal.hair} />}
        {(p.mouth ?? 0) > 0.5 ? (
          <ellipse cx={headC.x + 7.6 * s} cy={headC.y + 9.6 * s} rx={1.6 * s} ry={1.5 * s * (p.mouth ?? 1)} fill="#2a0d08" />
        ) : (
          <path d={`M${headC.x + 8.6 * s},${headC.y + 9.7 * s} l${-2.6 * s},${0.2 * s}`} stroke="#2a0d08" strokeWidth={0.8 * s} strokeLinecap="round" />
        )}
      </g>
      {armDraw(shN, armN, false, 'an')}
      <defs>
        <linearGradient id={`sjersey-${p.idp}`} x1="0" x2="1">
          <stop offset="0" stopColor={pal.jerseyDark} />
          <stop offset="0.5" stopColor={pal.jersey} />
          <stop offset="1" stopColor="#ff8a6a" />
        </linearGradient>
        <radialGradient id={`sface-${p.idp}`} cx="0.7" cy="0.4" r="0.8">
          <stop offset="0" stopColor={pal.skinLight} />
          <stop offset="0.6" stopColor={pal.skin} />
          <stop offset="1" stopColor={pal.skinDark} />
        </radialGradient>
      </defs>
    </g>
  );
};

// ---------- Basketball ----------
export const Ball: React.FC<{ x: number; y: number; r: number; rot?: number; squash?: number; id: string }> = ({ x, y, r, rot: ro = 0, squash = 1, id }) => (
  <g transform={`translate(${x},${y + r * (1 - squash)}) scale(${2 - squash},${squash}) rotate(${ro})`}>
    <circle r={r} fill={`url(#ball-${id})`} />
    <g stroke="#3a1606" strokeWidth={r * 0.07} fill="none" strokeLinecap="round">
      <line x1={-r} y1={0} x2={r} y2={0} />
      <line x1={0} y1={-r} x2={0} y2={r} />
      <path d={`M${-r * 0.7},${-r * 0.72} C${-r * 0.25},${-r * 0.3} ${-r * 0.25},${r * 0.3} ${-r * 0.7},${r * 0.72}`} />
      <path d={`M${r * 0.7},${-r * 0.72} C${r * 0.25},${-r * 0.3} ${r * 0.25},${r * 0.3} ${r * 0.7},${r * 0.72}`} />
    </g>
    <defs>
      <radialGradient id={`ball-${id}`} cx="0.62" cy="0.32" r="0.8">
        <stop offset="0" stopColor="#ffb36b" />
        <stop offset="0.45" stopColor="#e8691f" />
        <stop offset="1" stopColor="#7a2c08" />
      </radialGradient>
    </defs>
  </g>
);
