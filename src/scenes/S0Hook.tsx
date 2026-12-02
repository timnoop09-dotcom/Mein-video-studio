import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CameraRig, Layer} from '../components/CameraRig';
import {Skyline, Sky, Fog} from '../components/City';
import {BlockyAvatar} from '../components/BlockyAvatar';
import {Rain} from '../components/Effects';
import {Training} from './S6Training';
import {pop, prog} from '../lib/anim';
import {HOOK} from '../data/scenes';
import {C} from '../theme';

/** Hook 0–3.0s: "Everybody in this town is sleeping…" – the windows switch off behind him. */
export const HookCity: React.FC<{t: number}> = ({t}) => {
  const ROOF = 1520;
  const keys = [
    {t: 0, x: 540, y: 1080, zoom: 1.0, rot: -1},
    {t: 3, x: 540, y: 1130, zoom: 1.18, rot: 1},
  ];
  const off = prog(t, 0.35, 2.8);
  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} drift={4}>
        <Layer depth={0.55} blur={1.5}>
          <Sky red={0.3} />
          <Skyline seed="hookfar" baseY={1420} minH={500} maxH={1000} fill={C.dark1} windowOpacity={0.55} t={t} off={off} />
          <Skyline seed="hookmid" baseY={1440} minH={260} maxH={620} fill={C.dark2} windowOpacity={0.9} t={t} off={off} />
          <Fog t={t} y={1320} opacity={0.35} />
        </Layer>
        <Layer depth={1}>
          <rect x={-1000} y={ROOF} width={3000} height={1200} fill={C.dark2} />
          <rect x={-1000} y={ROOF} width={3000} height={14} fill={C.dark4} />
          <rect x={-1000} y={ROOF + 14} width={3000} height={4} fill={C.accent} opacity={0.35} filter="url(#glowSoft)" />
          <ellipse cx={540} cy={ROOF + 6} rx={260} ry={40} fill="url(#redGlow)" opacity={0.5} />
          <BlockyAvatar x={540} y={ROOF + 4} s={1.35} outfit="king" facing="back" rim={C.accent} rimSide={1} coatWind={Math.sin(t * 2) * 0.6} bob={Math.sin(t * 1.5) * 2} />
        </Layer>
      </CameraRig>
      <Rain t={t} count={160} opacity={0.42} splashY={1560} seed="hookrain" />
    </AbsoluteFill>
  );
};

/** Hook 3.0–4.1s: "…except me." – helm close-up, eyes flare, smirk. */
export const HookEyes: React.FC<{t: number}> = ({t}) => {
  const S = 5.2;
  const FEET = 2620;
  const HEAD_C = FEET - 244 * S;
  const keys = [
    {t: 3.0, x: 540, y: HEAD_C + 30, zoom: 1.2, rot: -1.5},
    {t: 4.1, x: 540, y: HEAD_C + 20, zoom: 1.34, rot: 1},
  ];
  const flare = pop(t, HOOK.eyesFlare, 0.6);
  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} shake={Math.max(0, 1 - (t - 3.0) * 6) * 14} drift={3}>
        <Layer depth={0.35} blur={2.5}>
          <Sky red={0.7} />
          <Skyline seed="hookend" baseY={1500} minH={300} maxH={900} fill={C.dark1} windowOpacity={0.9} t={t} off={0.95} />
          <Fog t={t} y={1350} opacity={0.4} tint={C.accentDark} />
        </Layer>
        <Layer depth={1}>
          <ellipse cx={540} cy={HEAD_C} rx={700} ry={700} fill="url(#redGlow)" opacity={0.3 + flare * 0.3} />
          <BlockyAvatar x={540} y={FEET} s={S} outfit="king" eyeGlow={Math.min(1.6, 0.8 + flare * 0.8)} expr={t > HOOK.eyesFlare + 0.35 ? 'smirk' : 'neutral'} rim={C.accent} rimSide={1} shadow={false} />
        </Layer>
      </CameraRig>
      <Rain t={t} count={70} len={180} thick={5} speed={2200} opacity={0.3} seed="hookrain2" />
      <AbsoluteFill style={{background: C.accent, mixBlendMode: 'screen', opacity: flare * 0.2 * (1 - prog(t, 3.3, 3.9))}} />
    </AbsoluteFill>
  );
};

/** Hook 4.1–6.4s: "I'm training hard." – heavy bag on the beat, then flash into the flashback. */
export const HookTrain: React.FC<{t: number}> = ({t}) => {
  const out = prog(t, HOOK.whoosh, HOOK.duration);
  return (
    <AbsoluteFill>
      <Training t={t} from={4.1} punches={HOOK.punches} />
      <AbsoluteFill style={{background: C.dark, opacity: out}} />
    </AbsoluteFill>
  );
};
