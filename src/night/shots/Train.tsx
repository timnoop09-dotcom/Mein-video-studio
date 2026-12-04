import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, ramp} from '../../components/fx';
import {MaskedProfile} from '../../drill/parts';
import {N} from '../scenes';

const W = 1080;
const H = 1920;
const TUNNEL_IN = 95;
const TUNNEL_OUT = 160;

export const Train: React.FC = () => {
  const f = useCurrentFrame();
  const inTunnel = f >= TUNNEL_IN && f < TUNNEL_OUT;
  const cabin = inTunnel ? (random(`tf${f}`) > 0.85 ? 0.35 : 0.85) : 0.95 + 0.05 * Math.sin(f * 1.9);
  const lookBack = ramp(f, [52, 64], [0, 0.85]) * (1 - ramp(f, [120, 132], [0, 1]));
  const push = ramp(f, [0, 235], [1.0, 1.06]) + ramp(f, [195, 235], [0, 0.08]);
  // train motion: small vertical judder + sway
  const jx = Math.sin(f / 9) * 2 + (random(`jx${Math.floor(f / 2)}`) - 0.5) * 2;
  const jy = Math.sin(f / 5.3) * 1.5 + (random(`jy${Math.floor(f / 2)}`) - 0.5) * 2;

  // outside the window
  const outside: React.ReactNode[] = [];
  if (!inTunnel) {
    const flood = f >= TUNNEL_OUT ? ramp(f, [TUNNEL_OUT, TUNNEL_OUT + 15], [2, 1]) : 1;
    for (let i = 0; i < 60; i++) {
      const y = 520 + random(`oy${i}`) * 460;
      const len = 40 + random(`ol${i}`) * 260;
      const sp = 30 + random(`os${i}`) * 50;
      const x = W + 300 - ((f * sp + random(`ox${i}`) * 2400) % 2400);
      const c = random(`oc${i}`) < 0.2 ? N.sodium : random(`oc2${i}`) < 0.08 ? N.red : N.ice;
      outside.push(<line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke={c} strokeWidth={2 + random(`ow${i}`) * 4} strokeLinecap="round" opacity={(0.3 + random(`oo${i}`) * 0.5) * Math.min(1.5, flood)} />);
    }
  } else {
    // tunnel lamps flashing past
    const k = (f - TUNNEL_IN) % 9;
    const x = W + 200 - k * 180;
    outside.push(<rect key="tl" x={x} y={560} width={60} height={380} fill={N.ice} opacity={0.5} style={{filter: 'blur(12px)'}} />);
  }

  return (
    <AbsoluteFill style={{background: N.black}}>
      <CameraRig scale={push} originX={520} originY={800} x={jx} y={jy} rotate={Math.sin(f / 17) * 0.3}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="tr-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c8d4de" />
              <stop offset="1" stopColor="#7a8894" />
            </linearGradient>
            <pattern id="tr-moq" width="24" height="24" patternUnits="userSpaceOnUse">
              <rect width="24" height="24" fill="#1d2a3c" />
              <path d="M0 12 L12 0 L24 12 L12 24 Z" fill="#26364c" />
              <circle cx="12" cy="12" r="3" fill={N.redDeep} opacity="0.6" />
            </pattern>
          </defs>
          {/* carriage wall */}
          <rect width={W} height={H} fill="url(#tr-wall)" opacity={cabin} />
          <rect width={W} height={H} fill="#0a0e14" opacity={1 - cabin * 0.75} />
          {/* ceiling + strip light */}
          <rect width={W} height={300} fill="#dde6ee" opacity={cabin * 0.9} />
          <rect x={0} y={250} width={W} height={34} fill="#ffffff" opacity={cabin} />
          <rect x={0} y={240} width={W} height={60} fill="#ffffff" opacity={cabin * 0.4} style={{filter: 'blur(14px)'}} />
          {/* window band */}
          <rect x={-20} y={480} width={W + 40} height={540} rx={30} fill="#05070b" />
          {outside}
          {/* faint reflection of the lit carriage in the glass */}
          <rect x={-20} y={480} width={W + 40} height={540} rx={30} fill="#c8d4de" opacity={0.06 * cabin} />
          <rect x={-20} y={480} width={W + 40} height={540} rx={30} fill="none" stroke="#5a6672" strokeWidth={14} />
          {/* seat backs + seats */}
          <rect x={-20} y={1040} width={W + 40} height={300} rx={20} fill="url(#tr-moq)" />
          <rect x={-20} y={1040} width={W + 40} height={300} rx={20} fill="#000" opacity={0.6 - cabin * 0.4} />
          <rect x={-20} y={1330} width={W + 40} height={110} rx={20} fill="url(#tr-moq)" />
          <rect x={-20} y={1330} width={W + 40} height={110} fill="#000" opacity={0.7 - cabin * 0.4} />
          {/* floor */}
          <rect y={1440} width={W} height={H - 1440} fill="#262c33" />
          <rect y={1440} width={W} height={H - 1440} fill="#000" opacity={0.6 - cabin * 0.3} />
          {/* grab poles */}
          {[120, 960].map((x) => (
            <g key={x}>
              <rect x={x - 14} y={0} width={28} height={H} fill="#b8c2cc" opacity={0.3 + cabin * 0.6} />
              <rect x={x - 8} y={0} width={6} height={H} fill="#ffffff" opacity={0.6 * cabin} />
            </g>
          ))}

          {/* ---------- the man, seated, profile ---------- */}
          {/* far leg (shin + trainer) */}
          <path d="M700 1450 L716 1790" stroke="#07090c" strokeWidth={80} strokeLinecap="round" />
          {/* thigh running forward from the hip to the knee */}
          <path d="M330 1380 L740 1420" stroke="#11151a" strokeWidth={140} strokeLinecap="round" />
          <path d="M330 1316 L740 1356" stroke={N.ice} strokeOpacity={0.25 * cabin} strokeWidth={4} />
          {/* near shin + trainer */}
          <path d="M760 1440 L780 1790" stroke="#0e1116" strokeWidth={92} strokeLinecap="round" />
          <path d="M800 1450 L816 1780" stroke={N.ice} strokeOpacity={0.2 * cabin} strokeWidth={4} />
          <path d="M724 1780 Q720 1846 860 1852 Q900 1846 890 1806 L790 1770 Z" fill="#dfe6ec" opacity={0.8} />
          <path d="M724 1830 L890 1836" stroke="#7a8590" strokeWidth={8} />
          {/* puffer torso, seated, ends at the hips */}
          <path d="M200 1440 C180 1300 190 1150 250 1080 C300 1040 400 1030 500 1050 C570 1078 600 1150 600 1240 L560 1440 Z" fill="#161b21" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${200} ${1130 + i * 66} Q400 ${1104 + i * 66} ${602 - i * 8} ${1150 + i * 66}`} stroke="#000" strokeOpacity={0.55} strokeWidth={6} fill="none" />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={`h${i}`} d={`M${230} ${1112 + i * 66} Q400 ${1088 + i * 66} ${580 - i * 8} ${1132 + i * 66}`} stroke={N.steel} strokeOpacity={0.18 * cabin} strokeWidth={10} fill="none" />
          ))}
          <path d="M500 1050 C570 1078 600 1150 600 1240 L560 1440" stroke={N.ice} strokeOpacity={0.4 * cabin} strokeWidth={4} fill="none" />
          <g transform="translate(220 470) scale(0.9)">
            <MaskedProfile id="tr-m" rim={N.ice} rimStrength={0.3 + cabin * 0.4} lookBack={lookBack} />
          </g>
          {/* high collar */}
          <path d="M280 1000 C320 950 440 930 530 948 C610 966 660 1006 674 1076 L652 1150 C560 1104 420 1096 280 1124 Z" fill="#161a20" />
          <path d="M530 948 C610 966 660 1006 674 1076" stroke={N.ice} strokeOpacity={0.35 * cabin} strokeWidth={3} fill="none" />
          {/* arm + gloved hand on the knee */}
          <path d="M470 1110 C520 1180 540 1250 560 1300 C600 1330 660 1340 700 1340" stroke="#1a2027" strokeWidth={92} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M520 1100 C570 1170 590 1240 606 1280" stroke={N.ice} strokeOpacity={0.3 * cabin} strokeWidth={4} fill="none" />
          <path d="M690 1300 C724 1286 776 1296 784 1330 C790 1360 766 1380 740 1380 L700 1378 C680 1366 676 1320 690 1300 Z" fill="#0b0d10" />
          {/* chain glinting over the collar */}
          <path d="M520 1000 Q600 1110 560 1180" stroke={N.ice} strokeWidth={8} strokeDasharray="10 6" fill="none" opacity={0.6 + cabin * 0.3} />
        </svg>
      </CameraRig>
      {/* tunnel darkness */}
      <AbsoluteFill style={{background: '#000', opacity: inTunnel ? 0.35 : 0}} />
    </AbsoluteFill>
  );
};
