import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, IcedChain, Rain, ramp} from '../../components/fx';
import {MaskedFront, PufferCollar, PufferFront} from '../../drill/parts';
import {N} from '../scenes';

const W = 1080;
const H = 1920;
const VPX = 700;
const VPY = 780;
const F = 600;
const P = (x: number, y: number, d: number): [number, number] => [VPX + (x * F) / d, VPY - (y * F) / d];
const poly = (pts: [number, number][]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

const strip = (f: number, i: number) => {
  if (f < 14) return random(`ws${i}${f}`) > 0.5 ? 1 : 0.1;
  if (i === 3 && f > 90) return f < 100 && random(`wd${f}`) > 0.5 ? 0.8 : 0.05; // this one dies
  if (f > 214 && f < 226) return random(`we${i}${f}`) > 0.5 ? 1 : 0.2;
  return 0.9 + 0.1 * Math.sin(f * 2.1 + i);
};

const breath = (f: number, at: number) => {
  const t = (f - at) / 55;
  if (t < 0 || t > 1) return null;
  return t;
};

export const Walkway: React.FC = () => {
  const f = useCurrentFrame();
  const key = strip(f, 0);
  const push = ramp(f, [0, 252], [1.0, 1.18]);
  const lookX = ramp(f, [158, 168], [1, 0]);
  const breaths = [40, 130, 205].map((a) => breath(f, a)).filter((t): t is number => t !== null);

  return (
    <AbsoluteFill style={{background: N.black}}>
      <CameraRig scale={push} originX={540} originY={860} x={Math.sin(f / 41) * 3}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="wk-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#05070b" />
              <stop offset="1" stopColor="#1a2430" />
            </linearGradient>
          </defs>
          {/* across the courtyard: the opposite tower block in rain */}
          <rect width={W} height={H} fill="url(#wk-sky)" />
          <g opacity={0.8} style={{filter: 'blur(2.5px)'}}>
            <rect x={-40} y={120} width={620} height={1500} fill="#111821" />
            {[...Array(26)].map((_, r) =>
              [...Array(9)].map((__, c) => {
                const k = `${r}-${c}`;
                const on = random(`ow${k}`) < 0.3 && !(k === '9-4' && f > 130);
                return on ? <rect key={k} x={-10 + c * 64} y={150 + r * 56} width={34} height={26} fill={random(`oc${k}`) < 0.15 ? N.sodium : N.steel} opacity={0.35 + random(`oo${k}`) * 0.3} /> : null;
              }),
            )}
            {/* balcony slabs */}
            {[...Array(26)].map((_, r) => (
              <rect key={r} x={-40} y={180 + r * 56} width={620} height={6} fill="#06080b" />
            ))}
          </g>
          <rect width={W} height={H} fill="#7d93ab" opacity={0.08} style={{filter: 'blur(30px)'}} />

          {/* the walkway receding to the right */}
          {/* right wall */}
          <polygon points={poly([P(1.6, 1.3, 0.6), P(1.6, 1.3, 40), P(1.6, -1.5, 40), P(1.6, -1.5, 0.6)])} fill="#1b2129" />
          {/* ceiling slab */}
          <polygon points={poly([P(-1.2, 1.3, 0.6), P(-1.2, 1.3, 40), P(1.6, 1.3, 40), P(1.6, 1.3, 0.6)])} fill="#0e1218" />
          {/* floor */}
          <polygon points={poly([P(-1.2, -1.5, 0.6), P(-1.2, -1.5, 40), P(1.6, -1.5, 40), P(1.6, -1.5, 0.6)])} fill="#141920" />
          {/* doors */}
          {[...Array(8)].map((_, i) => {
            const d = 2.2 + i * 3;
            const lit = strip(f, i);
            return (
              <g key={i}>
                <polygon points={poly([P(1.6, 0.7, d), P(1.6, 0.7, d + 0.9), P(1.6, -1.5, d + 0.9), P(1.6, -1.5, d)])} fill={i % 3 === 1 ? '#2a1618' : '#232a33'} />
                <polygon points={poly([P(1.6, 1.0, d - 1), P(1.6, 1.0, d - 0.4), P(1.6, 0.6, d - 0.4), P(1.6, 0.6, d - 1)])} fill={N.steel} opacity={0.15 * lit} />
              </g>
            );
          })}
          {/* ceiling strip lights + their pools of light */}
          {[...Array(8)].map((_, i) => {
            const d = 4.6 + i * 3;
            const lit = strip(f, i);
            const [x1, y1] = P(-0.5, 1.28, d);
            const [x2, y2] = P(0.9, 1.28, d);
            const [fx, fy] = P(0.2, -1.5, d + 0.3);
            return (
              <g key={`l${i}`}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={lit > 0.5 ? '#f2f8ff' : '#3a4450'} strokeWidth={Math.max(2, 36 / d)} strokeLinecap="round" />
                <circle cx={(x1 + x2) / 2} cy={y1} r={Math.min(200, 900 / d)} fill={N.steel} opacity={0.18 * lit} style={{filter: 'blur(20px)'}} />
                <ellipse cx={fx} cy={fy} rx={Math.min(300, 900 / d)} ry={Math.min(60, 160 / d)} fill={N.steel} opacity={0.12 * lit} style={{filter: 'blur(10px)'}} />
              </g>
            );
          })}
          {/* railing along the open side */}
          <line x1={P(-1.2, -0.4, 0.6)[0]} y1={P(-1.2, -0.4, 0.6)[1]} x2={P(-1.2, -0.4, 40)[0]} y2={P(-1.2, -0.4, 40)[1]} stroke="#2a323c" strokeWidth={8} />
          {[...Array(30)].map((_, i) => {
            const d = 0.8 + i * 1.1;
            const [a, b] = P(-1.2, -0.4, d);
            const [c, e] = P(-1.2, -1.5, d);
            return <line key={i} x1={a} y1={b} x2={c} y2={e} stroke="#1c232b" strokeWidth={Math.max(1, 10 / d)} />;
          })}

          {/* ---------- the man, leaning on the railing ---------- */}
          <g transform={`rotate(-2 540 1600) translate(0 ${Math.sin(f / 28) * 3})`}>
            <PufferFront id="wk-pf" key1={N.steel} light={key * 0.8} />
            <path d="M330 1030 C300 800 360 500 540 466 C720 500 780 800 750 1030 Z" fill="#0d1116" />
            <path d="M330 1030 C300 800 360 500 540 466 C720 500 780 800 750 1030" stroke={N.steel} strokeOpacity={0.35 * key} strokeWidth={4} fill="none" />
            <path d="M400 1000 C380 800 420 560 540 532 C660 560 700 800 680 1000 Z" fill="#030407" />
            <g transform="translate(540 1000) scale(1.08) translate(-540 -1000)">
              <MaskedFront id="wk-m" key1={N.steel} light={key * 0.85} lookX={lookX} glint={0.4 + key * 0.6} />
            </g>
            <PufferCollar key1={N.steel} light={key * 0.7} />
            <IcedChain p0={[452, 1060]} c={[540, 1260]} p1={[628, 1060]} links={22} r={10} light={0.3 + key * 0.6} sparkleSeed="wc1" frame={f} tint={N.ice} />
            <IcedChain p0={[436, 1066]} c={[540, 1390]} p1={[644, 1066]} links={28} r={12} light={0.3 + key * 0.6} sparkleSeed="wc2" frame={f} tint={N.ice} />
          </g>
          {/* breath clouds in the cold air */}
          {breaths.map((t, i) => (
            <ellipse key={i} cx={560 + t * 160} cy={900 - t * 140} rx={40 + t * 160} ry={24 + t * 70} fill={N.ice} opacity={0.22 * Math.sin(t * Math.PI)} style={{filter: 'blur(22px)'}} />
          ))}
          {/* wet foreground railing + gloved fists */}
          <rect x={-20} y={1560} width={1120} height={36} rx={14} fill="#1a2028" />
          <rect x={-20} y={1562} width={1120} height={6} fill={N.ice} opacity={0.3 * key} />
          {[...Array(14)].map((_, i) => (
            <circle key={i} cx={40 + i * 80 + random(`rd${i}`) * 30} cy={1600 + ((f * (1 + random(`rv${i}`)) * 3 + random(`ro${i}`) * 300) % 320)} r={3} fill={N.ice} opacity={0.5} />
          ))}
          {[380, 700].map((x, i) => (
            <g key={x}>
              <path d={`M${x - 64} 1560 C${x - 60} 1500 ${x + 60} 1496 ${x + 66} 1556 C${x + 70} 1600 ${x + 40} 1620 ${x} 1620 C${x - 40} 1620 ${x - 70} 1600 ${x - 64} 1560 Z`} fill="#0e1115" />
              <path d={`M${x - 60} 1540 C${x - 50} 1506 ${x + 50} 1502 ${x + 62} 1536`} stroke={N.steel} strokeOpacity={0.35 * key} strokeWidth={3} fill="none" />
              {[0, 1, 2].map((k) => (
                <line key={k} x1={x - 30 + k * 30} y1={1520} x2={x - 30 + k * 30} y2={1560} stroke="#000" strokeWidth={3} opacity={0.6} />
              ))}
              {i === 0 && <path d={`M${x + 70} 1640 L${x + 70} 1920`} stroke="#141a20" strokeWidth={30} />}
            </g>
          ))}
        </svg>
      </CameraRig>
      <Rain seed="wk" count={70} speed={22} length={70} angle={6} width={1.4} opacity={0.22} frame={f} color={N.ice} />
      <AbsoluteFill style={{background: '#000', opacity: (1 - key) * 0.5}} />
    </AbsoluteFill>
  );
};
