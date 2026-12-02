import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {CameraRig, Layer} from '../components/CameraRig';
import {Skyline, Sky, WetStreet, Fog, NeonSign} from '../components/City';
import {BlockyAvatar} from '../components/BlockyAvatar';
import {Rain, Sparkles} from '../components/Effects';
import {SUV} from '../components/SUV';
import {AnimatedCounter, CalloutLabel} from '../components/Text';
import {walkCycle} from '../lib/poses';
import {clamp01, easeOut, prog} from '../lib/anim';
import {EV} from '../data/scenes';
import {C} from '../theme';

const VP = {x: 540, y: 1120};

/** One-point perspective street for the over-the-shoulder shot. */
const PerspectiveStreet: React.FC<{t: number; travel: number}> = ({t, travel}) => {
  const facades = Array.from({length: 7}).map((_, i) => i);
  return (
    <g>
      <Sky red={0.3} />
      <Skyline seed="ots" baseY={VP.y} minH={200} maxH={600} fill={C.dark1} windowOpacity={0.3} t={t} redWash={0.3} />
      <Fog t={t} y={VP.y - 120} opacity={0.4} />
      {/* road */}
      <path d={`M ${VP.x - 30} ${VP.y} L ${VP.x + 30} ${VP.y} L 1900 2300 L -820 2300 Z`} fill={C.dark2} />
      <path d={`M ${VP.x - 30} ${VP.y} L ${VP.x + 30} ${VP.y} L 1900 2300 L -820 2300 Z`} fill="url(#streetGrad)" opacity={0.6} />
      {/* sidewalks */}
      <path d={`M ${VP.x - 30} ${VP.y} L -820 2300 L -1400 2300 L ${VP.x - 60} ${VP.y} Z`} fill={C.dark3} />
      <path d={`M ${VP.x + 30} ${VP.y} L 1900 2300 L 2500 2300 L ${VP.x + 60} ${VP.y} Z`} fill={C.dark3} />
      {/* centre dashes scrolling toward camera */}
      {Array.from({length: 12}).map((_, i) => {
        const z = ((i + travel) % 12) / 12; // 0 far .. 1 near
        const k = z * z * z;
        const y = VP.y + k * 1200;
        const h = 6 + k * 160;
        const w = 2 + k * 26;
        return <rect key={i} x={VP.x - w / 2} y={y} width={w} height={h} fill={C.light} opacity={0.35 * clamp01(z * 3)} />;
      })}
      {/* wet reflections of the neon down the road */}
      <path d={`M ${VP.x - 8} ${VP.y} L ${VP.x + 8} ${VP.y} L ${VP.x + 140} 2300 L ${VP.x - 140} 2300 Z`} fill={C.accent} opacity={0.12} filter="url(#blur20)" />
      {/* building facades left & right */}
      {facades.map((i) => {
        const z0 = ((i + travel * 0.5) % 7) / 7;
        const z1 = Math.min(1, z0 + 1 / 7);
        const f = (z: number) => z * z * 1.8;
        const side = (dir: number) => {
          const xNear = (z: number) => VP.x + dir * (60 + f(z) * 1400);
          const yTop = (z: number) => VP.y - 80 - f(z) * 1900;
          const yBot = (z: number) => VP.y + f(z) * 700;
          return (
            <g key={dir}>
              <path
                d={`M ${xNear(z0)} ${yTop(z0)} L ${xNear(z1)} ${yTop(z1)} L ${xNear(z1)} ${yBot(z1)} L ${xNear(z0)} ${yBot(z0)} Z`}
                fill={i % 2 ? C.dark1 : C.dark2}
                stroke={C.dark}
                strokeWidth={2}
              />
              {random(`neon${i}${dir}`) > 0.45 && (
                <path
                  d={`M ${xNear(z0 + 0.5 / 7)} ${yTop(z0 + 0.5 / 7) + (yBot(z0) - yTop(z0)) * 0.3} V ${yTop(z0 + 0.5 / 7) + (yBot(z0) - yTop(z0)) * 0.62}`}
                  stroke={random(`nc${i}${dir}`) > 0.4 ? C.accent : C.dark5}
                  strokeWidth={3 + f(z0) * 18}
                  strokeLinecap="round"
                  filter="url(#glowRed)"
                  opacity={0.85}
                />
              )}
            </g>
          );
        };
        return (
          <g key={i}>
            {side(-1)}
            {side(1)}
          </g>
        );
      })}
    </g>
  );
};

/** 26–28.6s: "Now." Over-the-shoulder walk toward the three. */
export const S4OTS: React.FC<{t: number}> = ({t}) => {
  const keys = [
    {t: 26, x: 540, y: 1150, zoom: 1.0},
    {t: 28.6, x: 560, y: 1140, zoom: 1.18},
  ];
  const w = walkCycle(t, 0.9, 14);
  const travel = (t - 26) * 1.1;
  const richS = 0.42 + (t - 26) * 0.03;
  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} drift={7}>
        <Layer depth={0.9}>
          <PerspectiveStreet t={t} travel={travel} />
          {[-80, 0, 80].map((dx, i) => (
            <g key={i}>
              <BlockyAvatar x={VP.x + 40 + dx * richS * 2.4} y={VP.y + 120} s={richS} outfit="rich" expr="laugh" turn={1} rim={C.light} />
              <Sparkles t={t + i} x={VP.x + 40 + dx * richS * 2.4} y={VP.y + 120 - 120} spread={70} count={6} seed={`o${i}`} />
            </g>
          ))}
        </Layer>
        <Layer depth={1.15} blur={1.5}>
          <BlockyAvatar x={300} y={2240} s={3.1} outfit="king" facing="back" {...w} bob={w.bob * 2} coatWind={Math.sin(t * 2) * 0.6} rim={C.accent} rimSide={1} shadow={false} />
        </Layer>
      </CameraRig>
      <Rain t={t} count={150} opacity={0.4} seed="rain7" />
    </AbsoluteFill>
  );
};

/** 28.6–31.4s: "Every shadow…" SUVs pull in, headlights throw his shadow forward. */
export const S4Convoy: React.FC<{t: number}> = ({t}) => {
  const A = EV.suvArrive;
  const HZ = 1280;
  const keys = [
    {t: 28.6, x: 380, y: 1130, zoom: 0.8},
    {t: 31.4, x: 460, y: 1150, zoom: 0.88},
  ];
  const arrive = prog(t, 28.6, A + 0.6, easeOut);
  const arrive2 = prog(t, 28.75, A + 0.9, easeOut);
  const bounce = t > A + 0.5 ? Math.sin((t - A - 0.5) * 14) * 6 * Math.exp(-(t - A - 0.5) * 4) : 0;
  const lights = prog(t, A + 0.3, A + 0.7);
  const w = walkCycle(t, 0.9, 16);
  const kingX = 430 + (t - 28.6) * 70;
  const kingY = HZ + 180;
  const shadowLen = 600 + lights * 1200;
  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} drift={5}>
        <Layer depth={0.75} blur={2}>
          <Sky red={0.35} />
          <Skyline seed="cv" baseY={HZ} minH={260} maxH={760} fill={C.dark1} windowOpacity={0.35} t={t} redWash={0.25} />
          <NeonSign x={700} y={HZ - 380} w={220} h={64} color={C.accent} t={t} seed="cvs" label="NO EXIT" />
          <Fog t={t} y={HZ - 160} opacity={0.35} />
        </Layer>
        <Layer depth={1}>
          <WetStreet top={HZ} t={t} reflections={[{x: 810, color: C.accent, w: 120}]} />
          {/* his shadow stretching down the street */}
          <path d={`M ${kingX - 40} ${kingY} L ${kingX + shadowLen} ${kingY - 50} L ${kingX + shadowLen} ${kingY + 70} L ${kingX + 40} ${kingY + 6} Z`} fill="#000" opacity={0.55 * lights + 0.15} filter="url(#blur8)" />
          {/* the three at the end of the street */}
          {[0, 1, 2].map((i) => (
            <BlockyAvatar key={i} x={930 + i * 95} y={HZ + 110 - i * 8} s={0.7} outfit="rich" expr={lights > 0.5 ? 'shock' : 'laugh'} turn={-1} rim={C.light} dim={lights * 0.3} />
          ))}
          <SUV x={-1300 + arrive2 * 1260} y={HZ + 60} s={0.74} t={t} wheelSpin={arrive2 * 900} lights={lights} bounce={bounce * 0.8} />
          <BlockyAvatar x={kingX} y={kingY} s={1.2} outfit="king" turn={1} {...w} coatWind={-0.6 + Math.sin(t * 2) * 0.3} eyeGlow={0.8} rim={C.accent} rimSide={-1} />
          <SUV x={-1500 + arrive * 1230} y={HZ + 260} s={0.95} t={t} wheelSpin={arrive * 1100} lights={lights} bounce={bounce} />
        </Layer>
      </CameraRig>
      <Rain t={t} count={150} opacity={0.4} splashY={1300} seed="rain8" />
    </AbsoluteFill>
  );
};

/** 31.4–35s: "…belongs to me." The three freeze and back away; their glow dies. */
export const S4Fear: React.FC<{t: number}> = ({t}) => {
  const keys = [
    {t: 31.4, x: 540, y: 1180, zoom: 1.0, rot: 1.5},
    {t: 33.2, x: 540, y: 1160, zoom: 1.12, rot: -1},
    {t: 35, x: 540, y: 1150, zoom: 1.28, rot: 0},
  ];
  const back = prog(t, EV.richRetreat + 0.6, EV.richRetreat + 1.6, easeOut);
  const die = prog(t, 32.4, 33.8);
  const shadow = prog(t, 31.4, 34.6);
  const HZ = 1350;
  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} drift={5}>
        <Layer depth={0.75} blur={3}>
          <Sky red={0.4} />
          <Skyline seed="fear" baseY={HZ} minH={260} maxH={720} fill={C.dark1} windowOpacity={0.3 * (1 - die * 0.5)} t={t} redWash={die * 0.6} />
          <Fog t={t} y={HZ - 100} opacity={0.35} />
        </Layer>
        <Layer depth={1}>
          <WetStreet top={HZ} t={t} />
          {/* headlight wash */}
          <ellipse cx={540} cy={1250} rx={700} ry={600} fill="url(#whiteGlow)" opacity={0.25} />
          {[
            {x: 300, s: 1.15, d: 0},
            {x: 540, s: 1.3, d: 0.15},
            {x: 780, s: 1.15, d: 0.3},
          ].map((r, i) => {
            const b = prog(t, EV.richRetreat + 0.5 + r.d, EV.richRetreat + 1.5 + r.d, easeOut);
            const tremble = Math.sin(t * 50 + i) * 2 * (1 - die * 0.3);
            return (
              <g key={i}>
                <ellipse cx={r.x} cy={1560 - 200 * r.s} rx={150 * r.s} ry={250 * r.s} fill="url(#whiteGlow)" opacity={0.3 * (1 - die)} />
                <BlockyAvatar
                  x={r.x + tremble}
                  y={1560 - b * 60}
                  s={r.s * (1 - b * 0.08)}
                  outfit="rich"
                  expr="shock"
                  lean={-b * 6 * (i === 1 ? 1 : i === 0 ? 1.4 : 0.6)}
                  armL={20 + b * 30}
                  armR={20 + b * 30}
                  rim={C.light}
                  dim={die * 0.45}
                  legL={b * 10}
                />
                <Sparkles t={t + i} x={r.x} y={1560 - 260 * r.s} spread={200} count={8} seed={`f${i}`} intensity={1 - die} />
              </g>
            );
          })}
          {/* the King's shadow swallowing them */}
          <path
            d={`M 140 2200 L ${540 - 220 - shadow * 120} ${1900 - shadow * 900} Q 540 ${1700 - shadow * 1000} ${540 + 220 + shadow * 120} ${1900 - shadow * 900} L 940 2200 Z`}
            fill="#000"
            opacity={0.62}
            filter="url(#blur20)"
          />
        </Layer>
        <Layer depth={1.3} blur={7}>
          <BlockyAvatar x={540} y={2500} s={2.6} outfit="king" facing="back" rim={C.accent} shadow={false} dim={0.4} />
        </Layer>
      </CameraRig>
      <Rain t={t} count={140} opacity={0.4} seed="rain9" />
      <CalloutLabel t={t} start={32.3} end={34.9} x={560} y={600} tx={760} ty={980} label="STREETS CONTROLLED" accent width={440}>
        <AnimatedCounter t={t} start={32.5} dur={1.6} to={100} suffix="%" />
      </CalloutLabel>
      {back < 0 && null}
    </AbsoluteFill>
  );
};
