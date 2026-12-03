import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Glint, IcedChain, Pistol, Rain, flash, ramp} from '../components/fx';
import {HEIGHT, PALETTE, WIDTH} from '../scenes';

// --- simple pinhole projection: camera at eye height, dollying backwards ---
const VPX = 540;
const VPY = 860;
const FOCAL = 1000;
const CAM_H = 1.65;
const SPEED = 0.05; // metres per frame (slow-motion walk)
const MAN_Z = 2.0;

const proj = (x: number, y: number, z: number): [number, number] => [VPX + (x * FOCAL) / z, VPY + ((CAM_H - y) * FOCAL) / z];
const poly = (pts: [number, number][]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

const LAMP_Z = [0.0, -4.0, -8.0, -12.0, 4, 8, 12, 16, 20, 24];
const NEON = [
  {z: 9, side: -1, y: 4.2, h: 2.4, w: 0.5, color: '#6fb6ff'},
  {z: 15, side: 1, y: 3.4, h: 1.2, w: 2.2, color: '#9fd4ff'},
  {z: 23, side: -1, y: 5.5, h: 3.2, w: 0.45, color: '#c9d5e6'},
  {z: 30, side: 1, y: 6, h: 2.6, w: 0.5, color: '#5d8fe0'},
  {z: 5, side: 1, y: 3.0, h: 1.0, w: 1.6, color: '#7fc0ff'},
  {z: 3.5, side: -1, y: 2.6, h: 0.5, w: 2.4, color: '#8fc8ff'},
  {z: 12, side: -1, y: 2.4, h: 0.6, w: 3.0, color: '#4f86e8'},
  {z: 19, side: 1, y: 2.8, h: 4.5, w: 0.4, color: '#a8dcff'},
  {z: 7.5, side: 1, y: 6.5, h: 3.5, w: 0.5, color: '#c9d5e6'},
];

const World: React.FC<{dz: number; mirror?: boolean; f: number}> = ({dz, mirror = false, f}) => {
  // dz: how far the camera has moved back; objects sit at z_world + dz
  const els: React.ReactNode[] = [];
  const yy = (y: number) => (mirror ? -y : y);
  // building facades
  for (const side of [-1, 1]) {
    const X = side * 6.5;
    const zn = 0.6;
    const zf = 80;
    els.push(
      <polygon
        key={`fac${side}`}
        points={poly([proj(X, yy(0), zn), proj(X, yy(40), zn), proj(X, yy(40), zf), proj(X, yy(0), zf)])}
        fill={side < 0 ? '#070d1c' : '#060b18'}
      />,
    );
    // windows
    for (let i = 0; i < 60; i++) {
      const zw = 1 + i * 1.6 - (dz % 1.6);
      const z = zw;
      if (z < 0.7) continue;
      for (let r = 0; r < 7; r++) {
        const key = `${side}-${Math.floor(i + dz / 1.6)}-${r}`;
        const lit = random(`win${key}`);
        if (lit > 0.32) continue;
        const y0 = 3 + r * 3.2;
        const pts = poly([proj(X, yy(y0), z), proj(X, yy(y0 + 1.7), z), proj(X, yy(y0 + 1.7), z + 0.9), proj(X, yy(y0), z + 0.9)]);
        els.push(<polygon key={`w${key}`} points={pts} fill={lit < 0.05 ? '#a6a08e' : '#8fb0de'} opacity={(0.15 + lit * 1.6) * Math.min(1, 6 / z)} />);
      }
    }
  }
  // neon signs
  for (const n of NEON) {
    const z = n.z + dz;
    const X = n.side * 6.45;
    const pts = poly([proj(X, yy(n.y), z), proj(X, yy(n.y + n.h), z), proj(X, yy(n.y + n.h), z + n.w), proj(X, yy(n.y), z + n.w)]);
    const buzz = 0.85 + 0.15 * Math.sin(f * 0.9 + n.z);
    els.push(
      <g key={`neon${n.z}`} opacity={buzz}>
        <polygon points={pts} fill={n.color} opacity={0.45} style={{filter: 'blur(22px)'}} />
        <polygon points={pts} fill="none" stroke={n.color} strokeWidth={5} style={{filter: 'blur(1.5px)'}} />
        <polygon points={pts} fill={n.color} opacity={0.25} />
      </g>,
    );
  }
  // street lamps (poles on both sides)
  for (const lz of LAMP_Z) {
    const z = lz + dz;
    if (z < 0.5) continue;
    for (const side of [-1, 1]) {
      const X = side * 4.6;
      const [bx, by] = proj(X, yy(0), z);
      const [tx, ty] = proj(X, yy(5.2), z);
      const [hx, hy] = proj(X - side * 1.4, yy(5.2), z);
      const w = Math.max(1.5, 0.14 * FOCAL / z);
      els.push(
        <g key={`lamp${lz}${side}`}>
          <line x1={bx} y1={by} x2={tx} y2={ty} stroke="#0d1424" strokeWidth={w} />
          <line x1={tx} y1={ty} x2={hx} y2={hy} stroke="#0d1424" strokeWidth={w * 0.7} />
          <circle cx={hx} cy={hy + (mirror ? -1 : 1) * w * 0.4} r={Math.min(110, Math.max(3, (0.9 * FOCAL) / z))} fill="#cfe0ff" opacity={0.18 * Math.min(1, Math.max(0, (z - 1.5) / 3))} style={{filter: 'blur(14px)'}} />
          <ellipse cx={hx} cy={hy + (mirror ? -1 : 1) * w * 0.4} rx={Math.max(2, (0.22 * FOCAL) / z)} ry={Math.max(1, (0.08 * FOCAL) / z)} fill={PALETTE.white} />
        </g>,
      );
    }
  }
  return <g>{els}</g>;
};

const Walker: React.FC<{f: number; light: number; grip: number}> = ({f, light, grip}) => {
  const phase = (f / 30) * Math.PI; // one step per second (slow motion)
  const s = Math.sin(phase);
  const bob = -Math.abs(Math.cos(phase)) * 10;
  const sway = s * 6;
  const legs = [
    {hip: 498, k: s},
    {hip: 582, k: -s},
  ];
  const rim = 0.25 + light * 0.75;
  return (
    <g transform={`translate(${sway} ${bob})`}>
      <path d="M440 1380 L640 1380 L632 1480 L448 1480 Z" fill="#0b1222" />
      {/* legs */}
      {legs.map((l, i) => {
        const fwd = Math.max(0, l.k);
        const back = Math.max(0, -l.k);
        const footY = 1730 + fwd * 18 - back * 46;
        const footX = l.hip + (i === 0 ? -8 : 8);
        const kneeY = 1560 - back * 30;
        const kneeX = l.hip + (i === 0 ? -6 : 6) + back * (i === 0 ? 10 : -10);
        const shoeW = 70 + fwd * 10 - back * 6;
        return (
          <g key={i}>
            <polyline points={`${l.hip},1390 ${kneeX},${kneeY} ${footX},${footY - 28}`} fill="none" stroke="#111a2c" strokeWidth={86 - back * 6} strokeLinejoin="round" strokeLinecap="round" />
            <polyline points={`${l.hip - 30},1400 ${kneeX - 34},${kneeY} ${footX - 30},${footY - 40}`} fill="none" stroke={PALETTE.silver} strokeOpacity={0.3 + light * 0.35} strokeWidth={3} />
            <path d={`M${footX - shoeW / 2} ${footY} Q${footX - shoeW / 2} ${footY - 40} ${footX} ${footY - 42} Q${footX + shoeW / 2} ${footY - 40} ${footX + shoeW / 2} ${footY} Z`} fill="#141c2c" />
            <rect x={footX - shoeW / 2} y={footY - 8} width={shoeW} height={10} rx={4} fill={PALETTE.silver} opacity={0.35 + light * 0.4} />
          </g>
        );
      })}
      {/* hoodie body under the open jacket */}
      <path d="M440 1060 L640 1060 L650 1400 L430 1400 Z" fill="#0a1120" />
      <path d="M470 1300 L610 1300 L620 1380 L460 1380 Z" fill="#070c18" />
      {/* chrome pistol grip tucked in the waistband */}
      <g transform="translate(492 1312) rotate(-14)">
        <path d="M0 0 Q0 -8 8 -8 L44 -8 Q52 -8 52 0 L56 86 L-4 86 Z" fill="#7f8ea6" />
        <path d="M6 6 L46 6 L50 80 L2 80 Z" fill="#1a2232" opacity={0.55} />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={8} y1={18 + i * 12} x2={46} y2={18 + i * 12} stroke="#05080f" strokeWidth={2} opacity={0.6} />
        ))}
        <path d="M2 -2 L4 84" stroke={PALETTE.white} strokeWidth={4} strokeOpacity={0.3 + grip * 0.7} strokeLinecap="round" />
        <path d="M8 -8 L44 -8" stroke={PALETTE.white} strokeWidth={3} strokeOpacity={0.3 + grip * 0.6} />
        <Glint x={6} y={4} size={44} intensity={grip > 0.6 ? (grip - 0.6) * 2.5 : 0} rotate={10} />
      </g>
      <rect x={430} y={1382} width={220} height={18} fill="#05080f" />
      {/* gold + iced chains */}
      <IcedChain p0={[480, 1070]} c={[540, 1210]} p1={[600, 1070]} links={22} r={6.5} light={0.35 + light * 0.65} sparkleSeed="s1" frame={f} tint={PALETTE.gold} />
      <IcedChain p0={[468, 1074]} c={[540, 1330]} p1={[612, 1074]} links={30} r={8} light={0.35 + light * 0.65} sparkleSeed="s2" frame={f} />
      <g transform="translate(540 1200)">
        <circle r={26} fill="#8c7a55" stroke="#2a2416" strokeWidth={3} />
        <circle r={16} fill="#d8c79c" opacity={0.4 + light * 0.5} />
        <Glint x={-6} y={-8} size={40} intensity={light * 0.9 + 0.2 * Math.sin(f / 7) ** 6} />
      </g>
      {/* open jacket panels (swing with the walk) */}
      <path d={`M368 1044 L470 1040 C482 1150 470 1280 ${458 - s * 6} 1420 L${372 - s * 4} 1424 C360 1300 352 1150 368 1044 Z`} fill="#0d1526" />
      <path d={`M712 1044 L610 1040 C598 1150 610 1280 ${622 - s * 6} 1420 L${708 - s * 4} 1424 C720 1300 728 1150 712 1044 Z`} fill="#0b1323" />
      <path d={`M470 1040 C482 1150 470 1280 ${458 - s * 6} 1420`} fill="none" stroke={PALETTE.silver} strokeOpacity={0.15 + light * 0.4} strokeWidth={3} />
      <path d={`M610 1040 C598 1150 610 1280 ${622 - s * 6} 1420`} fill="none" stroke={PALETTE.silver} strokeOpacity={0.15 + light * 0.4} strokeWidth={3} />
      {/* arms (swing opposite to legs) */}
      {[
        {sx: 372, dir: -1, k: -s},
        {sx: 708, dir: 1, k: s},
      ].map((a, i) => {
        const hx = a.sx + a.dir * 18 + a.k * 10;
        const hy = 1400 - Math.abs(a.k) * 10 + a.k * 14;
        return (
          <g key={i}>
            <path d={`M${a.sx} 1050 Q${a.sx + a.dir * 34} 1220 ${hx} ${hy - 30}`} fill="none" stroke="#0c1424" strokeWidth={84} strokeLinecap="round" />
            <path d={`M${a.sx + a.dir * 40} 1070 Q${a.sx + a.dir * 74} 1220 ${hx + a.dir * 38} ${hy - 40}`} fill="none" stroke={PALETTE.silver} strokeOpacity={0.12 + light * 0.35} strokeWidth={3} />
            <path d={`M${hx - 22} ${hy - 26} Q${hx} ${hy - 34} ${hx + 22} ${hy - 26} L${hx + 20} ${hy + 14} Q${hx} ${hy + 30} ${hx - 20} ${hy + 14} Z`} fill="#141b2a" />
            <path d={`M${hx - a.dir * 20} ${hy - 20} L${hx - a.dir * 18} ${hy + 12}`} stroke="#8aa2c8" strokeOpacity={0.15 + light * 0.4} strokeWidth={3} fill="none" />
          </g>
        );
      })}
      {/* hood + face */}
      <path d="M430 1060 C410 930 440 800 540 794 C640 800 670 930 650 1060 Z" fill="#0e1729" />
      <path d="M430 1060 C410 930 440 800 540 794 C640 800 670 930 650 1060" fill="none" stroke={PALETTE.silver} strokeOpacity={rim * 0.6} strokeWidth={4} />
      <path d="M470 1030 C460 940 480 860 540 852 C600 860 620 940 610 1030 Z" fill="#010205" />
      <path d="M492 960 C492 910 510 880 540 878 C570 880 588 910 588 960 C588 1000 566 1024 540 1024 C514 1024 492 1000 492 960 Z" fill="#161e2e" />
      {/* overhead light catches brow, nose, lips, chin */}
      <g opacity={0.15 + light * 0.85}>
        <path d="M506 920 Q522 912 534 918 M546 918 Q558 912 574 920" stroke="#8aa2c8" strokeWidth={3} fill="none" />
        <path d="M540 930 L536 968 Q540 972 546 968" stroke="#a9bfe2" strokeWidth={3} fill="none" />
        <path d="M524 992 Q540 986 556 992" stroke="#a9bfe2" strokeWidth={3} fill="none" />
        <path d="M528 1014 Q540 1020 552 1014" stroke="#6d84aa" strokeWidth={2} fill="none" />
      </g>
      <path d="M492 920 C492 900 510 880 540 878 C570 880 588 900 588 920 L588 940 L492 940 Z" fill="#000" opacity={0.78 - light * 0.38} />
    </g>
  );
};

export const Street: React.FC = () => {
  const f = useCurrentFrame();
  const dz = f * SPEED;
  // light on the man from the lamps overhead
  let light = 0;
  for (const lz of LAMP_Z) {
    const z = lz + dz;
    light += Math.exp(-(((z - MAN_Z) / 0.9) ** 2));
  }
  light = Math.min(1, light);
  const car = ramp(f, [100, 150], [-1, 1], (t) => t);
  const carOn = f > 100 && f < 150 ? Math.sin(((f - 100) / 50) * Math.PI) : 0;
  const lit = Math.min(1, light + carOn * 0.6);
  const grip = Math.max(lit, flash(f, 128, 4, 18));

  // final tilt down into the puddle
  const tilt = ramp(f, [180, 248], [0, 1]);
  const camScale = 1 + tilt * 1.6;
  const camY = -tilt * 900;

  // rain ripples in puddles
  const ripples = [];
  for (let i = 0; i < 26; i++) {
    const period = 50 + Math.floor(random(`rp${i}`) * 40);
    const t = ((f + random(`ro${i}`) * period) % period) / period;
    const x = 120 + random(`rx${i}`) * 840;
    const y = 1760 + random(`ry${i}`) * 150;
    ripples.push(<ellipse key={i} cx={x} cy={y} rx={4 + t * 46} ry={1.5 + t * 10} fill="none" stroke={PALETTE.silver} strokeOpacity={(1 - t) * 0.45} strokeWidth={2} />);
  }
  const plunge = ramp(f, [222, 248], [0, 1]);

  return (
    <AbsoluteFill style={{background: PALETTE.black}}>
      <CameraRig scale={camScale} y={camY} originX={540} originY={1830}>
        <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          <defs>
            <linearGradient id="s-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#020409" />
              <stop offset="1" stopColor="#13234a" />
            </linearGradient>
            <linearGradient id="s-road" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0c1730" />
              <stop offset="1" stopColor="#02050b" />
            </linearGradient>
            <filter id="s-wet" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.004 0.06" numOctaves="2" seed={Math.floor(f / 3)} />
              <feDisplacementMap in="SourceGraphic" scale="26" />
              <feGaussianBlur stdDeviation="3 9" />
            </filter>
            <clipPath id="s-ground">
              <rect x={0} y={VPY} width={WIDTH} height={HEIGHT - VPY} />
            </clipPath>
            <clipPath id="s-above">
              <rect x={0} y={0} width={WIDTH} height={VPY} />
            </clipPath>
          </defs>
          <rect width={WIDTH} height={VPY} fill="url(#s-sky)" />
          <rect x={0} y={VPY} width={WIDTH} height={HEIGHT - VPY} fill="url(#s-road)" />
          {/* distant fog glow at the vanishing point */}
          <ellipse cx={VPX} cy={VPY} rx={340} ry={160} fill="#3d5a8c" opacity={0.35} style={{filter: 'blur(50px)'}} />
          <g clipPath="url(#s-above)">
            <World dz={dz} f={f} />
          </g>
          {/* wet asphalt mirrors the street */}
          <g clipPath="url(#s-ground)" opacity={0.55} filter="url(#s-wet)">
            <World dz={dz} f={f} mirror />
          </g>
          {/* sidewalk edges */}
          <polygon points={poly([proj(-4.2, 0, 0.6), proj(-4.2, 0, 80), proj(-6.5, 0, 80), proj(-6.5, 0, 0.6)])} fill="#03060c" opacity={0.7} />
          <polygon points={poly([proj(4.2, 0, 0.6), proj(4.2, 0, 80), proj(6.5, 0, 80), proj(6.5, 0, 0.6)])} fill="#03060c" opacity={0.7} />
          {/* lane markings sliding toward the vanishing point */}
          {[...Array(14)].map((_, i) => {
            const z = 1 + i * 3 - ((dz * 1) % 3);
            if (z < 0.8) return null;
            return <polygon key={i} points={poly([proj(-0.08, 0, z), proj(0.08, 0, z), proj(0.08, 0, z + 1.3), proj(-0.08, 0, z + 1.3)])} fill={PALETTE.silver} opacity={0.18} />;
          })}

          {/* car headlights sweeping across */}
          {carOn > 0 && (
            <g opacity={carOn} style={{mixBlendMode: 'screen'}}>
              <polygon points={`${540 + car * 700},${VPY + 40} ${-200 + car * 900},${HEIGHT} ${700 + car * 900},${HEIGHT}`} fill="#c9dcff" opacity={0.18} style={{filter: 'blur(40px)'}} />
              <circle cx={540 + car * 700} cy={VPY + 40} r={30} fill={PALETTE.white} style={{filter: 'blur(6px)'}} />
            </g>
          )}

          {/* backlit wet road behind his legs */}
          <ellipse cx={540} cy={1500} rx={330} ry={240} fill="#5a7fc0" opacity={0.28} style={{filter: 'blur(50px)'}} />
          <ellipse cx={540} cy={1745} rx={260} ry={34} fill="#9fc0ff" opacity={0.12 + light * 0.18} style={{filter: 'blur(14px)'}} />
          {/* man's reflection in the wet street */}
          <g opacity={0.3} filter="url(#s-wet)">
            <g transform="translate(0 3478) scale(1 -1)">
              <Walker f={f} light={lit} grip={grip} />
            </g>
          </g>
          {/* the man — tracking with the camera */}
          <g style={{filter: `brightness(${0.75 + lit * 0.5})`}}>
            <Walker f={f} light={lit} grip={grip} />
          </g>
          {/* overhead lamp pool */}
          <ellipse cx={540} cy={760} rx={260} ry={200} fill="#cfe0ff" opacity={light * 0.12} style={{filter: 'blur(40px)'}} />

          {/* puddle in the foreground */}
          <ellipse cx={540} cy={1840} rx={440} ry={70} fill="#081226" opacity={0.6} />
          <ellipse cx={540} cy={1840} rx={440} ry={70} fill="none" stroke={PALETTE.silver} strokeOpacity={0.15} strokeWidth={2} />
          {ripples}
          {/* dive ring */}
          {plunge > 0 && (
            <g>
              <ellipse cx={540} cy={1840} rx={20 + plunge * 520} ry={6 + plunge * 110} fill="none" stroke={PALETTE.white} strokeOpacity={(1 - plunge) * 0.8} strokeWidth={6} />
              <ellipse cx={540} cy={1840} rx={10 + plunge * 300} ry={3 + plunge * 70} fill="none" stroke={PALETTE.ice} strokeOpacity={(1 - plunge) * 0.7} strokeWidth={4} />
            </g>
          )}
        </svg>
      </CameraRig>
      {/* slow-motion rain: near (blurred, big) + far (fine) */}
      <Rain seed="sf" count={140} speed={9} length={90} angle={6} width={1.6} opacity={0.3} frame={f} />
      <Rain seed="sn" count={26} speed={16} length={180} angle={6} width={5} opacity={0.22} blur={4} frame={f} />
      <AbsoluteFill style={{background: '#9fc0ff', mixBlendMode: 'screen', opacity: plunge * 0.35}} />
    </AbsoluteFill>
  );
};
