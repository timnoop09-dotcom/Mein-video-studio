import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CameraRig, Layer} from '../components/CameraRig';
import {Skyline, Sky, WetStreet} from '../components/City';
import {BlockyAvatar} from '../components/BlockyAvatar';
import {Embers, Lightning, Rain, Smoke} from '../components/Effects';
import {easeOut, prog} from '../lib/anim';
import {EV} from '../data/scenes';
import {C} from '../theme';

const FEET = 1330;
const S = 1.5;
const HEAD_TOP = FEET - 300 * S;

/** 16–21s: DROP. Lightning strike, smoke, 360° orbit while the outfit burns into the King. */
export const S3Strike: React.FC<{t: number}> = ({t}) => {
  const L = EV.lightning;
  const local = t - L;
  // orbit angle: fast spin that decelerates into slow motion (1.5 turns)
  const spin = prog(t, L + 0.25, 21.0, easeOut) * Math.PI * 3;
  const facingFront = Math.cos(spin) >= 0;
  const turn = Math.cos(spin);
  const transform = prog(t, 17.2, 20.6);
  const boundary = FEET - transform * (FEET - HEAD_TOP + 120); // burns from feet up
  const keys = [
    {t: L, x: 540, y: 1080, zoom: 1.35, rot: -6},
    {t: L + 0.5, x: 540, y: 1060, zoom: 1.1, rot: 4},
    {t: 19, x: 540, y: 1050, zoom: 1.0, rot: -3},
    {t: 21, x: 540, y: 1040, zoom: 1.08, rot: 0},
  ];
  const shake = Math.max(0, 1 - local * 1.5) * 34 + (Math.abs(t - 18.0) < 0.2 || Math.abs(t - 19.4) < 0.2 ? 10 : 0);
  const strikes = [
    {at: L, seed: 'main', w: 1.3, life: 0.95},
    {at: 18.0, seed: 'b2', w: 0.7, life: 0.5},
    {at: 19.4, seed: 'b3', w: 0.8, life: 0.5},
  ];
  const bgShift = spin * 380;

  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} shake={shake} drift={4}>
        <Layer depth={0.7} blur={2 + Math.abs(Math.sin(spin)) * 6}>
          <Sky red={0.6 + 0.4 * Math.max(0, 1 - local)} />
          <g transform={`translate(${-(bgShift % 1400)} 0)`}>
            <Skyline seed="orb" baseY={1230} x0={-600} x1={3200} minH={250} maxH={720} fill={C.dark1} windowOpacity={0.35} t={t} redWash={0.5} />
          </g>
          <WetStreet top={1230} t={t} curb={false} reflections={[{x: 540, color: C.accent, w: 220}]} />
        </Layer>
        <Layer depth={1}>
          {/* ground shockwave */}
          {local < 1.2 && (
            <ellipse cx={540} cy={FEET} rx={60 + local * 900} ry={12 + local * 160} fill="none" stroke={C.accent} strokeWidth={10 * (1 - local / 1.2)} opacity={1 - local / 1.2} filter="url(#glowRed)" />
          )}
          <ellipse cx={540} cy={FEET} rx={320} ry={60} fill="url(#redGlow)" opacity={0.7} />
          <Smoke t={local} x={540} y={FEET - 120} amount={Math.min(1, local * 3) * (1 - prog(t, 20.2, 21))} />
          {/* outcast (above the burn line) */}
          <clipPath id="clipOutcast">
            <rect x={-500} y={-500} width={2100} height={boundary + 500} />
          </clipPath>
          <clipPath id="clipKing">
            <rect x={-500} y={boundary} width={2100} height={2400} />
          </clipPath>
          <g clipPath="url(#clipOutcast)">
            <BlockyAvatar x={540} y={FEET} s={S} outfit="outcast" facing={facingFront ? 'front' : 'back'} turn={turn} expr="angry" fistL fistR rim={C.accent} rimSide={1} dim={0.25} />
          </g>
          <g clipPath="url(#clipKing)">
            <BlockyAvatar x={540} y={FEET} s={S} outfit="king" facing={facingFront ? 'front' : 'back'} turn={turn} eyeGlow={0.4} rim={C.accent} rimSide={1} coatWind={Math.sin(t * 5) * 0.6} shadow={false} />
          </g>
          {/* burning seam */}
          {transform > 0 && transform < 1 && (
            <g>
              <rect x={540 - 175 * Math.max(0.15, Math.abs(turn))} y={boundary - 5} width={350 * Math.max(0.15, Math.abs(turn))} height={10} fill={C.accent} filter="url(#glowRed)" />
              <Embers t={t} x={540} y={boundary} spread={320 * Math.max(0.2, Math.abs(turn))} count={40} rise={180} seed="seam" />
            </g>
          )}
          <Embers t={t} x={540} y={FEET} spread={600} count={60} rise={700} seed="up" intensity={0.9} />
          {strikes.map((s) => {
            const p = (t - s.at) / 0.12;
            const life = t - s.at;
            if (life < 0 || life > s.life) return null;
            return (
              <g key={s.seed} opacity={life < 0.12 ? 1 : Math.max(0, 1 - (life - 0.12) / (s.life - 0.12)) * (Math.floor(life * 30) % 2 ? 0.6 : 1)}>
                <Lightning x={540} yTop={-400} yBottom={HEAD_TOP + 40} p={p} seed={s.seed} width={s.w} />
              </g>
            );
          })}
        </Layer>
      </CameraRig>
      <Rain t={t} count={160} speed={2400} opacity={0.35} splashY={1400} seed="rain5" />
      <AbsoluteFill style={{background: C.accent, mixBlendMode: 'screen', opacity: Math.max(0, 0.35 - local * 0.4)}} />
    </AbsoluteFill>
  );
};
