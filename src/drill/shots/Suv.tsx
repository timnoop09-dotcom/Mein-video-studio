import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Glint, flash, ramp} from '../../components/fx';
import {Revolver} from '../../empire/parts';
import {MaskedProfile} from '../parts';
import {D} from '../scenes';

const W = 1080;
const H = 1920;
const FLARE = 100; // headlights in the mirror

export const Suv: React.FC = () => {
  const f = useCurrentFrame();
  const dash = 0.85 + 0.15 * Math.sin(f / 9);
  const lookBack = ramp(f, [44, 60], [0.7, 0]);
  const flare = Math.max(0, Math.sin(Math.PI * ramp(f, [FLARE - 12, FLARE + 30], [0, 1], (t) => t)));
  const rake = ramp(f, [FLARE, FLARE + 30], [-400, 1500], (t) => t);
  const revGlint = flash(f, 152, 4, 20);
  const push = ramp(f, [0, 235], [1.0, 1.08]) + ramp(f, [185, 235], [0, 0.08]);

  // thick smoke: soft blobs drifting up toward the cracked window gap
  const smoke = [...Array(16)].map((_, i) => {
    const t = ((f * (0.004 + random(`sv${i}`) * 0.003) + random(`so${i}`)) % 1);
    const x = 120 + random(`sx${i}`) * 500 + t * 380;
    const y = 1200 - t * 900;
    const r = 90 + random(`sr${i}`) * 140 + t * 80;
    return <circle key={i} cx={x} cy={y} r={r} fill="#aab8bc" opacity={(0.035 + random(`sa${i}`) * 0.05) * Math.sin(t * Math.PI) * (1 + flare * 0.6)} />;
  });

  return (
    <AbsoluteFill style={{background: D.black}}>
      <CameraRig scale={push} originX={600} originY={760}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="sv-glass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#141a1d" />
              <stop offset="1" stopColor="#080a0b" />
            </linearGradient>
            <linearGradient id="sv-dashglow" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor={D.fluoDeep} stopOpacity="0.5" />
              <stop offset="1" stopColor={D.fluoDeep} stopOpacity="0" />
            </linearGradient>
            <radialGradient id="sv-head" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.25" stopColor="#e8f4ff" stopOpacity="0.7" />
              <stop offset="1" stopColor="#e8f4ff" stopOpacity="0" />
            </radialGradient>
            <clipPath id="sv-mirror">
              <rect x={884} y={820} width={170} height={120} rx={30} />
            </clipPath>
          </defs>
          {/* cabin interior */}
          <rect width={W} height={H} fill="#060708" />
          <path d="M0 0 L1080 0 L1080 240 L0 300 Z" fill="#0b0d0e" />
          {/* driver's window (right-hand drive), tinted, cracked open at the top */}
          <path d="M560 330 L1080 280 L1080 1060 L600 1080 Z" fill="url(#sv-glass)" />
          <path d="M560 330 L1080 280 L1080 334 L562 384 Z" fill="#2a3438" />
          {/* outside through the gap: alley wall + a cold streetlight */}
          <path d="M560 330 L1080 280 L1080 334 L562 384 Z" fill={D.street} opacity={0.12} />
          <circle cx={900} cy={300} r={60} fill={D.street} opacity={0.35} style={{filter: 'blur(14px)'}} />
          {/* faint reflections in the tint */}
          <path d="M620 420 L1080 380 L1080 420 L624 470 Z" fill="#9fb0b6" opacity={0.05} />
          <path d="M562 384 L1080 334" stroke="#2a3438" strokeWidth={6} />
          {/* door, pillar */}
          <path d="M600 1080 L1080 1060 L1080 1920 L640 1920 Z" fill="#0a0c0d" />
          <path d="M480 0 L560 0 L600 1080 L560 1090 Z" fill="#050607" />

          {/* side mirror outside the window */}
          <rect x={876} y={812} width={186} height={136} rx={36} fill="#0c0e10" />
          <g clipPath="url(#sv-mirror)">
            <rect x={884} y={820} width={170} height={120} fill="#141a1d" />
            <rect x={884} y={880} width={170} height={60} fill="#0d1113" />
            <circle cx={1000} cy={846} r={14} fill={D.street} opacity={0.5} style={{filter: 'blur(3px)'}} />
            {/* the alley behind — headlights flare in */}
            <circle cx={940} cy={888} r={10 + flare * 50} fill="url(#sv-head)" opacity={flare} />
            <circle cx={975} cy={888} r={10 + flare * 50} fill="url(#sv-head)" opacity={flare} />
          </g>
          <rect x={884} y={820} width={170} height={120} rx={30} fill="none" stroke={D.steel} strokeOpacity={0.25} strokeWidth={2} />

          {/* steering wheel */}
          <ellipse cx={860} cy={1420} rx={250} ry={330} fill="none" stroke="#0b0d0e" strokeWidth={48} />
          <ellipse cx={860} cy={1420} rx={250} ry={330} fill="none" stroke={D.fluo} strokeOpacity={0.15 * dash} strokeWidth={3} transform="translate(-4 -24)" />

          {/* ---------- masked driver ---------- */}
          <path d="M150 1920 C140 1500 170 1230 260 1120 C320 1070 420 1060 520 1080 C620 1110 680 1200 700 1320 L720 1920 Z" fill="#101315" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <path key={i} d={`M${170 + i * 4} ${1220 + i * 90} Q440 ${1190 + i * 90} ${700 + i * 2} ${1240 + i * 90}`} stroke="#000" strokeOpacity={0.6} strokeWidth={6} fill="none" />
          ))}
          <path d="M520 1080 C620 1110 680 1200 700 1320 L720 1920" stroke={D.fluo} strokeOpacity={0.25 * dash} strokeWidth={4} fill="none" />
          <g transform="translate(250 420) scale(0.95)">
            <MaskedProfile id="sv-m" rim={flare > 0.3 ? '#e8f4ff' : D.fluo} rimStrength={0.4 + dash * 0.25 + flare * 0.5} lookBack={lookBack} />
          </g>
          {/* high puffer collar swallowing the mask's neck */}
          <path d="M300 1010 C340 950 470 926 566 944 C650 964 712 1010 730 1090 L706 1170 C600 1120 450 1110 300 1140 Z" fill="#121518" />
          <path d="M566 944 C650 964 712 1010 730 1090" stroke={D.fluo} strokeOpacity={0.3 * dash + flare * 0.4} strokeWidth={4} fill="none" />
          <path d="M330 1040 C420 1000 560 1000 690 1060" stroke="#000" strokeOpacity={0.6} strokeWidth={6} fill="none" />
          {/* dashboard glow lifting the driver out of the dark */}
          <ellipse cx={600} cy={1160} rx={380} ry={320} fill={D.fluoDeep} opacity={0.14 * dash} style={{mixBlendMode: 'screen', filter: 'blur(60px)'}} />
          {/* gloved hand on the wheel */}
          <path d="M640 1200 C660 1170 720 1168 736 1196 C744 1220 726 1248 700 1250 L650 1246 C632 1236 630 1214 640 1200 Z" fill="#0e1012" />
          <path d="M640 1200 C660 1170 720 1168 736 1196" stroke={D.fluo} strokeOpacity={0.3 * dash} strokeWidth={3} fill="none" />

          {/* dashboard with glowing gauges */}
          <path d="M560 1560 L1080 1500 L1080 1920 L560 1920 Z" fill="#08090a" />
          {[700, 820, 940].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy={1600 - i * 6} r={44} fill="#050606" stroke={D.fluo} strokeOpacity={0.6 * dash} strokeWidth={3} />
              <line x1={x} y1={1600 - i * 6} x2={x + Math.cos(-2.2 + i + Math.sin(f / 40) * 0.05) * 34} y2={1600 - i * 6 + Math.sin(-2.2 + i) * 34} stroke="#e8fff8" strokeWidth={3} />
              <circle cx={x} cy={1600 - i * 6} r={70} fill={D.fluo} opacity={0.08 * dash} style={{filter: 'blur(12px)'}} />
            </g>
          ))}
          <rect x={560} y={1440} width={520} height={160} fill="url(#sv-dashglow)" opacity={dash} />

          {/* centre console with the chrome revolver */}
          <path d="M-20 1600 L600 1580 L640 1920 L-20 1920 Z" fill="#0c0e0f" />
          <path d="M-20 1600 L600 1580" stroke={D.fluo} strokeOpacity={0.2 * dash} strokeWidth={3} />
          <g transform="translate(110 1640) rotate(-6) scale(1.25 0.9)" style={{filter: 'saturate(0.25)'}}>
            <Revolver id="sv-rv" light={0.4 + dash * 0.2 + revGlint + flare * 0.5} />
          </g>
          <ellipse cx={270} cy={1810} rx={170} ry={12} fill="#000" opacity={0.6} />
          <Glint x={200} y={1660} size={64} intensity={revGlint} />

          <g style={{filter: 'blur(36px)'}}>{smoke}</g>
          {/* smoke slipping out of the window gap */}
          <g style={{filter: 'blur(12px)'}}>
            {[...Array(5)].map((_, i) => {
              const t = ((f * 0.012 + i / 5) % 1);
              return <ellipse key={i} cx={640 + t * 420} cy={350 - t * 60} rx={40 + t * 90} ry={18 + t * 20} fill="#c9d4d8" opacity={0.12 * Math.sin(t * Math.PI)} />;
            })}
          </g>
        </svg>
      </CameraRig>
      {/* headlight light raking through the cabin */}
      {flare > 0.05 && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
          <polygon points={`${rake + 300},0 ${rake + 520},0 ${rake + 200},${H} ${rake - 40},${H}`} fill="#e8f4ff" opacity={0.18 * flare} style={{filter: 'blur(40px)'}} />
        </svg>
      )}
      <AbsoluteFill style={{background: D.fluoDeep, mixBlendMode: 'soft-light', opacity: 0.15 * dash}} />
    </AbsoluteFill>
  );
};
