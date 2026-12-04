import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, IcedChain, Rain, ramp} from '../../components/fx';
import {Walker80} from '../../empire/parts';
import {MaskedFront, PufferCollar, PufferFront} from '../../drill/parts';
import {N} from '../scenes';

const W = 1080;
const H = 1920;

/** Aviation warning light: slow red pulse. */
export const beacon = (f: number, phase = 0) => {
  const t = ((f + phase) % 45) / 45;
  return t < 0.25 ? Math.sin((t / 0.25) * Math.PI) : 0;
};

export const Skyline: React.FC<{f: number}> = ({f}) => {
  const els: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const x = -40 + i * 64 + random(`sx${i}`) * 20;
    const h = 260 + random(`sh${i}`) * 520;
    const w = 50 + random(`sw${i}`) * 50;
    els.push(<rect key={i} x={x} y={1260 - h} width={w} height={h + 40} fill={i % 2 ? '#101620' : '#0d121a'} />);
    for (let r = 0; r < h / 22; r++) {
      for (let c = 0; c < w / 16 - 1; c++) {
        if (random(`sl${i}-${r}-${c}`) < 0.22) els.push(<rect key={`${i}-${r}-${c}`} x={x + 6 + c * 16} y={1270 - h + r * 22} width={6} height={8} fill={random(`sc${i}-${r}-${c}`) < 0.2 ? N.sodium : N.steel} opacity={0.45} />);
      }
    }
  }
  // tall pointed glass tower + crane with warning lights
  const b1 = beacon(f);
  const b2 = beacon(f, 20);
  return (
    <g>
      <polygon points="600,180 520,1260 690,1260" fill="#141c28" />
      <polygon points="600,180 600,1260 690,1260" fill="#1a2433" />
      {[...Array(30)].map((_, i) => (
        <line key={i} x1={600 - (i * 80) / 30 - 6} y1={220 + i * 34} x2={600 + (i * 90) / 30 + 6} y2={220 + i * 34} stroke={N.steel} strokeOpacity={0.12} strokeWidth={2} />
      ))}
      {els}
      <line x1={880} y1={1260} x2={880} y2={420} stroke="#0b0f14" strokeWidth={14} />
      <line x1={700} y1={430} x2={1080} y2={430} stroke="#0b0f14" strokeWidth={10} />
      <circle cx={600} cy={176} r={60} fill={N.red} opacity={b1 * 0.5} style={{filter: 'blur(14px)'}} />
      <circle cx={600} cy={176} r={7} fill={N.red} opacity={0.3 + b1 * 0.7} />
      <circle cx={1060} cy={428} r={50} fill={N.red} opacity={b2 * 0.5} style={{filter: 'blur(12px)'}} />
      <circle cx={1060} cy={428} r={6} fill={N.red} opacity={0.3 + b2 * 0.7} />
    </g>
  );
};

const Wide: React.FC<{f: number}> = ({f}) => {
  const zoom = ramp(f, [10, 124], [1, 3.0], (t) => t * t * (3 - 2 * t));
  const feet = 1600;
  const sc = 0.48;
  const headY = feet - 935 * sc;
  const red = beacon(f, 30);
  return (
    <CameraRig scale={zoom} originX={540} originY={headY}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="tw-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#04060a" />
            <stop offset="1" stopColor="#1f2a38" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#tw-sky)" />
        <Skyline f={f} />
        <rect x={-100} y={1000} width={W + 200} height={360} fill="#5a6c80" opacity={0.18} style={{filter: 'blur(50px)'}} />
        {/* rooftop + parapet + the rooftop beacon beside him */}
        <path d="M-20 1600 L1100 1600 L1100 1920 L-20 1920 Z" fill="#0b0e12" />
        <rect x={-20} y={1560} width={1120} height={44} fill="#141a21" />
        <rect x={-20} y={1560} width={1120} height={4} fill={N.ice} opacity={0.25} />
        <line x1={170} y1={1560} x2={170} y2={1380} stroke="#0b0e12" strokeWidth={8} />
        <circle cx={170} cy={1376} r={70} fill={N.red} opacity={red * 0.45} style={{filter: 'blur(16px)'}} />
        <circle cx={170} cy={1376} r={8} fill={N.red} opacity={0.3 + red * 0.7} />
        {/* him, standing on the roof, facing us */}
        <g transform={`translate(540 ${feet}) scale(${sc})`}>
          <g transform={`translate(0 ${Math.sin(f / 24) * 3})`}>
            <Walker80 f={0} rim={red > 0.2 ? N.red : N.steel} rimStrength={0.45 + red * 0.4} variant="hood" tone="cold" />
            <rect x={-34} y={-950} width={68} height={16} rx={8} fill="#3a2a20" opacity={0.7} />
          </g>
        </g>
      </svg>
    </CameraRig>
  );
};

const Close: React.FC<{f: number}> = ({f}) => {
  const red = beacon(f, 30);
  const push = ramp(f, [0, 100], [1.0, 1.1]);
  return (
    <CameraRig scale={push} originX={540} originY={760}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <rect width={W} height={H} fill="#0b0f15" />
        {[...Array(26)].map((_, i) => (
          <circle key={i} cx={random(`cb${i}`) * W} cy={300 + random(`cy${i}`) * 1000} r={20 + random(`cr${i}`) * 50} fill={random(`cc${i}`) < 0.15 ? N.red : random(`cc2${i}`) < 0.3 ? N.sodium : N.steel} opacity={0.08 + random(`co${i}`) * 0.14} style={{filter: 'blur(10px)'}} />
        ))}
        <PufferFront id="tw-pf" key1={N.steel} light={0.55} />
        <path d="M330 1030 C300 800 360 500 540 466 C720 500 780 800 750 1030 Z" fill="#0d1116" />
        <path d="M330 1030 C300 800 360 500 540 466 C720 500 780 800 750 1030" stroke={N.steel} strokeOpacity={0.3} strokeWidth={4} fill="none" />
        {/* red beacon rim on the left edge */}
        <path d="M330 1030 C300 800 360 500 540 466" stroke={N.red} strokeOpacity={red * 0.8} strokeWidth={8} fill="none" style={{filter: 'blur(2px)'}} />
        <path d="M400 1000 C380 800 420 560 540 532 C660 560 700 800 680 1000 Z" fill="#030407" />
        <g transform="translate(540 1000) scale(1.08) translate(-540 -1000)">
          <MaskedFront id="tw-m" key1={red > 0.2 ? '#ff8a94' : N.steel} light={0.6 + red * 0.3} glint={0.9} />
        </g>
        <PufferCollar key1={N.steel} light={0.5} />
        <IcedChain p0={[452, 1060]} c={[540, 1260]} p1={[628, 1060]} links={22} r={10} light={0.6} sparkleSeed="tc1" frame={f} tint={N.ice} />
        <IcedChain p0={[436, 1066]} c={[540, 1390]} p1={[644, 1066]} links={28} r={12} light={0.6} sparkleSeed="tc2" frame={f} tint={N.ice} />
        <AbsoluteFill />
      </svg>
      <AbsoluteFill style={{background: N.red, mixBlendMode: 'soft-light', opacity: red * 0.25}} />
    </CameraRig>
  );
};

export const Tower: React.FC = () => {
  const f = useCurrentFrame();
  const closeIn = ramp(f, [108, 126], [0, 1]);
  const out = ramp(f, [176, 209], [1, 0]);
  const gust = 8 + Math.sin(f / 25) * 10;
  return (
    <AbsoluteFill style={{background: N.black, opacity: out}}>
      {f < 128 && <Wide f={f} />}
      {f >= 108 && (
        <AbsoluteFill style={{opacity: closeIn}}>
          <Close f={f - 108} />
        </AbsoluteFill>
      )}
      <Rain seed="tw1" count={150} speed={30} length={90} angle={gust} width={1.6} opacity={0.3} frame={f} color={N.ice} />
      <Rain seed="tw2" count={20} speed={44} length={200} angle={gust} width={5} opacity={0.18} blur={5} frame={f} color={N.ice} />
    </AbsoluteFill>
  );
};
