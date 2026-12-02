import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CameraRig, Layer} from '../components/CameraRig';
import {CityStreet} from '../components/City';
import {BlockyAvatar} from '../components/BlockyAvatar';
import {Rain, Sparkles} from '../components/Effects';
import {AnimatedCounter, CalloutLabel} from '../components/Text';
import {walkCycle} from '../lib/poses';
import {clamp01, kf, pop, prog} from '../lib/anim';
import {EV} from '../data/scenes';
import {C, FONT} from '../theme';

const HORIZON = 1400;
const OY = 1600;

const Laugh: React.FC<{x: number; y: number; t: number; start: number}> = ({x, y, t, start}) => {
  const p = pop(t, start, 0.45);
  if (p <= 0) return null;
  const fade = 1 - prog(t, start + 1.2, start + 1.6);
  return (
    <g transform={`translate(${x} ${y - (t - start) * 30}) scale(${p})`} opacity={fade}>
      <rect x={-62} y={-30} width={124} height={56} rx={28} fill={C.light} />
      <path d="M -10 24 L 0 44 L 12 24 Z" fill={C.light} />
      <text x={0} y={2} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.dark}>
        HA HA
      </text>
    </g>
  );
};

/** 8–12s: "They laugh when you're at the bottom." – the shoulder bump. */
export const S2Disrespect: React.FC<{t: number}> = ({t}) => {
  const bump = EV.bump;
  const keys = [
    {t: 8, x: 470, y: 1230, zoom: 0.95, rot: 2.5},
    {t: bump - 0.05, x: 560, y: 1210, zoom: 1.05, rot: 1},
    {t: bump + 0.25, x: 640, y: 1230, zoom: 1.32, rot: -2.5},
    {t: 12, x: 700, y: 1250, zoom: 1.5, rot: -1},
  ];
  const shake = Math.max(0, 1 - Math.abs(t - bump - 0.05) * 3) * 26;

  // the three walk in from the left, laughing, and pass him
  const leadX = -280 + (t - 8) * 470;
  const w = walkCycle(t, 1.7, 22);
  const laughShake = Math.sin(t * 40) * 2.5;

  // outcast gets shoved: displacement + lean with a spring, then fists clench
  const hit = pop(t, bump, 0.9);
  const shove = clamp01((t - bump) / 0.18);
  const ox = 720 + shove * 90 - (hit - shove) * 10;
  const olean = (t > bump ? 16 * Math.exp(-(t - bump) * 2.2) * Math.cos((t - bump) * 6) : 0) + shove * 4;
  const clench = t > EV.bump + 0.9;

  return (
    <AbsoluteFill style={{background: C.dark}}>
      <CameraRig t={t} keys={keys} shake={shake} drift={6}>
        <Layer depth={0.8} blur={2}>
          <CityStreet t={t + 8} horizon={HORIZON} />
        </Layer>
        <Layer depth={1}>
          {/* the three, glowing with wealth */}
          {[
            {dx: -330, dy: -40, s: 1.3},
            {dx: -170, dy: -20, s: 1.38},
            {dx: 0, dy: 40, s: 1.6},
          ].map((r, i) => {
            if (i === 2) return null; // the lead is drawn in front of the outcast
            const x = leadX + r.dx;
            const y = OY + r.dy;
            return (
              <g key={i}>
                <ellipse cx={x} cy={y - 200 * r.s} rx={170 * r.s} ry={260 * r.s} fill="url(#whiteGlow)" opacity={0.28} />
                <BlockyAvatar
                  x={x}
                  y={y}
                  s={r.s}
                  outfit="rich"
                  expr="laugh"
                  turn={1}
                  {...w}
                  bob={w.bob + laughShake}
                  lean={i === 2 && Math.abs(t - bump) < 0.25 ? -8 : 0}
                  rim={C.light}
                  rimSide={1}
                />
                <Sparkles t={t + i} x={x} y={y - 230 * r.s} spread={220 * r.s} count={10} seed={`r${i}`} />
                <Laugh x={x + 70 * r.s} y={y - 380 * r.s} t={t} start={8.35 + i * 0.35} />
                <Laugh x={x - 60 * r.s} y={y - 400 * r.s} t={t} start={bump + 0.35 + i * 0.3} />
              </g>
            );
          })}
          <BlockyAvatar
            x={ox}
            y={OY}
            s={1.45}
            outfit="outcast"
            expr={t < bump ? 'sad' : t < bump + 0.6 ? 'shock' : 'angry'}
            faceY={t < bump ? 6 : 0}
            lean={olean}
            armL={t > bump && t < bump + 0.8 ? 30 : 6}
            armR={t > bump && t < bump + 0.8 ? 26 : 6}
            fistL={clench}
            fistR={clench}
            rim={t > bump + 0.9 ? C.accent : C.dark5}
            rimSide={-1}
          />
          {/* the lead, in front */}
          {(() => {
            const r = {dx: 0, dy: 40, s: 1.6};
            const x = leadX + r.dx;
            const y = OY + r.dy;
            return (
              <g>
                <ellipse cx={x} cy={y - 200 * r.s} rx={170 * r.s} ry={260 * r.s} fill="url(#whiteGlow)" opacity={0.28} />
                <BlockyAvatar x={x} y={y} s={r.s} outfit="rich" expr="laugh" turn={1} {...w} bob={w.bob + laughShake} lean={Math.abs(t - bump) < 0.25 ? -8 : 0} rim={C.light} rimSide={1} />
                <Sparkles t={t + 2} x={x} y={y - 230 * r.s} spread={220 * r.s} count={10} seed="r2" />
                <Laugh x={x + 70 * r.s} y={y - 380 * r.s} t={t} start={9.05} />
                <Laugh x={x - 60 * r.s} y={y - 400 * r.s} t={t} start={bump + 0.95} />
              </g>
            );
          })()}
          {/* impact burst */}
          {t > bump && t < bump + 0.4 && (
            <g opacity={1 - (t - bump) / 0.4} transform={`translate(${ox - 70} ${OY - 270})`}>
              {Array.from({length: 10}).map((_, i) => {
                const a = (i / 10) * Math.PI * 2;
                const r0 = 40 + (t - bump) * 300;
                return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * (r0 + 50)} y2={Math.sin(a) * (r0 + 50)} stroke={C.light} strokeWidth={6} strokeLinecap="round" />;
              })}
            </g>
          )}
        </Layer>
      </CameraRig>
      <Rain t={t} count={150} opacity={0.4} splashY={1500} seed="rain2" />
      <CalloutLabel t={t} start={10.35} end={11.3} x={80} y={1440} tx={kf(t, [[10.35, 520], [11.3, 560]])} ty={1020} label="THEIR OUTFIT VALUE" width={440}>
        <AnimatedCounter t={t} start={10.45} dur={0.9} to={1250000} prefix="$" />
      </CalloutLabel>
    </AbsoluteFill>
  );
};
