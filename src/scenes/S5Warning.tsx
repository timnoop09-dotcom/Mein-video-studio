import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CameraRig, Layer} from '../components/CameraRig';
import {Skyline, Sky, Fog} from '../components/City';
import {BlockyAvatar} from '../components/BlockyAvatar';
import {Embers, Rain} from '../components/Effects';
import {Searchlights} from './S3Reveal';
import {pop, prog} from '../lib/anim';
import {EV} from '../data/scenes';
import {C} from '../theme';

const S = 5.2;
const FEET = 2620;
const HEAD_C = FEET - 244 * S;

/** 35–42s: "Everybody in this town… except me." Extreme close-up, eyes flare, zoom out, black. */
export const S5Warning: React.FC<{t: number}> = ({t}) => {
  const keys = [
    {t: 35, x: 540, y: HEAD_C + 20, zoom: 1.3, rot: -1.5},
    {t: EV.eyesFlare, x: 540, y: HEAD_C + 40, zoom: 1.16, rot: 0},
    {t: 38, x: 540, y: HEAD_C + 160, zoom: 0.95, rot: 1},
  ];
  const flare = pop(t, EV.eyesFlare, 0.7);
  const hit = Math.max(0, 1 - Math.abs(t - EV.finalHit) * 4);
  const lights = prog(t, 35, 36.4);
  const smirk = t > EV.eyesFlare + 0.2;
  const glow = 0.75 + 0.25 * Math.sin(t * 3) + flare * 0.6;
  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} shake={hit * 22} drift={4}>
        <Layer depth={0.35} blur={2.5}>
          <Sky red={0.5 + lights * 0.5} />
          <Searchlights t={t} baseY={1500} intensity={lights * 0.6} count={5} />
          <Skyline seed="end" baseY={1500} minH={300} maxH={900} fill={C.dark1} windowOpacity={0.9} t={t} redWash={0.1} off={prog(t, 35.3, 37.4)} />
          <Fog t={t} y={1350} opacity={0.4} tint={C.accentDark} />
        </Layer>
        <Layer depth={1}>
          <ellipse cx={540} cy={HEAD_C} rx={700} ry={700} fill="url(#redGlow)" opacity={0.25 + flare * 0.25} />
          <BlockyAvatar x={540} y={FEET} s={S} outfit="king" eyeGlow={Math.min(1.6, glow)} expr={smirk ? 'smirk' : 'neutral'} rim={C.accent} rimSide={1} headTilt={Math.sin(t * 0.6) * 1.2} shadow={false} />
          {/* rain beading on the helm */}
          {[0, 1, 2, 3, 4].map((i) => {
            const ph = (t * 0.7 + i * 0.21) % 1;
            return <ellipse key={i} cx={540 - 150 + i * 75} cy={HEAD_C - 230 + ph * 200} rx={5} ry={9} fill={C.light} opacity={(1 - ph) * 0.5} />;
          })}
          <Embers t={t} x={540} y={HEAD_C + 400} spread={1000} count={40} rise={900} seed="end" intensity={1 - prog(t, 39.5, 41)} />
        </Layer>
      </CameraRig>
      <Rain t={t} count={70} len={180} thick={5} speed={2200} opacity={0.3} seed="rain10" />
      <AbsoluteFill style={{background: C.accent, mixBlendMode: 'screen', opacity: flare * 0.18 * (1 - prog(t, EV.eyesFlare + 0.3, EV.eyesFlare + 0.9)) + hit * 0.22}} />
    </AbsoluteFill>
  );
};
