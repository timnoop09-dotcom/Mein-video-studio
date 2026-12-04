import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Rain, easeOut, ramp} from '../../components/fx';
import {Walker80} from '../../empire/parts';
import {MaskedProfile} from '../../drill/parts';
import {N} from '../../night/scenes';
import {H, Hooded, ShotProps, W} from './a';

/* 5 ─ tube platform, a train screams past behind him */
export const Platform: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const front = 1300 - Math.max(0, f - 6) * 95;
  const passing = front < 1080;
  const flick = passing ? 0.55 + 0.45 * Math.abs(Math.sin(f * 0.9)) : 0.25;
  const shake = passing ? 5 : 1;
  const sx = (random(`px${f}`) - 0.5) * shake;
  const sy = (random(`py${f}`) - 0.5) * shake;
  const windows: React.ReactNode[] = [];
  for (let k = 0; k < 40; k++) {
    const x = front + 140 + k * 420;
    if (x > W + 50) break;
    if (x + 300 < -50) continue;
    windows.push(<rect key={k} x={x} y={780} width={300} height={260} rx={24} fill="#e8f0fa" opacity={0.85} />);
    windows.push(<rect key={`d${k}`} x={x + 330} y={760} width={60} height={600} fill="#06080b" />);
  }
  return (
    <AbsoluteFill style={{background: N.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.0, 1.1])} originX={540} originY={900} x={sx} y={sy}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <filter id="pl-mb" x="-0.2" y="0" width="1.4" height="1">
              <feGaussianBlur stdDeviation="26 0" />
            </filter>
          </defs>
          {/* tunnel wall across the tracks */}
          <rect width={W} height={H} fill="#0c1116" />
          {[...Array(12)].map((_, i) => (
            <path key={i} d={`M0 ${300 + i * 90} L${W} ${300 + i * 90}`} stroke="#151c24" strokeWidth={30} />
          ))}
          <rect x={0} y={560} width={W} height={60} fill={N.redDeep} opacity={0.35} />
          {/* the train */}
          {passing && (
            <g filter="url(#pl-mb)">
              <rect x={front} y={620} width={20000} height={820} rx={60} fill="#1c242e" />
              <rect x={front} y={1180} width={20000} height={40} fill={N.red} opacity={0.6} />
              {windows}
            </g>
          )}
          {!passing && <circle cx={1200} cy={900} r={260} fill={N.ice} opacity={ramp(f, [0, 6], [0.1, 0.5])} style={{filter: 'blur(60px)'}} />}
          {/* platform */}
          <rect y={1440} width={W} height={H - 1440} fill="#151a20" />
          <rect y={1440} width={W} height={26} fill="#d8c9a0" opacity={0.55} />
          <rect y={1466} width={W} height={H - 1466} fill={N.ice} opacity={0.05 * flick} />
          {/* debris pulled along by the draught */}
          {passing &&
            [...Array(8)].map((_, i) => {
              const x = ((random(`db${i}`) * 1400 - f * (30 + random(`dv${i}`) * 30)) % 1400 + 1400) % 1400 - 200;
              return <rect key={i} x={x} y={1460 + random(`dy${i}`) * 300 - Math.sin(f / 3 + i) * 40} width={24} height={14} fill="#8a949e" opacity={0.5} transform={`rotate(${f * 20 + i * 40} ${x} 1500)`} />;
            })}
          {/* him, standing still on the platform */}
          <g transform={`translate(540 1830) scale(0.95)`}>
            <Walker80 f={0} rim={N.ice} rimStrength={0.3 + flick * 0.6} variant="hood" tone="cold" />
          </g>
          <ellipse cx={540} cy={1834} rx={170} ry={18} fill="#000" opacity={0.6} />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};

/* 6 ─ camera on the ground looking up: the crew leans over it, streetlamp in the middle */
export const Overhead: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const rot = ramp(f, [0, dur], [-10, 14]);
  const lean = ramp(f, [0, 40], [1.15, 1.0], easeOut);
  const crew = [-90, 0, 90, 180].map((deg, i) => {
    const t = ((deg + 12 * (i % 2)) * Math.PI) / 180;
    return {x: 540 + Math.cos(t) * 300 * lean, y: 960 + Math.sin(t) * 500 * lean, a: deg + 12 * (i % 2) - 90, i};
  });
  return (
    <AbsoluteFill style={{background: N.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.0, 1.12])} originX={540} originY={960} rotate={rot}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill="#06080c" />
          {/* streetlamp straight above */}
          <circle cx={540} cy={960} r={360} fill={N.steel} opacity={0.25} style={{filter: 'blur(80px)'}} />
          <circle cx={540} cy={960} r={60} fill="#eef6ff" opacity={0.9} style={{filter: 'blur(10px)'}} />
          <rect x={500} y={900} width={80} height={120} rx={20} fill="#eef6ff" />
          <rect x={530} y={-600} width={20} height={1500} fill="#0b0e12" transform="rotate(30 540 960)" />
          {/* rain falling toward the lens: streaks radiating from the lamp */}
          {[...Array(80)].map((_, i) => {
            const ang = random(`ra${i}`) * Math.PI * 2;
            const t = ((f * (0.03 + random(`rv${i}`) * 0.03) + random(`rt${i}`)) % 1);
            const r1 = 80 + t * t * 1300;
            const r2 = r1 + 30 + t * 120;
            return <line key={i} x1={540 + Math.cos(ang) * r1} y1={960 + Math.sin(ang) * r1} x2={540 + Math.cos(ang) * r2} y2={960 + Math.sin(ang) * r2} stroke={N.ice} strokeWidth={1 + t * 4} opacity={0.5 * t} />;
          })}
          {crew.map((c) => (
            <g key={c.i} transform={`translate(${c.x} ${c.y}) rotate(${c.a}) scale(0.58) translate(-540 -640)`}>
              <Hooded id={`oh${c.i}`} f={f + c.i * 7} light={0.75} glint={0.8} chains={c.i % 2 === 0} />
            </g>
          ))}
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};

/* 7 ─ in the car, streetlights sweep across his profile */
export const CarRide: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const bands = [0, 1, 2, 3].map((k) => 1500 - ((f + k * 22) % 88) * 30);
  const near = Math.max(...bands.map((x) => Math.max(0, 1 - Math.abs(x - 500) / 500)));
  return (
    <AbsoluteFill style={{background: N.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.0, 1.08])} originX={520} originY={800} x={Math.sin(f / 3.1) * 1.5} y={Math.sin(f / 2.3) * 1.5}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <rect width={W} height={H} fill="#06080b" />
          {/* windscreen ahead: rain beads + red tail-lights */}
          <rect x={700} y={300} width={500} height={900} fill="#0b1016" />
          <circle cx={930} cy={860} r={44} fill={N.red} opacity={0.5} style={{filter: 'blur(18px)'}} />
          <circle cx={1040} cy={870} r={40} fill={N.red} opacity={0.45} style={{filter: 'blur(18px)'}} />
          {[...Array(30)].map((_, i) => (
            <circle key={i} cx={720 + random(`wd${i}`) * 360} cy={320 + random(`we${i}`) * 860} r={3 + random(`wr${i}`) * 7} fill={N.ice} opacity={0.25} />
          ))}
          <path d="M700 300 L770 1200" stroke="#020304" strokeWidth={70} />
          {/* headrest */}
          <rect x={30} y={480} width={220} height={360} rx={70} fill="#0f1318" />
          <rect x={110} y={840} width={22} height={160} fill="#0f1318" />
          {/* him */}
          <g transform="translate(170 420) scale(1.35)">
            <MaskedProfile id="cr-m" rim={N.sodium} rimStrength={0.2 + near * 0.8} lookBack={0} />
          </g>
          <path d="M120 1960 C100 1560 200 1360 420 1320 C600 1300 760 1380 820 1560 L860 1960 Z" fill="#12161c" />
          <path d="M420 1320 C600 1300 760 1380 820 1560" stroke={N.sodium} strokeOpacity={0.15 + near * 0.5} strokeWidth={5} fill="none" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${160 - i * 8} ${1460 + i * 120} Q500 ${1420 + i * 120} ${830 + i * 8} ${1500 + i * 120}`} stroke="#000" strokeOpacity={0.5} strokeWidth={6} fill="none" />
          ))}
          {/* dashboard glow */}
          <path d="M760 1400 Q940 1340 1100 1360 L1100 1920 L800 1920 Z" fill="#090c10" />
          <rect x={900} y={1420} width={140} height={10} rx={5} fill={N.ice} opacity={0.6} />
          <circle cx={880} cy={1470} r={6} fill={N.red} />
          {/* passing streetlights */}
          {bands.map((x, k) => (
            <polygon key={k} points={`${x},0 ${x + 220},0 ${x + 60},${H} ${x - 160},${H}`} fill={N.sodium} opacity={0.22} style={{mixBlendMode: 'screen', filter: 'blur(40px)'}} />
          ))}
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};

/* 8 ─ in front of a shutter under a red neon tube */
export const Neon: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const neon = f > 40 && f < 48 ? (random(`nf${f}`) > 0.5 ? 1 : 0.1) : 0.92 + 0.08 * Math.sin(f * 2.7);
  const tube = 'M120 250 L240 160 L330 250 L440 150 L540 250 L640 150 L740 250 L840 160 L960 250 M90 300 L990 300';
  const subject = (
    <g transform="translate(560 1640) scale(0.95)">
      <Walker80 f={0} rim={N.red} rimStrength={0.35 + neon * 0.5} variant="cap" tone="cold" />
    </g>
  );
  return (
    <AbsoluteFill style={{background: N.black}}>
      <CameraRig scale={1.14} originX={540} originY={1000} x={ramp(f, [0, dur], [80, -80])}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <rect width={W} height={H} fill="#08090c" />
          {/* fascia + neon */}
          <rect x={0} y={80} width={W} height={260} fill="#0e1014" />
          <path d={tube} stroke={N.red} strokeWidth={30} fill="none" opacity={neon * 0.6} style={{filter: 'blur(16px)'}} />
          <path d={tube} stroke="#ffc4ca" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.3 + neon * 0.7} />
          {/* roller shutter */}
          <rect x={0} y={340} width={W} height={1300} fill="#1a1d22" />
          {[...Array(72)].map((_, i) => (
            <rect key={i} x={0} y={340 + i * 18} width={W} height={4} fill="#0c0e11" />
          ))}
          <rect x={0} y={340} width={W} height={500} fill={N.red} opacity={0.12 * neon} style={{filter: 'blur(30px)'}} />
          <path d="M120 900 l40 -50 l30 70 l40 -90 l20 60 l50 -40" stroke="#8c96a0" strokeOpacity={0.3} strokeWidth={8} fill="none" />
          {/* wet pavement + reflections */}
          <rect y={1640} width={W} height={H - 1640} fill="#0d1014" />
          <ellipse cx={540} cy={1760} rx={460} ry={60} fill={N.red} opacity={0.22 * neon} style={{filter: 'blur(24px)'}} />
          <g transform="translate(0 3280) scale(1 -1)" opacity={0.25} style={{filter: 'blur(4px)'}}>
            {subject}
          </g>
          {subject}
        </svg>
      </CameraRig>
      <Rain seed="ne" count={110} speed={30} length={80} angle={8} width={1.6} opacity={0.28} frame={f} color="#ffd0d4" />
    </AbsoluteFill>
  );
};
