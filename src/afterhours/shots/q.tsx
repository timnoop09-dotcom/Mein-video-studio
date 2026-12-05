import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Rain, ramp} from '../../components/fx';
import {Walker80} from '../../empire/parts';
import {H, Hooded, ShotProps, W} from '../../redhour/shots/a';
import {A} from '../scenes';

/* 5 ─ his reflection in a puddle wobbles; a trainer stamps into it */
export const Puddle: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const stampAt = dur - 22;
  const drops = [8, 30].map((at) => Math.max(0, 1 - (f - at) / 20) * (f >= at ? 1 : 0));
  const stamp = f >= stampAt ? Math.min(1, (f - stampAt) / 6) : 0;
  const wobble = 3 + Math.max(...drops) * 26 + (f >= stampAt + 5 ? 60 : 0);
  return (
    <AbsoluteFill style={{background: A.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.0, 1.08])} originX={540} originY={960} rotate={ramp(f, [0, dur], [-2, 2])}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <filter id="pd-wob" x="-0.1" y="-0.1" width="1.2" height="1.2">
              <feTurbulence type="fractalNoise" baseFrequency="0.004 0.03" numOctaves={2} seed={Math.floor(f / 3)} />
              <feDisplacementMap in="SourceGraphic" scale={wobble} />
            </filter>
            <clipPath id="pd-clip">
              <path d="M80 360 C200 180 820 160 980 380 C1120 640 1060 1500 900 1700 C700 1900 260 1860 140 1640 C20 1400 -20 560 80 360 Z" />
            </clipPath>
          </defs>
          {/* asphalt around the puddle */}
          <rect width={W} height={H} fill="#15191e" />
          {[...Array(300)].map((_, i) => (
            <rect key={i} x={random(`pa${i}`) * W} y={random(`pb${i}`) * H} width={5} height={5} fill={random(`pc${i}`) < 0.5 ? '#0b0e12' : '#232a31'} />
          ))}
          <g clipPath="url(#pd-clip)">
            <g filter="url(#pd-wob)">
              {/* the inverted world: night sky, lamp, him standing at the edge */}
              <rect width={W} height={H} fill="#0a0e14" />
              <circle cx={760} cy={420} r={260} fill={A.amber} opacity={0.3} style={{filter: 'blur(50px)'}} />
              <circle cx={760} cy={420} r={26} fill={A.amberSoft} />
              <line x1={760} y1={440} x2={760} y2={1800} stroke="#05070a" strokeWidth={16} />
              <g transform="translate(470 1640) scale(1.05)">
                <Walker80 f={0} rim={A.amber} rimStrength={0.7} variant="hood" tone="cold" />
              </g>
            </g>
            {drops.map((d, i) =>
              d > 0
                ? [0, 1, 2].map((k) => (
                    <ellipse key={`${i}${k}`} cx={i ? 360 : 700} cy={i ? 1200 : 700} rx={(1 - d) * 420 + k * 50} ry={((1 - d) * 420 + k * 50) * 0.5} fill="none" stroke={A.ice} strokeOpacity={d * 0.4} strokeWidth={3} />
                  ))
                : null,
            )}
            <rect width={W} height={H} fill="#9db8d8" opacity={0.05} />
          </g>
          {/* the stamp: a trainer from above */}
          {stamp > 0 && (
            <g transform={`translate(560 ${1560 - stamp * 300}) scale(${0.8 + stamp * 0.6}) rotate(-8)`}>
              <path d="M-60 260 L-80 900 L80 900 L60 260 Z" fill="#14181d" />
              <path d="M-80 250 C-96 160 -130 -20 -122 -130 C-112 -250 112 -250 122 -130 C130 -20 96 160 80 250 C50 300 -50 300 -80 250 Z" fill="#e3e9ee" />
              <path d="M-122 -130 C-112 -250 112 -250 122 -130" stroke="#9aa6b2" strokeWidth={10} fill="none" />
              <path d="M-46 -150 L46 -150 M-50 -100 L50 -100 M-52 -50 L52 -50 M-50 0 L50 0" stroke="#5d6874" strokeWidth={9} strokeLinecap="round" />
              <path d="M-110 60 C-60 100 60 100 110 60" stroke={A.amber} strokeWidth={14} fill="none" />
              <ellipse cx={0} cy={210} rx={62} ry={50} fill="#14181d" />
            </g>
          )}
          {f >= stampAt + 5 &&
            [...Array(24)].map((_, i) => {
              const t = Math.min(1, (f - stampAt - 5) / 12);
              const a = random(`ps${i}`) * Math.PI * 2;
              const r = 120 + t * (300 + random(`pt${i}`) * 400);
              return <circle key={i} cx={560 + Math.cos(a) * r} cy={1300 + Math.sin(a) * r * 0.7} r={6 + random(`pu${i}`) * 10} fill={A.ice} opacity={0.8 * (1 - t)} />;
            })}
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};

/* 6 ─ fisheye through a door peephole */
export const Peephole: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const near = ramp(f, [8, 52], [0.55, 1.15]);
  const lookX = ramp(f, [40, 50], [1, 0]);
  const hall = f > 62 ? 0.25 : 1; // the corridor light-timer clicks off
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <clipPath id="ph-clip">
            <circle cx={540} cy={960} r={480} />
          </clipPath>
          <radialGradient id="ph-vig" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.55" stopColor="#000" stopOpacity="0" />
            <stop offset="0.92" stopColor="#000" stopOpacity="0.85" />
            <stop offset="1" stopColor="#000" stopOpacity="1" />
          </radialGradient>
        </defs>
        <g clipPath="url(#ph-clip)">
          <g opacity={hall}>
            <rect x={60} y={480} width={960} height={960} fill="#2a2620" />
            {/* curved corridor lines (barrel distortion) */}
            {[-1, 1].map((s) => (
              <g key={s}>
                <path d={`M${540 + s * 470} 600 Q${540 + s * 200} 960 ${540 + s * 470} 1320`} stroke="#14120f" strokeWidth={10} fill="none" />
                <path d={`M${540 + s * 470} 520 Q${540 + s * 120} 960 ${540 + s * 470} 1400`} stroke="#1c1915" strokeWidth={6} fill="none" />
              </g>
            ))}
            <path d="M120 660 Q540 520 960 660" stroke="#14120f" strokeWidth={10} fill="none" />
            <path d="M120 1260 Q540 1400 960 1260" stroke="#14120f" strokeWidth={10} fill="none" />
            <ellipse cx={540} cy={560} rx={120} ry={30} fill={A.amberSoft} />
            <circle cx={540} cy={560} r={240} fill={A.amber} opacity={0.35} style={{filter: 'blur(50px)'}} />
            <g transform={`translate(540 ${1000 + (1 - near) * 120}) scale(${near} ${near * 1.04}) translate(-540 -700)`}>
              <Hooded id="ph" f={f} light={0.65} lookX={lookX} rimRed={0.5} rimColor={A.amber} rimKey={A.amberSoft} glint={0.9} />
            </g>
          </g>
          <rect x={0} y={0} width={W} height={H} fill={A.amber} opacity={0.08} style={{mixBlendMode: 'screen'}} />
          <circle cx={540} cy={960} r={480} fill="url(#ph-vig)" />
        </g>
        <circle cx={540} cy={960} r={482} fill="none" stroke="#3a3f46" strokeWidth={6} />
        <circle cx={530} cy={952} r={478} fill="none" stroke={A.amber} strokeOpacity={0.25} strokeWidth={3} />
        <path d="M300 640 Q380 560 470 540" stroke="#ffffff" strokeOpacity={0.15} strokeWidth={14} fill="none" strokeLinecap="round" />
      </svg>
    </AbsoluteFill>
  );
};

/* 7 ─ 24h laundrette, drums spinning behind him */
export const Laundrette: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const tube = f > 30 && f < 36 ? (random(`lt${f}`) > 0.5 ? 1 : 0.5) : 1;
  return (
    <AbsoluteFill style={{background: A.black}}>
      <CameraRig scale={1.1} originX={540} originY={1100} x={ramp(f, [0, dur], [60, -60])}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <rect width={W} height={H} fill="#7d8a96" opacity={tube} />
          <rect width={W} height={H} fill="#0a0d11" opacity={1 - tube * 0.75} />
          <rect y={0} width={W} height={220} fill="#e8eef4" opacity={tube * 0.9} />
          <rect y={180} width={W} height={20} fill="#ffffff" opacity={tube} />
          {[0, 1].map((r) =>
            [...Array(5)].map((_, c) => {
              const x = -60 + c * 250;
              const y = 520 + r * 400;
              const cx = x + 115;
              const cy = y + 200;
              const ang = f * (0.18 + 0.05 * ((c + r) % 3)) + c;
              return (
                <g key={`${r}${c}`}>
                  <rect x={x} y={y} width={230} height={380} rx={14} fill="#c7cfd6" opacity={0.25 + tube * 0.6} />
                  <rect x={x + 20} y={y + 24} width={60} height={14} rx={4} fill={(r + c) % 3 === 0 ? A.amber : '#3a4652'} />
                  <circle cx={cx} cy={cy} r={92} fill="#8e9aa6" />
                  <circle cx={cx} cy={cy} r={78} fill="#11161c" />
                  {[0, 1, 2].map((k) => (
                    <ellipse key={k} cx={cx + Math.cos(ang + k * 2.1) * 34} cy={cy + Math.sin(ang + k * 2.1) * 34 + 14} rx={34} ry={22} fill={k === 0 ? A.amberDeep : k === 1 ? '#3b5068' : '#6d7a86'} opacity={0.9} />
                  ))}
                  <path d={`M${cx - 50} ${cy - 50} A70 70 0 0 1 ${cx + 30} ${cy - 66}`} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={6} fill="none" />
                </g>
              );
            }),
          )}
          {/* floor */}
          <rect y={1340} width={W} height={H - 1340} fill="#5a636c" opacity={0.6} />
          {[...Array(8)].map((_, i) => (
            <rect key={i} x={i * 160 - (i % 2) * 80} y={1340 + (i % 2) * 80} width={80} height={80} fill="#2a3036" opacity={0.6} />
          ))}
          <g transform="translate(540 1760) scale(1.0)">
            <Walker80 f={0} rim={A.ice} rimStrength={0.6} variant="cap" tone="cold" />
          </g>
          <ellipse cx={540} cy={1764} rx={160} ry={18} fill="#000" opacity={0.4} />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};

/* 8 ─ caged court under a flickering floodlight */
export const Court: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const flood = (f >= 26 && f < 30) || (f >= 52 && f < 55) ? 0.15 : 0.95 + 0.05 * Math.sin(f * 3);
  return (
    <AbsoluteFill style={{background: A.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.0, 1.12])} originX={540} originY={1200} y={ramp(f, [0, dur], [20, -20])}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <pattern id="ct-link" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0 L60 0 M0 0 L0 60" stroke="#6f7a84" strokeWidth={3} />
            </pattern>
          </defs>
          <rect width={W} height={H} fill="#07090c" />
          <rect y={300} width={W} height={1200} fill="url(#ct-link)" opacity={0.25 + flood * 0.35} />
          {/* floodlight bank */}
          <line x1={940} y1={140} x2={940} y2={1500} stroke="#0b0d10" strokeWidth={18} />
          {[0, 1, 2].map((r) =>
            [0, 1].map((c) => <rect key={`${r}${c}`} x={860 + c * 90} y={70 + r * 50} width={70} height={36} fill="#fffaf0" opacity={0.2 + flood * 0.8} />),
          )}
          <circle cx={940} cy={140} r={380} fill="#fff1d6" opacity={0.3 * flood} style={{filter: 'blur(70px)'}} />
          {/* hoop */}
          <line x1={110} y1={1500} x2={110} y2={620} stroke="#0b0d10" strokeWidth={20} />
          <rect x={90} y={560} width={220} height={150} fill="#11151a" stroke="#6f7a84" strokeOpacity={0.4 * flood} strokeWidth={4} />
          <ellipse cx={250} cy={720} rx={50} ry={10} fill="none" stroke={A.amber} strokeWidth={6} />
          {/* court surface */}
          <polygon points="0,1500 1080,1500 1080,1920 0,1920" fill="#1b2128" />
          <path d="M-200 1920 L300 1500 M1280 1920 L800 1500 M0 1640 L1080 1640" stroke={A.amber} strokeOpacity={0.55} strokeWidth={6} />
          <ellipse cx={540} cy={1720} rx={260} ry={60} fill="none" stroke={A.amber} strokeOpacity={0.5} strokeWidth={6} />
          <rect y={1500} width={W} height={420} fill="#fff1d6" opacity={0.06 * flood} />
          {[
            {x: 330, s: 0.72, v: 'cap' as const},
            {x: 560, s: 0.82, v: 'hood' as const},
            {x: 790, s: 0.74, v: 'hood' as const},
          ].map((c, i) => (
            <g key={i}>
              <ellipse cx={c.x - 60} cy={1560 + i * 10} rx={200 * c.s} ry={18} fill="#000" opacity={0.6} transform={`rotate(-12 ${c.x} 1560)`} />
              <g transform={`translate(${c.x} ${1560 + i * 10}) scale(${c.s})`}>
                <Walker80 f={0} rim="#fff1d6" rimStrength={0.2 + flood * 0.7} variant={c.v} tone="cold" />
              </g>
            </g>
          ))}
          <rect width={W} height={H} fill="#000" opacity={(1 - flood) * 0.55} />
        </svg>
      </CameraRig>
      <Rain seed="ct" count={90} speed={26} length={70} angle={-4} width={1.6} opacity={0.3 * flood} frame={f} color="#fff1d6" />
    </AbsoluteFill>
  );
};
