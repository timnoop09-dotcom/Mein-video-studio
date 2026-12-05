import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Rain, easeInOut, ramp} from '../../components/fx';
import {Walker80} from '../../empire/parts';
import {MaskedProfile} from '../../drill/parts';
import {Skyline} from '../../night/shots/Tower';
import {H, ShotProps, W} from '../../redhour/shots/a';
import {A} from '../scenes';

/* 9 ─ profile against amber light, breath/smoke rolling */
export const Smoke: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const puffs = [...Array(16)].map((_, i) => {
    const born = 6 + i * 3 + (i >= 8 ? 14 : 0);
    const t = (f - born) / 40;
    if (t < 0 || t > 1) return null;
    const x = 760 + t * (220 + random(`sx${i}`) * 160);
    const y = 1040 - t * (260 + random(`sy${i}`) * 200);
    const r = 30 + t * 160;
    return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#e6dccd" opacity={0.42 * Math.sin(t * Math.PI)} style={{filter: 'blur(16px)'}} />;
  });
  return (
    <AbsoluteFill style={{background: A.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.02, 1.12])} originX={600} originY={900}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <rect width={W} height={H} fill="#0a0806" />
          <rect x={560} y={260} width={600} height={1000} fill={A.amber} opacity={0.5} style={{filter: 'blur(60px)'}} />
          <rect x={640} y={320} width={440} height={860} fill={A.amberDeep} opacity={0.6} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={640} y={360 + i * 220} width={440} height={14} fill="#0a0806" opacity={0.7} />
          ))}
          {puffs}
          <g transform="translate(170 420) scale(1.35)">
            <MaskedProfile id="sm-m" rim={A.amber} rimStrength={0.9} />
          </g>
          <path d="M120 1960 C100 1560 200 1360 420 1320 C600 1300 760 1380 820 1560 L860 1960 Z" fill="#0d0f12" />
          <path d="M420 1320 C600 1300 760 1380 820 1560 L860 1960" stroke={A.amber} strokeOpacity={0.6} strokeWidth={5} fill="none" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${160 - i * 8} ${1460 + i * 120} Q500 ${1420 + i * 120} ${830 + i * 8} ${1500 + i * 120}`} stroke="#000" strokeOpacity={0.5} strokeWidth={6} fill="none" />
          ))}
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};

/* 10 ─ bridge railing over black water full of reflections, crane up */
export const Bridge: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const lift = ramp(f, [0, dur], [-160, 120], easeInOut);
  const streaks: React.ReactNode[] = [];
  for (let i = 0; i < 40; i++) {
    const x = random(`bx${i}`) * W;
    const c = random(`bc${i}`) < 0.4 ? A.amber : A.steel;
    for (let k = 0; k < 8; k++) {
      const y = 1010 + k * 60 + random(`by${i}${k}`) * 20;
      const w = (20 + random(`bw${i}${k}`) * 50) * (1 + Math.sin(f / 6 + i + k) * 0.4);
      streaks.push(<rect key={`${i}-${k}`} x={x - w / 2 + Math.sin(f / 8 + k) * 6} y={y} width={w} height={5} fill={c} opacity={0.45 - k * 0.04} />);
    }
  }
  return (
    <AbsoluteFill style={{background: A.black}}>
      <CameraRig scale={1.08} originX={540} originY={960} y={lift}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="br-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#04060a" />
              <stop offset="1" stopColor="#1c2430" />
            </linearGradient>
          </defs>
          <rect y={-300} width={W} height={H + 600} fill="url(#br-sky)" />
          <g transform="translate(0 -260)">
            <Skyline f={f + 5} />
          </g>
          <rect y={1000} width={W} height={1200} fill="#05070a" />
          {streaks}
          {/* railing */}
          <rect x={-40} y={1380} width={W + 80} height={24} fill="#1a1f26" />
          <rect x={-40} y={1380} width={W + 80} height={4} fill={A.amber} opacity={0.4} />
          {[...Array(16)].map((_, i) => (
            <rect key={i} x={i * 72} y={1404} width={12} height={520} fill="#0f1318" />
          ))}
          <rect x={-40} y={1900} width={W + 80} height={300} fill="#0d1014" />
          <g transform="translate(330 1960) scale(1.15)">
            <Walker80 f={0} rim={A.amber} rimStrength={0.5} variant="hood" tone="cold" />
          </g>
        </svg>
      </CameraRig>
      <Rain seed="br" count={90} speed={28} length={80} angle={10} width={1.5} opacity={0.22} frame={f} color={A.ice} />
    </AbsoluteFill>
  );
};

/* shared street perspective for 11 and 12 */
const VPX = 540;
const VPY = 1080;
const F = 1400;
const CAM_H = 0.6;
const proj = (x: number, y: number, z: number): [number, number] => [VPX + (x * F) / z, VPY + ((CAM_H - y) * F) / z];

const StreetBase: React.FC<{lamps: {z: number; on: number}[]}> = ({lamps}) => {
  const amb = lamps.reduce((a, l) => a + l.on, 0) / Math.max(1, lamps.length);
  return (
    <g>
      <rect width={W} height={H} fill="#06080b" />
      {[...Array(6)].map((_, i) => (
        <rect key={i} x={i < 3 ? -40 + i * 90 : 820 + (i - 3) * 90} y={VPY - 300 - random(`sb${i}`) * 300} width={90} height={700} fill="#0b0e13" />
      ))}
      <polygon points={`${VPX},${VPY} ${-1200},${H} ${2280},${H}`} fill="#121619" />
      <rect y={VPY} width={W} height={H - VPY} fill={A.amber} opacity={0.06 * amb} />
      {lamps.map((l, i) =>
        [-2.4, 2.4].map((x) => {
          if (l.z < 1) return null;
          const [px, py] = proj(x, 5, l.z);
          const [gx, gy] = proj(x, 0, l.z);
          const [rx, ry] = proj(x * 0.7, 0, l.z);
          return (
            <g key={`${i}${x}`}>
              <line x1={gx} y1={gy} x2={px} y2={py} stroke="#030405" strokeWidth={Math.max(2, 120 / l.z)} />
              {l.on > 0 && (
                <>
                  <circle cx={px} cy={py} r={Math.min(400, 1800 / l.z)} fill={A.amber} opacity={0.3 * l.on} style={{filter: 'blur(30px)'}} />
                  <circle cx={px} cy={py} r={Math.max(3, 120 / l.z)} fill={A.amberSoft} opacity={l.on} />
                  <ellipse cx={rx} cy={ry} rx={Math.min(500, 2500 / l.z)} ry={Math.min(80, 300 / l.z)} fill={A.amber} opacity={0.2 * l.on} style={{filter: 'blur(14px)'}} />
                </>
              )}
            </g>
          );
        }),
      )}
    </g>
  );
};

/* 11 ─ slow motion: the crew walks at us under sodium lamps */
export const March: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const lamps = [...Array(7)].map((_, k) => ({z: 2.5 + k * 5 - ((f * 0.04) % 5), on: 1}));
  const pulse = Math.max(...lamps.map((l) => Math.max(0, 1 - Math.abs(l.z - 5) / 3)));
  const crewZ = ramp(f, [0, dur], [6.2, 4.6]);
  const crew = [
    {x: -1.3, dz: 0.5, ph: 0, v: 'hood' as const},
    {x: -0.45, dz: 0, ph: 1.4, v: 'cap' as const},
    {x: 0.45, dz: 0.2, ph: 2.6, v: 'hood' as const},
    {x: 1.3, dz: 0.7, ph: 0.8, v: 'hood' as const},
  ].sort((a, b) => b.dz - a.dz);
  return (
    <AbsoluteFill style={{background: A.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.0, 1.08])} originX={540} originY={1100} rotate={Math.sin(f / 30) * 0.6}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <StreetBase lamps={lamps} />
          {crew.map((c, i) => {
            const z = crewZ + c.dz;
            const [x, y] = proj(c.x, 0, z);
            const sc = (1.8 * F) / z / 1016;
            return (
              <g key={i}>
                <ellipse cx={x} cy={y + 4} rx={170 * sc} ry={20 * sc} fill="#000" opacity={0.6} />
                <g transform={`translate(${x} ${y}) scale(${sc})`}>
                  <Walker80 f={f * 0.5} phase={c.ph} rim={A.amber} rimStrength={0.4 + pulse * 0.5} variant={c.v} tone="cold" />
                </g>
              </g>
            );
          })}
        </svg>
      </CameraRig>
      <Rain seed="mr" count={90} speed={9} length={40} angle={4} width={2} opacity={0.3} frame={f} color={A.amberSoft} />
    </AbsoluteFill>
  );
};

/* 12 ─ he walks away; the streetlights die one by one, then black */
export const Walkaway: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const lamps = [...Array(6)].map((_, k) => {
    const off = 14 + (5 - k) * 8; // far lamps die first
    const on = f < off ? 1 : f < off + 3 ? (random(`wo${k}${f}`) > 0.5 ? 0.6 : 0) : 0;
    return {z: 2.4 + k * 4, on};
  });
  const z = ramp(f, [0, dur], [4.2, 9.5]);
  const [x, y] = proj(0.2, 0, z);
  const sc = (1.8 * F) / z / 1016;
  const allOff = lamps.every((l) => l.on === 0);
  if (f >= dur - 10) return <AbsoluteFill style={{background: '#000'}} />;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <CameraRig scale={ramp(f, [0, dur], [1.0, 1.06])} originX={540} originY={1080}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <StreetBase lamps={lamps} />
          <ellipse cx={x} cy={y + 4} rx={170 * sc} ry={20 * sc} fill="#000" opacity={0.6} />
          <g transform={`translate(${x} ${y}) scale(${sc})`}>
            <Walker80 f={f} rim={A.amber} rimStrength={allOff ? 0.12 : 0.55} variant="hood" tone="cold" />
          </g>
          <rect width={W} height={H} fill="#000" opacity={allOff ? 0.6 : 0} />
        </svg>
      </CameraRig>
      <Rain seed="wa" count={80} speed={28} length={80} angle={6} width={1.5} opacity={allOff ? 0.08 : 0.22} frame={f} color={A.amberSoft} />
    </AbsoluteFill>
  );
};
