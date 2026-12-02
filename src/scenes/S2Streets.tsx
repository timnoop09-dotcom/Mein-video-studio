import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {CameraRig, Layer} from '../components/CameraRig';
import {BlockyAvatar} from '../components/BlockyAvatar';
import {Embers, Lightning, Rain} from '../components/Effects';
import {prog} from '../lib/anim';
import {C} from '../theme';

const BASE = 1320;

/** Blueprint buildings drawing themselves: the streets he built. */
const Blueprint: React.FC<{t: number; p: number; red: number}> = ({t, p, red}) => {
  const bs = React.useMemo(
    () =>
      Array.from({length: 11}).map((_, i) => ({
        x: -260 + i * 150 + random(`bp${i}`) * 30,
        w: 110 + random(`bw${i}`) * 50,
        h: 260 + random(`bh${i}`) * 520,
      })),
    [],
  );
  return (
    <g fill="none" strokeLinecap="round">
      {/* grid */}
      {Array.from({length: 26}).map((_, i) => (
        <line key={`v${i}`} x1={-400 + i * 80} y1={300} x2={-400 + i * 80} y2={2100} stroke={C.light} strokeWidth={1} opacity={0.06} />
      ))}
      {Array.from({length: 24}).map((_, i) => (
        <line key={`h${i}`} x1={-500} y1={300 + i * 80} x2={1600} y2={300 + i * 80} stroke={C.light} strokeWidth={1} opacity={0.06} />
      ))}
      {bs.map((b, i) => {
        const local = Math.max(0, Math.min(1, p * 1.6 - i * 0.06));
        const per = 2 * (b.w + b.h);
        const col = red > (i % 5) / 5 ? C.accent : C.light;
        return (
          <g key={i}>
            <rect
              x={b.x}
              y={BASE - b.h}
              width={b.w}
              height={b.h}
              stroke={col}
              strokeWidth={3}
              strokeDasharray={per}
              strokeDashoffset={per * (1 - local)}
              opacity={0.85}
              filter="url(#glowSoft)"
            />
            {local > 0.6 &&
              Array.from({length: Math.floor(b.h / 60)}).map((_, r) => (
                <line key={r} x1={b.x + 14} y1={BASE - b.h + 40 + r * 60} x2={b.x + 14 + (b.w - 28) * (local - 0.6) * 2.5} y2={BASE - b.h + 40 + r * 60} stroke={col} strokeWidth={2} opacity={0.4} />
              ))}
          </g>
        );
      })}
      {/* street perspective lines */}
      <path d={`M -400 ${BASE} H 1500`} stroke={C.light} strokeWidth={3} opacity={0.6 * p} />
      {[-600, -200, 200, 540, 880, 1280, 1680].map((x, i) => (
        <line key={i} x1={540} y1={BASE} x2={x} y2={2100} stroke={C.light} strokeWidth={2} opacity={0.18 * p} strokeDasharray="20 18" strokeDashoffset={-t * 60} />
      ))}
    </g>
  );
};

/** 13.4–16s: "…who built these streets." Pull back, then the vacuum before the drop. */
export const S2Streets: React.FC<{t: number}> = ({t}) => {
  const keys = [
    {t: 13.4, x: 540, y: 1150, zoom: 1.7},
    {t: 15.3, x: 540, y: 1060, zoom: 1.0},
    {t: 16, x: 540, y: 1120, zoom: 1.12},
  ];
  const p = prog(t, 13.4, 14.9);
  const red = prog(t, 14.4, 15.5);
  const vacuum = prog(t, 15.45, 15.95);
  const flick = t > 15.15 && t < 15.3 ? 1 : 0;
  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} shake={vacuum * 6} drift={3}>
        <Layer depth={0.85}>
          <rect x={-800} y={-800} width={2700} height={3600} fill={C.dark} />
          <ellipse cx={540} cy={BASE} rx={900} ry={500} fill="url(#redGlow)" opacity={red * 0.35} />
          <Blueprint t={t} p={p} red={red} />
          {flick > 0 && <Lightning x={820} yTop={-200} yBottom={700} p={1} seed="pre" width={0.5} />}
        </Layer>
        <Layer depth={1}>
          <ellipse cx={540} cy={BASE + 10} rx={180} ry={30} fill="url(#redGlow)" opacity={0.3 + red * 0.6} />
          <BlockyAvatar x={540} y={BASE} s={0.9} outfit="outcast" facing="back" rim={C.accent} rimSide={1} />
          <Embers t={t} x={540} y={BASE} spread={240} count={20} intensity={red} seed="pre" rise={200} />
        </Layer>
      </CameraRig>
      <Rain t={t} count={110} opacity={0.3 * (1 - vacuum)} seed="rain4" />
      <AbsoluteFill style={{background: '#000', opacity: vacuum * 0.75}} />
    </AbsoluteFill>
  );
};
