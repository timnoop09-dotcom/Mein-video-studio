import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {CameraRig} from '../../components/CameraRig';
import {Expression, FaceLight, HoodedFace} from '../../components/Face';
import {Rain} from '../../components/Rain';
import {TimelineHeader} from '../../components/TimelineHeader';
import {easeInOut, gentle, tween, wobble} from '../../lib/anim';
import {TRAP} from '../scenes';

const S = TRAP.rain;
const B = S.beats;
const E = B.expr;

const RED = '#ff2a40';
const BLUE = '#2f6dff';

/** Police light bar seen through rain, in slow motion: red double-flash, then blue. */
const police = (f: number) => {
  const p = f % 32;
  const red = p < 5 ? 1 : p < 8 ? 0.25 : p < 12 ? 0.9 : 0.1;
  const q = (f + 16) % 32;
  const blue = q < 5 ? 1 : q < 8 ? 0.25 : q < 12 ? 0.9 : 0.1;
  return {red, blue};
};

export const T4Rain: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const {red, blue} = police(frame);
  const fade = tween(frame, B.fadeOut as unknown as number[], [0, 1], easeInOut);

  const k = [E.bowed, E.lift, E.shock, E.remorse, E.hold];
  const f = (v: number[]) => interpolate(frame, k, v, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const e: Expression = {
    browIn: f([24, 28, 36, 30, 30]),
    browOut: f([-10, 2, 18, -10, -12]),
    eye: f([15, 26, 42, 22, 12]),
    irisY: f([12, -2, -18, -14, -12]),
    mouthOpen: f([0.06, 0.14, 0.45, 0.22, 0.16]),
    cornerDown: f([14, 10, 4, 18, 20]),
    tremble: f([0.3, 0.3, 0.4, 1, 1]),
    tear: f([0, 0, 0, 0.5, 1]),
  };
  const lookUp = f([0, 0.55, 1, 1, 1]);
  const headY = f([70, 20, -10, -6, -4]);
  const headRot = f([4, 1, -2, -2, -2.5]);

  const light: FaceLight = {
    skin: ['#9a929a', '#5f5862', '#221f26', '#0a090c'],
    rim: blue > red ? BLUE : RED,
    hoodRim: blue > red ? '#5d8cff' : '#ff5a6c',
    shoulderRim: '#5d8cff',
  };

  const push = tween(frame, [0, S.duration], [1.0, 1.2], gentle);

  const bokeh = (seed: string, n: number, color: string, k: number, y0: number, y1: number) =>
    Array.from({length: n}).map((_, i) => {
      const left = random(`${seed}s${i}`) < 0.5;
      const x = (left ? -120 + random(`${seed}x${i}`) * 330 : 870 + random(`${seed}x${i}`) * 330) + Math.sin(t * 0.2 + i) * 10;
      const y = y0 + random(`${seed}y${i}`) * (y1 - y0);
      const r = 40 + random(`${seed}r${i}`) * 90;
      return (
        <g key={i} opacity={k * (0.5 + random(`${seed}o${i}`) * 0.5)}>
          <circle cx={x} cy={y} r={r} fill={color} opacity={0.5} />
          <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={r * 0.1} opacity={0.6} />
        </g>
      );
    });

  // slow drops bouncing off the top of the hood
  const hoodSplash = Array.from({length: 8}).map((_, i) => {
    const per = 40;
    const off = Math.floor(random(`hs${i}`) * per);
    const life = ((frame + off) % per) / per;
    const cyc = Math.floor((frame + off) / per);
    const a = -2.5 + random(`ha${i}-${cyc}`) * 1.9;
    const bx = 540 + Math.cos(a) * 520;
    const by = 1060 + headY + Math.sin(a) * 545 + 30;
    return (
      <g key={i} opacity={(1 - life) * 0.9}>
        {[-1, 0, 1].map((d) => (
          <circle key={d} cx={bx + d * life * 40} cy={by - life * 50 + life * life * 40} r={3.2} fill="#e6eef8" />
        ))}
        <ellipse cx={bx} cy={by} rx={8 + life * 26} ry={3 + life * 6} fill="none" stroke="#dfe8f3" strokeWidth={1.5} />
      </g>
    );
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <CameraRig scale={push} rotate={tween(frame, [0, S.duration], [-1.5, 1.5], gentle)} x={wobble(t * 0.6, 3) * 4} y={wobble(t * 0.5, 8) * 3} originY={1000} filter="saturate(0.9)">
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" overflow="visible">
          <defs>
            <filter id="t4-b26" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26" /></filter>
            <filter id="t4-b80" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="80" /></filter>
            <linearGradient id="t4-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#010204" />
              <stop offset="0.55" stopColor="#0a0c14" />
              <stop offset="1" stopColor="#141621" />
            </linearGradient>
          </defs>
          <rect x={-300} y={-300} width={1680} height={2520} fill="url(#t4-bg)" />
          {/* police lights and streetlights far behind, blurred */}
          <g filter="url(#t4-b26)">
            {bokeh('w', 12, '#c9d6ea', 0.35, 300, 1900)}
            {bokeh('r', 12, RED, red, 500, 1850)}
            {bokeh('b', 12, BLUE, blue, 450, 1900)}
          </g>
          {/* coloured spill across the frame */}
          <ellipse cx={120} cy={1300} rx={600} ry={700} fill={RED} opacity={0.32 * red} filter="url(#t4-b80)" />
          <ellipse cx={960} cy={1300} rx={600} ry={700} fill={BLUE} opacity={0.34 * blue} filter="url(#t4-b80)" />
          <Rain frame={frame} seed="t4back" count={220} speed={7} length={26} width={1.6} opacity={0.4} angle={3} color={blue > red ? '#a9c0ff' : '#ffb0ba'} />

          {/* him, face to the sky */}
          <g transform={`translate(540 ${1060 + headY}) rotate(${headRot}) scale(1.25 ${1.25 * (1 - lookUp * 0.06)})`}>
            <HoodedFace frame={frame * 0.5} e={e} orbit={-0.15 + Math.sin(t * 0.4) * 0.1} light={light} lookUp={lookUp} flash={Math.max(red, blue) * 0.5} />
          </g>
          {hoodSplash}

          {/* slow, heavy drops in front */}
          <Rain frame={frame} seed="t4front" count={60} speed={13} length={70} width={4} opacity={0.4} angle={3} color="#e3ebf5" blur={2.4} />
          <Rain frame={frame} seed="t4mid" count={90} speed={10} length={34} width={2.2} opacity={0.45} angle={3} color="#dfe7f2" />
        </svg>
      </CameraRig>
      <TimelineHeader frame={frame} place={S.caption.place} time={S.caption.time} start={8} end={78} />
      <AbsoluteFill style={{backgroundColor: '#000', opacity: fade}} />
    </AbsoluteFill>
  );
};
