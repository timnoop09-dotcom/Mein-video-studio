import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Arena} from './scene/Arena';
import {Character, DEFENDER_LOOK, PLAYER_LOOK} from './scene/Character';
import {defenderPose, playerPose, SWISH} from './scene/choreo';
import {Basketball, Effects} from './scene/Effects';
import {actionTime, cameraAt, SHOTS, shotAt} from './scene/timeline';
import {clamp} from './scene/math';

const CameraRig: React.FC<{frame: number}> = ({frame}) => {
  const {camera} = useThree();
  const c = cameraAt(frame);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...c.pos);
  cam.fov = c.fov;
  cam.near = 0.05;
  cam.far = 120;
  cam.lookAt(new THREE.Vector3(...c.look));
  cam.updateProjectionMatrix();
  return null;
};

const World: React.FC<{frame: number}> = ({frame}) => {
  const a = actionTime(frame);
  const shot = shotAt(frame).id;
  const cheer = clamp((a - SWISH) / 0.35);
  return (
    <>
      <CameraRig frame={frame} />
      <Arena a={a} t={frame / 30} cheer={cheer} />
      <Character pose={playerPose(a)} look={PLAYER_LOOK} />
      <Character pose={defenderPose(a)} look={DEFENDER_LOOK} />
      <Basketball a={a} />
      <Effects a={a} shot={shot} />
    </>
  );
};

const FONT = '"Inter Display", "Inter", sans-serif';

const Caption: React.FC<{from: number; to: number; text: string; sub?: string; y?: number; color?: string; size?: number}> = ({
  from,
  to,
  text,
  sub,
  y = 1500,
  color = '#ffd27a',
  size = 92,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < from || frame > to) return null;
  const s = spring({frame: frame - from, fps, config: {damping: 14, stiffness: 160}});
  const outO = interpolate(frame, [to - 10, to], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        width: '100%',
        textAlign: 'center',
        opacity: outO,
        transform: `translateY(${(1 - s) * 40}px) scale(${0.85 + s * 0.15})`,
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          fontWeight: 900,
          fontSize: size,
          letterSpacing: 4,
          color: '#fffaf0',
          textShadow: `0 0 30px ${color}, 0 6px 0 rgba(0,0,0,0.55)`,
          fontStyle: 'italic',
        }}
      >
        {text}
      </div>
      {sub && (
        <div style={{marginTop: 10, fontWeight: 700, fontSize: 38, letterSpacing: 10, color, textShadow: '0 3px 10px rgba(0,0,0,0.8)'}}>{sub}</div>
      )}
    </div>
  );
};

const SlowMoBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = shotAt(frame).id;
  if (shot !== 2 && shot !== 3) return null;
  const s = SHOTS.find((x) => x.id === shot)!;
  const o = interpolate(frame, [s.from, s.from + 8, s.to - 8, s.to], [0, 1, 1, 0]);
  const blink = 0.6 + 0.4 * Math.abs(Math.sin(frame / 8));
  return (
    <div style={{position: 'absolute', top: 120, left: 70, opacity: o, fontFamily: FONT, display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: 22, height: 22, borderRadius: 11, background: '#ff3b3b', opacity: blink, boxShadow: '0 0 16px #ff3b3b'}} />
      <div style={{color: '#fffaf0', fontWeight: 800, fontSize: 36, letterSpacing: 8, textShadow: '0 2px 8px rgba(0,0,0,0.7)'}}>SLOW-MO</div>
    </div>
  );
};

const Scoreboard: React.FC = () => {
  const frame = useCurrentFrame();
  const scored = frame > 735;
  const pop = scored ? spring({frame: frame - 735, fps: 30, config: {damping: 10}}) : 0;
  const o = interpolate(frame, [0, 15], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        top: 110,
        right: 60,
        opacity: o,
        fontFamily: FONT,
        display: 'flex',
        borderRadius: 18,
        overflow: 'hidden',
        boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
        fontWeight: 900,
        fontSize: 38,
      }}
    >
      <div style={{background: '#c8102e', color: '#fff', padding: '12px 20px'}}>CHI {scored ? 98 : 95}</div>
      <div style={{background: '#1f4fbf', color: '#fff', padding: '12px 20px'}}>BAY 96</div>
      <div style={{background: 'rgba(15,10,8,0.85)', color: '#ffd27a', padding: '12px 18px', transform: `scale(${1 + pop * 0.0})`}}>
        Q4 0:0{scored ? 3 : 4}
      </div>
    </div>
  );
};

const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const s of SHOTS) {
    if (s.from === 0) continue;
    const d = frame - s.from;
    if (d >= 0 && d < 7) o = Math.max(o, (1 - d / 7) * 0.55);
  }
  const fadeIn = interpolate(frame, [0, 12], [1, 0], {extrapolateRight: 'clamp'});
  const fadeOut = interpolate(frame, [885, 899], [0, 1], {extrapolateLeft: 'clamp'});
  return (
    <>
      <AbsoluteFill style={{background: '#fff6e8', opacity: o, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: '#000', opacity: Math.max(fadeIn, fadeOut)}} />
    </>
  );
};

export const StepBack: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#140b07'}}>
      <ThreeCanvas width={width} height={height} dpr={0.6} shadows gl={{antialias: true, preserveDrawingBuffer: true}} camera={{fov: 40, position: [4, 1.6, 10]}}>
        <World frame={frame} />
      </ThreeCanvas>
      {/* warm cinematic grade + vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(20,8,2,0.65) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,170,90,0.07), rgba(0,0,0,0) 40%, rgba(0,0,0,0.25))'}} />
      <Scoreboard />
      <SlowMoBadge />
      <Caption from={12} to={105} text="CHICAGO #10" sub="WITH THE BALL" y={1480} />
      <Caption from={118} to={150} text="THE FAKE DRIVE" y={1500} />
      <Caption from={200} to={290} text="PLANT." sub="SHIFT THE WEIGHT" y={1480} color="#7fe8ff" />
      <Caption from={292} to={388} text="STEP BACK." y={1500} color="#7fe8ff" />
      <Caption from={478} to={596} text="SPACE CREATED" sub="DEFENDER STUMBLING" y={260} />
      <Caption from={730} to={779} text="SPLASH!" y={1350} size={150} color="#ff9a3c" />
      <Caption from={800} to={890} text="+3" sub="COLD-BLOODED" y={1440} size={170} color="#ff9a3c" />
      <Flash />
    </AbsoluteFill>
  );
};
