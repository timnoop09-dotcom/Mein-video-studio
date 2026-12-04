import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, flash, ramp} from '../../components/fx';
import {Walker80} from '../../empire/parts';
import {N} from '../scenes';

const W = 1080;
const H = 1920;
const VPX = 540;
const VPY = 1260;
const F = 1500;
const CAM_H = 0.4;
const proj = (x: number, y: number, z: number): [number, number] => [VPX + (x * F) / z, VPY + ((CAM_H - y) * F) / z];

export const Headlights: React.FC = () => {
  const f = useCurrentFrame();
  const high = Math.max(flash(f, 60, 3, 26), flash(f, 160, 3, 26));
  const out = ramp(f, [208, 248], [0, 1]);
  const beam = 0.75 + 0.25 * Math.sin(f / 13) * 0.2 + high * 0.9 + out;
  const push = ramp(f, [0, 248], [1.0, 1.14]);
  const carZ = 9;
  const [lx, ly] = proj(-0.8, 0.72, carZ);
  const [rx, ry] = proj(0.8, 0.72, carZ);

  const crew = [
    {x: 0, z: 3.9, ph: 0, v: 'hood' as const, rs: 1},
    {x: -0.95, z: 3.4, ph: 1.3, v: 'hood' as const, rs: 0.8},
    {x: 0.85, z: 3.5, ph: 2.4, v: 'cap' as const, rs: 0.85},
    {x: -1.3, z: 6.5, ph: 3.1, v: 'cap' as const, rs: 0.6},
    {x: 1.25, z: 6.8, ph: 0.6, v: 'hood' as const, rs: 0.6},
  ];
  const place = (x: number, z: number) => ({tx: VPX + (x * F) / z, ty: VPY + (CAM_H * F) / z, sc: (1.8 * F) / z / 1016});

  // rain lit inside the beams
  const beamRain = [...Array(150)].map((_, i) => {
    const x = random(`br${i}`) * W;
    const y = ((random(`bry${i}`) * 2200 + f * (9 + random(`brv${i}`) * 5)) % 2200) - 200;
    return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 60} stroke={N.ice} strokeWidth={2} opacity={0.5} />;
  });

  return (
    <AbsoluteFill style={{background: N.black}}>
      <CameraRig scale={push} originX={540} originY={1000} x={Math.sin(f / 19) * 4} y={Math.cos(f / 23) * 3}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <radialGradient id="hl-lamp" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.1" stopColor="#eef6ff" stopOpacity="0.9" />
              <stop offset="0.4" stopColor={N.steel} stopOpacity="0.35" />
              <stop offset="1" stopColor={N.steel} stopOpacity="0" />
            </radialGradient>
            <clipPath id="hl-beams">
              <polygon points={`${lx},${ly} ${-500},${H} ${700},${H}`} />
              <polygon points={`${rx},${ry} ${380},${H} ${1580},${H}`} />
            </clipPath>
          </defs>
          <rect width={W} height={VPY} fill="#06080c" />
          <rect y={VPY} width={W} height={H - VPY} fill="#0b0f14" />
          {/* estate blocks far behind */}
          <g opacity={0.5}>
            {[...Array(7)].map((_, i) => {
              const x = -40 + i * 160;
              const h = 300 + random(`eh${i}`) * 400;
              return (
                <g key={i}>
                  <rect x={x} y={VPY - h} width={140} height={h} fill="#10151c" />
                  {[...Array(Math.floor(h / 40))].map((__, r) =>
                    [0, 1, 2].map((c) => (random(`ew${i}-${r}-${c}`) < 0.2 ? <rect key={`${r}${c}`} x={x + 14 + c * 42} y={VPY - h + 12 + r * 40} width={20} height={14} fill={N.steel} opacity={0.35} /> : null)),
                  )}
                </g>
              );
            })}
          </g>
          {/* the car, front-on, dark */}
          {(() => {
            const [ax, ay] = proj(-1.0, 1.45, carZ);
            const [bx, by] = proj(1.0, 0.25, carZ);
            const [wx1, wy1] = proj(-0.8, 1.45, carZ);
            const [wx2, wy2] = proj(0.8, 1.05, carZ);
            return (
              <g>
                <rect x={ax} y={ay} width={bx - ax} height={by - ay} rx={18} fill="#07090c" />
                <rect x={wx1} y={wy1} width={wx2 - wx1} height={wy2 - wy1} rx={10} fill="#111820" />
                <rect x={ax + 40} y={by - 40} width={bx - ax - 80} height={16} fill="#1a2028" />
              </g>
            );
          })()}
          {/* wet-road reflections of the headlights */}
          {[lx, rx].map((x, i) => (
            <rect key={i} x={x - 26} y={VPY + 30} width={52} height={H - VPY} fill={N.ice} opacity={0.12 * beam} style={{filter: 'blur(14px)'}} />
          ))}
          {/* beams toward camera */}
          <g style={{mixBlendMode: 'screen', filter: 'blur(26px)'}} opacity={Math.min(1, 0.22 * beam)}>
            <polygon points={`${lx},${ly} ${-500},${H} ${700},${H}`} fill={N.ice} />
            <polygon points={`${rx},${ry} ${380},${H} ${1580},${H}`} fill={N.ice} />
          </g>
          <g clipPath="url(#hl-beams)" opacity={Math.min(1, 0.5 * beam)}>
            {beamRain}
          </g>
          {/* fog rolling through the light */}
          <g style={{filter: 'blur(45px)'}}>
            {[...Array(7)].map((_, i) => {
              const x = ((random(`fx${i}`) * 1600 + f * (0.8 + random(`fv${i}`))) % 1600) - 300;
              const y = 1100 + random(`fy${i}`) * 500;
              return <ellipse key={i} cx={x} cy={y} rx={300} ry={90} fill="#c2d2e2" opacity={0.08 + 0.06 * beam} />;
            })}
          </g>
          {/* the headlights themselves */}
          {[lx, rx].map((x, i) => (
            <g key={i}>
              <circle cx={x} cy={ly} r={180 + high * 120 + out * 300} fill="url(#hl-lamp)" opacity={0.9} />
              <ellipse cx={x} cy={ly} rx={30} ry={14} fill="#ffffff" />
            </g>
          ))}
          <ellipse cx={540} cy={ly} rx={700} ry={8} fill="#eef6ff" opacity={0.3 + high * 0.5} style={{filter: 'blur(4px)'}} />

          {/* the crew, standing silhouetted in front of the car */}
          {[...crew]
            .sort((a, b) => b.z - a.z)
            .map((c, i) => {
              const p = place(c.x, c.z);
              const sway = Math.sin(f / 30 + c.ph) * 4;
              return (
                <g key={i} transform={`translate(${p.tx + sway} ${p.ty}) scale(${p.sc} ${p.sc * (1 + Math.sin(f / 22 + c.ph) * 0.004)})`}>
                  <Walker80 f={0} phase={c.ph} rim={N.ice} rimStrength={Math.min(1, (0.45 + beam * 0.35) * c.rs)} variant={c.v} tone="cold" />
                </g>
              );
            })}
          {/* light wrap: the lamps bleed over the silhouettes */}
          {[lx, rx].map((x, i) => (
            <circle key={`bw${i}`} cx={x} cy={ly} r={90 + high * 140 + out * 400} fill="#eef6ff" opacity={0.55} style={{filter: 'blur(30px)', mixBlendMode: 'screen'}} />
          ))}
          {[lx, rx].map((x, i) => (
            <ellipse key={`bc${i}`} cx={x} cy={ly} rx={26} ry={12} fill="#ffffff" />
          ))}
          {/* long shadows thrown toward camera */}
          {crew.map((c, i) => {
            const p = place(c.x, c.z);
            return <polygon key={i} points={`${p.tx - 30},${p.ty} ${p.tx + 30},${p.ty} ${p.tx + (p.tx - 540) * 0.8 + 90},${H} ${p.tx + (p.tx - 540) * 0.8 - 90},${H}`} fill="#000" opacity={0.45} style={{filter: 'blur(8px)'}} />;
          })}
        </svg>
      </CameraRig>
      <AbsoluteFill style={{background: '#eef6ff', mixBlendMode: 'screen', opacity: high * 0.18 + out * 0.8}} />
    </AbsoluteFill>
  );
};
