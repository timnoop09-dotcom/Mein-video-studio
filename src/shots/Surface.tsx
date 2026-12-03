import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, IcedChain, Rain, flash, ramp} from '../components/fx';
import {ProfileHead} from '../components/ProfileHead';
import {HEIGHT, PALETTE, WIDTH} from '../scenes';

const SURGE = 86; // frame of the upward burst
const CUT = 98; // rooftop fully visible

const CloseUpUnderwater: React.FC<{f: number}> = ({f}) => {
  const eyes = ramp(f, [56, 70], [0, 1]);
  const surge = ramp(f, [SURGE - 8, CUT], [0, 1], (t) => t * t);
  const push = ramp(f, [0, SURGE], [1.0, 1.12]);
  // mouth in screen space (head at translate(110 430) scale 1.5)
  const mx = 110 + 400 * 1.5;
  const my = 430 + 404 * 1.5;
  const bubbles = [];
  for (let i = 0; i < 40; i++) {
    const spawn = 18 + i * 1.3 + random(`cb${i}`) * 6;
    const t = f - spawn;
    if (t < 0 || i > 30) continue;
    const r = 4 + random(`cr${i}`) ** 2 * 26;
    const x = mx + 10 + Math.sin(t / 7 + i) * (8 + r * 0.4) + t * 0.6;
    const y = my - t * (4 + r * 0.15);
    if (y < -40) continue;
    bubbles.push(
      <g key={i}>
        <circle cx={x} cy={y} r={r} fill="#7fa6d6" fillOpacity={0.12} stroke="#d6e4fa" strokeOpacity={0.8} strokeWidth={Math.max(1, r * 0.12)} />
        <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.25} fill={PALETTE.white} opacity={0.9} />
      </g>,
    );
  }
  return (
    <CameraRig scale={push} originX={640} originY={760} y={surge * 1400}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <defs>
          <linearGradient id="c-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a4c84" />
            <stop offset="0.5" stopColor="#0b1a38" />
            <stop offset="1" stopColor="#02050c" />
          </linearGradient>
          <filter id="c-caustic">
            <feTurbulence type="fractalNoise" baseFrequency="0.008 0.016" numOctaves="2" seed={Math.floor(f / 2) % 40} />
            <feDisplacementMap in="SourceGraphic" scale="12" />
          </filter>
        </defs>
        <rect x={-300} y={-1600} width={WIDTH + 600} height={HEIGHT + 1900} fill="url(#c-bg)" />
        <rect x={-300} y={-4000} width={WIDTH + 600} height={2500} fill="#2a4c84" />
        {/* surface glow above, approached during the surge */}
        <rect x={-300} y={-4000} width={WIDTH + 600} height={4100} fill="#9fc0ff" opacity={0.25} style={{filter: 'blur(60px)'}} />
        <g style={{mixBlendMode: 'screen', filter: 'blur(22px)'}} opacity={0.45}>
          {[180, 520, 860].map((x, i) => (
            <polygon key={i} points={`${x - 50},-200 ${x + 50},-200 ${x + 220},1900 ${x - 120},1900`} fill="#cfe0ff" opacity={0.18 + 0.1 * Math.sin(f / 15 + i)} />
          ))}
        </g>
        <g filter="url(#c-caustic)">
          <path d={`M-40 1500 C40 1420 120 1380 210 1360 C${120 + Math.sin(f / 14) * 20} 1300 ${90 + Math.sin(f / 12) * 20} 1240 140 1200 C200 1250 250 1290 300 1300 L560 1320 C700 1400 860 1640 920 1960 L-40 1960 Z`} fill="#0b1426" />
          <path d="M560 1320 C700 1400 860 1640 920 1960" fill="none" stroke="#c9d9f2" strokeOpacity={0.4} strokeWidth={5} />
        </g>
        <g transform="translate(110 430) scale(1.5)" filter="url(#c-caustic)">
          <ProfileHead id="cu" frame={f} eyesOpen={eyes} light={0.7 + 0.3 * Math.sin(f / 12)} hair="float" />
        </g>
        <g filter="url(#c-caustic)">
          <path d="M170 1400 C320 1380 470 1380 590 1420 C710 1500 860 1660 920 1960 L-40 1960 L-40 1500 C40 1450 110 1420 170 1400 Z" fill="#0b1426" />
          <path d="M590 1420 C710 1500 860 1660 920 1960" fill="none" stroke="#c9d9f2" strokeOpacity={0.4} strokeWidth={5} />
          <path d="M150 1340 C260 1290 470 1290 600 1330 C640 1370 620 1420 580 1430 C460 1390 320 1392 190 1420 C150 1400 140 1370 150 1340 Z" fill="#111d34" />
          <path d="M600 1330 C640 1370 620 1420 580 1430" fill="none" stroke="#c9d9f2" strokeOpacity={0.4} strokeWidth={4} />
        </g>
        {/* rippling caustic light over the face */}
        <g style={{mixBlendMode: 'screen'}} opacity={0.14}>
          {[...Array(9)].map((_, i) => {
            const y = 420 + random(`cy${i}`) * 900 + Math.sin(f / 13 + i) * 30;
            const x = 260 + random(`cx${i}`) * 300;
            const w = 120 + random(`cw${i}`) * 200;
            return (
              <path
                key={i}
                d={`M${x} ${y} q${w * 0.3} ${-30 + Math.sin(f / 7 + i) * 26} ${w * 0.55} ${Math.cos(f / 9 + i) * 20} t${w * 0.45} ${Math.sin(f / 8 + i * 2) * 24}`}
                stroke="#cfe0ff"
                strokeWidth={3 + random(`cs${i}`) * 5}
                fill="none"
                strokeLinecap="round"
                style={{filter: 'blur(4px)'}}
              />
            );
          })}
        </g>
        <IcedChain p0={[260, 1500]} c={[560, 1300 + Math.sin(f / 20) * 30]} p1={[440, 1560]} links={30} r={11} light={0.8} sparkleSeed="cu1" frame={f} sparkleRate={0.12} />
        {bubbles}
      </svg>
    </CameraRig>
  );
};

const Rooftop: React.FC<{f: number}> = ({f}) => {
  // f is local to the rooftop part (0 = start of the burst)
  const lightning = flash(f, 64, 3, 24);
  const pull = ramp(f, [0, 30], [1.25, 1.12], (t) => 1 - (1 - t) ** 3) * ramp(f, [80, 124], [1, 0.9]);
  const breathe = Math.sin(f / 20) * 4;
  // chin and loc tips in screen space (head translate(80 470) scale 1.05, rotated)
  const drips = [];
  const sources: [number, number][] = [
    [490, 1072],
    [430, 1100],
    [150, 820],
    [128, 880],
    [186, 760],
  ];
  for (let i = 0; i < 18; i++) {
    const [sx, sy] = sources[i % sources.length];
    const period = 26 + Math.floor(random(`dp${i}`) * 26);
    const t = (f + random(`do${i}`) * period) % period;
    const grow = Math.min(1, t / 10);
    const fall = Math.max(0, t - 10);
    const y = sy + breathe + fall * fall * 0.9;
    const r = 3 + random(`dr${i}`) * 3;
    drips.push(
      <g key={i}>
        <ellipse cx={sx + (i % 3) * 6} cy={y} rx={r * grow} ry={r * 1.5 * grow + (fall > 0 ? 6 : 0)} fill="#c9d9f2" opacity={0.75} />
        <circle cx={sx + (i % 3) * 6 - r * 0.3} cy={y - r * 0.5} r={r * 0.35 * grow} fill={PALETTE.white} />
      </g>,
    );
  }
  return (
    <AbsoluteFill>
      <CameraRig scale={pull} originX={420} originY={1000}>
        <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          <defs>
            <linearGradient id="r-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#020409" />
              <stop offset="0.55" stopColor="#0c1a36" />
              <stop offset="1" stopColor="#1c3058" />
            </linearGradient>
            <linearGradient id="r-body" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0" stopColor="#1a2740" />
              <stop offset="0.4" stopColor="#0b1222" />
              <stop offset="1" stopColor="#03060d" />
            </linearGradient>
          </defs>
          <rect width={WIDTH} height={HEIGHT} fill="url(#r-sky)" />
          <rect width={WIDTH} height={HEIGHT} fill="#9db7e3" opacity={lightning * 0.3} />
          {/* city far below, dissolved in mist */}
          <g style={{filter: `blur(5px) brightness(${1 + lightning * 1.2})`}} opacity={0.75}>
            {[...Array(16)].map((_, i) => {
              const x = -40 + i * 74 + random(`rbx${i}`) * 30;
              const h = 120 + random(`rbh${i}`) * 380;
              return <rect key={i} x={x} y={1500 - h} width={60 + random(`rbw${i}`) * 40} height={h + 200} fill="#13213f" />;
            })}
          </g>
          {/* bokeh lights */}
          {[...Array(70)].map((_, i) => {
            const x = random(`bk${i}`) * WIDTH;
            const y = 1180 + random(`by${i}`) * 520;
            const r = 6 + random(`brr${i}`) * 26;
            const tw = 0.7 + 0.3 * Math.sin(f / 10 + i);
            const c = random(`bc${i}`) < 0.12 ? '#b8a88a' : random(`bc2${i}`) < 0.5 ? '#8fb0de' : '#c9d5e6';
            return <circle key={i} cx={x} cy={y} r={r} fill={c} opacity={(0.08 + random(`bo${i}`) * 0.3) * tw} style={{filter: 'blur(4px)'}} />;
          })}
          {/* heavy mist layers */}
          <rect x={-100} y={1100} width={WIDTH + 200} height={420} fill="#4a6491" opacity={0.22} style={{filter: 'blur(50px)'}} />
          <ellipse cx={300 + f * 0.6} cy={1350} rx={600} ry={120} fill="#5a74a0" opacity={0.15} style={{filter: 'blur(40px)'}} />

          {/* rooftop parapet */}
          <path d="M-20 1640 L1100 1600 L1100 1920 L-20 1920 Z" fill="#05080f" />
          <path d="M-20 1640 L1100 1600" stroke={PALETTE.silver} strokeWidth={4} strokeOpacity={0.35 + lightning * 0.5} />
          <path d="M-20 1660 L1100 1622" stroke={PALETTE.ice} strokeWidth={10} strokeOpacity={0.08} style={{filter: 'blur(4px)'}} />

          {/* the man, side profile at the edge */}
          <g transform={`translate(0 ${breathe})`}>
            <path d="M300 1150 C220 1220 140 1300 110 1440 L70 1920 L760 1920 C740 1720 700 1520 600 1390 C540 1320 480 1290 470 1210 Z" fill="url(#r-body)" />
            <path d="M600 1390 C700 1520 740 1720 760 1920" fill="none" stroke="#c9d9f2" strokeOpacity={0.35 + lightning * 0.4} strokeWidth={4} />
            {/* hood bunched behind the neck */}
            <path d="M120 1300 C130 1190 220 1150 300 1180 C320 1240 280 1320 200 1360 Z" fill="#0d1628" />
            <path d="M330 1700 Q300 1600 340 1520" stroke="#000" strokeOpacity={0.4} strokeWidth={10} fill="none" />
            <g transform="translate(80 530) rotate(9 240 720) scale(1.05)">
              <ProfileHead id="rt" frame={f} eyesOpen={0.55} light={0.45 + lightning * 0.55} hair="wet" wet />
            </g>
            <path d="M240 1200 C320 1160 450 1180 510 1230 C530 1270 506 1300 474 1306 C400 1276 320 1268 252 1290 C226 1260 222 1226 240 1200 Z" fill="#101b30" />
            <path d="M510 1230 C530 1270 506 1300 474 1306" fill="none" stroke="#c9d9f2" strokeOpacity={0.35 + lightning * 0.4} strokeWidth={3} />
            <IcedChain p0={[300, 1240]} c={[470, 1560]} p1={[470, 1222]} links={30} r={9} light={0.55 + lightning * 0.45} sparkleSeed="rf1" frame={f} />
            <IcedChain p0={[290, 1250]} c={[520, 1700]} p1={[490, 1230]} links={38} r={10} light={0.6 + lightning * 0.4} sparkleSeed="rf2" frame={f} />
            {drips}
          </g>
        </svg>
      </CameraRig>
      <Rain seed="rr" count={150} speed={30} length={80} angle={14} width={1.6} opacity={0.32} frame={f} />
      <Rain seed="rn" count={22} speed={44} length={200} angle={14} width={5} opacity={0.2} blur={5} frame={f} />
      <AbsoluteFill style={{background: '#a8c0ea', mixBlendMode: 'screen', opacity: lightning * 0.15}} />
    </AbsoluteFill>
  );
};

export const Surface: React.FC = () => {
  const f = useCurrentFrame();
  const burst = flash(f, SURGE + 6, 8, 18);
  const roofIn = ramp(f, [SURGE + 2, CUT + 4], [0, 1]);
  const out = ramp(f, [180, 209], [1, 0]);
  return (
    <AbsoluteFill style={{background: PALETTE.black, opacity: out}}>
      {f < CUT + 6 && <CloseUpUnderwater f={f} />}
      {f >= SURGE && (
        <AbsoluteFill style={{opacity: roofIn}}>
          <Rooftop f={f - SURGE} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#dbe7ff', opacity: burst * 0.85}} />
    </AbsoluteFill>
  );
};
