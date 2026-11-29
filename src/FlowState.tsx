import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Arena, Ball, Hoop} from './Arena';
import {Character, HEAD_SCALE} from './Character';
import {Neural} from './Neural';
import {Overlay} from './Overlay';
import {RIM, T, ballPos, bodyPose, camera, handTargets, ramp, states, v3} from './timeline';

// Heartbeat times (mirror of audio/mix.py) for visual pulses
const BEATS: number[] = (() => {
  const out: number[] = [];
  let b = 6.2;
  const interp = (x: number, xs: number[], ys: number[]) => {
    for (let i = 0; i < xs.length - 1; i++) {
      if (x <= xs[i + 1]) return ys[i] + ((ys[i + 1] - ys[i]) * (x - xs[i])) / (xs[i + 1] - xs[i]);
    }
    return ys[ys.length - 1];
  };
  while (b < 26.7) {
    out.push(b);
    b += 60 / interp(b, [6, 14, 22, 27], [72, 58, 50, 46]);
  }
  return out;
})();
export const beatAt = (s: number) => {
  let v = 0;
  for (const b of BEATS) {
    const d = s - b;
    if (d >= 0 && d < 0.6) v = Math.max(v, Math.exp(-d * 9));
    const d2 = s - b - 0.17;
    if (d2 >= 0 && d2 < 0.6) v = Math.max(v, 0.6 * Math.exp(-d2 * 9));
  }
  return v;
};

const CameraRig: React.FC<{pos: THREE.Vector3; target: THREE.Vector3; fov: number}> = ({pos, target, fov}) => {
  const cam = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  cam.position.copy(pos);
  cam.fov = fov;
  cam.near = 0.02;
  cam.far = 80;
  cam.lookAt(target);
  cam.updateProjectionMatrix();
  return null;
};

const SceneFog: React.FC<{near: number; far: number; color: string}> = ({near, far, color}) => {
  const scene = useThree((st) => st.scene);
  if (!scene.fog) scene.fog = new THREE.Fog(color, near, far);
  const f = scene.fog as THREE.Fog;
  f.near = near;
  f.far = far;
  f.color.set(color);
  scene.background = new THREE.Color('#050302');
  return null;
};

const Spot: React.FC<{position: THREE.Vector3; target: THREE.Vector3; intensity: number; angle: number; color: string; shadow?: boolean}> = ({
  position,
  target,
  intensity,
  angle,
  color,
  shadow,
}) => {
  const light = React.useMemo(() => new THREE.SpotLight(), []);
  light.position.copy(position);
  light.target.position.copy(target);
  light.target.updateMatrixWorld();
  light.intensity = intensity;
  light.angle = angle;
  light.penumbra = 0.75;
  light.decay = 2;
  light.distance = 0;
  light.color.set(color);
  if (shadow) {
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    light.shadow.bias = -0.0004;
    light.shadow.normalBias = 0.02;
    light.shadow.camera.near = 2;
    light.shadow.camera.far = 20;
  }
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
    </>
  );
};

export const FlowState: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const s = frame / fps;

  const st = states(s);
  const pose = bodyPose(s);
  const ball = ballPos(s);
  const hands = handTargets(s, ball, pose.bodyY);
  const cam = camera(s, ball, pose.bodyY);
  const beat = beatAt(s);

  const blink = (t0: number) => {
    const d = Math.abs(s - t0);
    return d < 0.1 ? 1 - d / 0.1 : 0;
  };
  const eyeOpen = 1 - Math.max(blink(3.9), blink(10.7), blink(20.45) * 0.0);
  // eyes softly close during the deep inhale, open with steel on the exhale
  const breathClose = 0.55 * (ramp(s, 18.7, 19.6) - ramp(s, 20.3, 20.9));
  const focus = Math.min(1, ramp(s, 5.4, 9.0) * (1 - 0.35 * ramp(s, 18.5, 19.5) + 0.35 * ramp(s, 21.0, 21.8))) * (1 - ramp(s, 27.0, 27.4));

  const crash = Math.max(0, 1 - Math.abs(s - (T.crash + 0.08)) / 0.35) * (s > T.crash - 0.2 ? 1 : 0);
  const lightBoost = 1 + 1.4 * crash;
  const ambientK = Math.max(0.12, st.crowdBright);

  const trail: THREE.Vector3[] = [];
  const trailAmt = ramp(s, T.release, T.release + 0.3) * (1 - ramp(s, T.swish, T.swish + 0.3));
  if (trailAmt > 0) for (let i = 1; i <= 9; i++) trail.push(ballPos(s - i * 0.07));
  const spin = s > T.release ? (s - T.release) * 2.4 : 0;

  const swishD = s - T.swish;
  const netPull = swishD > 0 && swishD < 0.5 ? Math.sin((Math.PI * swishD) / 0.5) : 0;
  const netSwing = swishD > 0 ? Math.exp(-swishD * 1.8) : 0;

  const head = v3(0, 1.78 + pose.bodyY + 0.025 * pose.breath * 0.6, 0);
  const fogFar = 34 - 22 * st.flow - 6 * st.dissolve;

  return (
    <AbsoluteFill style={{backgroundColor: '#050302'}}>
      <AbsoluteFill
        style={{
          filter: `saturate(${1 - 0.25 * st.flow + 0.15 * st.flowOut}) contrast(${1 + 0.08 * st.flow}) brightness(${1 + 0.25 * crash})`,
        }}
      >
        <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMappingExposure: 1.05}} camera={{fov: 40, position: [0, 2, -5]}}>
          <CameraRig pos={cam.pos} target={cam.target} fov={cam.fov} />
          <SceneFog near={6 - 3 * st.flow} far={fogFar} color="#0d0705" />

          {/* ---------- lighting */}
          <ambientLight intensity={0.18 * ambientK * lightBoost} color="#ffd9b0" />
          <hemisphereLight args={['#ffd2a0', '#3a1d0e', 0.55 * ambientK * lightBoost]} />
          <Spot position={v3(1.6, 7.5, -3.2)} target={v3(0, 1.5, 0)} intensity={210 * lightBoost} angle={0.42 - 0.12 * st.flow} color="#ffd9a6" shadow />
          <Spot position={v3(0, 9, 0.4)} target={v3(0, 0, 0)} intensity={160 * (0.6 + 0.4 * ambientK) * lightBoost} angle={0.35} color="#ffcf94" />
          <Spot position={v3(-2.5, 4.0, 4.5)} target={v3(0, 1.6, 0)} intensity={90 * lightBoost} angle={0.35} color="#ffe6c8" />
          <Spot position={v3(0, 9, -1.5)} target={RIM} intensity={170 * ambientK * lightBoost} angle={0.4} color="#ffd8a8" />
          <pointLight position={[-1.4, 2.0, -2.4]} intensity={2.2} color="#ffcfa0" distance={6} />
          {/* golden light from the target onto his face during flow */}
          <pointLight position={[0.0, 2.4, -1.6]} intensity={2.6 * st.neural} color="#ffa63c" distance={4} />

          <Arena crowdBright={st.crowdBright} courtBright={Math.max(0.35, 1 - 0.5 * st.dissolve - 0.2 * st.flow) * (1 + 0.3 * crash)} s={s} flashes={s < T.silence ? 1 : st.flowOut} />
          <Hoop glow={st.rimGlow} s={s} netPull={netPull} netSwing={netSwing} boardBright={1} />
          <Character
            bodyY={pose.bodyY}
            breath={pose.breath}
            headPitch={pose.headPitch}
            rightHand={hands.right}
            leftHand={hands.left}
            dip={pose.dip}
            eyeOpen={Math.min(eyeOpen, 1 - breathClose)}
            focus={focus}
            celebrate={pose.celebrate}
          />
          <group position={head} rotation={[pose.headPitch, 0, 0]} scale={HEAD_SCALE}>
            <Neural amount={st.neural} s={s} beat={beat} />
          </group>
          <Ball pos={ball} spin={spin} trail={trail} trailAmt={trailAmt} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Overlay s={s} st={st} crash={crash} beat={beat} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
