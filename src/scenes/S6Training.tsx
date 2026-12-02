import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {CameraRig, Layer} from '../components/CameraRig';
import {Skyline, Sky, Fog} from '../components/City';
import {BlockyAvatar} from '../components/BlockyAvatar';
import {Rain} from '../components/Effects';
import {clamp01} from '../lib/anim';
import {EV} from '../data/scenes';
import {C} from '../theme';

const ROOF = 1450;
const KX = 440;
const KS = 1.7;
const PIVOT = {x: 850, y: 640};

/** 0..1 arm extension for a punch landing at `p`. */
const punchExt = (t: number, p: number) => {
  const d = t - p;
  if (d < -0.12 || d > 0.3) return 0;
  if (d < 0) return 1 - (-d / 0.12) ** 2; // fast extension
  if (d < 0.05) return 1; // contact
  return 1 - clamp01((d - 0.05) / 0.25); // retract
};

/** 38.85–42s: "I'm training hard." Rooftop, heavy bag, every punch on the beat. */
export const S6Training: React.FC<{t: number}> = ({t}) => {
  const punches: number[] = EV.punches;
  const last = punches[punches.length - 1];
  const ext = Math.max(...punches.map((p) => punchExt(t, p)));
  const swing = punches.reduce((a, p, i) => {
    const d = t - p;
    if (d <= 0) return a;
    const amp = i === punches.length - 1 ? 24 : 9;
    return a + amp * Math.exp(-d * 2.6) * Math.sin(d * 8);
  }, 0);
  const hitShake = punches.reduce((a, p, i) => a + Math.max(0, 1 - Math.abs(t - p - 0.02) * 9) * (i === punches.length - 1 ? 30 : 10), 0);
  const keys = [
    {t: 38.85, x: 640, y: 1150, zoom: 1.0, rot: -2},
    {t: last - 0.08, x: 650, y: 1140, zoom: 1.1, rot: 0},
    {t: last + 0.15, x: 680, y: 1120, zoom: 1.28, rot: 2.5},
    {t: 42, x: 680, y: 1120, zoom: 1.34, rot: 2.5},
  ];
  const bagFlash = Math.max(0, 1 - Math.abs(t - last) * 5);

  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} shake={hitShake} drift={4}>
        <Layer depth={0.45} blur={4}>
          <Sky red={0.45} />
          {/* the sleeping city far below: almost every window dark */}
          <Skyline seed="sleep" baseY={1400} minH={200} maxH={640} fill={C.dark1} windowOpacity={0.5} t={t} off={0.93} />
          <Fog t={t} y={1300} opacity={0.4} tint={C.accentDark} />
        </Layer>
        <Layer depth={1}>
          {/* rooftop */}
          <rect x={-1000} y={ROOF} width={3000} height={1200} fill={C.dark2} />
          <rect x={-1000} y={ROOF} width={3000} height={14} fill={C.dark4} />
          <rect x={-1000} y={ROOF + 14} width={3000} height={4} fill={C.accent} opacity={0.35} filter="url(#glowSoft)" />
          {[[300, ROOF + 120, 220, 22], [820, ROOF + 200, 260, 26], [520, ROOF + 330, 300, 30]].map(([x, y, rx, ry], i) => (
            <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={C.dark4} opacity={0.4} />
          ))}
          <ellipse cx={600} cy={ROOF + 10} rx={380} ry={50} fill="url(#redGlow)" opacity={0.35} />
          {/* bag stand */}
          <rect x={PIVOT.x + 150} y={PIVOT.y - 20} width={22} height={ROOF - PIVOT.y + 20} fill={C.dark3} />
          <rect x={PIVOT.x - 10} y={PIVOT.y - 20} width={182} height={20} fill={C.dark3} />
          <rect x={PIVOT.x + 120} y={ROOF - 16} width={90} height={16} rx={4} fill={C.dark4} />
          {/* heavy bag on a chain */}
          <g transform={`rotate(${-swing} ${PIVOT.x} ${PIVOT.y})`}>
            <line x1={PIVOT.x} y1={PIVOT.y} x2={PIVOT.x} y2={PIVOT.y + 150} stroke={C.light3} strokeWidth={5} strokeDasharray="10 6" />
            <rect x={PIVOT.x - 80} y={PIVOT.y + 150} width={160} height={460} rx={34} fill={C.dark3} />
            <rect x={PIVOT.x - 80} y={PIVOT.y + 150} width={160} height={460} rx={34} fill="url(#gloss)" />
            <rect x={PIVOT.x - 80} y={PIVOT.y + 240} width={160} height={22} fill={C.accent} opacity={0.85} />
            <rect x={PIVOT.x - 80} y={PIVOT.y + 500} width={160} height={22} fill={C.accent} opacity={0.85} />
            <rect x={PIVOT.x - 80} y={PIVOT.y + 150} width={160} height={460} rx={34} fill={C.light} opacity={bagFlash * 0.35} />
          </g>
          {/* the King */}
          <BlockyAvatar
            x={KX}
            y={ROOF}
            s={KS}
            outfit="king"
            eyeGlow={0.9 + bagFlash * 0.6}
            expr="smirk"
            armR={8 + ext * 84}
            armL={34 + Math.sin(t * 6) * 3}
            fistL
            fistR
            lean={ext * 5}
            legL={8}
            legR={-6}
            bob={Math.sin(t * 7) * 3}
            coatWind={Math.sin(t * 2.5) * 0.5}
            rim={C.accent}
            rimSide={1}
          />
          {/* impact rings + water spray on every hit */}
          {punches.map((p, i) => {
            const d = t - p;
            if (d < 0 || d > 0.45) return null;
            const big = i === punches.length - 1 ? 1.8 : 1;
            const cx = PIVOT.x - 78;
            const cy = ROOF - 200 * KS + 10;
            return (
              <g key={i} opacity={1 - d / 0.45}>
                <circle cx={cx} cy={cy} r={(20 + d * 300) * big} fill="none" stroke={big > 1 ? C.accent : C.light} strokeWidth={6} filter="url(#glowSoft)" />
                {Array.from({length: 10}).map((_, k) => {
                  const a = -Math.PI / 2 + (random(`sp${i}${k}`) - 0.5) * Math.PI * 1.4;
                  const r = (40 + d * 520 * random(`sr${i}${k}`)) * big;
                  return <circle key={k} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r + d * d * 600} r={3 + random(`ss${i}${k}`) * 3} fill={C.light} />;
                })}
              </g>
            );
          })}
        </Layer>
      </CameraRig>
      <Rain t={t} count={170} speed={2300} opacity={0.42} splashY={1500} seed="rain11" />
      <AbsoluteFill style={{background: C.accent, mixBlendMode: 'screen', opacity: bagFlash * 0.25}} />
    </AbsoluteFill>
  );
};
