import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Arena, Vignette} from '../Arena';
import {Ball, BallDefs} from '../Ball';
import {Player, PlayerDefs, Pose, frontHand, lerpPose, rot, toScreen} from '../Player';
import {ShotClock} from '../ShotClock';
import {dribbleBall} from './Dribble';
import {ARC_K, BALL_R, Caption, GROUND, LAUNCH, PX, S, clamp, ease, fadeInOut, runPose} from './common';

export const RELEASE = 105; // local frame where the ball leaves the fingertips
const SLOW = 0.12;

const KEYS: [number, Pose][] = [
  [0, runPose(240)],
  [26, {lean: 20, head: 4, fs: -60, fe: -70, bs: -40, be: -90, fh: -38, fk: 78, bh: -10, bk: 70}],
  [52, {lean: 12, head: -4, fs: -110, fe: -55, bs: -95, be: -60, fh: -48, fk: 95, bh: -25, bk: 92}],
  [78, {lean: 2, head: -8, fs: -145, fe: -40, bs: -125, be: -45, fh: 4, fk: 8, bh: 10, bk: 20}],
  [105, {lean: -2, head: -10, fs: -170, fe: -2, bs: -150, be: -25, fh: -18, fk: 45, bh: 6, bk: 55}],
  [140, {lean: -2, head: -10, fs: -166, fe: 28, bs: -140, be: -30, fh: -20, fk: 50, bh: 6, bk: 58}],
];

const poseAt = (te: number): Pose => {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [t0, p0] = KEYS[i];
    const [t1, p1] = KEYS[i + 1];
    if (te <= t1) return lerpPose(p0, p1, ease(Math.max(0, (te - t0) / (t1 - t0))));
  }
  return KEYS[KEYS.length - 1][1];
};

const liftAt = (te: number) => {
  if (te < 78) return 0;
  if (te < 105) return 230 * Easing.out(Easing.quad)((te - 78) / 27);
  return 230 + 32 * Math.min(1, (te - 105) / 35);
};

const pinnedBall = (te: number) => {
  const pose = poseAt(te);
  const lift = liftAt(te);
  const h = frontHand(pose);
  const dir = rot(0, 1, pose.lean + pose.fs + pose.fe);
  const pt = {x: h.x + dir.x * (BALL_R + 8), y: h.y + dir.y * (BALL_R + 8)};
  return toScreen(pt, pose, PX, GROUND, S, lift);
};

export const REL = pinnedBall(RELEASE);
export const arcPoint = (s: number) => ({
  x: REL.x + Math.cos((LAUNCH * Math.PI) / 180) * s,
  y: REL.y - Math.sin((LAUNCH * Math.PI) / 180) * s + ARC_K * s * s,
});

export const JumpShot: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const te = f <= RELEASE ? f : RELEASE + (f - RELEASE) * SLOW;
  const slow = f > RELEASE;
  const pose = poseAt(te);
  const lift = liftAt(te);
  const camX = 3360 + interpolate(te, [0, 40], [0, 230], {...clamp, easing: Easing.out(Easing.quad)});

  // ball
  let ball: {x: number; y: number};
  if (te <= RELEASE) {
    const pinned = pinnedBall(te);
    if (te < 12) {
      const d = dribbleBall(240 + te);
      const t = te / 12;
      ball = {x: d.x + (pinned.x - d.x) * t, y: d.y + (pinned.y - d.y) * t};
    } else ball = pinned;
  } else {
    ball = arcPoint((te - RELEASE) * 12);
  }
  const spin = slow ? -(te - RELEASE) * 40 : te * 10;

  const zoom = interpolate(te, [60, 105, 140], [1, 1.1, 1.18], clamp);
  const camY = lift * S * 0.55;
  const clock = te <= RELEASE ? interpolate(te, [0, RELEASE], [2.4, 1.7]) : interpolate(te, [RELEASE, 140], [1.7, 1.6]);

  // overlays
  const arcProg = interpolate(f, [130, 195], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const angProg = interpolate(f, [170, 215], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const spinIn = interpolate(f, [205, 235], [0, 1], clamp);
  const labelPop = spring({frame: f - 180, fps, config: {damping: 12}});
  const spinPop = spring({frame: f - 215, fps, config: {damping: 12}});
  const arcPts: string[] = [];
  for (let s = 0; s <= 1150 * arcProg; s += 10) {
    const p = arcPoint(s);
    arcPts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  }
  const a = (LAUNCH * angProg * Math.PI) / 180;
  const R1 = 130;
  const burst = interpolate(f, [RELEASE, RELEASE + 35], [0, 1], clamp);
  const bars = interpolate(f, [RELEASE - 4, RELEASE + 12], [0, 1], clamp);
  const sr = BALL_R * S * 1.9;

  return (
    <AbsoluteFill style={{background: '#120804'}}>
      <AbsoluteFill
        style={{
          transform: `translateY(${camY}px) scale(${zoom})`,
          transformOrigin: '540px 900px',
          filter: slow ? 'saturate(0.85) contrast(1.1)' : undefined,
        }}
      >
        <Arena frame={240 + te} camX={camX} horizon={1480} energy={slow ? 0.15 : 0.45} blur={slow ? 11 : 7} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <PlayerDefs />
          <BallDefs />
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="7" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#ffb347" />
            </marker>
          </defs>
          <g transform={`translate(0, ${2 * GROUND}) scale(1,-1)`} opacity={0.15} style={{filter: 'blur(3px)'}}>
            <Player pose={pose} x={PX} groundY={GROUND} scale={S} lift={lift} />
          </g>
          <ellipse
            cx={PX + 10}
            cy={GROUND}
            rx={150 - lift * 0.25}
            ry={20 - lift * 0.03}
            fill="#2a1206"
            opacity={0.45 - lift * 0.0008}
          />
          <Player pose={pose} x={PX} groundY={GROUND} scale={S} lift={lift} />

          {/* trajectory arc */}
          {arcPts.length > 1 && (
            <g filter="url(#glow)">
              <polyline points={arcPts.join(' ')} fill="none" stroke="#ff9a2e" strokeOpacity={0.35} strokeWidth={16} strokeLinecap="round" />
              <polyline points={arcPts.join(' ')} fill="none" stroke="#ffc46b" strokeWidth={6} strokeDasharray="22 14" strokeLinecap="round" />
            </g>
          )}

          {/* launch angle */}
          {angProg > 0 && (
            <g filter="url(#glow)" opacity={angProg}>
              <line x1={REL.x} y1={REL.y} x2={REL.x + 230} y2={REL.y} stroke="#ffe2b0" strokeWidth={4} strokeDasharray="10 10" />
              <line
                x1={REL.x}
                y1={REL.y}
                x2={REL.x + Math.cos(a) * 230}
                y2={REL.y - Math.sin(a) * 230}
                stroke="#ffb347"
                strokeWidth={4}
              />
              <path
                d={`M ${REL.x + R1} ${REL.y} A ${R1} ${R1} 0 0 0 ${REL.x + Math.cos(a) * R1} ${REL.y - Math.sin(a) * R1}`}
                fill="none"
                stroke="#ffb347"
                strokeWidth={7}
              />
            </g>
          )}
          <g
            transform={`translate(${REL.x + Math.cos(0.45) * 205}, ${REL.y - Math.sin(0.45) * 205 + 10}) scale(${labelPop})`}
            style={{filter: 'drop-shadow(0 0 12px rgba(255,150,40,0.95))'}}
          >
            <text textAnchor="middle" fontSize={78} fontWeight={900} fill="#ffcf7a" fontFamily="'DejaVu Sans', Arial, sans-serif">
              52°
            </text>
            <text y={44} textAnchor="middle" fontSize={26} fontWeight={700} fill="#ffe8c8" letterSpacing={4} fontFamily="'DejaVu Sans', Arial, sans-serif">
              LAUNCH ANGLE
            </text>
          </g>

          {/* backspin arrows */}
          {spinIn > 0 && (
            <g transform={`translate(${ball.x}, ${ball.y}) rotate(${-f * 5})`} opacity={spinIn} filter="url(#glow)">
              {[0, 180].map((off) => (
                <path
                  key={off}
                  transform={`rotate(${off})`}
                  d={`M ${sr} 0 A ${sr} ${sr} 0 0 0 ${sr * Math.cos((-130 * Math.PI) / 180)} ${sr * Math.sin((-130 * Math.PI) / 180)}`}
                  fill="none"
                  stroke="#ffb347"
                  strokeWidth={7}
                  strokeLinecap="round"
                  markerEnd="url(#arrow)"
                />
              ))}
            </g>
          )}
          {spinIn > 0 && (
            <g opacity={spinIn}>
              <line x1={ball.x - sr - 6} y1={ball.y + 14} x2={ball.x - 200} y2={ball.y + 50} stroke="#ffe2b0" strokeWidth={3} />
              <g
                transform={`translate(${ball.x - 215}, ${ball.y + 50}) scale(${spinPop})`}
                style={{filter: 'drop-shadow(0 0 12px rgba(255,150,40,0.95))'}}
              >
                <text textAnchor="end" fontSize={44} fontWeight={900} fill="#ffcf7a" fontFamily="'DejaVu Sans', Arial, sans-serif">
                  BACKSPIN
                </text>
                <text y={36} textAnchor="end" fontSize={24} fontWeight={700} fill="#ffe8c8" fontFamily="'DejaVu Sans', Arial, sans-serif">
                  ~3 rev / sec
                </text>
              </g>
            </g>
          )}

          <Ball x={ball.x} y={ball.y} r={BALL_R * S} spin={spin} glow={slow ? 0.8 : 0} texture />

          {/* release shockwave */}
          {burst > 0 && burst < 1 && (
            <circle cx={REL.x} cy={REL.y} r={40 + burst * 220} fill="none" stroke="#ffe7c0" strokeWidth={10 * (1 - burst)} opacity={1 - burst} />
          )}
        </svg>
      </AbsoluteFill>
      <Vignette strength={slow ? 0.85 : 0.75} tint={slow ? '30,8,0' : '0,0,0'} />
      {/* cinematic bars in slow motion */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 90 * bars, background: '#000'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 90 * bars, background: '#000'}} />
      <ShotClock time={clock} top={110} scale={slow ? interpolate(f, [RELEASE, RELEASE + 20], [1, 0.72], clamp) : 1} />
      <div
        style={{
          position: 'absolute',
          top: 104,
          left: 40,
          opacity: bars * (0.6 + 0.4 * Math.sin(f * 0.3)),
          fontFamily: "'DejaVu Sans', Arial, sans-serif",
          fontSize: 26,
          fontWeight: 800,
          letterSpacing: 5,
          color: '#ffcf7a',
        }}
      >
        ● SLOW MOTION
      </div>
      <Caption
        text="High arc + backspin"
        sub="A steeper entry angle gives the ball a bigger target"
        opacity={fadeInOut(f, 240, 260, 345, 360)}
        y={1640}
        size={60}
      />
      {/* release flash */}
      <div style={{position: 'absolute', inset: 0, background: '#fff3dc', opacity: interpolate(f, [RELEASE - 1, RELEASE, RELEASE + 8], [0, 0.55, 0], clamp)}} />
    </AbsoluteFill>
  );
};
