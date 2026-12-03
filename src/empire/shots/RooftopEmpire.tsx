import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Glint, ramp} from '../../components/fx';
import {Palm, ProfileHead80, Walker80} from '../parts';
import {E} from '../scenes';

const W = 1080;
const H = 1920;
const HZ = 1000; // horizon
const F = 900;
const CAM_H = 60;
const proj = (x: number, z: number): [number, number] => [540 + (x * F) / z, HZ + (CAM_H * F) / z];

// The city grid is static — build it once.
const GRID: {x: number; y: number; r: number; c: string; o: number; k: number}[] = (() => {
  const pts: {x: number; y: number; r: number; c: string; o: number; k: number}[] = [];
  let k = 0;
  const add = (wx: number, z: number) => {
    const [x, y] = proj(wx, z);
    if (x < -20 || x > W + 20 || y > 1560) return;
    const rr = random(`g${k}`);
    pts.push({x, y, r: Math.max(0.9, 260 / z), c: rr < 0.1 ? '#fff1d6' : rr < 0.16 ? '#ff5a3a' : E.sodium, o: 0.45 + random(`go${k}`) * 0.55, k});
    k++;
  };
  for (let s = -40; s <= 40; s++) for (let z = 90; z < 4000; z *= 1.07) add(s * 110 + 30, z);
  for (let z = 100; z < 4000; z *= 1.12) for (let x = -4000; x <= 4000; x += 70) add(x, z);
  return pts;
})();

const Wide: React.FC<{f: number}> = ({f}) => {
  const zoom = ramp(f, [15, 122], [1, 2.7], (t) => t * t * (3 - 2 * t));
  const wind = Math.sin(f / 6) * 0.5 + Math.sin(f / 2.3) * 0.25;
  // freeway: lights streaming along a curve
  const fw = (t: number): [number, number] => {
    const x = (1 - t) * (1 - t) * -150 + 2 * (1 - t) * t * 520 + t * t * 1250;
    const y = (1 - t) * (1 - t) * 1360 + 2 * (1 - t) * t * 1060 + t * t * 1120;
    return [x, y];
  };
  const cars = [...Array(70)].map((_, i) => {
    const dir = i % 2;
    const t = ((random(`fc${i}`) + (dir ? 1 : -1) * f * 0.0025) % 1 + 1) % 1;
    const [x, y] = fw(t);
    return <circle key={i} cx={x} cy={y + (dir ? 6 : -6)} r={2.2} fill={dir ? '#fff1d6' : '#ff3a2a'} opacity={0.9} />;
  });
  const manX = 640;
  const manFeet = 1585;
  const sc = 0.46;
  const headY = manFeet - 930 * sc;
  return (
    <CameraRig scale={zoom} originX={manX} originY={headY + 30}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="re-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#06060b" />
            <stop offset="0.7" stopColor="#1e1410" />
            <stop offset="1" stopColor="#6a3a18" />
          </linearGradient>
        </defs>
        <rect width={W} height={HZ} fill="url(#re-sky)" />
        {/* stars barely through the smog */}
        {[...Array(30)].map((_, i) => (
          <circle key={i} cx={random(`s${i}`) * W} cy={random(`sy${i}`) * 600} r={1} fill="#fff1d6" opacity={0.2 + 0.2 * Math.sin(f / 8 + i)} />
        ))}
        {/* ground below the horizon */}
        <rect x={0} y={HZ} width={W} height={H - HZ} fill="#120b07" />
        {/* downtown towers on the horizon */}
        {[...Array(9)].map((_, i) => {
          const x = 720 + i * 26 + random(`tx${i}`) * 10;
          const h = 60 + random(`th${i}`) * 150;
          return (
            <g key={i}>
              <rect x={x} y={HZ - h} width={22} height={h} fill="#0d0907" />
              {[...Array(Math.floor(h / 10))].map((__, j) =>
                random(`tw${i}-${j}`) < 0.45 ? <rect key={j} x={x + 4 + (j % 2) * 8} y={HZ - h + 5 + j * 9} width={4} height={4} fill="#ffcf8a" opacity={0.7} /> : null,
              )}
            </g>
          );
        })}
        {/* the grid */}
        {GRID.map((p) => (
          <circle key={p.k} cx={p.x} cy={p.y} r={p.r} fill={p.c} opacity={p.o * (0.8 + 0.2 * Math.sin(f / 5 + p.k))} />
        ))}
        <g style={{filter: 'blur(1.5px)'}}>{cars}</g>
        {/* smog glow on the horizon */}
        <rect x={-100} y={HZ - 120} width={W + 200} height={240} fill="#b8642a" opacity={0.25} style={{filter: 'blur(40px)'}} />
        <rect x={-100} y={HZ + 60} width={W + 200} height={500} fill="#ff8c32" opacity={0.07} style={{filter: 'blur(60px)'}} />
        {/* palms rising from the street below */}
        {[
          {x: 120, h: 560, b: 30},
          {x: 960, h: 620, b: -40},
          {x: 300, h: 420, b: 20},
        ].map((p, i) => (
          <g key={i} transform={`translate(${p.x} 1600)`}>
            <Palm height={p.h} bend={p.b} sway={Math.sin(f / 18 + i) * 8} seed={`rp${i}`} color="#090605" />
          </g>
        ))}
        {/* rooftop */}
        <path d="M-20 1560 L1100 1540 L1100 1920 L-20 1920 Z" fill="#0d0a08" />
        <path d="M-20 1560 L1100 1540" stroke="#ff8c32" strokeOpacity={0.35} strokeWidth={3} />
        <rect x={60} y={1600} width={180} height={110} fill="#090706" />
        <rect x={70} y={1590} width={160} height={14} fill="#1a120c" />
        <line x1={900} y1={1600} x2={900} y2={1360} stroke="#090706" strokeWidth={6} />
        <line x1={860} y1={1400} x2={940} y2={1400} stroke="#090706" strokeWidth={4} />
        <circle cx={900} cy={1356} r={4} fill="#ff3a2a" opacity={0.5 + 0.5 * Math.sin(f / 6)} />

        {/* the man, alone, back to us, cane in hand */}
        <g transform={`translate(${manX} ${manFeet}) scale(${sc})`}>
          {/* long coat blowing in the wind */}
          <Walker80 f={0} rim="#ff9a48" rimStrength={0.75} variant="boss" />
          <path d={`M-140 -805 C-150 -600 -154 -420 -158 -270 L-20 -262 L${170 + wind * 36} ${-282 + wind * 8} C${160 + wind * 10} -420 150 -600 140 -805 Z`} fill="#120a06" />
          <path d={`M140 -805 C150 -600 ${160 + wind * 10} -420 ${170 + wind * 36} ${-282 + wind * 8}`} stroke="#ff9a48" strokeOpacity={0.6} strokeWidth={6} fill="none" />
          <path d="M-140 -805 C-150 -600 -154 -420 -158 -270" stroke="#ff9a48" strokeOpacity={0.45} strokeWidth={5} fill="none" />
          <path d="M0 -800 L0 -270" stroke="#000" strokeOpacity={0.5} strokeWidth={4} />
          {/* cane */}
          <line x1={186} y1={-470} x2={230} y2={0} stroke="#1a110a" strokeWidth={18} />
          <line x1={192} y1={-460} x2={236} y2={0} stroke="#ff9a48" strokeOpacity={0.5} strokeWidth={4} />
          <circle cx={186} cy={-476} r={16} fill="#c9a24a" />
          <Glint x={180} y={-482} size={60} intensity={0.4 + 0.4 * Math.sin(f / 9) ** 4} />
        </g>
      </svg>
    </CameraRig>
  );
};

const Close: React.FC<{f: number}> = ({f}) => {
  const wind = Math.sin(f / 5) * 0.6 + Math.sin(f / 2.1) * 0.3;
  const tilt = ramp(f, [0, 80], [2, -3]);
  const drift = ramp(f, [0, 100], [1.08, 1.0]);
  return (
    <CameraRig scale={drift} originX={500} originY={800}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="rc-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#06060b" />
            <stop offset="0.55" stopColor="#24160e" />
            <stop offset="1" stopColor="#3a2010" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#rc-sky)" />
        {/* city bokeh far below */}
        {[...Array(90)].map((_, i) => {
          const x = random(`cb${i}`) * W;
          const y = 900 + random(`cby${i}`) * 1000;
          const r = 8 + random(`cbr${i}`) * 34;
          const rr = random(`cbc${i}`);
          return <circle key={i} cx={x + f * 0.15} cy={y} r={r} fill={rr < 0.15 ? '#fff1d6' : rr < 0.22 ? '#ff5a3a' : E.sodium} opacity={(0.12 + random(`cbo${i}`) * 0.35) * (0.85 + 0.15 * Math.sin(f / 7 + i))} style={{filter: 'blur(6px)'}} />;
        })}
        {/* coat collar + shoulders */}
        <path d={`M40 1300 C100 1180 220 1120 330 1110 L560 1130 C680 1180 760 1300 790 1460 L820 1920 L20 1920 Z`} fill="#120a06" />
        <path d="M560 1130 C680 1180 760 1300 790 1460 L820 1920" stroke="#ff9a48" strokeOpacity={0.5} strokeWidth={5} fill="none" />
        <g transform={`rotate(${tilt} 300 1100)`}>
          <g transform="translate(90 500) scale(1.0)">
            <ProfileHead80 id="rc" rim="#ffab5c" rimStrength={0.8} skinLight="#8a5a3a" eyeGlint={0.85} />
          </g>
        </g>
        {/* popped collar flapping */}
        <path d={`M300 1190 C280 1140 ${250 + wind * 10} ${1090 + wind * 8} ${240 + wind * 14} ${1060 + wind * 10} L380 1130 Z`} fill="#1a100a" />
        <path d={`M460 1160 C500 1110 540 1080 ${584 + wind * 14} ${1064 - wind * 8} L566 1196 Z`} fill="#1a100a" />
        <path d={`M460 1160 C500 1110 540 1080 ${584 + wind * 14} ${1064 - wind * 8}`} stroke="#ff9a48" strokeOpacity={0.6} strokeWidth={3} fill="none" />
        {/* gold chain glint at the open collar */}
        <path d="M390 1150 Q440 1220 500 1160" stroke={E.gold} strokeWidth={4} fill="none" opacity={0.85} />
        <Glint x={440} y={1196} size={40} intensity={0.3 + 0.7 * Math.sin(f / 11) ** 6} />
        {/* wind-blown grit */}
        {[...Array(40)].map((_, i) => {
          const x = W - ((f * (12 + random(`wv${i}`) * 14) + random(`wx${i}`) * W) % (W + 100));
          const y = random(`wy${i}`) * H;
          return <line key={i} x1={x} y1={y} x2={x + 30} y2={y - 4} stroke="#ffcf8a" strokeOpacity={0.15 + random(`wo${i}`) * 0.25} strokeWidth={1.5} />;
        })}
      </svg>
    </CameraRig>
  );
};

export const RooftopEmpire: React.FC = () => {
  const f = useCurrentFrame();
  const closeIn = ramp(f, [104, 124], [0, 1]);
  const out = ramp(f, [176, 209], [1, 0]);
  return (
    <AbsoluteFill style={{background: E.shadow, opacity: out}}>
      {f < 126 && <Wide f={f} />}
      {f >= 104 && (
        <AbsoluteFill style={{opacity: closeIn}}>
          <Close f={f - 104} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
