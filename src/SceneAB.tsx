import React, { useMemo } from 'react';
import { SideFigure, PLAYER, DEFENDER, Ball } from './figures';
import { Crowd, makeCrowd, Beams, Dust } from './Arena';
import { W, H, P, D, P_S, D_S0, GROUND, depthY, depthK, ballA, kf, smooth, clamp, lerp, SLOW_IN, SLOW_OUT } from './timeline.js';

const HZN = 1230;
type Pt = { x: number; y: number };

// run-cycle foot target for a side-facing figure (dir = +1 right, -1 left)
const strideFoot = (hipX: number, g: number, s: number, ph: number, off: number, len = 15, lift = 9) => {
  const a = 2 * Math.PI * ph + off;
  return { x: hipX + len * s * Math.cos(a) + 3 * s, y: g - 2.5 * s - Math.max(0, Math.sin(a)) * lift * s };
};

export const SceneAB: React.FC<{ t: number }> = ({ t }) => {
  const fans = useMemo(() => makeCrowd(7, -900, 2200, 330, 1150, 14), []);
  const slow = smooth((t - SLOW_IN) / 0.5) * (1 - smooth((t - SLOW_OUT) / 0.5));
  const ball = ballA(t);

  // ================= PLAYER (faces right) =================
  const pz = P.z(t);
  const pk = depthK(pz);
  const ps = P_S * pk;
  const pg = depthY(pz);
  const pHipX = P.hipX(t);
  const bob = Math.sin(t * Math.PI * 2 * (t < 12 ? 1.78 : 0.9)) * 0.7;
  const pHipH = P.hipH(t) + bob * (t < 12.3 ? 1 : 0.4);
  const pHipY = pg - pHipH * ps;
  const br = 5.6 * P_S * depthK(ball.z);

  // feet: staggered stance -> jab with far (left) foot -> plant -> drive
  let footN: Pt = { x: pHipX + 9 * ps, y: pg - 2.5 * ps };
  let footF: Pt = { x: pHipX - 8 * ps, y: pg - 2.5 * ps };
  const jab = kf(t, [[6.6, 0], [7.15, 1, 'o'], [12.2, 1], [12.45, 0.6]]);
  const jabLift = Math.max(0, kf(t, [[6.62, 0], [6.85, 1], [7.15, 0]]));
  footF = { x: lerp(footF.x, pHipX + 20 * ps, jab), y: footF.y - jabLift * 5 * ps };
  // crossover step: near foot steps forward
  const stepN = smooth((t - 12.95) / 0.65);
  footN = { x: lerp(footN.x, pHipX + 22 * ps, stepN), y: footN.y - Math.sin(clamp((t - 12.95) / 0.65, 0, 1) * Math.PI) * 4 * ps };
  if (t > 13.4) {
    const w = smooth((t - 13.4) / 0.6);
    const ph = P.phase(t);
    const n = strideFoot(pHipX, pg, ps, ph, 0);
    const f = strideFoot(pHipX, pg, ps, ph, Math.PI);
    footN = { x: lerp(footN.x, n.x, w), y: lerp(footN.y, n.y, w) };
    footF = { x: lerp(footF.x, f.x, w), y: lerp(footF.y, f.y, w) };
  }

  // hands
  const handOn = (dx: number) => ({ x: ball.x + dx, y: Math.min(ball.y - br * 0.85, pg - 23 * ps) });
  const guardN = { x: pHipX + 14 * ps, y: pHipY - 9 * ps };
  const swing = t > 13.4 ? Math.cos(2 * Math.PI * P.phase(t)) : 0;
  const guardF = { x: pHipX + 6 * ps - swing * 10 * ps * smooth((t - 13.4) / 0.6), y: pHipY - 4 * ps };
  let handF = guardF, handN = guardN;
  if (ball.hand === 'F' && !ball.crossing) handF = handOn(-0.5 * ps);
  if (ball.crossing) {
    handF = t < 12.8 ? handOn(-0.5 * ps) : { x: lerp(ball.x, guardF.x, smooth((t - 12.8) / 0.5)), y: lerp(pHipY + 10 * ps, guardF.y, smooth((t - 12.8) / 0.5)) };
    const recv = smooth((t - 12.75) / 0.6);
    handN = { x: lerp(guardN.x, ball.x - 0.5 * ps, recv), y: lerp(guardN.y, Math.min(ball.y - br * 0.85, pg - 23 * ps), recv) };
  }
  if (ball.hand === 'N' && !ball.crossing) handN = handOn(-0.5 * ps);

  // ================= DEFENDER (faces left) =================
  const dz = D.z(t);
  const dk = depthK(dz);
  const ds = D_S0 * dk;
  const dg = depthY(dz);
  const dHipX = D.hipX(t);
  const dHipH = D.hipH(t);
  const dHipY = dg - dHipH * ds;
  const fwd = (u: number) => dHipX - u * ds; // forward for the defender = toward -x
  const dFootN = { x: fwd(D.footN(t)), y: dg - 2.5 * ds - D.footNLift(t) * ds };
  const dFootF = { x: fwd(D.footF(t)), y: dg - 2.5 * ds - D.footFLift(t) * ds };
  const flail = smooth((t - 14.2) / 0.5) * (1 - smooth((t - 16.2) / 0.5));
  const prop = smooth((t - 16.1) / 0.6); // hands go back to catch the fall
  const reach = smooth((t - 7.4) / 0.3) * (1 - smooth((t - 10) / 1));
  let dHandN = { x: fwd(22 + reach * 4), y: dHipY - 6 * ds + reach * 6 * ds + Math.sin(t * 3.1) * 4 };
  let dHandF = { x: fwd(10), y: dHipY - 38 * ds + Math.sin(t * 2.3) * 4 };
  dHandN = { x: lerp(dHandN.x, fwd(-4 + Math.sin(t * 6) * 4), flail), y: lerp(dHandN.y, dHipY - 44 * ds, flail) };
  dHandF = { x: lerp(dHandF.x, fwd(14), flail), y: lerp(dHandF.y, dHipY - 46 * ds, flail) };
  dHandN = { x: lerp(dHandN.x, fwd(-22), prop), y: lerp(dHandN.y, dg - 3 * ds, prop) };
  dHandF = { x: lerp(dHandF.x, fwd(-19), prop), y: lerp(dHandF.y, dg - 3 * ds, prop) };
  const sliding = t > 16.75 && t < 18.9;

  // ================= CAMERA =================
  const zoom = kf(t, [[0, 1.22], [9.8, 1.28], [10.9, 1.45], [13.2, 1.42], [16.0, 1.3], [17.4, 1.22], [19.9, 1.1]]);
  const cx = kf(t, [[0, 545], [9.8, 555], [10.9, 545], [13.2, 580], [16.0, 690], [17.4, 770], [19.2, 1050], [20, 1250]]);
  const cy = kf(t, [[0, 1240], [9.8, 1250], [10.9, 1290], [13.2, 1310], [16.0, 1350], [17.4, 1320], [19.9, 1260]]);
  const shake = (1 - slow) * 2.0 + (t > 16.75 && t < 17.2 ? 6 * (1 - (t - 16.75) / 0.45) : 0);
  const tx = W / 2 - cx * zoom + Math.sin(t * 7.3) * shake + Math.sin(t * 3.1) * shake;
  const ty = H / 2 - cy * zoom + Math.cos(t * 6.1) * shake;
  const ex = 0.12 + 0.4 * smooth((t - 14.8) / 1.5);

  const player = (
    <SideFigure idp="pA" pal={PLAYER} s={ps} hipX={pHipX} ground={pg} hipH={pHipH} lean={P.lean(t)}
      footN={footN} footF={footF} handN={handN} handF={handF} headUp={-4} />
  );
  const defender = (
    <SideFigure idp="dA" pal={DEFENDER} s={ds} hipX={dHipX} ground={dg} hipH={dHipH} lean={D.lean(t)}
      footN={dFootN} footF={dFootF} handN={dHandN} handF={dHandF} flip hair="short" mustache={false} number="4"
      mouth={t > 14.3 ? 1 : 0} headUp={kf(t, [[14, 0], [15, 14], [16.8, 22], [18.5, 8]])} />
  );
  const trail = ball.crossing || (t > 12.4 && t < 13.6);
  const ballEl = (
    <g>
      {trail && [0.12, 0.09, 0.06, 0.03].map((dt, i) => {
        const b = ballA(t - dt);
        return <circle key={i} cx={b.x} cy={b.y} r={br * 0.95} fill="#ff9a4a" opacity={0.08 + i * 0.05} />;
      })}
      <Ball id="bA" x={ball.x} y={ball.y} r={br} rot={t * 400} squash={ball.squash} />
    </g>
  );
  const ballBehind = ball.z < pz;
  const ballGround = depthY(ball.z);
  const bk = clamp(1 - (ballGround - ball.y) / (30 * P_S), 0.2, 1);
  // draw order by depth
  const playerFront = pz > dz;

  const playerGroup = (
    <g>
      {ballBehind && ballEl}
      {player}
      {!ballBehind && ballEl}
    </g>
  );

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="skyA" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0b0606" />
          <stop offset="0.6" stopColor="#2c150c" />
          <stop offset="1" stopColor="#4a2412" />
        </linearGradient>
        <linearGradient id="floorA" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8a4e24" />
          <stop offset="0.3" stopColor="#c98a4c" />
          <stop offset="1" stopColor="#e6ae70" />
        </linearGradient>
        <radialGradient id="shadowA"><stop offset="0" stopColor="#1a0a03" stopOpacity={0.55} /><stop offset="1" stopColor="#1a0a03" stopOpacity={0} /></radialGradient>
        <radialGradient id="shineA" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff2d0" stopOpacity={0.5} /><stop offset="1" stopColor="#fff2d0" stopOpacity={0} /></radialGradient>
        <filter id="reflBlurA"><feGaussianBlur stdDeviation={6} /></filter>
        <filter id="glowA" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={14} /></filter>
      </defs>
      <rect width={W} height={H} fill="url(#skyA)" />
      <g transform={`translate(${tx},${ty}) scale(${zoom})`}>
        {/* crowd parallax */}
        <g transform={`translate(${(cx - 520) * 0.5},${(cy - 1180) * 0.2})`}>
          <rect x={-1500} y={150} width={4500} height={1050} fill="#1c0e08" />
          <Crowd fans={fans} t={t * (1 - slow * 0.75)} ex={ex} blur={6 + slow * 3} id="cA" />
          <rect x={-1500} y={1140} width={4500} height={100} fill="#120805" />
          <rect x={-1500} y={1160} width={4500} height={40} fill="#c4232f" opacity={0.85} />
          <text x={540 - (cx - 520) * 0.5} y={1189} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={26} fill="#fff3d6" letterSpacing={18} opacity={0.9}>
            DEFENSE · DEFENSE · DEFENSE · DEFENSE
          </text>
        </g>
        <g transform={`translate(${(cx - 520) * 0.3},0)`}>
          <Beams t={t} xs={[-300, 150, 560, 960, 1400]} topY={120} botY={1450} id="bA" strength={0.85} />
        </g>
        {/* floor */}
        <rect x={-1500} y={HZN} width={4500} height={1200} fill="url(#floorA)" />
        {Array.from({ length: 16 }).map((_, i) => {
          const y = HZN + Math.pow(i / 15, 1.6) * 800;
          return <line key={i} x1={-1500} y1={y} x2={3000} y2={y} stroke="#8a4f22" strokeOpacity={0.3} strokeWidth={2} />;
        })}
        {/* 3-point line + free-throw circle in side perspective */}
        <g stroke="#fbf3e4" strokeWidth={7} strokeOpacity={0.9} fill="none">
          <path d={`M60,${HZN + 20} Q-10,${GROUND - 40} 120,${H + 300}`} />
          <ellipse cx={1180} cy={GROUND + 20} rx={260} ry={95} />
        </g>
        <polygon points={`1180,${HZN + 30} 2400,${HZN + 30} 2400,${H + 300} 1250,${H + 300}`} fill="#9a2e22" opacity={0.45} />
        <ellipse cx={420} cy={GROUND - 30} rx={340} ry={70} fill="url(#shineA)" />
        <ellipse cx={900} cy={GROUND + 60} rx={300} ry={70} fill="url(#shineA)" opacity={0.8} />
        {/* reflections */}
        <g opacity={0.2} filter="url(#reflBlurA)">
          <g transform={`translate(0,${2 * pg}) scale(1,-1)`}>{player}</g>
          <g transform={`translate(0,${2 * dg}) scale(1,-1)`}>{defender}</g>
        </g>
        {/* shadows */}
        <ellipse cx={pHipX + 3 * ps} cy={pg + 3} rx={22 * ps} ry={4 * ps} fill="url(#shadowA)" />
        <ellipse cx={dHipX - 6 * ds} cy={dg + 3} rx={(22 + (16.75 < t ? 10 : 0)) * ds} ry={4 * ds} fill="url(#shadowA)" />
        <ellipse cx={ball.x} cy={ballGround + 2} rx={br * 1.1 * bk} ry={br * 0.3 * bk} fill="#1a0a03" opacity={0.4 * bk} />
        {/* slide streak on the polished floor */}
        {t > 16.75 && (
          <g opacity={(1 - smooth((t - 18.9) / 1.2)) * 0.6}>
            <rect x={790 - 22 * ds} y={depthY(D.z(16.75)) - 4} width={Math.max(0, dHipX - 790)} height={8} rx={4} fill="#fff1d0" opacity={0.5} />
          </g>
        )}
        {playerFront ? <>{defender}{playerGroup}</> : <>{playerGroup}{defender}</>}
        {/* skid dust behind the sliding defender */}
        {sliding && Array.from({ length: 12 }).map((_, i) => {
          const k = (i / 12);
          const age = ((t * 3 + k) % 1);
          return <circle key={i} cx={dHipX - 18 * ds - age * 80 + Math.sin(i * 7) * 10} cy={dg - age * 40 - (i % 3) * 6} r={3 + (i % 3) * 2} fill="#ffe2b8" opacity={0.5 * (1 - age)} />;
        })}
        {/* plant-foot dust at the crossover */}
        {t > 12.3 && t < 14.5 && (
          <g opacity={1 - smooth((t - 12.3) / 2.2)}>
            {Array.from({ length: 10 }).map((_, i) => {
              const a = (i / 10) * Math.PI;
              const d = (t - 12.3) * 40;
              return <circle key={i} cx={pHipX + 20 * P_S - Math.cos(a) * d * 1.6} cy={depthY(P.z(12.3)) - Math.sin(a) * d * 0.5} r={3 + (i % 3)} fill="#ffe2b8" opacity={0.5} />;
            })}
          </g>
        )}
        <circle cx={pHipX + 30} cy={pg - 95 * ps} r={170} fill="#ffcf8a" opacity={0.1} filter="url(#glowA)" style={{ mixBlendMode: 'screen' }} />
        <Dust t={t * (1 - slow * 0.85)} n={60} x0={-400} x1={1800} y0={300} y1={1500} speed={1} seed={3} />
      </g>
      <rect width={W} height={H} fill="#1a2a40" opacity={slow * 0.16} style={{ mixBlendMode: 'multiply' }} />
      <rect width={W} height={H} fill="#ffb560" opacity={slow * 0.06} style={{ mixBlendMode: 'screen' }} />
    </svg>
  );
};
