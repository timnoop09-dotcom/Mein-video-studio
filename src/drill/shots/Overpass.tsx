import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, IcedChain, ramp} from '../../components/fx';
import {Walker80} from '../../empire/parts';
import {MaskedFront, PufferCollar, PufferFront} from '../parts';
import {D} from '../scenes';

const W = 1080;
const H = 1920;

const Mist: React.FC<{f: number; seed: string; count: number; y0: number; y1: number; o: number}> = ({f, seed, count, y0, y1, o}) => (
  <g style={{filter: 'blur(40px)'}}>
    {[...Array(count)].map((_, i) => {
      const dir = random(`${seed}d${i}`) > 0.5 ? 1 : -1;
      const sp = 0.6 + random(`${seed}s${i}`) * 1.4;
      const x = ((random(`${seed}x${i}`) * (W + 800) + dir * f * sp) % (W + 800) + W + 800) % (W + 800) - 400;
      const y = y0 + random(`${seed}y${i}`) * (y1 - y0) + Math.sin(f / 30 + i) * 20;
      return <ellipse key={i} cx={x} cy={y} rx={220 + random(`${seed}r${i}`) * 260} ry={60 + random(`${seed}q${i}`) * 80} fill="#b7c4c8" opacity={o * (0.5 + random(`${seed}o${i}`) * 0.5)} />;
    })}
  </g>
);

/** Streetlight buzz with a stutter near the end. */
const lamp = (f: number) => {
  if (f > 172) return f < 182 && random(`ol${f}`) > 0.5 ? 0.7 : 0;
  if (f > 48 && f < 56) return random(`ob${f}`) > 0.4 ? 1 : 0.4;
  return 0.94 + 0.06 * Math.sin(f * 2.3);
};

const Wide: React.FC<{f: number; light: number}> = ({f, light}) => {
  const zoom = ramp(f, [10, 124], [1, 3.1], (t) => t * t * (3 - 2 * t));
  const feet = 1520;
  const sc = 0.5;
  const headY = feet - 935 * sc;
  return (
    <CameraRig scale={zoom} originX={540} originY={headY}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="ov-under" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#08090a" />
            <stop offset="1" stopColor="#2c3437" />
          </linearGradient>
          <radialGradient id="ov-lamp" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.12" stopColor={D.street} stopOpacity="0.7" />
            <stop offset="1" stopColor={D.street} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* night beyond the overpass */}
        <rect width={W} height={H} fill="#0d1113" />
        {/* far streetlights behind him */}
        {[
          [300, 900, 1],
          [780, 860, 0.9],
          [120, 1000, 0.5],
          [980, 990, 0.5],
        ].map(([x, y, s], i) => (
          <g key={i} opacity={light}>
            <circle cx={x} cy={y} r={220 * s} fill="url(#ov-lamp)" />
            <line x1={x} y1={y} x2={x} y2={y + 600 * s} stroke="#0a0c0d" strokeWidth={8 * s} />
          </g>
        ))}
        {/* light cones down through the mist */}
        <g style={{mixBlendMode: 'screen', filter: 'blur(24px)'}} opacity={light}>
          <polygon points="300,900 160,1560 440,1560" fill={D.street} opacity={0.1} />
          <polygon points="780,860 640,1560 920,1560" fill={D.street} opacity={0.09} />
        </g>
        {/* ground */}
        <rect y={1450} width={W} height={H - 1450} fill="#0a0c0d" />
        <ellipse cx={300} cy={1560} rx={260} ry={40} fill={D.street} opacity={0.12 * light} style={{filter: 'blur(12px)'}} />
        <ellipse cx={780} cy={1560} rx={240} ry={36} fill={D.street} opacity={0.1 * light} style={{filter: 'blur(12px)'}} />
        <Mist f={f} seed="m1" count={8} y0={900} y1={1400} o={0.16} />

        {/* the overpass: deck + receding underside beams + pillars */}
        <path d="M0 0 L1080 0 L1080 560 L0 560 Z" fill="url(#ov-under)" />
        {[...Array(9)].map((_, i) => (
          <path key={i} d={`M${-200 + i * 185} 0 L${-200 + i * 185} 560`} stroke="#3a4246" strokeOpacity={0.35} strokeWidth={14} />
        ))}
        <path d="M0 560 L1080 560 L1080 600 L0 600 Z" fill="#2a3134" />
        <path d="M0 600 L1080 600 L1080 640 L0 640 Z" fill="#14181a" />
        {[...Array(20)].map((_, i) => (
          <rect key={`st${i}`} x={i * 56} y={0} width={2} height={560} fill="#000" opacity={0.25} />
        ))}
        <path d="M0 600 L1080 600" stroke={D.street} strokeOpacity={0.25 * light} strokeWidth={3} />
        {[
          [40, 200],
          [840, 200],
        ].map(([x, w], i) => (
          <g key={i}>
            <rect x={x} y={560} width={w} height={1000} fill="#1c2124" />
            <rect x={x} y={560} width={w} height={1000} fill="url(#ov-under)" opacity={0.4} />
            <rect x={i ? x : x + w - 6} y={560} width={6} height={1000} fill={D.street} opacity={0.18 * light} />
            {/* tags on the concrete */}
            <path
              d={`M${x + 30} ${1100 + i * 60}` + [...Array(10)].map((_, k) => ` l${10 + random(`ot${i}${k}`) * 14} ${(random(`ou${i}${k}`) - 0.5) * 80}`).join('')}
              stroke="#8a969a"
              strokeOpacity={0.25}
              strokeWidth={5}
              fill="none"
            />
          </g>
        ))}

        {/* the figure: motionless, weapon down by his leg */}
        <g transform={`translate(540 ${feet}) scale(${sc})`}>
          <g transform={`translate(0 ${Math.sin(f / 24) * 3})`}>
            <Walker80 f={0} rim={D.street} rimStrength={0.55 * light + 0.1} variant="hood" gun gunGlint={0.3 * light} tone="cold" />
            <rect x={-34} y={-950} width={68} height={16} rx={8} fill="#3a2a20" opacity={0.7} />
          </g>
        </g>
        <ellipse cx={540} cy={feet + 6} rx={120} ry={14} fill="#000" opacity={0.7} />
        {/* mist in front */}
        <Mist f={f} seed="m2" count={6} y0={1300} y1={1800} o={0.14} />
      </svg>
    </CameraRig>
  );
};

const Close: React.FC<{f: number; light: number}> = ({f, light}) => {
  const push = ramp(f, [0, 100], [1.0, 1.1]);
  return (
    <CameraRig scale={push} originX={540} originY={760}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <rect width={W} height={H} fill="#0c1012" />
        {/* streetlight bokeh behind him */}
        {[...Array(14)].map((_, i) => (
          <circle key={i} cx={random(`cb${i}`) * W} cy={300 + random(`cy${i}`) * 900} r={30 + random(`cr${i}`) * 60} fill={D.street} opacity={(0.05 + random(`co${i}`) * 0.12) * light} style={{filter: 'blur(10px)'}} />
        ))}
        <Mist f={f} seed="c1" count={6} y0={200} y1={1400} o={0.12} />
        <PufferFront id="ov-pf" key1={D.street} light={light * 0.7} />
        {/* hood framing the mask */}
        <path d="M330 1030 C300 800 360 500 540 466 C720 500 780 800 750 1030 Z" fill="#0d1012" />
        <path d="M330 1030 C300 800 360 500 540 466 C720 500 780 800 750 1030" stroke={D.street} strokeOpacity={0.3 * light} strokeWidth={4} fill="none" />
        <path d="M400 1000 C380 800 420 560 540 532 C660 560 700 800 680 1000 Z" fill="#030405" />
        <g transform="translate(540 1000) scale(1.08) translate(-540 -1000)">
          <MaskedFront id="ov-m" key1={D.street} light={light * 0.8} lookY={0} glint={light} />
        </g>
        <PufferCollar key1={D.street} light={light * 0.7} />
        <IcedChain p0={[452, 1060]} c={[540, 1260]} p1={[628, 1060]} links={22} r={10} light={0.2 + light * 0.6} sparkleSeed="oc1" frame={f} tint={D.steel} />
        <IcedChain p0={[436, 1066]} c={[540, 1390]} p1={[644, 1066]} links={28} r={12} light={0.2 + light * 0.6} sparkleSeed="oc2" frame={f} tint={D.steel} />
        <Mist f={f} seed="c2" count={5} y0={1200} y1={1900} o={0.12} />
      </svg>
    </CameraRig>
  );
};

export const Overpass: React.FC = () => {
  const f = useCurrentFrame();
  const light = lamp(f);
  const closeIn = ramp(f, [108, 126], [0, 1]);
  return (
    <AbsoluteFill style={{background: D.black}}>
      <AbsoluteFill style={{opacity: light > 0 ? 1 : 0}}>
        {f < 128 && <Wide f={f} light={light} />}
        {f >= 108 && (
          <AbsoluteFill style={{opacity: closeIn}}>
            <Close f={f - 108} light={light} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: (1 - Math.min(1, light)) * 0.6}} />
    </AbsoluteFill>
  );
};
