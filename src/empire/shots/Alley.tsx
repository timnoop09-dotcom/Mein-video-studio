import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, flash, ramp} from '../../components/fx';
import {Palm, Walker80} from '../parts';
import {E} from '../scenes';

const W = 1080;
const H = 1920;
const VPX = 540;
const VPY = 1380; // low horizon = low camera angle
const F = 1700;
const CAM_H = 0.5;
const SPEED = 0.035; // slow-motion dolly back

const proj = (x: number, y: number, z: number): [number, number] => [VPX + (x * F) / z, VPY + ((CAM_H - y) * F) / z];
const poly = (pts: [number, number][]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

/** A long, low 1980s lowrider, parked parallel to the alley, built from a projected side profile. */
const Lowrider: React.FC<{x: number; z0: number; color: string; light: number; id: string}> = ({x, z0, color, light, id}) => {
  const prof: [number, number][] = [
    [0, 0.32], [0, 0.78], [0.3, 0.86], [1.7, 0.9], [2.2, 1.3], [3.7, 1.32], [4.3, 0.96], [5.5, 0.9], [5.7, 0.62], [5.6, 0.32],
  ];
  const win: [number, number][] = [[2.35, 0.98], [2.4, 1.24], [3.6, 1.26], [4.1, 0.98]];
  const body = poly(prof.map(([dz, y]) => proj(x, y, z0 + dz)));
  const glass = poly(win.map(([dz, y]) => proj(x, y, z0 + dz)));
  const wheels = [0.95, 4.65].map((dz) => {
    const [cx, cy] = proj(x, 0.33, z0 + dz);
    const ry = (0.3 * F) / (z0 + dz);
    const rx = ry * 0.32;
    return {cx, cy, rx, ry};
  });
  const [cx1, cy1] = proj(x, 0.85, z0);
  const [cx2, cy2] = proj(x, 0.85, z0 + 5.6);
  const ox = x + Math.sign(x) * 1.9;
  const rear = poly([proj(x, 0.32, z0), proj(x, 0.9, z0), proj(ox, 0.9, z0), proj(ox, 0.32, z0)]);
  const roof = poly([proj(x, 1.3, z0 + 2.2), proj(ox - Math.sign(x) * 0.2, 1.3, z0 + 2.2), proj(ox - Math.sign(x) * 0.2, 1.32, z0 + 3.7), proj(x, 1.32, z0 + 3.7)]);
  const trunk = poly([proj(x, 0.9, z0), proj(ox, 0.9, z0), proj(ox, 0.9, z0 + 1.7), proj(x, 0.9, z0 + 1.7)]);
  const rw = poly([proj(x, 0.92, z0 + 1.75), proj(ox - Math.sign(x) * 0.2, 0.92, z0 + 1.75), proj(ox - Math.sign(x) * 0.2, 1.3, z0 + 2.2), proj(x, 1.3, z0 + 2.2)]);
  const tl = [x + Math.sign(x) * 0.25, ox - Math.sign(x) * 0.25].map((tx) => proj(tx, 0.72, z0));
  const bumper = poly([proj(x - Math.sign(x) * 0.05, 0.36, z0 - 0.05), proj(x - Math.sign(x) * 0.05, 0.46, z0 - 0.05), proj(ox + Math.sign(x) * 0.05, 0.46, z0 - 0.05), proj(ox + Math.sign(x) * 0.05, 0.36, z0 - 0.05)]);
  return (
    <g>
      <polygon points={roof} fill={color} style={{filter: 'brightness(1.4)'}} />
      <polygon points={rw} fill="#1a0e08" />
      <polygon points={trunk} fill={color} style={{filter: 'brightness(1.5)'}} />
      <polygon points={rear} fill={color} style={{filter: 'brightness(0.8)'}} />
      {tl.map(([tx, ty], i) => (
        <ellipse key={i} cx={tx} cy={ty} rx={(0.16 * F) / z0} ry={(0.06 * F) / z0} fill="#ff4a2a" opacity={0.8} />
      ))}
      <polygon points={bumper} fill={E.chrome} opacity={0.85} />
      <polygon points={body} fill={color} />
      <polygon points={glass} fill="#1a0e08" />
      {/* chrome trim line catching the sun */}
      <line x1={cx1} y1={cy1} x2={cx2} y2={cy2} stroke="#ffe2b0" strokeWidth={3} strokeOpacity={0.4 + light * 0.5} />
      {wheels.map((w, i) => (
        <g key={i}>
          <ellipse cx={w.cx} cy={w.cy} rx={w.rx * 1.25} ry={w.ry * 1.05} fill="#0d0805" />
          <ellipse cx={w.cx} cy={w.cy} rx={w.rx} ry={w.ry * 0.82} fill={E.chrome} opacity={0.75} />
          {[...Array(8)].map((_, k) => (
            <line key={k} x1={w.cx} y1={w.cy} x2={w.cx + Math.cos((k / 8) * Math.PI * 2) * w.rx} y2={w.cy + Math.sin((k / 8) * Math.PI * 2) * w.ry * 0.8} stroke="#6e6658" strokeWidth={1.5} />
          ))}
          <ellipse cx={w.cx - w.rx * 0.3} cy={w.cy - w.ry * 0.4} rx={w.rx * 0.35} ry={w.ry * 0.2} fill="#fffaf0" opacity={0.4 + light * 0.5} />
        </g>
      ))}
      <polygon points={body} fill="none" stroke={`url(#${id})`} strokeWidth={2} />
    </g>
  );
};

export const Alley: React.FC = () => {
  const f = useCurrentFrame();
  const dz = f * SPEED;
  const sunX = ramp(f, [0, 248], [800, 330], (t) => t);
  const sunY = 1150;
  // sun hidden behind the boss's body when it's between x 400..690
  const hidden = sunX > 410 && sunX < 680 ? 0.25 : 1;
  const flare = hidden * (0.6 + 0.4 * Math.sin(f / 20));
  const gunGlint = flash(f, 100, 4, 20);
  const fadeOut = ramp(f, [215, 248], [0, 1]);
  const camScale = ramp(f, [140, 248], [1, 1.22]);
  const camY = ramp(f, [140, 248], [0, 120]);

  // telephone poles & wires
  const poles: React.ReactNode[] = [];
  const tops: [number, number][][] = [[], []];
  for (let i = 0; i < 8; i++) {
    const z = 4 + i * 12 - (dz % 12) + 12;
    if (z < 1) continue;
    [-1, 1].forEach((side, si) => {
      const X = side * 4.2;
      const [bx, by] = proj(X, 0, z);
      const [tx, ty] = proj(X, 9, z);
      const w = Math.max(2, (0.25 * F) / z);
      poles.push(<line key={`p${i}${side}`} x1={bx} y1={by} x2={tx} y2={ty} stroke="#160d07" strokeWidth={w} />);
      const [ax1, ay1] = proj(X - 0.9, 8.4, z);
      const [ax2, ay2] = proj(X + 0.9, 8.4, z);
      poles.push(<line key={`c${i}${side}`} x1={ax1} y1={ay1} x2={ax2} y2={ay2} stroke="#160d07" strokeWidth={w * 0.5} />);
      tops[si].push([tx, ty]);
    });
  }
  const wires = tops.flatMap((pts, si) =>
    pts.slice(0, -1).map((p, i) => {
      const q = pts[i + 1];
      const sag = Math.abs(p[1] - q[1]) * 0.3 + 30;
      return <path key={`w${si}${i}`} d={`M${p[0]} ${p[1]} Q${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2 + sag} ${q[0]} ${q[1]}`} stroke="#160d07" strokeWidth={2} fill="none" />;
    }),
  );

  // chain-link fence posts
  const posts: React.ReactNode[] = [];
  for (let i = 0; i < 30; i++) {
    const z = 0.8 + i * 2.5 - (dz % 2.5);
    if (z < 0.8) continue;
    for (const side of [-1, 1]) {
      const [bx, by] = proj(side * 3, 0, z);
      const [tx, ty] = proj(side * 3, 1.9, z);
      posts.push(<line key={`fp${i}${side}`} x1={bx} y1={by} x2={tx} y2={ty} stroke="#2a1a0e" strokeWidth={Math.max(1.5, (0.07 * F) / z)} />);
    }
  }

  // palms: (x, z, height in px-at-z, bend)
  const palms = [
    {x: -5.5, z: 7, h: 13, bend: 0.8, seed: 'a'},
    {x: 5.2, z: 10, h: 15, bend: -1.2, seed: 'b'},
    {x: -4.8, z: 22, h: 16, bend: -0.6, seed: 'c'},
    {x: 4.6, z: 30, h: 14, bend: 0.9, seed: 'd'},
    {x: -4.5, z: 45, h: 15, bend: 0.5, seed: 'e'},
    {x: 5, z: 60, h: 17, bend: -0.4, seed: 'g'},
  ];

  const boss = {z: 3.1};
  const bossScale = (1.85 * F) / boss.z / 1016;
  const bossFeet = VPY + (CAM_H * F) / boss.z;
  const crewZ = 4.0;
  const crewScale = (1.85 * F) / crewZ / 1016;
  const crewFeet = VPY + (CAM_H * F) / crewZ;

  return (
    <AbsoluteFill style={{background: E.shadow}}>
      <CameraRig scale={camScale} y={camY} originX={540} originY={900}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="al-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5a2c10" />
              <stop offset="0.45" stopColor="#d9782e" />
              <stop offset="0.72" stopColor="#ffc47a" />
              <stop offset="1" stopColor="#ffe1a8" />
            </linearGradient>
            <linearGradient id="al-ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c98a4e" />
              <stop offset="0.25" stopColor="#5e3a1e" />
              <stop offset="1" stopColor="#1e1209" />
            </linearGradient>
            <radialGradient id="al-sun" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fffbe8" />
              <stop offset="0.12" stopColor="#ffe6a8" stopOpacity="0.95" />
              <stop offset="0.4" stopColor="#ffaa50" stopOpacity="0.4" />
              <stop offset="1" stopColor="#ff8a30" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="lr1" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffd28a" stopOpacity="0.8" />
              <stop offset="1" stopColor="#ffd28a" stopOpacity="0" />
            </linearGradient>
            <pattern id="al-mesh" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="22" height="22" fill="none" stroke="#2a1a0e" strokeWidth="2" />
            </pattern>
            <filter id="al-haze" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="2" seed={Math.floor(f / 2) % 60} />
              <feDisplacementMap in="SourceGraphic" scale="14" />
            </filter>
          </defs>

          {/* background through the heat haze */}
          <g filter="url(#al-haze)">
            <rect width={W} height={VPY + 2} fill="url(#al-sky)" />
            <circle cx={sunX} cy={sunY} r={520} fill="url(#al-sun)" />
            {/* garages / bungalows at the end of the alley */}
            {[...Array(12)].map((_, i) => {
              const x = -40 + i * 100 + random(`hx${i}`) * 30;
              const h = 30 + random(`hh${i}`) * 70;
              return <rect key={i} x={x} y={VPY - h} width={90 + random(`hw${i}`) * 40} height={h + 4} fill="#7a4a26" opacity={0.65} />;
            })}
            {palms
              .slice()
              .sort((a, b) => b.z - a.z)
              .map((p) => {
                const z = p.z + dz;
                const [px, py] = proj(p.x, 0, z);
                const hpx = (p.h * F) / z;
                const fade = Math.min(1, 14 / z);
                return (
                  <g key={p.seed} transform={`translate(${px} ${py})`} opacity={0.55 + fade * 0.45}>
                    <Palm height={hpx} bend={(p.bend * F) / z} sway={Math.sin(f / 40 + p.z) * (hpx * 0.01)} seed={p.seed} color={z > 25 ? '#5a3418' : '#140b05'} />
                  </g>
                );
              })}
            {poles}
            {wires}
          </g>

          {/* ground */}
          <rect x={0} y={VPY} width={W} height={H - VPY} fill="url(#al-ground)" />
          {[...Array(8)].map((_, i) => (
            <path key={i} d={`M${120 + random(`ck${i}`) * 840} ${1460 + random(`cy${i}`) * 400} l${(random(`cl${i}`) - 0.5) * 120} ${20 + random(`cm${i}`) * 40} l${(random(`cn${i}`) - 0.5) * 60} ${10 + random(`co${i}`) * 30}`} stroke="#120a05" strokeWidth={2} fill="none" opacity={0.6} />
          ))}
          {/* sun glare on the asphalt */}
          <ellipse cx={sunX} cy={VPY + 30} rx={360} ry={50} fill="#ffd28a" opacity={0.45} style={{filter: 'blur(20px)'}} />

          {/* chain-link fences */}
          {[-1, 1].map((side) => (
            <polygon key={side} points={poly([proj(side * 3, 0, 0.8), proj(side * 3, 1.9, 0.8), proj(side * 3, 1.9, 80), proj(side * 3, 0, 80)])} fill="url(#al-mesh)" opacity={0.75} />
          ))}
          {posts}
          {[-1, 1].map((side) => (
            <line key={`rail${side}`} x1={proj(side * 3, 1.9, 0.8)[0]} y1={proj(side * 3, 1.9, 0.8)[1]} x2={proj(side * 3, 1.9, 80)[0]} y2={proj(side * 3, 1.9, 80)[1]} stroke="#2a1a0e" strokeWidth={4} />
          ))}

          {/* lowriders */}
          <Lowrider id="lr1" x={2.2} z0={13 + dz} color="#5a1a14" light={0.8} />
          <Lowrider id="lr1" x={-2.1} z0={4.5 + dz} color="#3a1412" light={0.9} />

          {/* long shadows stretching toward camera */}
          {[
            {x: 540, w: 120, feet: bossFeet},
            {x: 540 - 1.1 * (F / crewZ), w: 95, feet: crewFeet},
            {x: 540 + 1.1 * (F / crewZ), w: 95, feet: crewFeet},
          ].map((s, i) => (
            <polygon key={i} points={`${s.x - s.w * 0.4},${s.feet} ${s.x + s.w * 0.4},${s.feet} ${s.x + (s.x - sunX) * 0.5 + s.w},${H} ${s.x + (s.x - sunX) * 0.5 - s.w},${H}`} fill="#0d0704" opacity={0.6} style={{filter: 'blur(6px)'}} />
          ))}

          {/* the crew, a step behind */}
          <g transform={`translate(${540 - 1.1 * (F / crewZ)} ${crewFeet}) scale(${crewScale})`}>
            <Walker80 f={f} phase={1.1} rim={E.gold} rimStrength={0.9} variant="cap" />
          </g>
          <g transform={`translate(${540 + 1.1 * (F / crewZ)} ${crewFeet}) scale(${crewScale})`}>
            <Walker80 f={f} phase={2.3} rim={E.gold} rimStrength={0.9} variant="afro" />
          </g>
          {/* the boss, pistol down at his side */}
          <g transform={`translate(540 ${bossFeet}) scale(${bossScale})`}>
            <Walker80 f={f} rim="#ffd892" rimStrength={1} variant="boss" gun gunGlint={gunGlint + 0.2} />
          </g>

          {/* floating dust in the sun */}
          {[...Array(60)].map((_, i) => {
            const x = (random(`ax${i}`) * W + f * (0.4 + random(`av${i}`) * 0.6)) % W;
            const y = 300 + random(`ay${i}`) * 1300 + Math.sin(f / 20 + i) * 10;
            return <circle key={i} cx={x} cy={y} r={1 + random(`ar${i}`) * 2.5} fill="#ffe6b8" opacity={0.15 + random(`ao${i}`) * 0.5} />;
          })}
        </svg>
      </CameraRig>
      {/* anamorphic-ish lens flare from the sun */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}} opacity={flare}>
        <ellipse cx={sunX} cy={sunY} rx={600} ry={10} fill="#ffcf8a" opacity={0.55} style={{filter: 'blur(6px)'}} />
        {[0.35, 0.6, 0.85, 1.3].map((k, i) => {
          const x = sunX + (540 - sunX) * k * 2;
          const y = sunY + (960 - sunY) * k * 2;
          return <circle key={i} cx={x} cy={y} r={[40, 90, 26, 140][i]} fill={['#ffb35c', '#ff8a30', '#fff1d6', '#c86a2a'][i]} opacity={[0.25, 0.12, 0.35, 0.08][i]} style={{filter: 'blur(3px)'}} />;
        })}
      </svg>
      {/* flare out to amber before the cut to night */}
      <AbsoluteFill style={{background: '#ffb35c', mixBlendMode: 'screen', opacity: fadeOut * 0.7}} />
    </AbsoluteFill>
  );
};
