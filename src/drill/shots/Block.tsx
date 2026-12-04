import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Rain, flash, ramp} from '../../components/fx';
import {Walker80} from '../../empire/parts';
import {D} from '../scenes';

const W = 1080;
const H = 1920;
const VPX = 540;
const VPY = 1240; // low camera
const F = 1600;
const CAM_H = 0.45;
const SPEED = 0.03;

const proj = (x: number, y: number, z: number): [number, number] => [VPX + (x * F) / z, VPY + ((CAM_H - y) * F) / z];
const poly = (pts: [number, number][]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

const LAMPS = [-2.4, 2.2, 6.8, 11.4, 16, 20.6, 25.2];
const MAN_Z = 3.0;

const City: React.FC<{dz: number; mirror?: boolean; f: number}> = ({dz, mirror = false, f}) => {
  const yy = (y: number) => (mirror ? -y : y);
  const els: React.ReactNode[] = [];
  // tower blocks on both sides, swallowed by fog with depth
  for (let i = 0; i < 9; i++) {
    for (const side of [-1, 1]) {
      const z0 = 6 + i * 9 - (dz % 9);
      const X = side * 7;
      const h = 14 + random(`bh${i}${side}`) * 20;
      const depthFog = Math.min(1, z0 / 60);
      const pts = poly([proj(X, yy(0), z0), proj(X, yy(h), z0), proj(X, yy(h), z0 + 7), proj(X, yy(0), z0 + 7)]);
      const front0 = poly([proj(X, yy(0), z0), proj(X, yy(h), z0), proj(X + side * 8, yy(h), z0), proj(X + side * 8, yy(0), z0)]);
      els.push(
        <g key={`b${i}${side}`} opacity={1 - depthFog * 0.7}>
          <polygon points={front0} fill="#1a1f22" />
          <polygon points={pts} fill="#20262a" />
          {[...Array(Math.floor(h / 3))].map((_, r) =>
            [0, 1, 2].map((c) => {
              const k = `${i}${side}${r}${c}`;
              if (random(`wl${k}`) > 0.18) return null;
              const zz = z0 + 1 + c * 2.2;
              const wpts = poly([proj(X, yy(2 + r * 3), zz), proj(X, yy(3.4 + r * 3), zz), proj(X, yy(3.4 + r * 3), zz + 1), proj(X, yy(2 + r * 3), zz + 1)]);
              return <polygon key={k} points={wpts} fill={random(`wc${k}`) < 0.4 ? D.fluo : '#cfd8da'} opacity={0.35} />;
            }),
          )}
        </g>,
      );
    }
  }
  // streetlights
  for (const lz of LAMPS) {
    const z = lz + dz;
    if (z < 0.6) continue;
    for (const side of [-1, 1]) {
      const X = side * 4.2;
      const [bx, by] = proj(X, yy(0), z);
      const [tx, ty] = proj(X, yy(6), z);
      const [hx, hy] = proj(X - side * 1.3, yy(6), z);
      const w = Math.max(1.5, (0.14 * F) / z);
      const buzz = 0.85 + 0.15 * Math.sin(f * 1.7 + lz);
      els.push(
        <g key={`l${lz}${side}`}>
          <line x1={bx} y1={by} x2={tx} y2={ty} stroke="#0c0e10" strokeWidth={w} />
          <line x1={tx} y1={ty} x2={hx} y2={hy} stroke="#0c0e10" strokeWidth={w * 0.7} />
          <circle cx={hx} cy={hy} r={Math.min(160, (1.4 * F) / z)} fill={D.street} opacity={0.16 * buzz} style={{filter: 'blur(20px)'}} />
          <ellipse cx={hx} cy={hy} rx={Math.max(2, (0.25 * F) / z)} ry={Math.max(1, (0.08 * F) / z)} fill="#ffffff" opacity={buzz} />
          {!mirror && (
            <polygon points={`${hx},${hy} ${hx - (1.4 * F) / z},${by} ${hx + (1.4 * F) / z},${by}`} fill={D.street} opacity={0.05 * buzz} style={{filter: 'blur(14px)'}} />
          )}
        </g>,
      );
    }
  }
  return <g>{els}</g>;
};

export const Block: React.FC = () => {
  const f = useCurrentFrame();
  const dz = f * SPEED;
  let light = 0;
  for (const lz of LAMPS) light += Math.exp(-(((lz + dz - MAN_Z) / 1.1) ** 2));
  light = Math.min(1, light);
  const siren = Math.max(0, Math.sin(f / 5)) * ramp(f, [70, 110], [0, 1]);
  const siren2 = Math.max(0, -Math.sin(f / 5)) * ramp(f, [70, 110], [0, 1]);
  const gunGlint = Math.max(light * 0.6, flash(f, 152, 4, 18));
  // handheld: layered wobble
  const hx = Math.sin(f / 13) * 8 + Math.sin(f / 4.1) * 2.5;
  const hy = Math.cos(f / 11) * 6 + Math.sin(f / 3.3) * 2;
  const hr = Math.sin(f / 17) * 0.8;
  const push = ramp(f, [150, 248], [1.02, 1.25]);

  const lead = {z: MAN_Z, x: 0};
  const crew = [
    {z: 3.9, x: -1.05, ph: 0.9, v: 'hood' as const},
    {z: 4.1, x: 1.1, ph: 2.1, v: 'hood' as const},
    {z: 5.6, x: -0.35, ph: 1.6, v: 'hood' as const},
  ];
  const place = (x: number, z: number) => ({tx: VPX + (x * F) / z, ty: VPY + (CAM_H * F) / z, sc: (1.8 * F) / z / 1016});

  return (
    <AbsoluteFill style={{background: D.black}}>
      <CameraRig scale={push} x={hx} y={hy} rotate={hr} originX={540} originY={1000}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="bk-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#040506" />
              <stop offset="1" stopColor="#1e2629" />
            </linearGradient>
            <linearGradient id="bk-road" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2a3336" />
              <stop offset="1" stopColor="#050607" />
            </linearGradient>
            <filter id="bk-wet" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.004 0.07" numOctaves="2" seed={Math.floor(f / 3)} />
              <feDisplacementMap in="SourceGraphic" scale="22" />
              <feGaussianBlur stdDeviation="3 10" />
            </filter>
            <clipPath id="bk-above">
              <rect width={W} height={VPY} />
            </clipPath>
            <clipPath id="bk-ground">
              <rect y={VPY} width={W} height={H - VPY} />
            </clipPath>
          </defs>
          <rect width={W} height={VPY} fill="url(#bk-sky)" />
          <rect y={VPY} width={W} height={H - VPY} fill="url(#bk-road)" />
          {/* siren glow deep in the fog */}
          <ellipse cx={VPX - 60} cy={VPY - 20} rx={300} ry={150} fill={D.siren1} opacity={siren * 0.6} style={{filter: 'blur(50px)'}} />
          <ellipse cx={VPX + 60} cy={VPY - 20} rx={300} ry={150} fill={D.siren2} opacity={siren2 * 0.6} style={{filter: 'blur(50px)'}} />
          {/* tower block looming in the fog at the end of the street */}
          <g opacity={0.55}>
            <rect x={380} y={VPY - 760} width={300} height={760} fill="#1c2226" />
            {[...Array(22)].map((_, r) =>
              [...Array(8)].map((__, c) =>
                random(`tb${r}-${c}`) < 0.22 ? (
                  <rect key={`${r}-${c}`} x={394 + c * 36} y={VPY - 740 + r * 33} width={18} height={14} fill={random(`tc${r}-${c}`) < 0.5 ? D.fluo : '#cfd8da'} opacity={0.4} />
                ) : null,
              ),
            )}
          </g>
          <rect x={300} y={VPY - 800} width={480} height={820} fill="#8a9a9f" opacity={0.18} style={{filter: 'blur(30px)'}} />
          <g clipPath="url(#bk-above)">
            <City dz={dz} f={f} />
          </g>
          <g clipPath="url(#bk-ground)" opacity={0.5} filter="url(#bk-wet)">
            <City dz={dz} f={f} mirror />
            <ellipse cx={VPX} cy={VPY + 20} rx={300} ry={60} fill={siren > siren2 ? D.siren1 : D.siren2} opacity={Math.max(siren, siren2) * 0.4} />
          </g>
          {/* kerbs */}
          {[-1, 1].map((side) => (
            <polygon key={side} points={poly([proj(side * 3.6, 0, 0.6), proj(side * 3.6, 0, 80), proj(side * 7, 0, 80), proj(side * 7, 0, 0.6)])} fill="#08090a" opacity={0.8} />
          ))}
          {/* fog banks */}
          <rect x={-200} y={VPY - 380} width={W + 400} height={460} fill="#9aaab0" opacity={0.22} style={{filter: 'blur(60px)'}} />
          <ellipse cx={300 + Math.sin(f / 50) * 80} cy={VPY - 120} rx={500} ry={140} fill="#b8c6ca" opacity={0.14} style={{filter: 'blur(50px)'}} />

          {/* reflections of the crew on the wet asphalt */}
          <g opacity={0.25} filter="url(#bk-wet)">
            {[...crew].reverse().concat([{z: lead.z, x: lead.x, ph: 0, v: 'hood' as const}]).map((c, i) => {
              const p = place(c.x, c.z);
              return (
                <g key={i} transform={`translate(${p.tx} ${p.ty}) scale(${p.sc} ${-p.sc})`}>
                  <Walker80 f={f} phase={c.ph} rim={D.street} rimStrength={0.6} variant="hood" tone="cold" />
                </g>
              );
            })}
          </g>
          {/* the crew */}
          {[...crew]
            .sort((a, b) => b.z - a.z)
            .map((c, i) => {
              const p = place(c.x, c.z);
              const fogged = Math.min(0.6, (c.z - 3) * 0.18);
              return (
                <g key={i} transform={`translate(${p.tx} ${p.ty}) scale(${p.sc})`} opacity={1 - fogged * 0.5}>
                  <Walker80 f={f} phase={c.ph} rim={D.street} rimStrength={0.45 + light * 0.4} variant={c.v} tone="cold" />
                </g>
              );
            })}
          {(() => {
            const p = place(lead.x, lead.z);
            return (
              <g transform={`translate(${p.tx} ${p.ty}) scale(${p.sc})`}>
                <Walker80 f={f} rim={D.street} rimStrength={0.5 + light * 0.5} variant="hood" gun gunGlint={gunGlint} tone="cold" />
                {/* eye slit catching the overhead light */}
                <rect x={-34} y={-950} width={68} height={16} rx={8} fill="#3a2a20" opacity={0.6 + light * 0.4} />
              </g>
            );
          })()}
          {/* low fog drifting across the street in front */}
          <ellipse cx={(f * 2.2) % (W + 800) - 400} cy={1700} rx={520} ry={110} fill="#a9b8bd" opacity={0.12} style={{filter: 'blur(40px)'}} />
          <ellipse cx={W + 400 - ((f * 1.6) % (W + 800))} cy={1500} rx={460} ry={90} fill="#a9b8bd" opacity={0.1} style={{filter: 'blur(40px)'}} />
        </svg>
      </CameraRig>
      <Rain seed="bk1" count={120} speed={10} length={70} angle={4} width={1.4} opacity={0.25} frame={f} color="#cfd8da" />
      <Rain seed="bk2" count={20} speed={18} length={160} angle={4} width={4} opacity={0.15} blur={4} frame={f} color="#cfd8da" />
      {/* siren wash on everything */}
      <AbsoluteFill style={{background: D.siren1, mixBlendMode: 'soft-light', opacity: siren * 0.12}} />
      <AbsoluteFill style={{background: D.siren2, mixBlendMode: 'soft-light', opacity: siren2 * 0.12}} />
    </AbsoluteFill>
  );
};
