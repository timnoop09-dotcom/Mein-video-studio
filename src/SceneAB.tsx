import React, { useMemo } from 'react';
import { FrontFigure, PLAYER, DEFENDER, Ball } from './figures';
import { Crowd, makeCrowd, Beams, Dust } from './Arena';
import { W, H, P, D, P_S, P_GROUND, ballA, kf, smooth, clamp, lerp, SLOW_IN, SLOW_OUT } from './timeline.js';

const HZN = 1110; // floor horizon
const VP = { x: 540, y: 1060 };

const Floor: React.FC = () => {
  const planks = [];
  for (let i = -40; i <= 40; i++) {
    const xb = 540 + i * 70;
    planks.push(<line key={i} x1={VP.x + (xb - VP.x) * ((HZN - VP.y) / (H + 400 - VP.y))} y1={HZN} x2={xb} y2={H + 400} stroke="#8a4f22" strokeOpacity={0.35} strokeWidth={2} />);
  }
  const atY = (xBottom: number, y: number) => VP.x + (xBottom - VP.x) * ((y - VP.y) / (1920 - VP.y));
  const ftY = 1610;
  const lL = atY(70, ftY), lR = atY(1010, ftY);
  return (
    <g>
      <defs>
        <linearGradient id="floorG" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#7a4420" />
          <stop offset="0.25" stopColor="#c98a4c" />
          <stop offset="1" stopColor="#e2a868" />
        </linearGradient>
        <radialGradient id="shineA" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff2d0" stopOpacity={0.55} />
          <stop offset="1" stopColor="#fff2d0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-600} y={HZN} width={W + 1200} height={H} fill="url(#floorG)" />
      {planks}
      {/* paint */}
      <polygon points={`${atY(70, H + 300)},${H + 300} ${lL},${ftY} ${lR},${ftY} ${atY(1010, H + 300)},${H + 300}`} fill="#9a2e22" opacity={0.5} />
      <g stroke="#fbf3e4" strokeOpacity={0.9} fill="none" strokeWidth={7}>
        <line x1={atY(70, H + 300)} y1={H + 300} x2={lL} y2={ftY} />
        <line x1={atY(1010, H + 300)} y1={H + 300} x2={lR} y2={ftY} />
        <line x1={lL} y1={ftY} x2={lR} y2={ftY} />
        <path d={`M${lL},${ftY} A${(lR - lL) / 2},70 0 0 1 ${lR},${ftY}`} />
        <path d={`M-500,${H + 200} A1250,${H + 200 - 1330} 0 0 1 1580,${H + 200}`} />
      </g>
      {/* floor shine / reflections of beams */}
      <ellipse cx={300} cy={1330} rx={260} ry={60} fill="url(#shineA)" />
      <ellipse cx={780} cy={1300} rx={240} ry={50} fill="url(#shineA)" />
      <ellipse cx={560} cy={1700} rx={420} ry={110} fill="url(#shineA)" opacity={0.6} />
      {/* baseline/backstop shadow far */}
      <rect x={-600} y={HZN - 6} width={W + 1200} height={14} fill="#2a160a" opacity={0.6} />
    </g>
  );
};

export const SceneAB: React.FC<{ t: number }> = ({ t }) => {
  const fans = useMemo(() => makeCrowd(7, -300, 1400, 380, 1050, 13), []);
  const r = 5.6 * P_S;
  const ball = ballA(t);
  const slow = smooth((t - SLOW_IN) / 0.5) * (1 - smooth((t - SLOW_OUT) / 0.5));

  // ---------- player pose ----------
  const hipX = P.hipX(t);
  const bob = Math.sin(t * Math.PI * 2 * (t < 12 ? 1.78 : 0.9)) * 0.7;
  const hipH = P.hipH(t) + bob * (t < 12.3 ? 1 : 0.4);
  const hipY = P_GROUND - hipH * P_S;
  const run = smooth((t - 17.4) / 0.4);
  const runSw = Math.sin((t - 17.45) * Math.PI * 2 * 1.2);
  const handOnBall = (hx: number) => ({ x: ball.x + hx, y: Math.min(ball.y - r * 0.85, P_GROUND - 23 * P_S) });
  const guardL = { x: hipX + 21 * P_S, y: hipY - 3 * P_S + run * runSw * 10 * P_S };
  const guardR = { x: hipX - 22 * P_S + Math.sin(t * 2) * 1.5, y: hipY - 9 * P_S };
  let handL = guardL, handR = guardR;
  if (ball.hand === 'L' && !ball.crossing) handL = handOnBall(0.8 * P_S);
  if (ball.crossing) {
    const w = smooth((t - 12.45) / 0.3);
    handL = t < 12.8 ? handOnBall(1.5 * P_S) : { x: lerp(ball.x, guardL.x, smooth((t - 12.8) / 0.5)), y: lerp(hipY + 10 * P_S, guardL.y, smooth((t - 12.8) / 0.5)) };
    const recv = smooth((t - 12.75) / 0.6);
    handR = { x: lerp(guardR.x, ball.x - 1 * P_S, recv), y: lerp(guardR.y, Math.min(ball.y - r * 0.85, P_GROUND - 23 * P_S), recv) };
    void w;
  }
  if (ball.hand === 'R' && !ball.crossing) handR = handOnBall(-0.8 * P_S);
  const effort = t > 12.3 && t < 19 ? 1 : 0;

  // ---------- defender pose ----------
  const ds = D.scale(t);
  const dg = D.ground(t);
  const dhx = D.hipX(t);
  const dhy = dg - D.hipH(t) * ds;
  const flail = smooth((t - 14.2) / 0.5) * (1 - smooth((t - 16.3) / 0.4));
  const fall = smooth((t - 16.3) / 0.5);
  const reach = smooth((t - 7.5) / 0.4) * (1 - smooth((t - 10) / 1));
  const dHandL = {
    x: dhx - 25 * ds + flail * 4 * ds * Math.sin(t * 5),
    y: dhy - 6 * ds - flail * 36 * ds + Math.sin(t * 3) * 3 + fall * 10 * ds,
  };
  const dHandR = {
    x: dhx + 25 * ds + reach * 6 * ds + flail * 5 * ds + fall * 6 * ds,
    y: lerp(lerp(dhy - 6 * ds + reach * 6 * ds - flail * 28 * ds, dg - 4 * ds, fall), dg - 4 * ds, 0) ,
  };

  // ---------- camera ----------
  const zoom = kf(t, [[0, 1.0], [9.8, 1.08], [10.9, 1.32], [13.2, 1.3], [16.8, 1.2], [17.6, 1.15], [19.9, 1.04]]);
  const cx = kf(t, [[0, 560], [9.8, 600], [10.9, 690], [12.6, 680], [14.5, 660], [16.8, 640], [17.6, 560], [19.2, 330], [20, 200]]);
  const cy = kf(t, [[0, 1250], [9.8, 1260], [10.9, 1230], [13.2, 1250], [16.8, 1330], [17.6, 1300], [19.9, 1250]]);
  const shake = (1 - slow) * 2.2;
  const sx = Math.sin(t * 7.3) * shake + Math.sin(t * 3.1) * shake;
  const sy = Math.cos(t * 6.1) * shake;
  const tx = W / 2 - cx * zoom + sx;
  const ty = H / 2 - cy * zoom + sy;

  // crowd excitement: murmurs, then an "ooooh" during the stumble
  const ex = 0.12 + 0.35 * smooth((t - 14.5) / 1.5);
  const trail = ball.crossing || (t > 12.4 && t < 13.6);

  const player = (
    <FrontFigure
      idp="pA" pal={PLAYER} t={t} s={P_S} hipX={hipX} ground={P_GROUND} hipH={hipH}
      lean={P.lean(t)} tilt={P.tilt(t)}
      footL={{ x: P.footL(t), y: P.footLLift(t) }} footR={{ x: P.footR(t), y: P.footRLift(t) }}
      handL={handL} handR={handR} gazeX={kf(t, [[0, -0.5], [6.5, -0.8], [12.5, -0.6], [13.4, -1]])}
      mouth={effort} number="10" team="CHICAGO"
    />
  );
  const defender = (
    <FrontFigure
      idp="dA" pal={DEFENDER} t={t} s={ds} hipX={dhx} ground={dg} hipH={D.hipH(t)}
      lean={D.lean(t)} tilt={kf(t, [[0, 0], [14.6, -8], [16, 10], [17, 6]])}
      footL={{ x: D.footL(t), y: D.footLLift(t) }} footR={{ x: D.footR(t), y: D.footRLift(t) }}
      handL={dHandL} handR={dHandR} back number="4"
    />
  );
  const ballEl = (
    <>
      {trail && [0.12, 0.09, 0.06, 0.03].map((dt, i) => {
        const b = ballA(t - dt);
        return <circle key={i} cx={b.x} cy={b.y} r={r * 0.95} fill="#ff9a4a" opacity={0.08 + i * 0.05} />;
      })}
      <Ball id="bA" x={ball.x} y={ball.y} r={r} rot={t * 400} squash={ball.squash} />
    </>
  );
  const ballShadowX = ball.x;
  const ballShadowK = clamp(1 - (P_GROUND - ball.y) / (30 * P_S), 0.2, 1);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="skyA" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0b0606" />
          <stop offset="0.5" stopColor="#2a140c" />
          <stop offset="1" stopColor="#4a2412" />
        </linearGradient>
        <radialGradient id="shadowA">
          <stop offset="0" stopColor="#1a0a03" stopOpacity={0.6} />
          <stop offset="1" stopColor="#1a0a03" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="reflFade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.35} />
          <stop offset="0.5" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <filter id="reflBlur"><feGaussianBlur stdDeviation={6} /></filter>
        <filter id="glowA" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={14} /></filter>
      </defs>
      <rect width={W} height={H} fill="url(#skyA)" />
      <g transform={`translate(${tx},${ty}) scale(${zoom})`}>
        {/* crowd with parallax */}
        <g transform={`translate(${(cx - 560) * 0.25},${(cy - 1250) * 0.15})`}>
          <rect x={-600} y={200} width={W + 1200} height={900} fill="#1c0e08" />
          <Crowd fans={fans} t={t * (1 - slow * 0.75)} ex={ex} blur={5 + slow * 3} id="cA" />
          <rect x={-600} y={1000} width={W + 1200} height={120} fill="#120805" />
          {/* LED ribbon board */}
          <rect x={-600} y={1040} width={W + 1200} height={46} fill="#2b0d0d" />
          <rect x={-600} y={1046} width={W + 1200} height={34} fill="#c4232f" opacity={0.85} />
          <text x={540} y={1073} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={26} fill="#fff3d6" letterSpacing={18} opacity={0.9}>
            DEFENSE · DEFENSE · DEFENSE · DEFENSE
          </text>
          <Beams t={t} xs={[120, 420, 700, 980]} topY={180} botY={1300} id="bA" strength={0.9} />
        </g>
        <Floor />
        {/* floor reflections of players */}
        <g opacity={0.22} filter="url(#reflBlur)">
          <g transform={`translate(0,${2 * P_GROUND}) scale(1,-1)`}>{player}</g>
          <g transform={`translate(0,${2 * dg}) scale(1,-1)`}>{defender}</g>
        </g>
        {/* shadows */}
        <ellipse cx={hipX} cy={P_GROUND + 4} rx={24 * P_S} ry={5 * P_S} fill="url(#shadowA)" />
        <ellipse cx={ballShadowX} cy={P_GROUND + 2} rx={r * 1.2 * ballShadowK} ry={r * 0.35 * ballShadowK} fill="#1a0a03" opacity={0.45 * ballShadowK} />
        <ellipse cx={dhx + 20} cy={dg + 6} rx={26 * ds} ry={5.5 * ds} fill="url(#shadowA)" />
        {player}
        {/* ball: in front of player, behind defender when crossing behind him */}
        {ballEl}
        {defender}
        {/* rim/back light glow behind player head */}
        <circle cx={hipX + 40} cy={P_GROUND - 100 * P_S} r={160} fill="#ffcf8a" opacity={0.12} filter="url(#glowA)" style={{ mixBlendMode: 'screen' }} />
        {/* plant-foot dust / floor puff */}
        {t > 12.3 && t < 14.5 && (
          <g opacity={1 - smooth((t - 12.3) / 2.2)}>
            {Array.from({ length: 10 }).map((_, i) => {
              const a = (i / 10) * Math.PI;
              const d = (t - 12.3) * 40;
              return <circle key={i} cx={P.footL(12.3) - Math.cos(a) * d * 1.6} cy={P_GROUND - Math.sin(a) * d * 0.5} r={3 + i % 3} fill="#ffe2b8" opacity={0.5} />;
            })}
          </g>
        )}
        <Dust t={t * (1 - slow * 0.85)} n={60} x0={-200} x1={1300} y0={300} y1={1500} speed={1} seed={3} />
      </g>
      {/* slow motion grade */}
      <rect width={W} height={H} fill="#1a2a40" opacity={slow * 0.16} style={{ mixBlendMode: 'multiply' }} />
      <rect width={W} height={H} fill="#ffb560" opacity={slow * 0.06} style={{ mixBlendMode: 'screen' }} />
    </svg>
  );
};
