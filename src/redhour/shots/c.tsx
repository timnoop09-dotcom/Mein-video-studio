import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Rain, easeInOut, ramp} from '../../components/fx';
import {Walker80} from '../../empire/parts';
import {N} from '../../night/scenes';
import {Skyline, beacon} from '../../night/shots/Tower';
import {H, Hooded, ShotProps, W} from './a';

/* 9 ─ bus stop: a bus wipes through, he is gone */
export const BusStop: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const busX = ramp(f, [28, 60], [-1800, 1300]);
  const gone = f >= 44;
  return (
    <AbsoluteFill style={{background: N.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.0, 1.1])} originX={600} originY={1000}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <filter id="bs-mb" x="-0.1" y="0" width="1.2" height="1">
              <feGaussianBlur stdDeviation="30 0" />
            </filter>
          </defs>
          <rect width={W} height={H} fill="#07090d" />
          {[...Array(10)].map((_, i) => (
            <circle key={i} cx={random(`bb${i}`) * W} cy={500 + random(`bc${i}`) * 500} r={30 + random(`bd${i}`) * 40} fill={random(`be${i}`) < 0.2 ? N.red : N.steel} opacity={0.12} style={{filter: 'blur(12px)'}} />
          ))}
          {/* pavement */}
          <rect y={1500} width={W} height={H - 1500} fill="#11161c" />
          {/* shelter */}
          <rect x={200} y={420} width={860} height={40} fill="#20272f" />
          <rect x={200} y={460} width={860} height={1040} fill="#9db8d8" opacity={0.05} />
          {[200, 630, 1060].map((x) => (
            <rect key={x} x={x - 8} y={420} width={16} height={1080} fill="#2a323b" />
          ))}
          {/* lit (blank) ad panel */}
          <rect x={220} y={520} width={380} height={760} fill="#dbe8f5" opacity={0.75} />
          <rect x={220} y={520} width={380} height={760} fill={N.steel} opacity={0.25} style={{filter: 'blur(40px)'}} />
          <rect x={660} y={1250} width={380} height={24} fill="#2a323b" />
          {!gone && (
            <g transform="translate(800 1500) scale(0.82)">
              <Walker80 f={0} rim={N.ice} rimStrength={0.75} variant="hood" tone="cold" />
            </g>
          )}
          <rect x={0} y={1640} width={W} height={20} fill="#2a3038" />
          {/* the bus */}
          <g filter="url(#bs-mb)">
            <rect x={busX} y={240} width={1600} height={1520} rx={60} fill="#11171e" />
            {[...Array(5)].map((_, k) => (
              <rect key={k} x={busX + 80 + k * 300} y={420} width={250} height={420} rx={20} fill="#e6eef8" opacity={0.7} />
            ))}
            <rect x={busX} y={1120} width={1600} height={50} fill={N.red} opacity={0.7} />
            <rect x={busX + 1560} y={1320} width={40} height={120} fill="#ffffff" />
          </g>
        </svg>
      </CameraRig>
      <Rain seed="bs" count={90} speed={30} length={80} angle={-6} width={1.6} opacity={0.25} frame={f} color={N.ice} />
    </AbsoluteFill>
  );
};

/* 10 ─ roof edge over the skyline */
export const Ledge: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const red = beacon(f + 10, 0);
  return (
    <AbsoluteFill style={{background: N.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.0, 1.14])} originX={330} originY={900} rotate={ramp(f, [0, dur], [2.5, -1.5])}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="lg-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#04060a" />
              <stop offset="1" stopColor="#1f2a38" />
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#lg-sky)" />
          <g transform="translate(0 300)">
            <Skyline f={f + 10} />
          </g>
          <rect x={-100} y={1300} width={W + 200} height={360} fill="#5a6c80" opacity={0.16} style={{filter: 'blur(50px)'}} />
          {/* parapet */}
          <rect x={-40} y={1760} width={W + 80} height={200} fill="#0b0e12" />
          <rect x={-40} y={1760} width={W + 80} height={5} fill={N.ice} opacity={0.25} />
          <g transform="translate(330 1990) scale(1.15)">
            <Walker80 f={0} rim={red > 0.2 ? N.red : N.steel} rimStrength={0.35 + red * 0.5} variant="hood" tone="cold" />
          </g>
        </svg>
      </CameraRig>
      <Rain seed="lg" count={130} speed={30} length={90} angle={14} width={1.6} opacity={0.3} frame={f} color={N.ice} />
    </AbsoluteFill>
  );
};

/* 11 ─ lift doors slide shut on him */
export const Lift: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const close = ramp(f, [dur - 36, dur - 6], [0, 1], easeInOut);
  const lamp = f > 14 && f < 20 ? 0.3 : 1;
  const doorW = 400 * close;
  return (
    <AbsoluteFill style={{background: N.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.0, 1.08])} originX={540} originY={900}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="lf-steel" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#5d6670" />
              <stop offset="0.5" stopColor="#a8b2bc" />
              <stop offset="1" stopColor="#4c545d" />
            </linearGradient>
          </defs>
          {/* lift car interior */}
          <rect x={140} y={260} width={800} height={1660} fill="#3a424b" opacity={lamp} />
          {[...Array(26)].map((_, i) => (
            <rect key={i} x={160 + i * 30} y={300} width={2} height={1500} fill="#ffffff" opacity={0.06 * lamp} />
          ))}
          <polygon points="140,260 260,380 260,1760 140,1920" fill="#262c33" />
          <polygon points="940,260 820,380 820,1760 940,1920" fill="#2c333b" />
          <rect x={260} y={280} width={560} height={40} fill="#f4f8ff" opacity={lamp} />
          <rect x={260} y={280} width={560} height={200} fill="#ffffff" opacity={0.15 * lamp} style={{filter: 'blur(30px)'}} />
          <g transform="translate(540 1920) scale(0.82) translate(-540 -1920)">
            <Hooded id="lf" f={f} light={0.55 + 0.35 * lamp} glint={0.9} />
          </g>
          <rect x={140} y={260} width={800} height={1660} fill="#000" opacity={1 - lamp} />
          {/* doors */}
          <rect x={140} y={260} width={doorW} height={1660} fill="url(#lf-steel)" />
          <rect x={940 - doorW} y={260} width={doorW} height={1660} fill="url(#lf-steel)" />
          <rect x={140 + doorW - 4} y={260} width={4} height={1660} fill="#1c2026" opacity={close > 0 ? 1 : 0} />
          {/* frame + floor indicator */}
          <path d="M0 0 H1080 V1920 H940 V260 H140 V1920 H0 Z" fill="#14181d" />
          <rect x={140} y={250} width={800} height={10} fill="#0a0c0f" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={500 + i * 40} cy={170} r={9} fill={N.red} opacity={i === (f > 30 ? 2 : 1) ? 1 : 0.2} />
          ))}
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};

/* 12 ─ final stare, red pulse, hard cut to black */
export const Stare: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const red = Math.max(beacon(f, 40), beacon(f, 0));
  const s = ramp(f, [0, dur - 14], [1.45, 1.85], easeInOut);
  if (f >= dur - 14) return <AbsoluteFill style={{background: '#000'}} />;
  return (
    <AbsoluteFill style={{background: N.black}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <rect width={W} height={H} fill="#0b0f15" />
        {[...Array(24)].map((_, i) => (
          <circle key={i} cx={random(`sb${i}`) * W} cy={random(`sy${i}`) * H} r={30 + random(`sr${i}`) * 60} fill={random(`sc${i}`) < 0.25 ? N.red : N.steel} opacity={0.1 + random(`so${i}`) * 0.12} style={{filter: 'blur(14px)'}} />
        ))}
        <g transform={`translate(540 ${880 + Math.sin(f / 20) * 3}) scale(${s}) translate(-540 -760)`}>
          <Hooded id="st" f={f} light={0.6} rimRed={red} glint={1} />
        </g>
      </svg>
      <AbsoluteFill style={{background: N.red, mixBlendMode: 'soft-light', opacity: red * 0.3}} />
      <Rain seed="st" count={80} speed={32} length={100} angle={8} width={1.8} opacity={0.25} frame={f} color={N.ice} />
    </AbsoluteFill>
  );
};
