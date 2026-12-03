import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {CameraRig} from '../../components/CameraRig';
import {Expression, HoodedFace} from '../../components/Face';
import {Rain} from '../../components/Rain';
import {TimelineHeader} from '../../components/TimelineHeader';
import {Pistol} from '../../components/Weapons';
import {easeIn, easeInOut, easeOut, gentle, tween, wobble} from '../../lib/anim';
import {C} from '../../lib/palette';
import {SHOTS} from '../scenes';

const S = SHOTS.regret;
const B = S.beats;
const E = B.expr;

const BOKEH_COLORS = ['#dfe8f5', '#9ec0ff', '#3d7bff', '#e8283c', '#c9b48a', '#f2f5fa', '#7fa3d8'];

const Bokeh: React.FC<{seed: string; count: number; y0: number; y1: number; shift: number; rMin: number; rMax: number; blur: string; opacity: number}> = ({
  seed,
  count,
  y0,
  y1,
  shift,
  rMin,
  rMax,
  blur,
  opacity,
}) => (
  <g filter={`url(#${blur})`}>
    {Array.from({length: count}).map((_, i) => {
      const x = ((random(`${seed}x${i}`) * 1700 + shift) % 1700 + 1700) % 1700 - 310;
      const y = y0 + random(`${seed}y${i}`) * (y1 - y0);
      const r = rMin + random(`${seed}r${i}`) * (rMax - rMin);
      const col = BOKEH_COLORS[Math.floor(random(`${seed}c${i}`) * BOKEH_COLORS.length)];
      return (
        <g key={i} opacity={opacity * (0.45 + random(`${seed}o${i}`) * 0.55)}>
          <circle cx={x} cy={y} r={r} fill={col} opacity={0.45} />
          <circle cx={x} cy={y} r={r} fill="none" stroke={col} strokeWidth={r * 0.12} opacity={0.6} />
        </g>
      );
    })}
  </g>
);

const exprAt = (lf: number): Expression => {
  const k = [E.cold, E.shock, E.horror, E.regret, E.hold];
  const f = (v: number[]) => interpolate(lf, k, v, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  // a cold, slow blink early on
  const blink = interpolate(lf, [16, 19, 22], [1, 0.1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return {
    browIn: f([-9, 24, 36, 28, 30]),
    browOut: f([-2, 22, 8, -12, -14]),
    eye: f([11, 38, 44, 21, 16]) * blink,
    irisY: f([0, -3, 0, 9, 11]),
    mouthOpen: f([0, 0.28, 0.62, 0.2, 0.14]),
    cornerDown: f([0, 2, 14, 20, 22]),
    tremble: f([0, 0.2, 0.7, 1, 1]),
    tear: f([0, 0, 0, 0.3, 1]),
  };
};

/** Hand with fingers that open. Fingers hang down from the knuckles. */
const Hand: React.FC<{open: number; frame: number}> = ({open, frame}) => {
  const fingers = [-30, -10, 10, 30];
  return (
    <g>
      {/* sleeve from the top right */}
      <path d="M 420 -560 Q 200 -260 40 -40" stroke="#0a0d12" strokeWidth={190} fill="none" strokeLinecap="round" />
      <path d="M 330 -560 Q 130 -280 -40 -80" stroke="#9fb6d4" strokeWidth={4} fill="none" opacity={0.4} />
      {/* palm */}
      <path d="M -54 -70 Q -70 -20 -52 30 L 56 36 Q 70 -10 52 -66 Q 0 -96 -54 -70 Z" fill={C.skinMid} />
      <path d="M -54 -70 Q -70 -20 -52 30" stroke={C.cold} strokeWidth={3} fill="none" opacity={0.5} />
      {fingers.map((x, i) => {
        const a1 = interpolate(open, [0, 1], [8, -24 + i * 14]);
        const a2 = interpolate(open, [0, 1], [96, 10]);
        const jitter = Math.sin(frame * 1.7 + i) * open * 1.2;
        return (
          <g key={i} transform={`translate(${x * 1.5} 26) rotate(${a1 + jitter})`}>
            <rect x={-12} y={0} width={24} height={50} rx={12} fill={C.skinMid} stroke="#151213" strokeWidth={2} />
            <g transform={`translate(0 44) rotate(${a2})`}>
              <rect x={-11} y={0} width={22} height={40} rx={11} fill="#433b38" stroke="#151213" strokeWidth={2} />
              <circle cx={-4} cy={30} r={2.5} fill="#e6eef8" opacity={0.7} />
            </g>
          </g>
        );
      })}
      {/* thumb */}
      <g transform={`translate(-56 -10) rotate(${interpolate(open, [0, 1], [50, 10])})`}>
        <rect x={-12} y={0} width={24} height={62} rx={12} fill={C.skinMid} stroke="#151213" strokeWidth={2} />
      </g>
    </g>
  );
};

export const Shot4Regret: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const faceMix = tween(frame, [B.faceCut - 5, B.faceCut + 4], [0, 1], easeInOut);
  const fade = tween(frame, B.fadeOut as unknown as number[], [0, 1], easeInOut);

  // ---------------- part A: the drop (slow motion) ----------------
  const open = tween(frame, B.handOpen as unknown as number[], [0, 1], easeOut);
  const fall = tween(frame, B.fall as unknown as number[], [0, 1], easeIn);
  const land = B.fall[1];
  const GS = 0.62;
  const hand = [610, 470];
  const startCOM = [hand[0] + 150 * GS, hand[1] + 140 * GS];
  const endCOM = [548, 1428];
  const gx = startCOM[0] + (endCOM[0] - startCOM[0]) * fall;
  const gy = startCOM[1] + (endCOM[1] - startCOM[1]) * fall;
  const settle = frame > land ? Math.exp(-(frame - land) / 6) * Math.sin((frame - land) * 1.1) * 6 : 0;
  const gRot = frame <= land ? 90 + fall * 262 : 352 + settle;
  const flat = tween(frame, [land - 6, land + 2], [1, 0.42], easeOut);
  const tiltA = tween(frame, [10, 70], [0, 1], gentle);
  const splashT = Math.max(0, frame - land) * 0.45;

  // ---------------- part B: the face ----------------
  const lf = frame - B.faceCut;
  const e = exprAt(lf);
  const orbit = tween(lf, [0, S.duration - B.faceCut], [-1, 1], gentle);
  const headTilt = tween(lf, [E.horror, E.regret + 20], [0, 4.5], easeInOut);
  const headDrop = tween(lf, [E.horror, E.regret + 20], [0, 26], easeInOut);
  const faceZoom = tween(lf, [0, S.duration - B.faceCut], [1.0, 1.16], gentle);
  const breath = Math.sin(t * (lf > E.horror ? 4.2 : 2)) * (lf > E.horror ? 5 : 2.5);

  return (
    <AbsoluteFill style={{backgroundColor: C.black}}>
      {/* ===== A: hand opens, gun falls onto the wet concrete ===== */}
      <AbsoluteFill style={{opacity: 1 - faceMix}}>
        <CameraRig scale={1.04 + tiltA * 0.08} y={-tiltA * 270} x={wobble(t, 2) * 4} filter="saturate(0.6)">
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" overflow="visible">
            <defs>
              <filter id="s4-b14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
              <filter id="s4-b5" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
              <linearGradient id="s4-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#04060a" />
                <stop offset="1" stopColor="#17233a" />
              </linearGradient>
              <linearGradient id="s4-conc" x1="0" y1="1180" x2="0" y2="2200" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#3a4352" />
                <stop offset="0.25" stopColor="#1a1f28" />
                <stop offset="1" stopColor="#07090c" />
              </linearGradient>
            </defs>
            <rect x={-200} y={-200} width={1480} height={1400} fill="url(#s4-sky)" />
            <Bokeh seed="a" count={46} y0={700} y1={1180} shift={t * 10} rMin={10} rMax={44} blur="s4-b5" opacity={0.85} />
            {/* the edge */}
            <rect x={-200} y={1170} width={1480} height={1200} fill="url(#s4-conc)" />
            <rect x={-200} y={1166} width={1480} height={6} fill="#b3c3d8" opacity={0.5} />
            {Array.from({length: 160}).map((_, i) => (
              <circle key={i} cx={random(`cx${i}`) * 1080} cy={1180 + random(`cy${i}`) ** 1.6 * 1000} r={1 + random(`cr${i}`) * 2.5} fill={random(`cc${i}`) > 0.5 ? '#0b0d11' : '#4b5566'} opacity={0.6} />
            ))}
            <path d="M 120 1260 L 260 1330 L 300 1420 L 420 1470" stroke="#06070a" strokeWidth={3} fill="none" />
            {/* puddle reflecting the city */}
            <ellipse cx={560} cy={1450} rx={330} ry={70} fill="#1d2a40" opacity={0.85} />
            <g opacity={0.55}>
              <Bokeh seed="pr" count={14} y0={1410} y1={1490} shift={t * 10} rMin={6} rMax={18} blur="s4-b5" opacity={0.8} />
            </g>
            {/* slow raindrops + their impacts */}
            <Rain frame={frame} seed="s4slow" count={70} speed={7} length={22} width={2.4} opacity={0.6} angle={6} color="#dbe6f3" />
            {/* gun shadow / reflection */}
            {frame > land - 12 ? (
              <ellipse cx={endCOM[0]} cy={endCOM[1] + 30} rx={150} ry={24} fill="#000" opacity={0.6 * tween(frame, [land - 12, land], [0, 1])} filter="url(#s4-b14)" />
            ) : null}
            {/* the gun */}
            <g transform={`translate(${gx} ${gy}) scale(1 ${flat}) rotate(${gRot}) scale(${GS}) translate(-40 20)`}>
              <Pistol id="s4gun" rim={0.9} rimColor="#dbe6f4" />
            </g>
            {/* splash crown + ripples */}
            {frame >= land ? (
              <g>
                {[0, 1, 2].map((r) => {
                  const rr = Math.max(0, splashT - r * 6);
                  return <ellipse key={r} cx={endCOM[0]} cy={endCOM[1] + 30} rx={40 + rr * 22} ry={8 + rr * 4.5} fill="none" stroke="#c8d6e8" strokeWidth={2.5} opacity={Math.max(0, 0.8 - rr / 26)} />;
                })}
                {Array.from({length: 26}).map((_, i) => {
                  const a = Math.PI + (i / 25) * Math.PI + (random(`sa${i}`) - 0.5) * 0.2;
                  const v = 6 + random(`sv${i}`) * 9;
                  const x = endCOM[0] + Math.cos(a) * v * splashT * 2.2;
                  const y = endCOM[1] + 24 + Math.sin(a) * v * splashT * 1.4 + 0.5 * 0.9 * splashT * splashT;
                  const show = y < endCOM[1] + 60;
                  return show ? (
                    <g key={i}>
                      <ellipse cx={x} cy={y} rx={4 + random(`sr${i}`) * 4} ry={6 + random(`sr${i}`) * 5} fill="#dfe9f5" opacity={0.85} />
                      <circle cx={x - 1.5} cy={y - 2} r={1.6} fill="#fff" />
                    </g>
                  ) : null;
                })}
              </g>
            ) : null}
            {/* the hand that lets go */}
            <g transform={`translate(${hand[0]} ${hand[1]})`}>
              <Hand open={open} frame={frame} />
            </g>
            <Rain frame={frame} seed="s4slownear" count={24} speed={11} length={46} width={5} opacity={0.4} angle={6} color="#e4ecf6" blur={2} />
          </svg>
        </CameraRig>
      </AbsoluteFill>

      {/* ===== B: the face, camera orbits ===== */}
      {faceMix > 0 ? (
        <AbsoluteFill style={{opacity: faceMix}}>
          <CameraRig scale={faceZoom} rotate={orbit * 1.6} x={wobble(t, 4) * 4} y={wobble(t, 9) * 3} originY={1000} filter="saturate(0.62)">
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" overflow="visible">
              <defs>
                <filter id="s4-b22" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
                <filter id="s4-b10" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
                <linearGradient id="s4-bg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#03050a" />
                  <stop offset="0.6" stopColor="#0f1a2c" />
                  <stop offset="1" stopColor="#1c2a42" />
                </linearGradient>
              </defs>
              <rect x={-300} y={-300} width={1680} height={2520} fill="url(#s4-bg)" />
              {/* blurred city far below, sliding opposite to the orbit */}
              <Bokeh seed="far" count={40} y0={900} y1={2000} shift={-orbit * 300} rMin={30} rMax={80} blur="s4-b22" opacity={0.6} />
              <Bokeh seed="mid" count={18} y0={300} y1={1900} shift={-orbit * 560} rMin={50} rMax={110} blur="s4-b22" opacity={0.35} />
              <Rain frame={frame} seed="s4back" count={160} speed={30} length={70} width={1.3} opacity={0.3} angle={8} />
              <g transform={`translate(${540} ${1000 + headDrop + breath * 0.4}) rotate(${headTilt}) scale(1.28)`}>
                <HoodedFace frame={frame} e={e} orbit={orbit} />
              </g>
              <g transform={`translate(${orbit * 220} 0)`}>
                <Rain frame={frame} seed="s4front" count={50} speed={62} length={150} width={3.2} opacity={0.32} angle={8} color="#d6e2ef" blur={2.2} />
              </g>
            </svg>
          </CameraRig>
        </AbsoluteFill>
      ) : null}

      <TimelineHeader frame={frame} place={S.caption.place} time={S.caption.time} start={6} end={B.faceCut - 4} />
      <AbsoluteFill style={{backgroundColor: '#000', opacity: fade}} />
    </AbsoluteFill>
  );
};
