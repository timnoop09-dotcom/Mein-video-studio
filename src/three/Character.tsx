import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Look} from './cast';

// ---------------------------------------------------------------------------
// Facial expression + pose, driven per frame by the scenes.
// ---------------------------------------------------------------------------
export type Expr = {
  browAngle: number; // + angry (inner ends down), - worried (inner ends up)
  browRaise: number; // metres, + up
  lookX: number; // radians, + towards character's left (viewer's right)
  lookY: number; // radians, + up
  lid: number; // 0 wide open .. 1 closed
  mouthOpen: number; // 0..1
  smile: number; // -1 frown .. 1 smile
  headYaw: number;
  headPitch: number;
  headRoll: number;
  sweat: number; // 0 = none, (0..1] = drop sliding down
  gulp: number; // 0..1 throat bob
};

export const NEUTRAL: Expr = {
  browAngle: 0,
  browRaise: 0,
  lookX: 0,
  lookY: 0,
  lid: 0.12,
  mouthOpen: 0,
  smile: -0.2,
  headYaw: 0,
  headPitch: 0,
  headRoll: 0,
  sweat: 0,
  gulp: 0,
};

export type Pose = {
  armL: [number, number]; // [swing x, splay z]
  armR: [number, number];
  elbowL: number;
  elbowR: number;
  lean: number; // torso pitch
  twist: number; // torso yaw
};

export const IDLE: Pose = {
  armL: [0, 0.12],
  armR: [0, 0.12],
  elbowL: 0.15,
  elbowR: 0.15,
  lean: 0,
  twist: 0,
};

// Deterministic PRNG so hair curls never change between frames/renders.
const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const patchTexture = (look: Look) => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, 512, 512);
  if (look.coach) {
    // Suit front: white shirt V + red tie + lapels.
    g.fillStyle = '#f3f1ec';
    g.beginPath();
    g.moveTo(170, 0);
    g.lineTo(342, 0);
    g.lineTo(256, 300);
    g.closePath();
    g.fill();
    g.fillStyle = '#8f1020';
    g.beginPath();
    g.moveTo(240, 10);
    g.lineTo(272, 10);
    g.lineTo(266, 40);
    g.lineTo(282, 250);
    g.lineTo(256, 285);
    g.lineTo(230, 250);
    g.lineTo(246, 40);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.45)';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(160, 0);
    g.lineTo(256, 320);
    g.lineTo(352, 0);
    g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.35)';
    for (const y of [360, 430]) {
      g.beginPath();
      g.arc(256, y, 9, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '900 64px "Anton", Impact, sans-serif';
    g.lineWidth = 10;
    g.strokeStyle = look.trim;
    g.fillStyle = look.numberColor;
    g.strokeText('TITANS', 256, 95);
    g.fillText('TITANS', 256, 95);
    g.font = '900 250px "Anton", Impact, sans-serif';
    g.lineWidth = 18;
    g.strokeStyle = look.trim === look.numberColor ? 'rgba(0,0,0,0.5)' : look.trim;
    g.strokeText(look.number, 256, 300);
    g.fillText(look.number, 256, 300);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
};

const useMaterials = (look: Look) =>
  useMemo(() => {
    const skin = new THREE.MeshPhysicalMaterial({
      color: look.skin,
      roughness: 0.48,
      sheen: 0.6,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color('#ff8f6b'),
      clearcoat: 0.08,
    });
    const skinDark = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(look.skin).multiplyScalar(0.86),
      roughness: 0.5,
      sheen: 0.5,
      sheenColor: new THREE.Color('#ff8f6b'),
    });
    const jersey = new THREE.MeshPhysicalMaterial({
      color: look.jersey,
      roughness: 0.62,
      sheen: 0.45,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(look.jersey).lerp(new THREE.Color('#ffffff'), 0.15),
    });
    const trim = new THREE.MeshStandardMaterial({color: look.trim, roughness: 0.5});
    const headband = new THREE.MeshPhysicalMaterial({color: '#fbfbfb', roughness: 0.85, sheen: 1, sheenColor: new THREE.Color('#ffffff')});
    const hair = new THREE.MeshStandardMaterial({color: look.hairColor, roughness: 0.92});
    const beard = new THREE.MeshStandardMaterial({
      color: new THREE.Color(look.hairColor).lerp(new THREE.Color(look.skin), 0.18),
      roughness: 1,
    });
    const eyeWhite = new THREE.MeshPhysicalMaterial({
      color: '#f7f4ef',
      roughness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });
    const iris = new THREE.MeshPhysicalMaterial({
      color: look.iris,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });
    const pupil = new THREE.MeshPhysicalMaterial({color: '#050505', roughness: 0.1, clearcoat: 1});
    const glint = new THREE.MeshBasicMaterial({color: '#ffffff'});
    const lip = new THREE.MeshStandardMaterial({color: look.lip, roughness: 0.45});
    const mouth = new THREE.MeshStandardMaterial({color: '#2a0b0b', roughness: 0.8});
    const teeth = new THREE.MeshStandardMaterial({color: '#f4efe6', roughness: 0.3});
    const shoe = new THREE.MeshStandardMaterial({
      color: look.coach ? '#111111' : '#f2f2f2',
      roughness: look.coach ? 0.25 : 0.5,
      metalness: look.coach ? 0.2 : 0,
    });
    const sole = new THREE.MeshStandardMaterial({color: look.coach ? '#0a0a0a' : look.jersey, roughness: 0.6});
    const sock = new THREE.MeshStandardMaterial({color: '#f6f6f6', roughness: 0.8});
    const pants = new THREE.MeshStandardMaterial({color: '#20232a', roughness: 0.7});
    const sweat = new THREE.MeshPhysicalMaterial({
      color: '#d8f1ff',
      roughness: 0,
      transmission: 0.6,
      transparent: true,
      opacity: 0.85,
      clearcoat: 1,
    });
    const patch = new THREE.MeshStandardMaterial({
      map: patchTexture(look),
      transparent: true,
      roughness: 0.6,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    return {skin, skinDark, jersey, trim, headband, hair, beard, eyeWhite, iris, pupil, glint, lip, mouth, teeth, shoe, sole, sock, pants, sweat, patch};
  }, [look]);

type Mats = ReturnType<typeof useMaterials>;

// Shared geometries --------------------------------------------------------
const G = {
  sphere: new THREE.SphereGeometry(1, 40, 28),
  sphereLo: new THREE.SphereGeometry(1, 14, 10),
  hemi: new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
  irisCap: new THREE.SphereGeometry(1, 28, 8, 0, Math.PI * 2, 0, 0.74),
  pupilCap: new THREE.SphereGeometry(1, 20, 6, 0, Math.PI * 2, 0, 0.36),
  lowerLid: new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, Math.PI / 2 + 0.62, Math.PI / 2 - 0.62),
  torso: new THREE.CapsuleGeometry(0.26, 0.42, 12, 32),
  chest: new THREE.LatheGeometry(
    [
      [0, -0.47], [0.2, -0.47], [0.235, -0.44], [0.27, -0.15], [0.31, 0.25], [0.305, 0.33],
      [0.28, 0.4], [0.22, 0.455], [0.13, 0.49], [0, 0.5],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    48,
  ),
  patch: new THREE.CylinderGeometry(0.3118, 0.2718, 0.4, 48, 1, true, -0.62, 1.24),
  sneaker: new THREE.CapsuleGeometry(0.07, 0.17, 8, 16),
  sole: new THREE.BoxGeometry(1, 1, 1),
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 32),
  brow: new THREE.CapsuleGeometry(0.014, 0.07, 6, 12),
  buzz: new THREE.SphereGeometry(0.2275, 40, 20, 0, Math.PI * 2, 0, 1.32),
  short: new THREE.SphereGeometry(0.232, 40, 20, 0, Math.PI * 2, 0, 1.36),
  headbandHair: new THREE.SphereGeometry(0.2295, 40, 20, 0, Math.PI * 2, 0, 1.22),
  headband: new THREE.TorusGeometry(0.212, 0.028, 12, 48),
  curlyBase: new THREE.SphereGeometry(0.229, 40, 20, 0, Math.PI * 2, 0, 1.3),
  coachHair: new THREE.SphereGeometry(0.229, 40, 20, 0, Math.PI * 2, 0, 1.2),
  beard: new THREE.SphereGeometry(0.226, 36, 16, 0, Math.PI * 2, Math.PI - 1.0, 1.0),
  stache: new THREE.TorusGeometry(0.045, 0.012, 8, 20, 2.2),
  hips: new THREE.CylinderGeometry(0.3, 0.32, 0.5, 32),
  hipTrim: new THREE.CylinderGeometry(0.3715, 0.3725, 0.04, 32, 1, true),
  collar: new THREE.TorusGeometry(0.115, 0.022, 10, 32),
};
const torusCache = new Map<string, THREE.TorusGeometry>();
const lipArc = (R: number, arc: number) => {
  const k = `${R.toFixed(4)}_${arc.toFixed(3)}`;
  let g = torusCache.get(k);
  if (!g) {
    g = new THREE.TorusGeometry(R, 0.0075, 8, 24, arc);
    torusCache.set(k, g);
  }
  return g;
};

const Eye: React.FC<{x: number; e: Expr; m: Mats; side: 1 | -1}> = ({x, e, m, side}) => {
  // Lid rotation: -0.95 => wide open, +0.6 => closed.
  const lidRot = -0.95 + Math.min(1, Math.max(0, e.lid)) * 1.55;
  return (
    <group position={[x, 0.035, 0.168]} rotation={[0, side * 0.2, 0]}>
      <group rotation={[-e.lookY, e.lookX, 0]}>
        <mesh geometry={G.sphere} material={m.eyeWhite} scale={0.056} />
        <mesh geometry={G.irisCap} material={m.iris} scale={0.0565} rotation={[Math.PI / 2, 0, 0]} />
        <mesh geometry={G.pupilCap} material={m.pupil} scale={0.0568} rotation={[Math.PI / 2, 0, 0]} />
      </group>
      <mesh geometry={G.sphereLo} material={m.glint} scale={0.0085} position={[-0.016, 0.02, 0.052]} />
      <mesh geometry={G.hemi} material={m.skin} scale={0.0605} rotation={[lidRot, 0, 0]} />
      <mesh geometry={G.lowerLid} material={m.skin} scale={0.0598} />
    </group>
  );
};

const Mouth: React.FC<{e: Expr; m: Mats; z: number}> = ({e, m, z}) => {
  const open = Math.max(0, e.mouthOpen);
  if (open > 0.06) {
    return (
      <group position={[0, -0.112, z]} rotation={[0.25, 0, 0]}>
        <mesh geometry={G.sphere} material={m.mouth} scale={[0.042 - open * 0.006, 0.006 + open * 0.034, 0.012]} />
        <mesh geometry={G.box} material={m.teeth} position={[0, 0.002 + open * 0.024, 0.006]} scale={[0.05, 0.011, 0.01]} />
        <mesh geometry={G.sphere} material={m.lip} position={[0, -0.006 - open * 0.032, 0.002]} scale={[0.034, 0.008, 0.012]} />
      </group>
    );
  }
  // Closed mouth: a curved lip line (torus arc). smile>0 => U, smile<0 => ∩
  const c = Math.max(-1, Math.min(1, e.smile));
  const arc = 0.35 + 1.5 * Math.abs(c);
  const len = 0.072;
  const R = len / arc;
  const up = c >= 0;
  const geom = lipArc(R, arc);
  return (
    <group position={[0, -0.11, z]} rotation={[0.25, 0, 0]}>
      <mesh
        geometry={geom}
        material={m.lip}
        position={[0, up ? R : -R, 0]}
        rotation={[0, 0, (up ? -Math.PI / 2 : Math.PI / 2) - arc / 2]}
        scale={[1, 1, 0.8]}
      />
    </group>
  );
};

const Hair: React.FC<{look: Look; m: Mats}> = ({look, m}) => {
  const curls = useMemo(() => {
    if (look.hair !== 'curly') return [];
    const r = rng(1234);
    const out: [number, number, number, number][] = [];
    for (let i = 0; i < 90; i++) {
      const theta = Math.acos(1 - r() * 1.05); // polar angle from +y
      const phi = r() * Math.PI * 2;
      // keep forehead clear
      const fx = Math.sin(theta) * Math.sin(phi);
      const fz = Math.sin(theta) * Math.cos(phi);
      if (fz > 0.55 && theta > 0.85) continue;
      const rr = 0.232;
      out.push([fx * rr, Math.cos(theta) * rr * 1.08 + 0.01, fz * rr - 0.01, 0.038 + r() * 0.02]);
    }
    return out;
  }, [look.hair]);

  switch (look.hair) {
    case 'buzz':
      return (
        <mesh geometry={G.buzz} material={m.hair} rotation={[-0.38, 0, 0]} scale={[1, 1.08, 1]} castShadow />
      );
    case 'short':
      return (
        <group>
          <mesh geometry={G.short} material={m.hair} rotation={[-0.33, 0, 0]} scale={[1.02, 1.1, 1.02]} castShadow />
          <mesh geometry={G.sphere} material={m.hair} position={[0.035, 0.2, 0.08]} rotation={[0.3, 0, -0.25]} scale={[0.15, 0.065, 0.11]} castShadow />
        </group>
      );
    case 'headband':
      return (
        <group>
          <mesh geometry={G.headbandHair} material={m.hair} rotation={[-0.3, 0, 0]} scale={[1, 1.09, 1]} castShadow />
          <mesh geometry={G.headband} material={m.headband} position={[0, 0.142, -0.008]} rotation={[Math.PI / 2 - 0.22, 0, 0]} scale={[0.88, 0.86, 0.75]} castShadow />
        </group>
      );
    case 'curly':
      return (
        <group>
          <mesh geometry={G.curlyBase} material={m.hair} rotation={[-0.3, 0, 0]} scale={[1, 1.08, 1]} />
          {curls.map(([x, y, z, s], i) => (
            <mesh key={i} geometry={G.sphereLo} material={m.hair} position={[x, y, z]} scale={s} castShadow />
          ))}
        </group>
      );
    case 'coach':
      return (
        <group>
          <mesh geometry={G.coachHair} material={m.hair} rotation={[-0.42, 0, 0]} scale={[1.01, 1.08, 1.01]} castShadow />
          <mesh geometry={G.sphere} material={m.hair} position={[0.19, 0.02, -0.04]} scale={[0.05, 0.1, 0.12]} />
          <mesh geometry={G.sphere} material={m.hair} position={[-0.19, 0.02, -0.04]} scale={[0.05, 0.1, 0.12]} />
        </group>
      );
  }
};

const Arm: React.FC<{side: 1 | -1; look: Look; m: Mats; swing: number; splay: number; elbow: number}> = ({side, look, m, swing, splay, elbow}) => {
  const a = look.arms;
  const sleeve = look.coach ? m.jersey : m.skin;
  return (
    <group position={[side * (0.3 * look.width + 0.07), 1.63, -0.01]} rotation={[swing, 0, side * splay]}>
      <mesh geometry={G.sphere} material={look.coach ? m.jersey : m.skin} scale={0.095 * a} castShadow />
      <mesh geometry={G.torso} material={sleeve} position={[0, -0.2, 0]} scale={[0.27 * a * (look.coach ? 1.2 : 1), 0.42, 0.27 * a * (look.coach ? 1.2 : 1)]} castShadow />
      <group position={[0, -0.38, 0]} rotation={[-elbow, 0, 0]}>
        <mesh geometry={G.torso} material={sleeve} position={[0, -0.16, 0]} scale={[0.23 * a * (look.coach ? 1.2 : 1), 0.36, 0.23 * a * (look.coach ? 1.2 : 1)]} castShadow />
        <mesh geometry={G.sphere} material={m.skin} position={[0, -0.36, 0.01]} scale={[0.058 * a, 0.075, 0.045 * a]} castShadow />
      </group>
    </group>
  );
};

export const Character: React.FC<{
  look: Look;
  expr?: Partial<Expr>;
  pose?: Partial<Pose>;
  t?: number; // seconds, drives breathing
  position?: [number, number, number];
  rotationY?: number;
}> = ({look, expr, pose, t = 0, position = [0, 0, 0], rotationY = 0}) => {
  const m = useMaterials(look);
  const e: Expr = {...NEUTRAL, ...expr};
  const p: Pose = {...IDLE, ...pose};
  const w = look.width;
  const breathe = Math.sin(t * 2.1 + look.number.length) * 0.012;
  const neckR = 0.082 * Math.sqrt(look.arms);
  const faceZ = look.beard ? 0.222 : 0.199;

  const head = (
    <group position={[0, 2.02 + breathe * 0.5, 0.0]} rotation={[-e.headPitch, e.headYaw, e.headRoll]}>
      {/* skull + jaw */}
      <mesh geometry={G.sphere} material={m.skin} scale={[0.22, 0.238, 0.22]} castShadow receiveShadow />
      <mesh geometry={G.sphere} material={look.beard ? m.beard : m.skin} position={[0, -0.1, 0.045]} scale={[0.165 * (look.id === 'marcus' ? 1.1 : 1), 0.15, 0.16]} castShadow />
      {look.beard && (
        <>
          <mesh geometry={G.beard} material={m.beard} rotation={[-0.5, 0, 0]} scale={[1, 1.06, 1]} />
          <mesh geometry={G.stache} material={m.beard} position={[0, -0.085, faceZ + 0.008]} rotation={[0.2, 0, Math.PI / 2 - 1.1]} />
        </>
      )}
      {/* ears */}
      <mesh geometry={G.sphere} material={m.skin} position={[0.215, -0.01, -0.01]} scale={[0.024, 0.056, 0.042]} />
      <mesh geometry={G.sphere} material={m.skin} position={[-0.215, -0.01, -0.01]} scale={[0.024, 0.056, 0.042]} />
      {/* nose */}
      <mesh geometry={G.sphere} material={m.skinDark} position={[0, -0.035, 0.212]} scale={[0.036 * (look.id === 'marcus' ? 1.2 : 1), 0.032, 0.034]} castShadow />
      <mesh geometry={G.sphere} material={m.skin} position={[0, 0.0, 0.205]} scale={[0.018, 0.04, 0.02]} />
      {/* eyes */}
      <Eye x={0.078} e={e} m={m} side={1} />
      <Eye x={-0.078} e={e} m={m} side={-1} />
      {/* brows */}
      {[1, -1].map((s) => (
        <mesh
          key={s}
          geometry={G.brow}
          material={m.hair}
          position={[s * 0.082, 0.112 + e.browRaise + (look.coach ? 0.005 : 0), 0.185]}
          rotation={[0.1, s * 0.3, Math.PI / 2 + s * (e.browAngle * 0.5)]}
          scale={look.coach ? [1.25, 1.1, 1.1] : look.id === 'anthony' ? [1.35, 1.05, 1] : [1, 1, 1]}
          castShadow
        />
      ))}
      <Mouth e={e} m={m} z={faceZ} />
      <Hair look={look} m={m} />
      {e.sweat > 0 && e.sweat < 1 && (
        <mesh geometry={G.sphere} material={m.sweat} position={[0.15, 0.13 - e.sweat * 0.2, 0.165 - e.sweat * 0.02]} scale={[0.012, 0.018, 0.012]} />
      )}
    </group>
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={look.height}>
      {/* legs */}
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh geometry={G.sneaker} material={m.shoe} position={[s * 0.14, 0.075, 0.05]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 1, 0.95]} castShadow />
          <mesh geometry={G.sole} material={m.sole} position={[s * 0.14, 0.018, 0.05]} scale={[0.15, 0.036, 0.34]} castShadow />
          <mesh geometry={G.torso} material={look.coach ? m.pants : m.skin} position={[s * 0.14, 0.47, 0]} scale={[0.33 * (look.coach ? 1.25 : look.arms ** 0.5), 0.72, 0.33 * (look.coach ? 1.25 : look.arms ** 0.5)]} castShadow />
          {!look.coach && <mesh geometry={G.cyl} material={m.sock} position={[s * 0.14, 0.19, 0]} scale={[0.092, 0.2, 0.092]} />}
        </group>
      ))}
      {/* shorts / hips */}
      <mesh geometry={G.hips} material={look.coach ? m.pants : m.jersey} position={[0, 1.0, 0]} scale={[w * 0.95, 0.45, 0.78]} castShadow />
      {[1, -1].map((s) => (
        <group key={'short' + s} position={[s * 0.15 * Math.max(1, w * 0.95), 0.78, 0]} rotation={[0, 0, s * 0.06]}>
          <mesh geometry={G.cyl} material={look.coach ? m.pants : m.jersey} scale={[0.17 * (look.coach ? 0.75 : 1) * Math.sqrt(w), 0.4, 0.18]} castShadow />
          {!look.coach && <mesh geometry={G.cyl} material={m.trim} position={[0, -0.185, 0]} scale={[0.173 * Math.sqrt(w), 0.035, 0.183]} />}
        </group>
      ))}
      {/* torso */}
      <group position={[0, 1.33 + breathe, 0]} rotation={[p.lean, p.twist, 0]} scale={[1, 1 + breathe, 1]}>
        <mesh geometry={G.chest} material={m.jersey} scale={[1.18 * w, 1, 0.72]} castShadow receiveShadow />
        <mesh geometry={G.patch} material={m.patch} position={[0, 0.05, 0]} scale={[1.18 * w, 1, 0.72]} />
        <mesh geometry={G.collar} material={m.trim} position={[0, 0.462, 0.025]} rotation={[Math.PI / 2 - 0.3, 0, 0]} scale={[1.25 * w, 1, 1]} />
      </group>
      {/* neck */}
      <mesh geometry={G.cyl} material={m.skin} position={[0, 1.82 - e.gulp * 0.015, 0]} scale={[neckR, 0.22, neckR]} castShadow />
      <Arm side={1} look={look} m={m} swing={p.armL[0]} splay={p.armL[1]} elbow={p.elbowL} />
      <Arm side={-1} look={look} m={m} swing={p.armR[0]} splay={p.armR[1]} elbow={p.elbowR} />
      {head}
    </group>
  );
};

// Small helpers for natural idle motion ------------------------------------
export const blink = (frame: number, seed = 0, period = 97) => {
  const f = (frame + seed * 37) % period;
  if (f < 2) return f / 2;
  if (f < 5) return 1 - (f - 2) / 3;
  return 0;
};

export const wobble = (t: number, seed: number, amp = 1) =>
  (Math.sin(t * 1.3 + seed) * 0.6 + Math.sin(t * 2.7 + seed * 2.1) * 0.4) * amp;
