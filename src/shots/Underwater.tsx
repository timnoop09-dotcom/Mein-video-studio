import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, IcedChain, Pistol, ramp} from '../components/fx';
import {ProfileHead} from '../components/ProfileHead';
import {HEIGHT, PALETTE, WIDTH} from '../scenes';

const RELEASE = 60;

// where the sinking body is on screen at frame f
const body = (f: number) => {
  const x = 520 + Math.sin(f / 50) * 14;
  const y = ramp(f, [0, 235], [860, 1080], (t) => t);
  const rot = ramp(f, [0, 235], [-16, -2]) + Math.sin(f / 35) * 1.5;
  return {x, y, rot, s: 0.92};
};
const toScreen = (f: number, lx: number, ly: number): [number, number] => {
  const b = body(f);
  const a = (b.rot * Math.PI) / 180;
  const x = lx * b.s;
  const y = ly * b.s;
  return [b.x + x * Math.cos(a) - y * Math.sin(a), b.y + x * Math.sin(a) + y * Math.cos(a)];
};

const Bubble: React.FC<{x: number; y: number; r: number; o: number}> = ({x, y, r, o}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill="#7fa6d6" fillOpacity={0.12} stroke="#d6e4fa" strokeOpacity={0.75} strokeWidth={Math.max(1, r * 0.12)} />
    <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.25} fill={PALETTE.white} opacity={0.85} />
  </g>
);

const Figure: React.FC<{f: number; holding: boolean}> = ({f, holding}) => {
  const w = (k: number, p = 0) => Math.sin(f / 28 + p) * k;
  const hem = [...Array(9)].map((_, i) => `${80 - i * 21} ${262 + Math.sin(f / 10 + i) * 10}`).join(' L');
  return (
    <g>
      {/* far arm (behind) */}
      <path d={`M-20 -180 Q${-210 + w(10)} ${-300 + w(8, 1)} ${-150 + w(18, 2)} ${-520 + w(10)}`} fill="none" stroke="#070c18" strokeWidth={66} strokeLinecap="round" />
      {/* hood floating behind the neck */}
      <path d={`M-90 -170 C-140 -260 ${-120 + w(10)} -330 -50 -330 C-20 -300 -20 -230 -30 -190 Z`} fill="#0b1426" />
      {/* far leg */}
      <path d={`M-20 240 Q${-20 + w(10, 1)} 520 ${-110 + w(16, 2)} 660`} fill="none" stroke="#070c18" strokeWidth={84} strokeLinecap="round" />
      <ellipse cx={-120 + w(16, 2)} cy={700} rx={42} ry={30} fill="#101828" />
      {/* hoodie torso with billowing hem */}
      <path d={`M-80 -200 C-20 -230 50 -226 70 -196 C110 -120 104 0 92 120 L80 262 L${hem} L-100 240 C-118 100 -112 -60 -80 -200 Z`} fill="#0c1527" />
      <path d="M70 -196 C110 -120 104 0 92 120 L80 262" fill="none" stroke="#a9bfe2" strokeOpacity={0.4} strokeWidth={4} />
      <path d="M-40 -100 Q0 -60 -20 40" fill="none" stroke="#000" strokeOpacity={0.35} strokeWidth={10} />
      {/* near leg */}
      <path d={`M30 250 Q${170 + w(12)} 430 ${40 + w(14, 1)} 640`} fill="none" stroke="#0a1222" strokeWidth={90} strokeLinecap="round" />
      <path d={`M72 260 Q${212 + w(12)} 430 ${82 + w(14, 1)} 630`} fill="none" stroke="#a9bfe2" strokeOpacity={0.25} strokeWidth={3} />
      <ellipse cx={56 + w(14, 1)} cy={682} rx={50} ry={30} fill="#141c2c" />
      <rect x={6 + w(14, 1)} y={698} width={100} height={10} rx={4} fill={PALETTE.silver} opacity={0.4} />
      {/* head (tilted back), locs float upward */}
      <g transform="rotate(-14 4 -198) translate(-92 -500) scale(0.42)">
        <ProfileHead id="uw" frame={f} eyesOpen={0} light={0.55} hair="float" />
      </g>
      {/* chains drifting up in front of the throat */}
      <IcedChain p0={[-24, -196]} c={[150 + w(20), -330 + w(14, 1)]} p1={[40, -190]} links={26} r={6} light={0.8} sparkleSeed="u1" frame={f} sparkleRate={0.1} />
      <IcedChain p0={[-34, -190]} c={[200 + w(24, 1), -250 + w(18, 2)]} p1={[52, -184]} links={30} r={7.5} light={0.85} sparkleSeed="u2" frame={f} sparkleRate={0.1} />
      {/* near arm (in front), hand loosened around the gun */}
      <path d={`M20 -170 Q${230 + w(12, 2)} ${-300 + w(10)} ${190 + w(18, 3)} ${-530 + w(12, 1)}`} fill="none" stroke="#0e1729" strokeWidth={70} strokeLinecap="round" />
      <path d={`M54 -170 Q${264 + w(12, 2)} ${-300 + w(10)} ${224 + w(18, 3)} ${-520 + w(12, 1)}`} fill="none" stroke="#a9bfe2" strokeOpacity={0.35} strokeWidth={3} />
      <ellipse cx={192 + w(18, 3)} cy={-572 + w(12, 1)} rx={26} ry={32} fill="#1b2335" />
      <ellipse cx={-152 + w(18, 2)} cy={-560 + w(10)} rx={24} ry={30} fill="#0e1424" />
      {holding && (
        <g transform={`translate(${178 + w(18, 3)} ${-580 + w(12, 1)}) rotate(110) scale(0.42)`}>
          <Pistol finish="matte" light={0.6} />
        </g>
      )}
    </g>
  );
};

export const Underwater: React.FC = () => {
  const f = useCurrentFrame();
  const b = body(f);

  // bubbles
  const bubbles: React.ReactNode[] = [];
  // plunge burst
  for (let i = 0; i < 110; i++) {
    const t = f - random(`pb${i}`) * 10;
    if (t < 0 || t > 70) continue;
    const x0 = 300 + random(`px${i}`) * 480;
    const y0 = 500 + random(`py${i}`) * 900;
    const r = 4 + random(`pr${i}`) ** 2 * 34;
    const y = y0 - t * (6 + r * 0.25);
    const x = x0 + Math.sin(t / 6 + i) * 8;
    bubbles.push(<Bubble key={`p${i}`} x={x} y={y} r={r} o={Math.max(0, 1 - t / 70)} />);
  }
  // steady trickle from mouth & clothes
  for (let i = 0; i < 70; i++) {
    const spawn = 10 + i * 3 + Math.floor(random(`ts${i}`) * 3);
    const t = f - spawn;
    if (t < 0) continue;
    const fromMouth = random(`tm${i}`) < 0.55;
    const [sx, sy] = fromMouth
      ? toScreen(spawn, 80, -330)
      : toScreen(spawn, -60 + random(`tx${i}`) * 140, -200 + random(`ty${i}`) * 400);
    const r = 3 + random(`tr${i}`) ** 2 * (fromMouth ? 18 : 10);
    const y = sy - t * (2.4 + r * 0.12);
    if (y < -60) continue;
    const x = sx + Math.sin(t / 9 + i) * (6 + r * 0.5);
    const fade = ramp(f, [180, 235], [1, 0.5]);
    bubbles.push(<Bubble key={`t${i}`} x={x} y={y} r={r} o={fade} />);
  }

  // the handgun slips away and sinks into the abyss
  let gun: React.ReactNode = null;
  if (f >= RELEASE) {
    const t = f - RELEASE;
    const [gx, gy] = toScreen(RELEASE, 178, -580);
    const x = gx + t * 0.9 + Math.sin(t / 20) * 20;
    const y = gy + t * 2.2 + t * t * 0.03;
    const sc = 0.62 * Math.max(0.4, 1 - t / 240);
    const blur = t / 40;
    gun = (
      <g style={{filter: `blur(${blur}px) brightness(${Math.max(0.45, 1.2 - t / 220)})`}}>
        <g transform={`translate(${x} ${y}) rotate(${110 * 1.0 + t * 0.9}) scale(${sc})`}>
          <g transform="translate(-150 -100)">
            <Pistol finish="matte" light={Math.max(0.35, 0.95 - t / 260)} />
          </g>
        </g>
      </g>
    );
  }

  // light rays from the surface
  const rays = [
    {x: 260, w: 90, a: -14, p: 0},
    {x: 470, w: 140, a: -6, p: 1.3},
    {x: 640, w: 70, a: 4, p: 2.1},
    {x: 820, w: 120, a: 12, p: 3.4},
    {x: 380, w: 50, a: -9, p: 4.6},
  ];
  const shift = ramp(f, [110, 170], [0, 1]);

  return (
    <AbsoluteFill style={{background: PALETTE.black}}>
      <CameraRig scale={ramp(f, [0, 235], [1.0, 1.1])} originX={540} originY={1000} y={-ramp(f, [0, 235], [0, 90], (t) => t)}>
        <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          <defs>
            <linearGradient id="u-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#25467a" />
              <stop offset="0.25" stopColor="#0f2348" />
              <stop offset="0.6" stopColor="#060f22" />
              <stop offset="1" stopColor="#010206" />
            </linearGradient>
            <linearGradient id="u-ray" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#cfe0ff" stopOpacity="0.55" />
              <stop offset="1" stopColor="#cfe0ff" stopOpacity="0" />
            </linearGradient>
            <filter id="u-wobble">
              <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="2" seed={Math.floor(f / 2) % 50} />
              <feDisplacementMap in="SourceGraphic" scale="10" />
            </filter>
          </defs>
          <rect x={-200} y={-300} width={WIDTH + 400} height={HEIGHT + 600} fill="url(#u-bg)" />
          {/* surface caustics */}
          <g opacity={0.5} filter="url(#u-wobble)">
            {[...Array(9)].map((_, i) => (
              <path
                key={i}
                d={`M-100 ${40 + i * 26} Q${200 + Math.sin(f / 20 + i) * 80} ${20 + i * 26 + Math.sin(f / 15 + i) * 20} 540 ${44 + i * 26} T1180 ${40 + i * 26}`}
                fill="none"
                stroke="#cfe0ff"
                strokeOpacity={0.35 - i * 0.035}
                strokeWidth={3}
              />
            ))}
          </g>
          {/* god rays */}
          <g style={{mixBlendMode: 'screen', filter: 'blur(18px)'}}>
            {rays.map((r, i) => {
              const o = 0.22 + 0.14 * Math.sin(f / 22 + r.p) + (i === 1 ? shift * 0.15 : 0) - (i === 3 ? shift * 0.12 : 0);
              const ang = r.a + Math.sin(f / 60 + r.p) * 3 + shift * 4;
              return (
                <polygon
                  key={i}
                  points={`${r.x - r.w / 2},-100 ${r.x + r.w / 2},-100 ${r.x + r.w * 1.6},1500 ${r.x - r.w * 1.6},1500`}
                  fill="url(#u-ray)"
                  opacity={Math.max(0.05, o)}
                  transform={`rotate(${ang} ${r.x} -100)`}
                />
              );
            })}
          </g>
          {/* floating particles */}
          {[...Array(90)].map((_, i) => {
            const x = random(`mx${i}`) * WIDTH + Math.sin(f / 40 + i) * 12;
            const y = (random(`my${i}`) * (HEIGHT + 200) - f * (0.2 + random(`mv${i}`) * 0.4) + HEIGHT * 2) % (HEIGHT + 200);
            return <circle key={i} cx={x} cy={y - 100} r={1 + random(`mr${i}`) * 2.4} fill="#a9bfe2" opacity={0.15 + random(`mo${i}`) * 0.35} />;
          })}
          {/* abyss: gun sinking below */}
          {gun}
          {/* the sinking man */}
          <g style={{filter: 'brightness(1.35)'}}>
            <g transform={`translate(${b.x} ${b.y}) rotate(${b.rot}) scale(${b.s})`} filter="url(#u-wobble)">
              <Figure f={f} holding={f < RELEASE} />
            </g>
          </g>
          {/* cold light from above on his upper body */}
          <ellipse cx={b.x + 40} cy={b.y - 520} rx={260} ry={420} fill="#9fc0ff" opacity={0.2} style={{mixBlendMode: 'screen', filter: 'blur(40px)'}} />
          {bubbles}
        </svg>
      </CameraRig>
      {/* plunge flash */}
      <AbsoluteFill style={{background: '#cfe0ff', opacity: ramp(f, [0, 22], [0.5, 0])}} />
      {/* depth haze toward the bottom */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(1,2,6,0.85) 100%)'}} />
    </AbsoluteFill>
  );
};
