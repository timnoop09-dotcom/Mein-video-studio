import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CameraRig, Layer} from '../components/CameraRig';
import {Rain} from '../components/Effects';
import {noise, prog} from '../lib/anim';
import {EV} from '../data/scenes';
import {C} from '../theme';

/** Big blocky hand, front view: fingers curl from open (c=0) into a fist (c=1). */
const Fist: React.FC<{c: number; red: number}> = ({c, red}) => {
  const fingerLen = 170 * (1 - c);
  const skin = C.light2;
  return (
    <g>
      {/* shirt sleeve and forearm coming down from the top */}
      <rect x={-160} y={-1000} width={320} height={640} rx={20} fill={C.dark5} />
      <rect x={-160} y={-1000} width={320} height={640} rx={20} fill="url(#gloss)" />
      <rect x={-160} y={-380} width={320} height={20} fill={C.dark3} />
      <rect x={-140} y={-362} width={280} height={240} rx={14} fill={skin} />
      <rect x={-140} y={-362} width={280} height={240} rx={14} fill="url(#gloss)" />
      {/* open fingers (shrink as they curl) */}
      {fingerLen > 2 &&
        [0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={-142 + i * 72} y={60} width={64} height={fingerLen + 30} rx={24} fill={skin} />
            <rect x={-142 + i * 72} y={60} width={64} height={fingerLen + 30} rx={24} fill="url(#gloss)" />
          </g>
        ))}
      {/* palm / back of the hand */}
      <rect x={-155} y={-150} width={310} height={240} rx={40} fill={skin} />
      <rect x={-155} y={-150} width={310} height={240} rx={40} fill="url(#gloss)" />
      {/* curled knuckles */}
      <g opacity={c}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={-150 + i * 75} y={20 + (1 - c) * 40} width={72} height={100} rx={26} fill="#CEC6B7" />
            <rect x={-150 + i * 75} y={20 + (1 - c) * 40} width={72} height={100} rx={26} fill="url(#gloss)" />
            <path d={`M ${-136 + i * 75} ${74 + (1 - c) * 40} h 44`} stroke="#00000040" strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}
        {/* thumb folded across */}
        <rect x={-170} y={-40} width={200} height={70} rx={30} fill="#D5CDBE" transform={`rotate(${-12 + (1 - c) * -40} -170 -5)`} />
        <rect x={-170} y={-40} width={200} height={70} rx={30} fill="url(#gloss)" transform={`rotate(${-12 + (1 - c) * -40} -170 -5)`} />
      </g>
      {/* creeping red rim light on the right edge */}
      <rect x={146} y={-1000} width={14} height={1110} rx={7} fill={C.accent} opacity={red} filter="url(#glowRed)" />
      <rect x={-150} y={118} width={300} height={8} rx={4} fill={C.accent} opacity={red * 0.7 * c} filter="url(#glowSoft)" />
    </g>
  );
};

/** 12–13.4s: "They forget…" – the fist clenches and trembles. */
export const S2Fist: React.FC<{t: number}> = ({t}) => {
  const keys = [
    {t: 12, x: 540, y: 980, zoom: 1.0, rot: -4},
    {t: 13.4, x: 540, y: 960, zoom: 1.16, rot: 3},
  ];
  const c = prog(t, EV.fistClench - 0.15, EV.fistClench + 0.35);
  const tremble = c * 5;
  const red = prog(t, 12.4, 13.3);
  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} drift={4}>
        <Layer depth={0.6} blur={14}>
          <rect x={-600} y={-600} width={2400} height={3200} fill={C.dark1} />
          {[...Array(14)].map((_, i) => (
            <circle key={i} cx={(i * 197) % 1200} cy={500 + ((i * 331) % 1100)} r={40 + (i % 4) * 30} fill={i % 3 === 0 ? C.accent : i % 3 === 1 ? C.dark5 : C.light} opacity={0.25} />
          ))}
          <ellipse cx={900} cy={1500} rx={600} ry={500} fill="url(#redGlow)" opacity={red * 0.8} />
        </Layer>
        <Layer depth={1}>
          <g transform={`translate(${540 + noise(t * 30, 'fx') * tremble} ${1160 + noise(t * 30, 'fy') * tremble}) rotate(-3) scale(1.25)`}>
            <Fist c={c} red={red} />
          </g>
        </Layer>
      </CameraRig>
      <Rain t={t} count={60} len={160} thick={4} opacity={0.3} seed="rain3" />
    </AbsoluteFill>
  );
};
