import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CameraRig, Layer} from '../components/CameraRig';
import {CityStreet} from '../components/City';
import {BlockyAvatar} from '../components/BlockyAvatar';
import {Umbrella} from '../components/Umbrella';
import {Rain} from '../components/Effects';
import {AnimatedCounter, CalloutLabel, TimelineHeader} from '../components/Text';
import {breathe, walkCycle} from '../lib/poses';
import {kf, prog} from '../lib/anim';
import {C} from '../theme';

const HORIZON = 1180;
const AX = 540;
const AY = 1330;
const AS = 0.95;

/** 0–8s: "In this town, they judge you by the clothes on your back." */
export const S1Outcast: React.FC<{t: number}> = ({t}) => {
  const cut1 = 3.0;
  const cut2 = 6.3;
  const keys = [
    {t: 0, x: 540, y: 1040, zoom: 1.0},
    {t: cut1, x: 540, y: 1110, zoom: 1.2},
    {t: cut1 + 0.001, x: 520, y: 1180, zoom: 2.3},
    {t: cut2, x: 560, y: 1170, zoom: 2.6},
    {t: cut2 + 0.001, x: 548, y: 1112, zoom: 4.6},
    {t: 8, x: 540, y: 1104, zoom: 5.1, rot: -1.5},
  ];
  const zoom = kf(t, keys.map((k) => [k.t, k.zoom] as [number, number]));
  const br = breathe(t);
  // passers-by with umbrellas ignore him
  const p1x = -420 + t * 260; // crosses during the wide shot
  const p2x = 1340 - t * 105;
  const p3x = 1700 - (t - 6.3) * 260; // crosses the close-up late
  const w1 = walkCycle(t, 1.5, 20);
  const w2 = walkCycle(t + 0.3, 1.4, 20);
  const w3 = walkCycle(t + 0.7, 1.7, 26);
  // close-up: he notices a cold white glow approaching from the right
  const glance = prog(t, 7.15, 7.7);
  const glow = prog(t, 6.9, 8);

  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} drift={5}>
        <Layer depth={0.82} blur={Math.max(0, (zoom - 1.3) * 1.4)}>
          <CityStreet t={t} horizon={HORIZON} />
        </Layer>
        <Layer depth={0.95} blur={Math.max(0, (zoom - 2) * 0.9)}>
          <BlockyAvatar x={p2x} y={AY - 50} s={0.62} outfit="outcast" facing="front" turn={-1} dim={0.65} {...w2} shadow />
          <Umbrella x={p2x} y={AY - 50} s={0.62} tilt={6} />
        </Layer>
        <Layer depth={1}>
          {/* rim-light pool on the sidewalk */}
          <ellipse cx={AX} cy={AY} rx={260} ry={46} fill="url(#blueGlow)" opacity={0.5} />
          <BlockyAvatar
            x={AX}
            y={AY}
            s={AS}
            outfit="outcast"
            expr="sad"
            headDrop={4}
            headTilt={br.headTilt - glance * 6}
            faceY={7 - glance * 5}
            bob={br.bob}
            armL={3}
            armR={3}
            rim={C.dark5}
            rimSide={-1}
          />
          {/* rain sliding off the blocky shoulders */}
          {[0, 1, 2, 3].map((i) => {
            const ph = (t * 1.3 + i * 0.27) % 1;
            return <circle key={i} cx={AX - 46 + i * 30} cy={AY - 196 * AS + ph * 40} r={2.4} fill={C.light} opacity={(1 - ph) * 0.8} />;
          })}
          <ellipse cx={AX + 400} cy={AY - 200} rx={360} ry={420} fill="url(#whiteGlow)" opacity={glow * 0.45} />
        </Layer>
        <Layer depth={1.25} blur={6}>
          {t < cut1 && (
            <g>
              <BlockyAvatar x={p1x} y={AY + 240} s={1.1} outfit="outcast" turn={1} dim={0.8} {...w1} />
              <Umbrella x={p1x} y={AY + 240} s={1.1} />
            </g>
          )}
          <BlockyAvatar x={p3x} y={AY + 300} s={1.25} outfit="outcast" turn={-1} dim={0.85} {...w3} />
        </Layer>
      </CameraRig>
      <Rain t={t} count={zoom > 3 ? 70 : 150} len={zoom > 3 ? 140 : 70} thick={zoom > 3 ? 4 : 2} opacity={0.4} splashY={1300} />
      <TimelineHeader t={t} start={0.3} end={2.95} place="1 YEAR EARLIER" time="DOWNTOWN" y={600} />
      <CalloutLabel t={t} start={3.65} end={6.25} x={610} y={1470} tx={575} ty={1000} label="OUTFIT VALUE">
        <AnimatedCounter t={t} start={3.7} dur={0.4} from={0} to={0} prefix="$" />
      </CalloutLabel>
    </AbsoluteFill>
  );
};
