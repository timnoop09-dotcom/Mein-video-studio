import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Character, blink, Expr, wobble} from '../three/Character';
import {COACH, PLAYERS, Look} from '../three/cast';
import {Cam, Env, V3, lerp3, ease, Spot, clamp01} from '../three/common';
import {Arena, Trophy} from '../three/Arena';
import {LockerRoom} from '../three/LockerRoom';
import lipsync from '../../public/audio/lipsync.json';
import {SHOTS, voAt} from '../timeline';

const LIP = lipsync as Record<string, number[]>;
// Mouth opening for a speaker `id` at local frame `f` of a shot whose voice starts `offset` frames in.
const mouth = (id: string, f: number, offset: number) => {
  const env = LIP[id] ?? [];
  const i = f - offset;
  return i >= 0 && i < env.length ? env[i] : 0;
};

const W = 1080;
const H = 1920;

const Canvas: React.FC<{children: React.ReactNode; exposure?: number; env?: number}> = ({children, exposure = 1, env = 0.3}) => (
  <ThreeCanvas width={W} height={H} linear={false} gl={{antialias: true, preserveDrawingBuffer: true}} shadows>
    <Env intensity={env} exposure={exposure} />
    {children}
  </ThreeCanvas>
);

const shake = (f: number, amt: number, seed = 0): V3 => [
  Math.sin(f * 1.7 + seed) * amt + Math.sin(f * 3.9 + seed) * amt * 0.5,
  Math.cos(f * 2.3 + seed) * amt * 0.7,
  0,
];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const Ball: React.FC<{position: V3}> = ({position}) => (
  <group position={position}>
    <mesh castShadow>
      <sphereGeometry args={[0.12, 48, 32]} />
      <meshPhysicalMaterial color="#d8641c" roughness={0.65} sheen={0.4} />
    </mesh>
    {[0, Math.PI / 2].map((r) => (
      <mesh key={r} rotation={[0, r, 0]}>
        <torusGeometry args={[0.1205, 0.0035, 6, 48]} />
        <meshStandardMaterial color="#1a0d06" />
      </mesh>
    ))}
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.1205, 0.0035, 6, 48]} />
      <meshStandardMaterial color="#1a0d06" />
    </mesh>
  </group>
);

// Players' fixed spots ------------------------------------------------------
const courtX = (i: number) => (i - 2) * 1.15;
const lockerX = (i: number) => (i - 2) * 0.98;
const lockerZ = (i: number) => [0.25, -0.15, 0.3, -0.15, 0.25][i];
const LOCKER_Z = -2.7;

// Personality-driven nervous expressions (nobody is singled out).
export const nervous = (look: Look, f: number, intensity = 1): Partial<Expr> => {
  const t = f / 30;
  const i = PLAYERS.indexOf(look);
  const b = blink(f, i * 3 + 1, 80 + i * 9);
  const dart = Math.sign(Math.sin(t * (1.6 + i * 0.35) + i)) * 0.28;
  switch (look.id) {
    case 'marcus':
      return {browAngle: 0.45 * intensity, lid: 0.28 + b * 0.72, smile: -0.7, lookX: dart * 0.8, headYaw: wobble(t, 1, 0.04)};
    case 'jayden':
      return {browAngle: -0.75 * intensity, browRaise: 0.012, lid: 0.02 + b * 0.98, mouthOpen: 0.1 + 0.05 * Math.sin(t * 3), lookX: dart, gulp: (Math.sin(t * 2.5) + 1) / 2};
    case 'anthony':
      return {browAngle: 0.55 * intensity, lid: 0.42 + b * 0.58, smile: -0.4, lookX: 0.35 * Math.sin(t * 0.9), headYaw: wobble(t, 4, 0.06), headPitch: -0.04};
    case 'chris':
      return {browAngle: 0.2, lid: 0.25 + b * 0.75, smile: -0.9, lookY: -0.18 + 0.12 * Math.sin(t * 1.4), lookX: dart * 0.6, sweat: (t * 0.45) % 1};
    default:
      return {browAngle: -0.55 * intensity, browRaise: 0.008, lid: 0.12 + b * 0.88, smile: -0.5, lookX: dart * 1.1, sweat: ((t + 0.5) * 0.5) % 1, gulp: clamp01(Math.sin(t * 3.1))};
  }
};

// ---------------------------------------------------------------------------
export const ArenaShot: React.FC = () => {
  const f = useCurrentFrame();
  const p = ease(f / 138);
  return (
    <Canvas exposure={1.05} env={0.25}>
      <Cam pos={lerp3([-17, 14, 21], [-3.2, 2.6, 10.5], p)} target={lerp3([0, 3.5, 0], [0, 1.0, 0], p)} fov={42} roll={-0.05 + p * 0.05} />
      <Arena t={f / 30} />
      <Ball position={[0.7, 0.12, 0.9]} />
    </Canvas>
  );
};

export const TrophyShot: React.FC = () => {
  const f = useCurrentFrame();
  const p = ease(f / 57);
  const a = -0.65 + p * 0.75;
  const r = 3.9 - p * 0.5;
  return (
    <Canvas exposure={1.0} env={0.6}>
      <Cam pos={[Math.sin(a) * r, 1.0 + p * 0.3, Math.cos(a) * r]} target={[0, 1.6, 0]} fov={36} />
      <Arena t={(f + 138) / 30} jumbo={['THE FINALS', 'TOMORROW NIGHT']} />
      <Trophy />
      <Spot pos={[1.5, 4, 3]} target={[0, 1.5, 0]} intensity={70} angle={0.35} penumbra={0.7} color="#ffe2a8" shadow={false} />
    </Canvas>
  );
};

export const LineupShot: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f + 195) / 30;
  const sub = f < 37 ? 0 : f < 71 ? 1 : 2;
  let cam: React.ReactNode;
  if (sub === 0) {
    const p = ease(f / 37);
    cam = <Cam pos={lerp3([0, 1.0, 9.5], [0, 1.25, 7.6], p)} target={[0, 1.75, 0]} fov={40} />;
  } else if (sub === 1) {
    const p = ease((f - 37) / 34);
    cam = <Cam pos={lerp3([-3.0, 0.8, 5.6], [2.4, 0.85, 5.6], p)} target={lerp3([-1.6, 1.95, 0], [1.4, 1.95, 0], p)} fov={34} roll={0.04} />;
  } else {
    const p = ease((f - 71) / 34);
    cam = <Cam pos={lerp3([0.3, 2.35, 7.2], [0.1, 2.4, 6.2], p)} target={[0, 1.75, 0]} fov={40} />;
  }
  return (
    <Canvas exposure={1.0} env={0.35}>
      {cam}
      <Arena t={t} jumbo={['THE FINALS', 'TOMORROW NIGHT']} />
      {sub === 2 && <Trophy position={[0, 0, 2.6]} />}
      {PLAYERS.map((p, i) => (
        <Character
          key={p.id}
          look={p}
          t={t}
          position={[courtX(i), 0, i % 2 ? -0.35 : 0]}
          expr={{browAngle: 0.3, lid: 0.22 + blink(f, i * 5, 70 + i * 7) * 0.78, smile: 0.05, lookY: 0.05}}
        />
      ))}
      <Spot pos={[0, 6, 7]} target={[0, 1.8, 0]} intensity={220} angle={0.5} penumbra={0.8} color="#ffe9c9" shadow={false} />
    </Canvas>
  );
};

const coachAtDesk: V3 = [3.4, 0, 1.15];

export const CoachAloneShot: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f + 300) / 30;
  const sub = f < 48 ? 0 : 1;
  const expr: Partial<Expr> = {headPitch: -0.32, lookY: -0.25, lid: 0.3 + blink(f, 2) * 0.7, browAngle: 0.1, smile: -0.2};
  return (
    <Canvas exposure={1.15} env={0.15}>
      {sub === 0 ? (
        <Cam pos={lerp3([-4.6, 2.7, 5.6], [-3.2, 2.35, 4.6], ease(f / 48))} target={[3.1, 1.4, 1.3]} fov={36} />
      ) : (
        <Cam pos={lerp3([2.35, 2.85, -0.35], [2.55, 2.7, 0.0], ease((f - 48) / 48))} target={[3.5, 1.15, 2.05]} fov={34} />
      )}
      <LockerRoom mood="night" />
      <Character look={COACH} t={t} position={coachAtDesk} expr={expr} pose={{armL: [-0.56, 0.18], armR: [-0.56, 0.18], elbowL: 0, elbowR: 0}} />
    </Canvas>
  );
};

export const CoachShockShot: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f + 468) / 30;
  const angry = clamp01((f - 18) / 6);
  const shock: Partial<Expr> = {browRaise: 0.03, browAngle: -0.45, lid: 0, mouthOpen: 0.55, lookY: -0.28, headPitch: -0.22, smile: 0};
  const anger: Partial<Expr> = {browRaise: -0.012, browAngle: 1.0, lid: 0.38, mouthOpen: 0.12, lookY: -0.05, headPitch: -0.05, smile: -0.9};
  const mix = (k: keyof Expr) => ((shock[k] ?? 0) as number) * (1 - angry) + ((anger[k] ?? 0) as number) * angry;
  const expr: Partial<Expr> = {
    browRaise: mix('browRaise'),
    browAngle: mix('browAngle'),
    lid: mix('lid'),
    mouthOpen: mix('mouthOpen'),
    lookY: mix('lookY'),
    headPitch: mix('headPitch'),
    smile: mix('smile'),
    headRoll: angry * 0.04,
  };
  const p = ease(f / 57);
  const hit = Math.max(0, 1 - f / 8) * 0.03 + Math.max(0, 1 - Math.abs(f - 20) / 6) * 0.02;
  return (
    <Canvas exposure={0.85} env={0.2}>
      <Cam pos={add(lerp3([3.55, 1.75, 3.0], [3.45, 1.85, 2.55], p), shake(f, hit))} target={[3.4, 1.82, 1.15]} fov={36} />
      <LockerRoom mood="night" screenAlert />
      <Character look={COACH} t={t} position={coachAtDesk} expr={expr} pose={{armL: [-0.56, 0.18], armR: [-0.56, 0.18], elbowL: 0, elbowR: 0}} />
      <Spot pos={[3.4, 1.3, 2.4]} target={[3.4, 1.95, 1.15]} intensity={4} angle={0.5} penumbra={1} color="#9cc0ff" shadow={false} />
      <Spot pos={[2.2, 2.6, 0]} target={[3.4, 1.95, 1.15]} intensity={2 + angry * 4} angle={0.6} penumbra={1} color="#ff3040" shadow={false} />
    </Canvas>
  );
};

const Team: React.FC<{f: number; t: number; intensity?: number; lookAt?: number}> = ({f, t, intensity = 1, lookAt}) => (
  <>
    {PLAYERS.map((p, i) => {
      const e = nervous(p, f + i * 11, intensity);
      return (
        <Character
          key={p.id}
          look={p}
          t={t}
          position={[lockerX(i), 0, LOCKER_Z + lockerZ(i)]}
          expr={lookAt !== undefined ? {...e, lookX: (lockerX(i) - lookAt) * -0.12, lookY: 0.05} : e}
        />
      );
    })}
  </>
);

export const TeamShot: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f + 525) / 30;
  const sub = f < 72 ? 0 : 1;
  return (
    <Canvas exposure={1.05} env={0.3}>
      {sub === 0 ? (
        <Cam pos={lerp3([-2.6, 2.2, 6.1], [1.2, 2.05, 5.6], ease(f / 72))} target={lerp3([-0.4, 1.45, LOCKER_Z], [0.3, 1.5, LOCKER_Z], ease(f / 72))} fov={54} />
      ) : (
        <Cam pos={lerp3([0, 0.8, 6.1], [0, 1.0, 4.4], ease((f - 72) / 72))} target={[0, 1.75, LOCKER_Z]} fov={54} />
      )}
      <LockerRoom mood="team" />
      <Team f={f} t={t} />
    </Canvas>
  );
};

const COACH_POS: V3 = [0, 0, 1.4];

export const CoachLooksShot: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f + 669) / 30;
  const p = ease(f / 51);
  return (
    <Canvas exposure={1.05} env={0.3}>
      <Cam pos={lerp3([0.95, 2.45, 4.0], [0.75, 2.4, 3.5], p)} target={[0, 1.6, LOCKER_Z]} fov={54} />
      <LockerRoom mood="team" />
      <Team f={f + 144} t={t} lookAt={0} />
      <Character look={COACH} t={t} position={COACH_POS} rotationY={Math.PI} expr={{headYaw: 0.45 - p * 0.9, browAngle: 0.8, lid: 0.35}} />
    </Canvas>
  );
};

export const CoachLineShot: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f + 720) / 30;
  const a = mouth('c01', f, voAt('c01') - SHOTS.coachLine[0]);
  const p = ease(f / 70);
  const headY = 2.02 * COACH.height;
  return (
    <Canvas exposure={1.1} env={0.3}>
      <Cam pos={lerp3([0.2, headY - 0.05, -0.45], [0.12, headY - 0.04, -0.05], p)} target={[0, headY - 0.18, 1.4]} fov={36} roll={-0.03} />
      <LockerRoom mood="team" lights={0.55} />
      <Character
        look={COACH}
        t={t}
        position={COACH_POS}
        rotationY={Math.PI}
        expr={{browAngle: 0.85, browRaise: -0.005, lid: 0.32 + blink(f, 3, 200) * 0.68, mouthOpen: Math.min(1, a * 1.25), smile: -0.8, headPitch: -0.06 + a * 0.03, headYaw: Math.sin(f / 14) * 0.03}}
      />
      <Spot pos={[0.9, 2.9, -0.6]} target={[0, headY, 1.4]} intensity={30} angle={0.5} penumbra={1} color="#ffd7b0" shadow={false} />
      <Spot pos={[-1.2, 2.4, 2.8]} target={[0, headY, 1.4]} intensity={40} angle={0.5} penumbra={1} color="#ff2d3d" shadow={false} />
    </Canvas>
  );
};

// "One by one... they defend themselves." – slow track along the line-up.
export const DefendShot: React.FC = () => {
  const f = useCurrentFrame();
  const len = SHOTS.defend[1] - SHOTS.defend[0];
  const t = (f + SHOTS.defend[0]) / 30;
  const p = ease(f / len);
  return (
    <Canvas exposure={1.05} env={0.3}>
      <Cam pos={lerp3([3.2, 1.7, 3.2], [-2.6, 1.75, 3.6], p)} target={lerp3([1.2, 1.75, LOCKER_Z], [-1.0, 1.75, LOCKER_Z], p)} fov={44} roll={0.02} />
      <LockerRoom mood="team" lights={0.85} />
      <Team f={f + 500} t={t} />
    </Canvas>
  );
};

// Per-player body language while giving their alibi.
const alibiExpr = (look: Look, f: number, a: number): Partial<Expr> => {
  const t = f / 30;
  const b = blink(f, 3, 75);
  const talkHead = {headPitch: a * 0.05 + Math.sin(t * 2.2) * 0.02, headYaw: Math.sin(t * 1.3) * 0.06, mouthOpen: Math.min(1, a * 1.3)};
  switch (look.id) {
    case 'marcus': // indignant captain
      return {...talkHead, browAngle: -0.15, browRaise: 0.014 + a * 0.01, lid: 0.12 + b * 0.88, smile: -0.3, lookX: 0.05};
    case 'jayden': // pleading rookie
      return {...talkHead, browAngle: -0.85, browRaise: 0.016, lid: 0.02 + b * 0.98, smile: -0.5, gulp: (Math.sin(t * 3) + 1) / 2};
    case 'anthony': // calm, cold veteran
      return {...talkHead, headYaw: 0.02, browAngle: 0.35, lid: 0.4 + b * 0.6, smile: -0.2, lookX: 0};
    case 'chris': // defensive, irritated
      return {...talkHead, browAngle: 0.65, lid: 0.3 + b * 0.7, smile: -0.8, lookX: Math.sin(t * 2) * 0.12, sweat: (t * 0.5) % 1};
    default: // panicking
      return {...talkHead, browAngle: -0.7, browRaise: 0.012, lid: 0.05 + b * 0.95, smile: -0.6, lookX: Math.sign(Math.sin(t * 5)) * 0.25, sweat: (t * 0.6) % 1, headYaw: Math.sin(t * 4) * 0.08};
  }
};

export const AlibiShot: React.FC<{index: number; range: readonly [number, number]}> = ({index, range}) => {
  const f = useCurrentFrame();
  const look = PLAYERS[index];
  const id = `p_${look.id}`;
  const len = range[1] - range[0];
  const a = mouth(id, f, voAt(id) - range[0]);
  const t = (f + range[0]) / 30;
  const headY = 2.02 * look.height;
  const x = lockerX(index);
  const z = LOCKER_Z + lockerZ(index);
  const s = index % 2 ? 1 : -1;
  const p = ease(f / len);
  const low = look.id === 'anthony' ? -0.25 : 0;
  const gesture = Math.min(1, a * 1.5);
  return (
    <Canvas exposure={1.1} env={0.35}>
      <Cam
        pos={add([x + s * (0.45 - p * 0.25), headY - 0.04 + low, z + 2.3 - p * 0.45], shake(f, 0.003, index))}
        target={[x, headY - 0.2, z]}
        fov={40}
        roll={s * 0.03}
      />
      <LockerRoom mood="team" lights={0.85} />
      <Character
        look={look}
        t={t}
        position={[x, 0, z]}
        expr={alibiExpr(look, f, a)}
        pose={{armL: [-0.25 - gesture * 0.35, 0.16], armR: [-0.1 - gesture * 0.15, 0.14], elbowL: 0.5 + gesture * 0.6, elbowR: 0.25}}
      />
      {PLAYERS.map((pl, j) =>
        j === index ? null : (
          <Character key={pl.id} look={pl} t={t} position={[lockerX(j), 0, LOCKER_Z + lockerZ(j)]} expr={{...nervous(pl, f + j * 9, 1), lookX: (x - lockerX(j)) * 0.25}} />
        ),
      )}
      <Spot pos={[x + s * 1.2, headY + 0.8, z + 1.6]} target={[x, headY, z]} intensity={18} angle={0.4} penumbra={1} color="#ffe3c2" shadow={false} />
      <Spot pos={[x - s * 1.0, headY + 0.4, z - 1.0]} target={[x, headY, z]} intensity={22} angle={0.5} penumbra={1} color="#5d8bff" shadow={false} />
    </Canvas>
  );
};

// Ceiling lights stutter, then die.
export const flicker = (f: number) => {
  const pattern = [1, 1, 1, 0.2, 1, 1, 0.9, 1, 0.1, 0.8, 1, 1, 1, 0.3, 0.05, 1, 0.9, 0.2, 1, 0.15];
  if (f < 30) return f % 23 === 7 ? 0.25 : 1;
  if (f >= 64) return 0.02;
  return pattern[f % pattern.length] * (1 - (f - 30) / 60);
};

export const HidingShot: React.FC = () => {
  const f = useCurrentFrame();
  const len = SHOTS.hiding[1] - SHOTS.hiding[0];
  const t = (f + SHOTS.hiding[0]) / 30;
  const p = ease(f / len);
  const L = flicker(f);
  return (
    <Canvas exposure={1.05} env={0.3 * L + 0.02}>
      <Cam pos={add(lerp3([0, 0.7, 6.1], [0, 0.9, 4.2], p), shake(f, 0.006 + p * 0.01))} target={[0, 1.8, LOCKER_Z]} fov={52} />
      <LockerRoom mood="team" lights={L} desk={false} />
      <Team f={f + 300} t={t} lookAt={0} intensity={1.3} />
      <Spot pos={[0, 0.3, 1.5]} target={[0, 2, LOCKER_Z]} intensity={(1 - L) * 6} angle={0.9} penumbra={1} color="#b3122a" shadow={false} />
    </Canvas>
  );
};
