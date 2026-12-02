import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CameraRig, Layer} from '../components/CameraRig';
import {Skyline, Sky, WetStreet, Fog} from '../components/City';
import {BlockyAvatar} from '../components/BlockyAvatar';
import {Embers, Lightning, Rain} from '../components/Effects';
import {pop, prog} from '../lib/anim';
import {EV, LINES} from '../data/scenes';
import {C} from '../theme';

const FEET = 1460;
const S = 1.85;

/** Red searchlight beams sweeping the sky. */
export const Searchlights: React.FC<{t: number; baseY: number; intensity: number; count?: number}> = ({t, baseY, intensity, count = 4}) => (
  <g opacity={intensity}>
    {Array.from({length: count}).map((_, i) => {
      const x = 100 + i * (880 / (count - 1));
      const a = Math.sin(t * 0.7 + i * 1.7) * 24 + (i - (count - 1) / 2) * 10;
      return (
        <g key={i} transform={`translate(${x} ${baseY}) rotate(${a})`}>
          <path d="M -14 0 L -180 -1700 L 180 -1700 L 14 0 Z" fill={C.accent} opacity={0.16} filter="url(#blur8)" />
          <path d="M -5 0 L -60 -1700 L 60 -1700 L 5 0 Z" fill={C.accent} opacity={0.22} />
        </g>
      );
    })}
  </g>
);

/** 21–26s: "You just woke him up." – slow-motion low-angle reveal. */
export const S3Reveal: React.FC<{t: number}> = ({t}) => {
  const woke = LINES.find((l) => l.id === 'l5')!.phrases[1].t0; // the word "woke"
  const R = EV.revealEnd;
  const helmY = FEET - 250 * S;
  const keys = [
    {t: 21, x: 540, y: 1180, zoom: 1.0, rot: -3},
    {t: woke - 0.05, x: 540, y: 1150, zoom: 1.14, rot: -1},
    {t: woke + 0.35, x: 540, y: helmY + 60, zoom: 2.15, rot: 0},
    {t: R - 0.1, x: 540, y: helmY + 70, zoom: 2.3, rot: 1.5},
    {t: R + 0.25, x: 540, y: 1150, zoom: 1.02, rot: -2},
    {t: 26, x: 540, y: 1140, zoom: 1.08, rot: -2.5},
  ];
  const ignite = pop(t, woke, 0.6);
  const wave = t - R;
  const shake = (wave > 0 ? Math.max(0, 1 - wave * 2) * 24 : 0) + (Math.abs(t - woke) < 0.2 ? 8 : 0);
  const red = prog(t, 21, 24.6);
  const crackle = Math.floor(t * 8) % 5 === 0 && t < woke;
  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} shake={shake} drift={5}>
        <Layer depth={0.6} blur={3}>
          <Sky red={0.5 + red * 0.5} />
          <Searchlights t={t} baseY={1380} intensity={0.5 + red * 0.5} />
          <Skyline seed="rev" baseY={1380} minH={300} maxH={900} fill={C.dark1} windowOpacity={0.35} t={t} redWash={red * 0.8} />
          <Fog t={t} y={1240} opacity={0.35} tint={C.accentDark} />
        </Layer>
        <Layer depth={0.9}>
          <WetStreet top={1380} t={t} curb={false} reflections={[{x: 540, color: C.accent, w: 260}, {x: 200, color: C.accent, w: 60}, {x: 880, color: C.accent, w: 60}]} />
        </Layer>
        <Layer depth={1}>
          <ellipse cx={540} cy={FEET - 260} rx={420} ry={560} fill="url(#redGlow)" opacity={0.35 + ignite * 0.3} />
          {wave > 0 && wave < 1 && (
            <circle cx={540} cy={helmY} r={60 + wave * 1100} fill="none" stroke={C.accent} strokeWidth={18 * (1 - wave)} opacity={1 - wave} filter="url(#glowRed)" />
          )}
          <BlockyAvatar
            x={540}
            y={FEET}
            s={S}
            outfit="king"
            eyeGlow={ignite}
            rim={C.accent}
            rimSide={1}
            coatWind={Math.sin(t * 2.2) * 0.9}
            armL={8 + Math.sin(t * 1.1) * 2}
            armR={8}
            fistL
            fistR
            headTilt={Math.sin(t * 0.8) * 1.5}
            bob={Math.sin(t * 1.4) * 2}
          />
          {crackle && <Lightning x={600} yTop={FEET - 420} yBottom={FEET - 120} p={1} seed={`c${Math.floor(t * 8)}`} width={0.25} />}
          <Embers t={t} x={540} y={FEET} spread={700} count={70} rise={900} seed="rev" />
        </Layer>
      </CameraRig>
      <Rain t={t} count={130} speed={900} len={50} opacity={0.35} splashY={1450} seed="rain6" />
    </AbsoluteFill>
  );
};
