import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Glint, IcedChain, flash, ramp} from '../../components/fx';
import {BrickWall, ExtPistol, MaskedFront, PufferCollar, PufferFront} from '../parts';
import {D} from '../scenes';

const W = 1080;
const H = 1920;

/** Fluorescent tube: stutters on, flickers, dies at the end. */
export const tube = (f: number, seed: string, dieAt = 9999) => {
  if (f >= dieAt) return f < dieAt + 4 && random(`${seed}d${f}`) > 0.5 ? 0.6 : 0;
  if (f < 18) return random(`${seed}s${f}`) > 0.55 ? 1 : 0.08;
  if ((f > 44 && f < 56) || (f > 160 && f < 166)) return random(`${seed}f${f}`) > 0.4 ? 1 : 0.15;
  return 0.92 + 0.08 * Math.sin(f * 2.7);
};

export const Stairwell: React.FC = () => {
  const f = useCurrentFrame();
  const light = tube(f, 'sw', 226);
  const push = ramp(f, [0, 252], [1.0, 1.2]);
  const magOut = f < 80 ? 0 : f < 94 ? ramp(f, [80, 94], [0, 1]) : f < 124 ? 1 : ramp(f, [124, 131], [1, 0], (t) => t * t);
  const slap = f >= 131 && f < 140 ? Math.sin(((f - 131) / 9) * Math.PI) * 10 : 0;
  const glint = flash(f, 133, 2, 14) + flash(f, 70, 4, 16) * 0.7;
  const lookY = ramp(f, [170, 186], [1, 0]);

  return (
    <AbsoluteFill style={{background: D.black}}>
      <CameraRig scale={push} originX={540} originY={900} x={Math.sin(f / 37) * 4} y={Math.cos(f / 29) * 3}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <radialGradient id="sw-tube" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor={D.fluo} stopOpacity="0.55" />
              <stop offset="1" stopColor={D.fluo} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sw-dark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0.2" />
              <stop offset="1" stopColor="#000" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          {/* brick wall */}
          <BrickWall x={0} y={0} w={W} h={H} id="sw-brick" />
          <rect width={W} height={H} fill="url(#sw-dark)" />
          {/* graffiti tags, faded */}
          <g opacity={0.12 + light * 0.1} stroke="#b8c4c8" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {[
              [70, 470],
              [760, 600],
              [90, 1150],
            ].map(([gx, gy], t) => (
              <path
                key={t}
                d={
                  `M${gx} ${gy}` +
                  [...Array(14)]
                    .map((_, i) => ` l${12 + random(`gt${t}x${i}`) * 26} ${(random(`gt${t}y${i}`) - 0.5) * 110}`)
                    .join('')
                }
              />
            ))}
            <path d="M780 700 c40 20 120 10 170 -30" />
            <path d="M80 540 c60 -10 140 20 220 -20" />
          </g>
          {/* stair railing climbing diagonally behind him */}
          <g opacity={0.9}>
            <line x1={-40} y1={1500} x2={1120} y2={640} stroke="#2a3033" strokeWidth={14} />
            <line x1={-40} y1={1500} x2={1120} y2={640} stroke={D.fluo} strokeOpacity={0.2 + light * 0.4} strokeWidth={3} transform="translate(0 -6)" />
            {[...Array(12)].map((_, i) => {
              const x = -20 + i * 100;
              const y = 1500 - (x + 40) * (860 / 1160);
              return <line key={i} x1={x} y1={y} x2={x} y2={y + 260} stroke="#1c2124" strokeWidth={8} />;
            })}
          </g>
          {/* fluorescent tube */}
          <circle cx={760} cy={230} r={520} fill="url(#sw-tube)" opacity={light} />
          <rect x={580} y={214} width={360} height={30} rx={6} fill="#1a1e20" />
          <rect x={592} y={222} width={336} height={14} rx={7} fill={light > 0.5 ? '#e8fff8' : '#4a5a56'} />
          <rect x={560} y={200} width={400} height={60} fill={D.fluo} opacity={light * 0.35} style={{filter: 'blur(14px)'}} />
          {/* haze in the light */}
          <ellipse cx={700} cy={700} rx={520} ry={600} fill={D.fluo} opacity={light * 0.06} style={{filter: 'blur(60px)'}} />

          {/* ---------- the man ---------- */}
          <g transform={`translate(0 ${Math.sin(f / 26) * 3})`}>
            <PufferFront id="sw-pf" key1={D.fluo} light={light} />
            <g transform="translate(540 1000) scale(1.12) translate(-540 -1000)">
              <MaskedFront id="sw-m" key1={D.fluo} light={light} lookY={lookY} glint={0.3 + light * 0.7} />
            </g>
            <PufferCollar key1={D.fluo} light={light} />
            {/* heavy silver chains over the collar */}
            <IcedChain p0={[452, 1060]} c={[540, 1250]} p1={[628, 1060]} links={22} r={10} light={0.3 + light * 0.7} sparkleSeed="dc1" frame={f} tint={D.steel} />
            <IcedChain p0={[436, 1066]} c={[540, 1380]} p1={[644, 1066]} links={28} r={12} light={0.3 + light * 0.7} sparkleSeed="dc2" frame={f} tint={D.steel} />
            <g transform="translate(540 1312)">
              <circle r={38} fill="#8a9296" stroke="#1d2124" strokeWidth={4} />
              <circle r={24} fill="#c9d2d6" opacity={0.4 + light * 0.5} />
              <Glint x={-10} y={-12} size={46} intensity={light * (0.4 + 0.6 * Math.sin(f / 8) ** 8)} />
            </g>
          </g>

          {/* gloved hands with the pistol, checking the magazine */}
          <g transform={`translate(${300} ${1300 - slap}) rotate(-12) scale(1.2)`}>
            <ExtPistol magOut={magOut} light={light * 0.8 + glint} rim={D.fluo} />
            {/* right hand around the grip */}
            <path d="M8 64 C30 50 100 56 116 80 C124 110 104 150 84 160 L30 160 C8 150 -4 90 8 64 Z" fill="#0e1012" />
            <path d="M8 64 C30 50 100 56 116 80" stroke={D.fluo} strokeOpacity={0.2 + light * 0.4} strokeWidth={3} fill="none" />
            <path d="M40 90 L104 96 M36 116 L98 120 M34 140 L90 142" stroke="#000" strokeWidth={3} opacity={0.7} />
            {/* left hand under the magazine */}
            <g transform={`translate(${-magOut * 14} ${magOut * 150})`}>
              <path d="M-10 350 C10 330 90 332 104 352 C112 376 92 404 60 408 L10 404 C-10 396 -18 366 -10 350 Z" fill="#101214" />
              <path d="M-10 350 C10 330 90 332 104 352" stroke={D.fluo} strokeOpacity={0.15 + light * 0.35} strokeWidth={3} fill="none" />
            </g>
            <Glint x={250} y={20} size={70} intensity={glint * light} />
          </g>
        </svg>
      </CameraRig>
      {/* cold fluorescent cast */}
      <AbsoluteFill style={{background: D.fluo, mixBlendMode: 'soft-light', opacity: 0.18 * light}} />
      <AbsoluteFill style={{background: '#000', opacity: (1 - light) * 0.55}} />
    </AbsoluteFill>
  );
};
