import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Arena, Vignette} from '../Arena';
import {Player, PlayerDefs, Pose, lerpPose} from '../Player';
import {GROUND, PX, S, clamp} from './common';

const AIR: Pose = {lean: -2, head: -10, fs: -166, fe: 28, bs: -140, be: -30, fh: -20, fk: 50, bh: 6, bk: 58};
const SQUASH: Pose = {lean: 16, head: 0, fs: -70, fe: -30, bs: -40, be: -40, fh: -40, fk: 82, bh: -22, bk: 80};
const CHEER: Pose = {lean: -4, head: -12, fs: -158, fe: -18, bs: 158, be: 18, fh: -8, fk: 10, bh: 8, bk: 12};

const rand = (i: number) => {
  const x = Math.sin(i * 51.3 + 9.1) * 43758.5453;
  return x - Math.floor(x);
};

const Pennant: React.FC<{x: number; f: number; phase: number; h: number; flip?: boolean}> = ({x, f, phase, h, flip}) => {
  const L = 210;
  const dir = flip ? -1 : 1;
  const H = 100;
  const top: string[] = [];
  const bot: string[] = [];
  for (let u = 0; u <= 1.001; u += 0.1) {
    const w = Math.sin(f * 0.35 + u * 4 + phase) * 18 * u;
    top.push(`${u * L * dir},${w}`);
    bot.unshift(`${u * L * dir},${w + H * (1 - u)}`);
  }
  const tilt = Math.sin(f * 0.22 + phase) * 14;
  return (
    <g transform={`translate(${x}, 1960) rotate(${tilt})`}>
      <rect x={-7} y={-h} width={14} height={h} rx={5} fill="#d9c7a8" />
      <g transform={`translate(0, ${-h})`}>
        <polygon points={[...top, ...bot].join(' ')} fill="#c8102e" stroke="#fff4e0" strokeWidth={6} strokeLinejoin="round" />
        <text x={dir * 78} y={52} textAnchor="middle" fontSize={36} fontWeight={900} fill="#fff4e0" fontFamily="'DejaVu Sans', Arial, sans-serif">
          CHI
        </text>
      </g>
    </g>
  );
};

export const Celebrate: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lift = interpolate(f, [0, 10], [180, 0], {...clamp, easing: Easing.in(Easing.quad)});
  let pose: Pose;
  if (f < 10) pose = AIR;
  else if (f < 18) pose = lerpPose(AIR, SQUASH, (f - 10) / 8);
  else pose = lerpPose(SQUASH, CHEER, Easing.out(Easing.back(1.4))(Math.min(1, (f - 18) / 16)));
  if (f > 34) {
    const pump = Math.sin((f - 34) * 0.5) * 10;
    pose = {...pose, fe: pose.fe + pump, be: pose.be - pump};
  }
  const titlePop = spring({frame: f - 14, fps, config: {damping: 10}});
  const zoom = interpolate(f, [0, 75], [1.12, 1.0], {...clamp, easing: Easing.out(Easing.cubic)});

  return (
    <AbsoluteFill style={{background: '#120804'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '540px 1200px'}}>
        <Arena frame={800 + f} camX={4800 + f * 2} horizon={1480} energy={1} blur={7} lightGlow={1.15} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <PlayerDefs />
          <g transform={`translate(0, ${2 * GROUND}) scale(1,-1)`} opacity={0.16} style={{filter: 'blur(3px)'}}>
            <Player pose={pose} x={PX} groundY={GROUND} scale={S} lift={lift} expression="smile" />
          </g>
          <ellipse cx={PX + 10} cy={GROUND} rx={150} ry={20} fill="#2a1206" opacity={0.45} />
          <Player pose={pose} x={PX} groundY={GROUND} scale={S} lift={lift} expression={f > 12 ? 'smile' : 'focus'} />
          {/* confetti */}
          {Array.from({length: 70}).map((_, i) => {
            const x = rand(i) * 1080 + Math.sin(f * 0.1 + i) * 30;
            const y = -60 + ((rand(i + 7) * 1900 + f * (8 + rand(i + 3) * 8)) % 2000);
            const col = ['#c8102e', '#fff4e0', '#ffc24a', '#ff6a3a'][i % 4];
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width={16}
                height={9}
                fill={col}
                opacity={interpolate(f, [10, 20], [0, 0.9], clamp)}
                transform={`rotate(${f * 12 + i * 40} ${x + 8} ${y + 4})`}
              />
            );
          })}
        </svg>
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Pennant x={70} f={f} phase={0} h={520} />
        <Pennant x={230} f={f} phase={1.7} h={380} />
        <Pennant x={1010} f={f} phase={0.8} h={500} flip />
        <Pennant x={850} f={f} phase={2.6} h={360} flip />
      </svg>
      <Vignette strength={0.6} />
      <div
        style={{
          position: 'absolute',
          top: 170,
          width: '100%',
          textAlign: 'center',
          transform: `scale(${titlePop})`,
          fontFamily: "'DejaVu Sans', Arial, sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 132,
            fontWeight: 900,
            fontStyle: 'italic',
            lineHeight: 0.95,
            color: '#fff4e0',
            textShadow: '0 0 30px rgba(255,140,40,0.95), 0 0 70px rgba(255,60,20,0.7), 0 8px 0 #8a1010',
          }}
        >
          BUZZER
          <br />
          BEATER
        </div>
        <div style={{marginTop: 22, fontSize: 40, fontWeight: 800, letterSpacing: 10, color: '#ffcf7a', textShadow: '0 2px 10px #000'}}>
          CHICAGO · 10
        </div>
      </div>
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: interpolate(f, [64, 75], [0, 1], clamp)}} />
    </AbsoluteFill>
  );
};
