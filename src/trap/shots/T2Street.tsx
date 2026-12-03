import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig} from '../../components/CameraRig';
import {GroundSplashes} from '../../components/Rain';
import {TimelineHeader} from '../../components/TimelineHeader';
import {WalkerFront} from '../../components/WalkerFront';
import {easeInOut, gentle, lerp, tween, wobble} from '../../lib/anim';
import {TRAP} from '../scenes';

const S = TRAP.street;
const B = S.beats;

const VPX = 540;
const VPY = 820;
const F = 1000;
const H = 1.45;
const P = (X: number, Y: number, z: number): [number, number] => {
  const zz = Math.max(z, 0.3);
  return [VPX + (F * X) / zz, VPY + (F * (H - Y)) / zz];
};
const pts = (a: [number, number][]) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

const AMBER = '#ffad4d';
const RED = '#ff2d44';

export const T2Street: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const adv = frame * 0.045; // world recedes as the camera walks backwards
  const near = 0.35;
  const far = 70;
  const MAN_Z = 2.05;

  // lamps: alternate amber / red, every 16 m on alternating sides
  const lamps = Array.from({length: 6}).map((_, k) => {
    const z = -2.3 + 16 * k * 0.5 + adv; // every 8 m, alternating sides
    const side = k % 2 === 0 ? 1 : -1;
    const color = k % 3 === 1 ? RED : AMBER;
    let on = 1;
    if (k === 0 && frame >= B.flicker[0] && frame <= B.flicker[1]) {
      on = random(`fl${Math.floor(frame / 2)}`) > 0.5 ? 1 : 0.06;
      if (frame > B.flicker[0] + 14 && frame < B.flicker[0] + 24) on = 0.04;
    }
    if (k === 2) on = 0.75 + 0.25 * Math.sin(frame * 0.9) * (random(`f2${Math.floor(frame / 3)}`) > 0.85 ? -1 : 1);
    return {z, side, color, on, k};
  });

  // light on him from the lamp passing overhead
  const over = lamps.reduce((acc, l) => {
    const k = Math.exp(-((l.z - MAN_Z) ** 2) / 5) * l.on;
    return k > acc.k ? {k, color: l.color} : acc;
  }, {k: 0, color: AMBER});

  // camera focus points (screen space)
  const manScale = (F * 1.8) / MAN_Z / 206;
  const [mx, my] = P(0, 0, MAN_Z);
  const step = (frame / 34) * Math.PI * 2;
  const bob = Math.abs(Math.sin(step)) * 6;
  const waist = [mx - 14 * manScale, my - 98 * manScale];
  const head = [mx, my - 176 * manScale];
  const whole = [540, 1080];
  const k1 = tween(frame, B.toWaist as unknown as number[], [0, 1], easeInOut);
  const k2 = tween(frame, B.toFace as unknown as number[], [0, 1], easeInOut);
  const fx = lerp(lerp(whole[0], waist[0], k1), head[0], k2);
  const fy = lerp(lerp(whole[1], waist[1], k1), head[1], k2);
  const sc = lerp(lerp(1, 2.1, k1), 1.75, k2);
  const camX = 540 - fx * sc + wobble(t * 1.3, 2) * 7;
  const camY = 1000 - fy * sc + Math.sin(step * 2) * 5 + wobble(t, 6) * 4;

  const glint = over.k * (0.6 + 0.4 * Math.sin(t * 9)) + k1 * (1 - k2) * 0.5 * (0.5 + 0.5 * Math.sin(t * 5));

  // houses
  const houses: React.ReactNode[] = [];
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 9; i++) {
      const Zw = i * 13 + (side > 0 ? 5 : 0) - 6;
      const z1 = Zw + adv;
      const z2 = z1 + 10;
      if (z2 < near || z1 > far) continue;
      const X = side * 10;
      const h = 5.5 + random(`hh${side}${i}`) * 2;
      const facade = pts([P(X, 0, Math.max(z1, near)), P(X, 0, z2), P(X, h, z2), P(X, h, Math.max(z1, near))]);
      const roof = pts([P(X, h, Math.max(z1, near)), P(X, h, z2), P(X + side * 4, h + 3.2, z2), P(X + side * 4, h + 3.2, Math.max(z1, near))]);
      houses.push(
        <g key={`h${side}${i}`}>
          <polygon points={roof} fill="#07070a" />
          <polygon points={facade} fill="#0d0c10" />
          {[2, 6].map((wz, j) => {
            const a = z1 + wz;
            const b = a + 1.4;
            if (a < near) return null;
            const lit = random(`hw${side}${i}${j}`);
            const win = pts([P(X, 1.4, a), P(X, 1.4, b), P(X, 2.8, b), P(X, 2.8, a)]);
            return <polygon key={j} points={win} fill={lit > 0.75 ? '#7a4a2a' : lit > 0.6 ? '#3a1015' : '#040405'} opacity={0.9} />;
          })}
          {/* porch light */}
          {z1 + 4.2 > near ? (() => {
            const [px, py] = P(X - side * 0.1, 2.3, z1 + 4.2);
            return <circle cx={px} cy={py} r={Math.max(1.5, 30 / (z1 + 4.2))} fill="#ffd9a0" opacity={random(`pl${side}${i}`) > 0.5 ? 0.8 : 0} />;
          })() : null}
          {/* picket fence */}
          {Array.from({length: 10}).map((_, q) => {
            const zq = z1 + q;
            if (zq < near) return null;
            const [ax, ay] = P(side * 7, 0, zq);
            const [, by] = P(side * 7, 1, zq);
            return <line key={q} x1={ax} y1={ay} x2={ax} y2={by} stroke="#1a171c" strokeWidth={Math.max(1, 90 / zq)} />;
          })}
        </g>,
      );
    }
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <CameraRig scale={sc} x={camX} y={camY} originX={0} originY={0} filter="saturate(0.8)">
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" overflow="visible">
          <defs>
            <filter id="t2-b40" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40" /></filter>
            <filter id="t2-b16" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
            <filter id="t2-b6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
            <linearGradient id="t2-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#020306" />
              <stop offset="1" stopColor="#1b1418" />
            </linearGradient>
            <linearGradient id="t2-road" x1="0" y1={VPY} x2="0" y2="1920" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#1e1a1f" />
              <stop offset="0.4" stopColor="#0b0a0d" />
              <stop offset="1" stopColor="#040405" />
            </linearGradient>
            <radialGradient id="t2-haze" cx="0.5" cy="0.43" r="0.5">
              <stop offset="0" stopColor="#4a3438" stopOpacity="0.8" />
              <stop offset="1" stopColor="#4a3438" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x={-600} y={-600} width={2280} height={3200} fill="url(#t2-sky)" />
          {/* road + sidewalks */}
          <polygon points={pts([P(-4, 0, near), P(-4, 0, far), P(4, 0, far), P(4, 0, near)])} fill="url(#t2-road)" />
          <polygon points={pts([P(-7, 0, near), P(-7, 0, far), P(-4, 0.12, far), P(-4, 0.12, near)])} fill="#121015" />
          <polygon points={pts([P(4, 0.12, near), P(4, 0.12, far), P(7, 0, far), P(7, 0, near)])} fill="#121015" />
          {/* lane dashes receding */}
          {Array.from({length: 14}).map((_, i) => {
            const z1 = ((i * 6 + adv) % 84) + 0.4;
            const a = P(-0.08, 0, z1);
            const b = P(0.08, 0, z1);
            const c = P(0.08, 0, z1 + 2.5);
            const d = P(-0.08, 0, z1 + 2.5);
            return <polygon key={i} points={pts([a, b, c, d])} fill="#8a7a5a" opacity={0.35} />;
          })}
          {houses}

          {/* far haze */}
          <ellipse cx={VPX} cy={VPY} rx={700} ry={460} fill="url(#t2-haze)" />

          {/* streetlights */}
          {lamps
            .slice()
            .sort((a, b) => b.z - a.z)
            .map((l) => {
              if (l.z < near || l.z > far) return null;
              const X = l.side * 4.6;
              const [bx, by] = P(X, 0, l.z);
              const [tx, ty] = P(X, 6.6, l.z);
              const [hx, hy] = P(l.side * 3.4, 6.4, l.z);
              const [gx, gy] = P(l.side * 3.2, 0, l.z);
              const w = Math.max(1.5, 140 / l.z);
              const cone = pts([
                [hx - w * 0.6, hy],
                [hx + w * 0.6, hy],
                [gx + (F * 2.4) / l.z, gy],
                [gx - (F * 2.4) / l.z, gy],
              ]);
              return (
                <g key={l.k}>
                  <line x1={bx} y1={by} x2={tx} y2={ty} stroke="#08080b" strokeWidth={w} />
                  <line x1={tx} y1={ty} x2={hx} y2={hy} stroke="#08080b" strokeWidth={w * 0.7} />
                  <polygon points={cone} fill={l.color} opacity={0.13 * l.on} filter="url(#t2-b16)" style={{mixBlendMode: 'screen'}} />
                  <ellipse cx={gx} cy={gy} rx={(F * 2.6) / l.z} ry={(F * H * 1.6) / (l.z * l.z) + 4} fill={l.color} opacity={0.2 * l.on} filter="url(#t2-b16)" />
                  {/* wet reflection streak */}
                  <polygon points={pts([[gx - w, gy], [gx + w, gy], [gx + w * 3, Math.min(1920, gy + 2200 / l.z)], [gx - w * 3, Math.min(1920, gy + 2200 / l.z)]])} fill={l.color} opacity={0.22 * l.on} filter="url(#t2-b6)" />
                  <circle cx={hx} cy={hy} r={Math.max(2, 220 / l.z)} fill={l.color} opacity={0.35 * l.on} filter="url(#t2-b16)" />
                  <ellipse cx={hx} cy={hy + w * 0.2} rx={w * 0.9} ry={w * 0.35} fill="#fff2dc" opacity={l.on} />
                </g>
              );
            })}

          {/* mist banks */}
          <g filter="url(#t2-b40)">
            {Array.from({length: 7}).map((_, i) => {
              const x = ((random(`m${i}`) * 1800 + frame * (0.8 + random(`ms${i}`))) % 2000) - 460;
              const y = 700 + random(`my${i}`) * 700;
              return <ellipse key={i} cx={x} cy={y} rx={420} ry={110} fill="#5a4a50" opacity={0.18} />;
            })}
          </g>
          <GroundSplashes frame={frame} seed="t2sp" count={40} area={{x: 0, y: 1300, w: 1080, h: 620}} size={16} color="#d8b9a0" />

          {/* him */}
          <ellipse cx={mx} cy={my + 4} rx={60 * manScale} ry={8 * manScale} fill="#000" opacity={0.6} filter="url(#t2-b6)" />
          <g transform={`translate(${mx} ${my - bob * 0.5}) scale(${manScale})`}>
            <WalkerFront
              phase={step}
              rimLeft={AMBER}
              rimRight={RED}
              rimL={0.45}
              rimR={0.55}
              top={over.color}
              topK={over.k}
              glint={Math.min(1, glint)}
              eyeGlint={k2 * 0.8 * (frame > B.flicker[0] + 24 ? 1 : 0.3)}
            />
          </g>
          {/* reflection of him in the wet road */}
          <g transform={`translate(${mx} ${my + 6}) scale(${manScale} ${-manScale * 0.6})`} opacity={0.16} filter="url(#t2-b6)">
            <WalkerFront phase={step} rimLeft={AMBER} rimRight={RED} rimL={0.8} rimR={0.8} />
          </g>
          {/* overhead flicker wash */}
          <rect x={-600} y={-600} width={2280} height={3200} fill={over.color} opacity={over.k * 0.06} style={{mixBlendMode: 'screen'}} />
        </svg>
      </CameraRig>
      <TimelineHeader frame={frame} place={S.caption.place} time={S.caption.time} start={8} end={S.duration - 6} />
    </AbsoluteFill>
  );
};
