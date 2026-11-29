import React, { useMemo } from 'react';
import { SideFigure, PLAYER, DEFENDER, Ball } from './figures';
import { Crowd, makeCrowd, Beams, Dust } from './Arena';
import { W, H, C, C_S, C_GROUND, RIM, BOARD_X, BALL_C, BALL_C_RELEASE, C_DRIB, kf, smooth, clamp, lerp } from './timeline.js';

const S = C_S;
const R = 5.6 * S;
const HZN = 1190;

function runFeet(t: number, hipX: number, hipY: number) {
  const f = 1.92;
  const ps = (i: number) => 2 * Math.PI * f * (t - 20) + i * Math.PI;
  const foot = (i: number) => {
    const ph = ps(i);
    return { x: hipX + 15 * S * Math.cos(ph) + 3 * S, y: C_GROUND - 2.5 * S - Math.max(0, Math.sin(ph)) * 10 * S };
  };
  return { n: foot(0), f: foot(1), sw: Math.cos(ps(0)) };
}

function ballSide(t: number, hipX: number, hipY: number, handN: { x: number; y: number }) {
  if (t < 23.3) {
    // running dribble, ball ahead on near side
    let i = 0;
    while (i < C_DRIB.length - 1 && C_DRIB[i + 1] <= t) i++;
    const c0 = C_DRIB[i];
    const u = clamp((t - c0) / 0.52, 0, 1);
    const top = hipY + 4 * S, bot = C_GROUND - R;
    const y = u < 0.5 ? lerp(top, bot, Math.pow(u / 0.5, 1.5)) : lerp(bot, top, 1 - Math.pow(1 - (u - 0.5) / 0.5, 1.5));
    return { x: hipX + 17 * S + Math.sin(u * Math.PI) * 4 * S, y, sq: Math.abs(u - 0.5) < 0.03 ? 0.85 : 1 };
  }
  if (t < BALL_C_RELEASE) return { x: handN.x + 1.5 * S, y: handN.y - R * 0.9, sq: 1 };
  // flight
  const pts = BALL_C;
  let i = 0;
  while (i < pts.length - 2 && pts[i + 1][0] <= t) i++;
  const [t0, x0r, y0r] = pts[i];
  const [t1, x1, y1] = pts[i + 1];
  const x0 = x0r ?? relX, y0 = y0r ?? relY;
  const u = clamp((t - t0) / (t1 - t0), 0, 1);
  let y: number;
  if (i === 0) y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 60; // arc up to glass
  else if (i === 1 || i === 2 || i === 3 || i === 5 || i === 7) y = lerp(y0, y1, u * u); // falling
  else y = lerp(y0, y1, 1 - (1 - u) * (1 - u)); // bouncing up
  const nearFloor = Math.abs(y - (C_GROUND - R)) < 6;
  return { x: lerp(x0, x1, u), y, sq: nearFloor ? 0.85 : 1 };
}
let relX = 0, relY = 0;

export const SceneC: React.FC<{ t: number }> = ({ t }) => {
  const fans = useMemo(() => makeCrowd(21, -2400, 1900, 330, 1110, 14), []);
  const hipX = C.hipX(t);
  const hipH = C.hipH(t) + (t < 23.3 ? Math.abs(Math.sin((t - 20) * Math.PI * 1.92)) * 1.6 : 0);
  const hipY = C_GROUND - hipH * S;
  const lean = C.lean(t);

  // ---- feet ----
  const rf = runFeet(t, hipX, hipY);
  const g = smooth((t - 23.25) / 0.2);
  const air = t > 23.85 && t < 24.95;
  const ex = (keys: [number, number][]) => kf(t, keys);
  let footN = rf.n, footF = rf.f;
  if (t > 23.2) {
    // explicit layup footwork: right (near) plant, left (far) plant, jump, right knee drives up
    const nx = ex([[23.25, 380], [23.42, 450], [23.8, 455], [24.0, hipX + 9 * S]]);
    const fx = ex([[23.25, 300], [23.6, 470], [23.78, 600], [23.9, 610], [24.1, hipX - 6 * S]]);
    let nY = C_GROUND - 2.5 * S - Math.max(0, ex([[23.42, 0], [23.6, 0], [23.7, 4], [23.8, 0]])) * S;
    let fY = C_GROUND - 2.5 * S - Math.max(0, ex([[23.42, 0], [23.6, 7], [23.78, 0]])) * S;
    let nX = nx, fX = fx;
    if (t > 23.85) {
      const k = smooth((t - 23.85) / 0.2) * (1 - smooth((t - 24.75) / 0.2));
      nX = lerp(nx, hipX + 12 * S, k); nY = lerp(nY, hipY + 25 * S, k);
      fX = lerp(fx, hipX - 7 * S, k); fY = lerp(fY, hipY + 44 * S, k);
    }
    if (t > 24.75) {
      const k = smooth((t - 24.75) / 0.2);
      nX = lerp(nX, hipX + 9 * S, k); nY = lerp(nY, C_GROUND - 2.5 * S, k);
      fX = lerp(fX, hipX - 8 * S, k); fY = lerp(fY, C_GROUND - 2.5 * S, k);
    }
    footN = { x: lerp(rf.n.x, nX, g), y: lerp(rf.n.y, nY, g) };
    footF = { x: lerp(rf.f.x, fX, g), y: lerp(rf.f.y, fY, g) };
  }

  // ---- hands ----
  const shY = hipY - 30 * S;
  let handN = { x: hipX + 16 * S, y: hipY - 2 * S };
  let handF = { x: hipX - rf.sw * 10 * S, y: hipY - 4 * S };
  // dribble hand follows ball top
  const pre = ballSide(Math.min(t, 23.29), hipX, hipY, handN);
  if (t < 23.3) handN = { x: pre.x - 1 * S, y: Math.min(pre.y - R * 0.9, C_GROUND - 34 * S) };
  if (t >= 23.3) {
    const gather = smooth((t - 23.3) / 0.25);
    const chest = { x: hipX + 13 * S, y: shY + 9 * S };
    handN = { x: lerp(handN.x, chest.x, gather), y: lerp(handN.y, chest.y, gather) };
    handF = { x: lerp(handF.x, chest.x - 1 * S, gather), y: lerp(handF.y, chest.y + 2 * S, gather) };
    // rise and extend right hand for the layup
    const up = smooth((t - 23.9) / 0.4);
    const high = { x: hipX + 12 * S, y: hipY - 64 * S };
    handN = { x: lerp(handN.x, high.x, up), y: lerp(handN.y, high.y, up) };
    handF = { x: lerp(handF.x, hipX + 6 * S, up), y: lerp(handF.y, shY + 2 * S, up) };
    // follow-through, then come down & watch
    const down = smooth((t - 24.6) / 0.6);
    handN = { x: lerp(handN.x, hipX + 6 * S, down), y: lerp(handN.y, hipY - 2 * S, down) };
    handF = { x: lerp(handF.x, hipX - 4 * S, down), y: lerp(handF.y, hipY - 1 * S, down) };
    const fist = smooth((t - 26.6) / 0.35) * (1 - smooth((t - 28.3) / 0.6));
    handN = { x: lerp(handN.x, hipX + 10 * S, fist), y: lerp(handN.y, shY + 4 * S, fist) };
  }
  {
    // compute release position deterministically (frame-independent)
    const tr = BALL_C_RELEASE - 0.001;
    const hh = C.hipH(tr), hx = C.hipX(tr);
    const hy = C_GROUND - hh * S;
    const up = smooth((tr - 23.9) / 0.4);
    relX = lerp(hx + 13 * S, hx + 12 * S, up) + 1.5 * S;
    relY = lerp(hy - 21 * S, hy - 64 * S, up) - R * 0.9;
  }
  const ball = ballSide(t, hipX, hipY, handN);
  const headUp = kf(t, [[24.0, 0], [24.4, 28], [25.0, 32], [25.6, 22], [26.6, 6], [30, 2]]);

  // ---- net ----
  const through = clamp((t - 25.08) / 0.4, 0, 1);
  const netPulse = Math.sin(through * Math.PI) * (t < 25.6 ? 1 : 0);
  const sway = t > 25.3 ? Math.sin((t - 25.3) * 14) * Math.exp(-(t - 25.3) * 3) : 0;
  const netLen = 15 * S * (1 + netPulse * 0.35);
  const rimFront = (k: number) => ({ x: RIM.x + Math.cos(Math.PI * k) * RIM.rx, y: RIM.y + Math.sin(Math.PI * k) * RIM.ry });

  // ---- camera ----
  const camX = Math.min(hipX + 230, 640);
  const zoom = kf(t, [[20, 1.38], [23.2, 1.34], [24.3, 1.16], [25.4, 1.18], [30, 1.3]]);
  const cx = kf(t, [[20, -60], [23.2, -40], [24.3, 60], [25.4, 80], [30, 120]]) + camX;
  const cy = kf(t, [[20, 1200], [23.2, 1180], [24.3, 1020], [25.4, 1010], [30, 1080]]);
  const shake = (t > 25.25 ? 3 * Math.exp(-(t - 25.25) * 1.2) : 0) + 1.2;
  const tx = W / 2 - cx * zoom + Math.sin(t * 8.1) * shake;
  const ty = H / 2 - cy * zoom + Math.cos(t * 6.7) * shake;
  const roar = smooth((t - 25.25) / 0.5);
  const exC = 0.15 + 0.85 * roar;

  const figure = (
    <SideFigure idp="pC" pal={PLAYER} s={S} hipX={hipX} ground={C_GROUND} hipH={hipH} lean={lean}
      footN={footN} footF={footF} handN={handN} handF={handF} headUp={headUp} />
  );

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="skyC" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0b0606" />
          <stop offset="0.6" stopColor="#2c150c" />
          <stop offset="1" stopColor="#4a2412" />
        </linearGradient>
        <linearGradient id="floorC" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8a4e24" />
          <stop offset="0.3" stopColor="#c98a4c" />
          <stop offset="1" stopColor="#e6ae70" />
        </linearGradient>
        <radialGradient id="shadowC"><stop offset="0" stopColor="#1a0a03" stopOpacity={0.55} /><stop offset="1" stopColor="#1a0a03" stopOpacity={0} /></radialGradient>
        <radialGradient id="shineC" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff2d0" stopOpacity={0.5} /><stop offset="1" stopColor="#fff2d0" stopOpacity={0} /></radialGradient>
        <linearGradient id="glass" x1="0" x2="1"><stop offset="0" stopColor="#bfe3ff" stopOpacity={0.35} /><stop offset="1" stopColor="#ffffff" stopOpacity={0.12} /></linearGradient>
        <filter id="reflBlurC"><feGaussianBlur stdDeviation={5} /></filter>
        <filter id="glowC" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={18} /></filter>
      </defs>
      <rect width={W} height={H} fill="url(#skyC)" />
      <g transform={`translate(${tx},${ty}) scale(${zoom})`}>
        {/* crowd parallax layer */}
        <g transform={`translate(${(cx - 640) * 0.55},${(cy - 1000) * 0.2})`}>
          <rect x={-3000} y={150} width={6000} height={1000} fill="#1c0e08" />
          <Crowd fans={fans} t={t} ex={exC} blur={6} id="cC" />
          <rect x={-3000} y={1100} width={6000} height={100} fill="#120805" />
          <rect x={-3000} y={1120} width={6000} height={40} fill="#c4232f" opacity={0.85} />
          <text x={(cx - 640) * -0.55 + 540} y={1149} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={26} fill="#fff3d6" letterSpacing={14} opacity={0.9}>
            {roar > 0.5 ? 'WHAT A MOVE · WHAT A MOVE · WHAT A MOVE' : 'MAKE SOME NOISE · MAKE SOME NOISE'}
          </text>
        </g>
        <g transform={`translate(${(cx - 640) * 0.3},0)`}>
          <Beams t={t} xs={[-900, -400, 100, 520, 900, 1300]} topY={120} botY={1400} id="bC" strength={0.8 + roar * 0.4} />
        </g>
        {/* floor */}
        <rect x={-3000} y={HZN} width={6000} height={1200} fill="url(#floorC)" />
        {Array.from({ length: 16 }).map((_, i) => {
          const y = HZN + Math.pow(i / 15, 1.6) * 800;
          return <line key={i} x1={-3000} y1={y} x2={3000} y2={y} stroke="#8a4f22" strokeOpacity={0.3} strokeWidth={2} />;
        })}
        {/* lane paint + lines (side perspective) */}
        <polygon points={`560,${HZN + 30} 1120,${HZN + 30} 1300,${H + 200} 380,${H + 200}`} fill="#9a2e22" opacity={0.45} />
        <g stroke="#fbf3e4" strokeWidth={7} strokeOpacity={0.9} fill="none">
          <line x1={560} y1={HZN + 30} x2={380} y2={H + 200} />
          <line x1={1120} y1={HZN + 30} x2={1300} y2={H + 200} />
          <path d={`M-2200,${HZN + 30} L-2340,${H + 200}`} />
        </g>
        <ellipse cx={320} cy={1460} rx={320} ry={60} fill="url(#shineC)" />
        <ellipse cx={-700} cy={1450} rx={300} ry={60} fill="url(#shineC)" />
        <ellipse cx={850} cy={1600} rx={300} ry={70} fill="url(#shineC)" opacity={0.7} />
        {/* stanchion */}
        <rect x={1090} y={RIM.y - 160} width={26} height={C_GROUND - RIM.y + 160 - 80} fill="#2a2a30" />
        <rect x={1040} y={C_GROUND - 150} width={200} height={110} rx={14} fill="#1f3c86" />
        <rect x={1040} y={C_GROUND - 150} width={200} height={20} rx={8} fill="#2c55b5" />
        <path d={`M1103,${RIM.y - 150} L${BOARD_X + 20},${RIM.y - 120}`} stroke="#2a2a30" strokeWidth={16} />
        {/* backboard (slight 3/4) */}
        <polygon points={`${BOARD_X},${RIM.y - 205} ${BOARD_X + 34},${RIM.y - 225} ${BOARD_X + 34},${RIM.y + 15} ${BOARD_X},${RIM.y + 40}`} fill="url(#glass)" stroke="#f4f4f4" strokeWidth={7} />
        <polygon points={`${BOARD_X + 3},${RIM.y - 70} ${BOARD_X + 22},${RIM.y - 80} ${BOARD_X + 22},${RIM.y - 10} ${BOARD_X + 3},${RIM.y}`} fill="none" stroke="#f4f4f4" strokeWidth={4} />
        {t > 24.7 && t < 25.0 && <circle cx={BOARD_X} cy={RIM.y - 30 * S} r={50} fill="#fff" opacity={0.35 * (1 - (t - 24.7) / 0.3)} filter="url(#glowC)" />}
        {/* rim back half */}
        <path d={`M${RIM.x - RIM.rx},${RIM.y} A${RIM.rx},${RIM.ry} 0 0 1 ${RIM.x + RIM.rx},${RIM.y}`} stroke="#b8400d" strokeWidth={6} fill="none" />
        <rect x={RIM.x + RIM.rx - 4} y={RIM.y - 5} width={BOARD_X - RIM.x - RIM.rx + 6} height={9} fill="#b8400d" />
        {/* reflection of player in floor */}
        <g opacity={0.2} filter="url(#reflBlurC)">
          <g transform={`translate(0,${2 * C_GROUND}) scale(1,-1)`}>{figure}</g>
        </g>
        <ellipse cx={hipX + 4 * S} cy={C_GROUND + 3} rx={22 * S * (1 - clamp((hipH - 44) / 60, 0, 0.5))} ry={4 * S} fill="url(#shadowC)" />
        <ellipse cx={ball.x} cy={C_GROUND + 2} rx={R * 1.1} ry={R * 0.3} fill="#1a0a03" opacity={0.35 * clamp(1 - (C_GROUND - ball.y) / 500, 0.1, 1)} />
        {/* the defender, still sitting where he slid to */}
        {(() => {
          const dx = -1660, ds = S * 1.1, g = C_GROUND + 30;
          const f = (u: number) => dx - u * ds;
          return (
            <g>
              <ellipse cx={dx - 6 * ds} cy={g + 3} rx={30 * ds} ry={4 * ds} fill="url(#shadowC)" />
              <SideFigure idp="dC" pal={DEFENDER} s={ds} hipX={dx} ground={g} hipH={7.5} lean={-55 + Math.sin(t * 2) * 2}
                footN={{ x: f(37), y: g - 2.5 * ds }} footF={{ x: f(32), y: g - 2.5 * ds }}
                handN={{ x: f(-22), y: g - 3 * ds }} handF={{ x: f(-19), y: g - 3 * ds }}
                flip hair="short" mustache={false} number="4" headUp={kf(t, [[20, 10], [21, -10]])} mouth={1} />
            </g>
          );
        })()}
        {figure}
        {/* ball (behind net/front rim once at the rim) */}
        <Ball id="bC" x={ball.x} y={ball.y} r={R} rot={t * 520} squash={ball.sq} />
        {/* net */}
        <g stroke="#fbfbf6" strokeWidth={2.4} fill="none" opacity={0.95}>
          {Array.from({ length: 9 }).map((_, i) => {
            const k = i / 8;
            const top = rimFront(k);
            const bx = RIM.x + (top.x - RIM.x) * (0.55 - netPulse * 0.1) + sway * 8;
            return <path key={i} d={`M${top.x},${top.y} Q${(top.x + bx) / 2 + sway * 4},${top.y + netLen * 0.55} ${bx},${RIM.y + netLen}`} />;
          })}
          {[0.3, 0.6, 0.85].map((f, j) => (
            <path key={'h' + j} d={`M${RIM.x - RIM.rx * (1 - f * 0.45)},${RIM.y + netLen * f} Q${RIM.x + sway * 6},${RIM.y + netLen * f + RIM.ry * (1 - f * 0.5)} ${RIM.x + RIM.rx * (1 - f * 0.45)},${RIM.y + netLen * f}`} />
          ))}
        </g>
        {/* rim front half */}
        <path d={`M${RIM.x - RIM.rx},${RIM.y} A${RIM.rx},${RIM.ry} 0 0 0 ${RIM.x + RIM.rx},${RIM.y}`} stroke="#ff6a1a" strokeWidth={7} fill="none" />
        <Dust t={t} n={70} x0={-2000} x1={1800} y0={250} y1={1500} speed={1} seed={8} />
        {/* swish sparkle */}
        {t > 25.15 && t < 26.2 && (
          <circle cx={RIM.x} cy={RIM.y + 40} r={60 + (t - 25.15) * 200} fill="#ffd38a" opacity={0.35 * (1 - (t - 25.15) / 1.05)} filter="url(#glowC)" style={{ mixBlendMode: 'screen' }} />
        )}
      </g>
      {/* crowd erupt: camera flash wash */}
      <rect width={W} height={H} fill="#fff4dc" opacity={roar * 0.05 * (0.5 + 0.5 * Math.sin(t * 23))} style={{ mixBlendMode: 'screen' }} />
    </svg>
  );
};
