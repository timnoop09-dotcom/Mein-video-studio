import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Rain, easeInOut, ramp} from '../../components/fx';
import {Walker80} from '../../empire/parts';
import {H, Hooded, ShotProps, W} from '../../redhour/shots/a';
import {A} from '../scenes';

/* 1 ─ a lighter sparks; the flame lights the mask from below */
export const Lighter: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const spark = f >= 14 && f < 18 ? 1 : 0;
  const lit = f >= 17 ? 0.85 + 0.12 * Math.sin(f * 1.7) + (random(`lf${f}`) - 0.5) * 0.1 : 0;
  const s = ramp(f, [0, dur], [1.9, 2.25]);
  const fx = 560;
  const fy = 1500;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="lt-under" cx={fx / W} cy={fy / H} r="0.7">
            <stop offset="0" stopColor={A.amber} stopOpacity="0.85" />
            <stop offset="0.5" stopColor={A.amberDeep} stopOpacity="0.25" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g opacity={0.08 + lit * 0.92 + spark * 0.4} transform={`translate(540 900) scale(${s}) translate(-540 -760)`}>
          <Hooded id="lt" f={f} light={0.2 + lit * 0.6} rimRed={lit} rimColor={A.amber} rimKey={A.amberSoft} chains={false} glint={lit} />
        </g>
        <rect width={W} height={H} fill="url(#lt-under)" opacity={lit * 0.6 + spark * 0.5} style={{mixBlendMode: 'screen'}} />
        <rect width={W} height={700} fill="#000" opacity={0.35} />
        {/* gloved hand + lighter */}
        <path d={`M${fx - 120} 1920 C${fx - 130} 1700 ${fx - 90} 1610 ${fx - 20} 1600 L${fx + 80} 1610 C${fx + 130} 1640 ${fx + 140} 1760 ${fx + 120} 1920 Z`} fill="#07080a" />
        <rect x={fx - 34} y={fy + 30} width={68} height={110} rx={10} fill="#1a1d22" />
        <rect x={fx - 34} y={fy + 30} width={68} height={110} rx={10} fill={A.amber} opacity={0.2 * lit} />
        {spark > 0 &&
          [...Array(14)].map((_, i) => (
            <circle key={i} cx={fx + (random(`sp${i}`) - 0.5) * 160} cy={fy + 10 - random(`sq${i}`) * 140} r={3 + random(`sr${i}`) * 4} fill={A.amberSoft} />
          ))}
        {lit > 0 && (
          <g transform={`translate(${fx} ${fy + 30}) scale(${1 + Math.sin(f * 2.3) * 0.08} ${1 + Math.sin(f * 1.3) * 0.12})`}>
            <path d="M0 -150 C30 -90 40 -40 0 0 C-40 -40 -30 -90 0 -150 Z" fill={A.amber} opacity={0.9} style={{filter: 'blur(3px)'}} />
            <path d="M0 -100 C14 -60 18 -26 0 -4 C-18 -26 -14 -60 0 -100 Z" fill="#fff6e0" />
            <circle cx={0} cy={-60} r={120} fill={A.amber} opacity={0.35} style={{filter: 'blur(30px)'}} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

/* 2 ─ tracking past a chain-link fence, the crew walks behind it */
export const Fence: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const scroll = f * 20;
  const crew = [
    {x: 260, sc: 0.62, ph: 0, v: 'hood' as const},
    {x: 520, sc: 0.7, ph: 1.6, v: 'cap' as const},
    {x: 790, sc: 0.64, ph: 3.0, v: 'hood' as const},
  ];
  return (
    <AbsoluteFill style={{background: A.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.05, 1.12])} originX={540} originY={1100}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <pattern id="fc-link" width="70" height="70" patternUnits="userSpaceOnUse" patternTransform={`translate(${-scroll} 0) rotate(45)`}>
              <path d="M0 0 L70 0 M0 0 L0 70" stroke="#8d97a1" strokeWidth={4} />
            </pattern>
          </defs>
          <rect width={W} height={H} fill="#07090d" />
          {/* sodium streetlight behind */}
          <circle cx={830} cy={520} r={420} fill={A.amber} opacity={0.22} style={{filter: 'blur(70px)'}} />
          <circle cx={830} cy={520} r={20} fill={A.amberSoft} />
          <line x1={830} y1={530} x2={830} y2={1560} stroke="#06070a" strokeWidth={14} />
          {[...Array(6)].map((_, i) => (
            <rect key={i} x={-60 + i * 200} y={1040 - random(`fb${i}`) * 400} width={170} height={600} fill="#0c1016" />
          ))}
          <rect y={1560} width={W} height={H - 1560} fill="#0e1217" />
          <ellipse cx={600} cy={1600} rx={500} ry={60} fill={A.amber} opacity={0.15} style={{filter: 'blur(20px)'}} />
          {crew.map((c, i) => (
            <g key={i} transform={`translate(${c.x + f * 1.4} 1580) scale(${c.sc})`}>
              <Walker80 f={f * 1.1} phase={c.ph} rim={A.amber} rimStrength={0.75} variant={c.v} tone="cold" />
            </g>
          ))}
          {/* the fence, close to the lens, slightly soft */}
          <g style={{filter: 'blur(1.5px)'}}>
            <rect width={W} height={H} fill="url(#fc-link)" opacity={0.55} />
            {[0, 1, 2].map((k) => {
              const x = ((k * 620 - scroll * 1.0) % 1860 + 1860) % 1860 - 300;
              return <rect key={k} x={x} y={0} width={46} height={H} fill="#0a0c0f" />;
            })}
            <rect x={0} y={140} width={W} height={20} fill="#2a3038" />
          </g>
        </svg>
      </CameraRig>
      <Rain seed="fc" count={80} speed={28} length={80} angle={6} width={1.5} opacity={0.22} frame={f} color={A.amberSoft} />
    </AbsoluteFill>
  );
};

/* 3 ─ tower facade: one amber window with his silhouette, push in */
export const Window: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const z = ramp(f, [0, dur], [1, 2.9], easeInOut);
  const TX = 505;
  const TY = 1000;
  return (
    <AbsoluteFill style={{background: A.black}}>
      <CameraRig scale={z} originX={TX + 60} originY={TY + 50}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <clipPath id="wn-clip">
              <rect x={TX} y={TY} width={120} height={100} />
            </clipPath>
          </defs>
          <rect width={W} height={H} fill="#0d1117" />
          {[...Array(17)].map((_, r) =>
            [...Array(8)].map((__, c) => {
              const x = 25 + c * 130;
              const y = 60 + r * 110;
              const target = x === TX && y === TY;
              if (target) return null;
              const k = `${r}-${c}`;
              const on = random(`wf${k}`) < 0.28 && !(k === '7-2' && f > 30) && !(k === '10-5' && f > 48);
              return <rect key={k} x={x} y={y} width={120} height={100} fill={on ? (random(`wc${k}`) < 0.3 ? A.amber : '#3b4a5c') : '#07090c'} opacity={on ? 0.55 : 1} />;
            }),
          )}
          {[...Array(18)].map((_, r) => (
            <rect key={r} x={0} y={160 + r * 110} width={W} height={10} fill="#05070a" />
          ))}
          {/* the lit window */}
          <rect x={TX} y={TY} width={120} height={100} fill={A.amber} />
          <rect x={TX - 40} y={TY - 40} width={200} height={180} fill={A.amber} opacity={0.3} style={{filter: 'blur(20px)'}} />
          <g clipPath="url(#wn-clip)">
            <rect x={TX} y={TY} width={22} height={100} fill={A.amberDeep} opacity={0.8} />
            <rect x={TX + 98} y={TY} width={22} height={100} fill={A.amberDeep} opacity={0.8} />
            <g transform={`translate(${TX + 64} ${TY + 160}) scale(0.15)`}>
              <Walker80 f={0} rim={A.amberSoft} rimStrength={0.3} variant="hood" tone="cold" />
            </g>
          </g>
        </svg>
      </CameraRig>
      <Rain seed="wn" count={100} speed={30} length={80} angle={8} width={1.5} opacity={0.25} frame={f} color={A.ice} />
    </AbsoluteFill>
  );
};

/* 4 ─ petrol-station forecourt under the canopy */
export const Forecourt: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const buzz = f > 44 && f < 50 ? (random(`fb${f}`) > 0.5 ? 1 : 0.4) : 1;
  return (
    <AbsoluteFill style={{background: A.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.0, 1.16])} originX={560} originY={1200} x={ramp(f, [0, dur], [-30, 30])}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          {/* night beyond, with rain */}
          <rect width={W} height={H} fill="#06080b" />
          {[...Array(8)].map((_, i) => (
            <circle key={i} cx={random(`fo${i}`) * W} cy={900 + random(`fp${i}`) * 300} r={30 + random(`fq${i}`) * 40} fill={random(`fr${i}`) < 0.3 ? A.amber : A.steel} opacity={0.15} style={{filter: 'blur(14px)'}} />
          ))}
          {[...Array(70)].map((_, i) => {
            const x = random(`rx${i}`) * W;
            const y = ((random(`ry${i}`) * 900 + f * 26) % 900) + 520;
            return <line key={i} x1={x} y1={y} x2={x + 6} y2={y + 60} stroke={A.ice} strokeWidth={1.5} opacity={0.25} />;
          })}
          {/* ground */}
          <rect y={1460} width={W} height={H - 1460} fill="#1a1f25" />
          {[200, 540, 880].map((x) => (
            <ellipse key={x} cx={x} cy={1640} rx={140} ry={30} fill="#ffffff" opacity={0.08 * buzz} style={{filter: 'blur(8px)'}} />
          ))}
          {/* canopy */}
          <polygon points="-200,0 1280,0 1280,420 -200,520" fill="#15191e" />
          <polygon points="-200,520 1280,420 1280,460 -200,560" fill="#2a3038" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect key={`${r}${c}`} x={40 + c * 270 - r * 20} y={90 + r * 120 - c * 8} width={180 - r * 10} height={36} fill="#f4f8ff" opacity={buzz} />
            )),
          )}
          <rect x={-200} y={0} width={1480} height={560} fill="#ffffff" opacity={0.04 * buzz} />
          {/* pumps */}
          {[150, 930].map((x) => (
            <g key={x}>
              <rect x={x - 70} y={1060} width={140} height={420} rx={10} fill="#202630" />
              <rect x={x - 50} y={1100} width={100} height={70} fill={A.amber} opacity={0.75} />
              <rect x={x - 70} y={1060} width={140} height={420} fill="none" stroke={A.ice} strokeOpacity={0.2 * buzz} strokeWidth={3} />
              <path d={`M${x + 70} 1240 q50 30 40 120`} stroke="#0b0d10" strokeWidth={14} fill="none" />
            </g>
          ))}
          {/* amber totem sign (no lettering) */}
          <rect x={1010} y={560} width={70} height={520} fill={A.amber} opacity={0.85} />
          <rect x={950} y={520} width={200} height={600} fill={A.amber} opacity={0.2} style={{filter: 'blur(30px)'}} />
          <g transform="translate(560 1560) scale(0.85)">
            <Walker80 f={0} rim={A.ice} rimStrength={0.7 * buzz} variant="hood" tone="cold" />
          </g>
          <ellipse cx={560} cy={1564} rx={130} ry={16} fill="#000" opacity={0.6} />
          {/* reflection on the wet concrete */}
          <g transform="translate(0 3128) scale(1 -1)" opacity={0.18}>
            <g transform="translate(560 1560) scale(0.85)">
              <Walker80 f={0} rim={A.ice} rimStrength={0.4} variant="hood" tone="cold" />
            </g>
          </g>
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
