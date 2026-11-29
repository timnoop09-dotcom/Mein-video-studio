import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {FPS, H, T, W, boost, clamp, darkness, range, smooth} from './timeline';
import {ballState, camera, pose} from './scene/rig';
import {Player} from './scene/Player';
import {Ball, Beam, Floor, FocusRings, Hoop, Lights} from './scene/Court';
import {ArenaShell, Crowd} from './scene/Crowd';

const CameraRig: React.FC<{t: number}> = ({t}) => {
  const {camera: cam} = useThree();
  const c = camera(t);
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(c.pos);
  pc.lookAt(c.look);
  pc.fov = c.fov;
  pc.near = 0.05;
  pc.far = 120;
  pc.updateProjectionMatrix();
  pc.updateMatrixWorld();
  return null;
};

const Foreground: React.FC<{t: number}> = ({t}) => {
  const p = pose(t);
  const b = ballState(t);
  return (
    <>
      <CameraRig t={t} />
      <Lights t={t} chest={p.chest} />
      <Floor />
      <Hoop t={t} ball={b.pos} />
      <Player p={p} />
      <Ball b={b} />
      <Beam t={t} target={p.pelvis} />
      <FocusRings t={t} />
    </>
  );
};

const Background: React.FC<{t: number}> = ({t}) => (
  <>
    <CameraRig t={t} />
    <color attach="background" args={['#0a0604']} />
    <fog attach="fog" args={['#160b06', 14, 58]} />
    <ArenaShell t={t} />
    <Crowd t={t} />
  </>
);

type Line = {t0: number; t1: number; text: string};
const SUBS: Line[] = [
  {t0: 0.8, t1: 4.4, text: 'At the free-throw line, there is no defender in front of you —'},
  {t0: 4.55, t1: 7.3, text: 'only pressure and routine.'},
  {t0: 8.0, t1: 11.7, text: 'Repetition turns noise into background static.'},
  {t0: 14.0, t1: 18.35, text: "Trust the exact same motion you've practiced a thousand times,"},
  {t0: 18.45, t1: 21.9, text: 'breathe out, and let the shot fall.'},
];

const Subtitles: React.FC<{t: number}> = ({t}) => {
  const l = SUBS.find((s) => t >= s.t0 - 0.2 && t < s.t1 + 0.3);
  if (!l) return null;
  const a = clamp(range(t, l.t0 - 0.2, l.t0 + 0.15)) * (1 - clamp(range(t, l.t1, l.t1 + 0.3)));
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 90,
        bottom: 330,
        textAlign: 'center',
        fontFamily: 'Inter, sans-serif',
        fontWeight: 600,
        fontSize: 50,
        lineHeight: 1.3,
        color: '#fff6ea',
        letterSpacing: 0.3,
        opacity: a,
        transform: `translateY(${(1 - a) * 12}px)`,
        textShadow: '0 2px 18px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9)',
      }}
    >
      {l.text}
    </div>
  );
};

export const FreeThrow: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const d = darkness(t);
  const bst = boost(t);
  const cam = camera(t);
  const blur = cam.blur + 16 * d;
  const bright = 1 - 0.88 * d + 0.35 * bst;
  const flash = t >= T.roar ? Math.exp(-(t - T.roar) * 5) * 0.75 : 0;
  const fadeIn = interpolate(t, [0, 0.6], [1, 0], {extrapolateRight: 'clamp'});
  const fadeOut = interpolate(t, [29.4, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const vignette = 0.55 + 0.35 * d - 0.2 * bst;
  const title = smooth(range(t, 27.4, 28.2));
  return (
    <AbsoluteFill style={{backgroundColor: '#070403'}}>
      <AbsoluteFill style={{filter: `blur(${blur.toFixed(2)}px) brightness(${bright.toFixed(3)}) saturate(${1 - 0.3 * d})`, transform: 'scale(1.04)'}}>
        <ThreeCanvas width={W} height={H} gl={{antialias: true, preserveDrawingBuffer: true}}>
          <Background t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill>
        <ThreeCanvas width={W} height={H} shadows gl={{antialias: true, preserveDrawingBuffer: true, alpha: true}}>
          <Foreground t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* warme Lichtstimmung + Vignette */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 38%, rgba(5,2,0,${vignette}) 100%)`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,170,90,0.06), rgba(0,0,0,0) 40%, rgba(40,10,0,0.18))', mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{backgroundColor: '#fff3df', opacity: flash}} />
      <Subtitles t={t} />
      {title > 0 && (
        <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 230}}>
          <div style={{fontFamily: '"Inter Display", Inter, sans-serif', fontWeight: 900, fontSize: 74, letterSpacing: 6, whiteSpace: 'nowrap', color: '#fff3e0', opacity: title, transform: `scale(${0.96 + 0.04 * title})`, textShadow: '0 4px 30px rgba(0,0,0,0.7), 0 0 40px rgba(255,150,60,0.45)'}}>
            TRUST THE ROUTINE
          </div>
          <div style={{marginTop: 18, width: 140 * title, height: 5, borderRadius: 3, background: 'linear-gradient(90deg,#ffb347,#ff6a1a)', opacity: title}} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{backgroundColor: '#000', opacity: Math.max(fadeIn, fadeOut)}} />
      <Audio src={staticFile('audio/mix.wav')} />
    </AbsoluteFill>
  );
};
