import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Arena, Vignette} from '../Arena';
import {Ball, BallDefs} from '../Ball';
import {Player, PlayerDefs, frontHand, toScreen} from '../Player';
import {ShotClock} from '../ShotClock';
import {BALL_R, Caption, GROUND, PX, S, clamp, fadeInOut, runPose} from './common';

export const dribbleBall = (f: number) => {
  const pose = runPose(f);
  const hand = toScreen(frontHand(pose), pose, PX, GROUND, S, 0);
  const d = (f % 16) / 16;
  const top = hand.y + BALL_R * S * 0.95;
  const floor = GROUND - BALL_R * S;
  const y = top + (floor - top) * (1 - Math.pow(2 * d - 1, 2));
  return {x: hand.x + 12 * S, y, height: floor - y};
};

export const Dribble: React.FC = () => {
  const f = useCurrentFrame();
  const camX = f * 14;
  const pose = runPose(f);
  const ball = dribbleBall(f);
  const zoom = interpolate(f, [0, 240], [1.0, 1.08]);
  const shakeX = Math.sin(f * 0.9) * 3;
  const shakeY = Math.cos(f * 1.3) * 3 + Math.abs(Math.sin(f * 0.32)) * 4;
  const clock = interpolate(f, [0, 240], [4.0, 2.4]);
  const ballShadow = 1 - Math.min(1, ball.height / 600);

  const figure = (
    <>
      <Player pose={pose} x={PX} groundY={GROUND} scale={S} />
      <Ball x={ball.x} y={ball.y} r={BALL_R * S} spin={f * 22} texture />
    </>
  );

  return (
    <AbsoluteFill style={{background: '#120804'}}>
      <AbsoluteFill style={{transform: `translate(${shakeX}px, ${shakeY}px) scale(${zoom})`, transformOrigin: '540px 1300px'}}>
        <Arena frame={f} camX={camX} horizon={1480} energy={0.35} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <PlayerDefs />
          <BallDefs />
          {/* reflection on polished floor */}
          <g transform={`translate(0, ${2 * GROUND}) scale(1,-1)`} opacity={0.16} style={{filter: 'blur(3px)'}}>
            {figure}
          </g>
          <ellipse cx={PX + 10} cy={GROUND} rx={150} ry={20} fill="#2a1206" opacity={0.45} />
          <ellipse cx={ball.x} cy={GROUND} rx={44 * (0.5 + ballShadow * 0.5)} ry={9} fill="#2a1206" opacity={0.25 + 0.35 * ballShadow} />
          {figure}
          {/* speed streaks */}
          {Array.from({length: 7}).map((_, i) => {
            const x = 1200 - ((f * 46 + i * 260) % 1500);
            const y = 700 + ((i * 197) % 900);
            return <line key={i} x1={x} y1={y} x2={x + 160} y2={y} stroke="#ffe0b0" strokeOpacity={0.18} strokeWidth={4} strokeLinecap="round" />;
          })}
        </svg>
      </AbsoluteFill>
      <Vignette strength={0.75} />
      <ShotClock time={clock} top={110} />
      <Caption text="4 SECONDS LEFT" sub="Down by one. Ball in his hands." opacity={fadeInOut(f, 12, 30, 90, 110)} y={440} size={72} />
      <Caption text="ONE SHOT." opacity={fadeInOut(f, 130, 145, 220, 238)} y={440} size={84} />
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: interpolate(f, [0, 10], [1, 0], clamp)}} />
    </AbsoluteFill>
  );
};
