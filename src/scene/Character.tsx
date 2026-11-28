import React, {useMemo} from 'react';
import * as THREE from 'three';
import {V3, twoBone, v, rand} from './math';
import {jerseyTexture} from './textures';

export type Face = {brows: number; grin: number; mouthO: number; frown: number; lookX?: number};
export type Pose = {
  root: V3; // x, hipY, z
  yaw: number;
  lean: number;
  side: number;
  twist: number;
  footL: V3;
  footR: V3;
  toeL: number;
  toeR: number;
  handL: V3;
  handR: V3;
  headPitch: number;
  headYaw: number;
  face: Face;
};

export type Look = {
  scale: number;
  skin: string;
  jersey: string;
  trim: string;
  team: string;
  num: string;
  hair: 'afro' | 'buzz';
  mustache: boolean;
  shoe: string;
};

// unscaled body proportions (stylized: big head, long limbs)
const B = {
  thigh: 0.46,
  shin: 0.45,
  upper: 0.31,
  fore: 0.29,
  hipW: 0.115,
  shoulderW: 0.25,
  shoulderY: 0.5,
  neckY: 0.74,
};

const tmpQ = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);

/** Cylinder between two points */
const Seg: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; r2?: number; color: string; rough?: number; from?: number; to?: number}> = ({
  a,
  b,
  r,
  r2,
  color,
  rough = 0.6,
  from = 0,
  to = 1,
}) => {
  const d = b.clone().sub(a);
  const len = d.length();
  const p0 = a.clone().add(d.clone().multiplyScalar(from));
  const p1 = a.clone().add(d.clone().multiplyScalar(to));
  const mid = p0.clone().add(p1).multiplyScalar(0.5);
  tmpQ.setFromUnitVectors(UP, d.clone().normalize());
  return (
    <mesh position={mid} quaternion={tmpQ.clone()} castShadow>
      <cylinderGeometry args={[r2 ?? r, r, len * (to - from), 18, 1]} />
      <meshStandardMaterial color={color} roughness={rough} />
    </mesh>
  );
};

const Ball: React.FC<{p: THREE.Vector3; r: number; color: string; rough?: number}> = ({p, r, color, rough = 0.6}) => (
  <mesh position={p} castShadow>
    <sphereGeometry args={[r, 20, 14]} />
    <meshStandardMaterial color={color} roughness={rough} />
  </mesh>
);

const HairAfro: React.FC = () => {
  const blobs = useMemo(() => {
    const out: {p: V3; r: number}[] = [];
    let i = 0;
    while (out.length < 90 && i < 2000) {
      i++;
      const u = rand(i * 1.7);
      const w = rand(i * 3.3);
      const th = u * Math.PI * 2;
      const y = w * 1.1 - 0.15;
      if (y > 1) continue;
      const rr = Math.sqrt(1 - Math.min(1, y * y));
      const x = Math.cos(th) * rr;
      const z = Math.sin(th) * rr;
      // keep the face free
      if (z > 0.3 && y < 0.62) continue;
      if (y < -0.05 && z > -0.2) continue;
      const R = 0.165;
      out.push({p: [x * R * 1.05, y * R * 1.08 + 0.03, z * R * 1.02], r: 0.05 + rand(i * 9.1) * 0.02});
    }
    return out;
  }, []);
  return (
    <group>
      <mesh position={[0, 0.085, -0.045]} scale={[1.07, 0.92, 1.0]} castShadow>
        <sphereGeometry args={[0.17, 24, 18]} />
        <meshStandardMaterial color="#1a110d" roughness={1} />
      </mesh>
      {blobs.map((b, i) => (
        <mesh key={i} position={b.p}>
          <sphereGeometry args={[b.r, 10, 8]} />
          <meshStandardMaterial color={i % 3 === 0 ? '#2a1a12' : '#1a110d'} roughness={1} />
        </mesh>
      ))}
    </group>
  );
};

const HairBuzz: React.FC = () => (
  <mesh position={[0, 0.012, -0.008]} rotation={[-0.35, 0, 0]} castShadow>
    <sphereGeometry args={[0.167, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
    <meshStandardMaterial color="#15100d" roughness={1} />
  </mesh>
);

const Head: React.FC<{look: Look; face: Face}> = ({look, face}) => {
  const skin = look.skin;
  const dark = '#140c08';
  const browY = 0.085 + face.brows * 0.03 - face.frown * 0.008;
  const browRot = face.frown * 0.32 - face.brows * 0.2;
  const lookX = face.lookX ?? 0;
  return (
    <group>
      {/* skull + jaw */}
      <mesh scale={[1, 1.06, 1]} castShadow>
        <sphereGeometry args={[0.16, 32, 24]} />
        <meshStandardMaterial color={skin} roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.075, 0.035]} scale={[1, 0.85, 1]}>
        <sphereGeometry args={[0.115, 24, 16]} />
        <meshStandardMaterial color={skin} roughness={0.55} />
      </mesh>
      {/* cheeks lift with grin */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.075, -0.035 + face.grin * 0.012, 0.11]}>
          <sphereGeometry args={[0.045, 16, 12]} />
          <meshStandardMaterial color={skin} roughness={0.55} />
        </mesh>
      ))}
      {/* ears */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.158, -0.005, -0.01]} scale={[0.5, 1, 0.8]}>
          <sphereGeometry args={[0.04, 12, 10]} />
          <meshStandardMaterial color={skin} roughness={0.6} />
        </mesh>
      ))}
      {/* nose */}
      <mesh position={[0, -0.015, 0.158]} scale={[1.15, 0.9, 1]}>
        <sphereGeometry args={[0.03, 16, 12]} />
        <meshStandardMaterial color={skin} roughness={0.5} />
      </mesh>
      {/* eyes */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.058, 0.03, 0.128]}>
          <mesh scale={[1, 1.1, 0.8]}>
            <sphereGeometry args={[0.036, 18, 14]} />
            <meshStandardMaterial color="#fbf6ef" roughness={0.25} />
          </mesh>
          <mesh position={[lookX * 0.01, 0, 0.026]} scale={[1, 1.1, 0.6]}>
            <sphereGeometry args={[0.021, 16, 12]} />
            <meshStandardMaterial color="#3b2112" roughness={0.2} />
          </mesh>
          <mesh position={[lookX * 0.01, 0, 0.035]} scale={[1, 1, 0.5]}>
            <sphereGeometry args={[0.011, 12, 10]} />
            <meshStandardMaterial color="#050302" roughness={0.1} />
          </mesh>
          <mesh position={[0.008 + lookX * 0.01, 0.01, 0.041]}>
            <sphereGeometry args={[0.005, 8, 6]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {/* upper lid gives attitude */}
          <mesh position={[0, 0.012 + face.brows * 0.006, 0.004]} rotation={[-0.25 - face.frown * 0.25 + face.brows * 0.2, 0, 0]}>
            <sphereGeometry args={[0.039, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.32]} />
            <meshStandardMaterial color={skin} roughness={0.55} />
          </mesh>
          {/* brow */}
          <mesh position={[0, browY - 0.03, 0.03]} rotation={[0, 0, Math.PI / 2 + s * browRot]}>
            <capsuleGeometry args={[0.011, 0.05, 4, 8]} />
            <meshStandardMaterial color={dark} roughness={1} />
          </mesh>
        </group>
      ))}
      {/* brows rotated to be horizontal */}
      {/* mustache */}
      {look.mustache &&
        [-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.024, -0.047, 0.158]} rotation={[0.2, -s * 0.35, Math.PI / 2 + s * 0.28]}>
            <capsuleGeometry args={[0.008, 0.03, 4, 8]} />
            <meshStandardMaterial color={dark} roughness={1} />
          </mesh>
        ))}
      {/* mouth */}
      {face.grin > 0.05 ? (
        <group position={[0, -0.085, 0.138]} rotation={[0.15, 0, 0]}>
          <mesh scale={[1, 0.5 * face.grin + 0.08, 0.35]}>
            <sphereGeometry args={[0.052, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            <meshStandardMaterial color="#3a0f0c" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.002, 0.004]} scale={[0.92, 0.22 * face.grin + 0.03, 0.35]}>
            <sphereGeometry args={[0.052, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            <meshStandardMaterial color="#fffaf0" roughness={0.3} />
          </mesh>
        </group>
      ) : face.mouthO > 0.05 ? (
        <mesh position={[0, -0.09, 0.14]} scale={[0.5, 0.45 + face.mouthO * 0.5, 0.3]}>
          <sphereGeometry args={[0.04, 16, 12]} />
          <meshStandardMaterial color="#2a0a08" roughness={0.6} />
        </mesh>
      ) : (
        <mesh position={[0, -0.088, 0.142]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.008, 0.045, 4, 8]} />
          <meshStandardMaterial color="#3a1410" roughness={0.8} />
        </mesh>
      )}
      {look.hair === 'afro' ? <HairAfro /> : <HairBuzz />}
    </group>
  );
};

const Shoe: React.FC<{p: THREE.Vector3; yaw: number; pitch: number; s: number; color: string}> = ({p, yaw, pitch, s, color}) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <group rotation={[-pitch, 0, 0]} scale={s}>
      {/* sole */}
      <mesh position={[0, -0.07, 0.06]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.45]} castShadow>
        <capsuleGeometry args={[0.058, 0.2, 6, 14]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.5} />
      </mesh>
      {/* upper */}
      <mesh position={[0, -0.035, 0.05]} rotation={[Math.PI / 2, 0, 0]} scale={[0.92, 1, 0.72]} castShadow>
        <capsuleGeometry args={[0.056, 0.17, 6, 14]} />
        <meshStandardMaterial color="#ffffff" roughness={0.45} />
      </mesh>
      {/* accent swoosh-free stripe */}
      <mesh position={[0, -0.03, 0.04]} rotation={[Math.PI / 2, 0, 0]} scale={[0.98, 0.7, 0.3]}>
        <capsuleGeometry args={[0.057, 0.15, 6, 14]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      {/* collar */}
      <mesh position={[0, 0.01, -0.01]}>
        <cylinderGeometry args={[0.064, 0.07, 0.12, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>
    </group>
  </group>
);

export function computeRig(pose: Pose, look: Look) {
  const s = look.scale;
  const root = v(pose.root);
  const yawQ = new THREE.Quaternion().setFromAxisAngle(UP, pose.yaw);
  const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(yawQ);
  const right = new THREE.Vector3(-1, 0, 0).applyQuaternion(yawQ);

  const torsoM = new THREE.Matrix4()
    .makeTranslation(root.x, root.y + 0.04 * s, root.z)
    .multiply(new THREE.Matrix4().makeRotationY(pose.yaw))
    .multiply(new THREE.Matrix4().makeRotationX(pose.lean))
    .multiply(new THREE.Matrix4().makeRotationZ(pose.side))
    .multiply(new THREE.Matrix4().makeRotationY(pose.twist))
    .multiply(new THREE.Matrix4().makeScale(s, s, s));
  const pelvisM = new THREE.Matrix4()
    .makeTranslation(root.x, root.y, root.z)
    .multiply(new THREE.Matrix4().makeRotationY(pose.yaw + pose.twist * 0.3))
    .multiply(new THREE.Matrix4().makeRotationX(pose.lean * 0.25))
    .multiply(new THREE.Matrix4().makeScale(s, s, s));
  const headM = torsoM
    .clone()
    .multiply(new THREE.Matrix4().makeTranslation(0, B.neckY, 0.02))
    .multiply(new THREE.Matrix4().makeRotationY(pose.headYaw))
    .multiply(new THREE.Matrix4().makeRotationX(pose.headPitch - pose.lean * 0.85));

  const shoulder = (side: number) => new THREE.Vector3(side * -B.shoulderW, B.shoulderY, 0).applyMatrix4(torsoM);
  const hip = (side: number) => new THREE.Vector3(side * -B.hipW, -0.02, 0).applyMatrix4(pelvisM);

  const arm = (side: number, target: V3) => {
    const sh = shoulder(side);
    const pole = fwd.clone().multiplyScalar(-1).add(right.clone().multiplyScalar(side * 0.8)).add(new THREE.Vector3(0, -0.4, 0));
    const {joint, end} = twoBone(sh, v(target), B.upper * s, B.fore * s, pole);
    return {sh, el: joint, hand: end};
  };
  const leg = (side: number, target: V3) => {
    const hp = hip(side);
    const pole = fwd.clone().add(right.clone().multiplyScalar(side * 0.25));
    const {joint, end} = twoBone(hp, v(target), B.thigh * s, B.shin * s, pole);
    return {hp, kn: joint, an: end};
  };
  return {
    torsoM,
    pelvisM,
    headM,
    armR: arm(1, pose.handR),
    armL: arm(-1, pose.handL),
    legR: leg(1, pose.footR),
    legL: leg(-1, pose.footL),
  };
}

export const Character: React.FC<{pose: Pose; look: Look}> = ({pose, look}) => {
  const s = look.scale;
  const rig = computeRig(pose, look);
  const jt = jerseyTexture(look.jersey, look.trim, look.team, look.num);
  const skin = look.skin;

  const limbArm = (a: typeof rig.armR, key: string) => (
    <group key={key}>
      <Ball p={a.sh} r={0.085 * s} color={skin} rough={0.55} />
      <Seg a={a.sh} b={a.el} r={0.078 * s} r2={0.06 * s} color={skin} rough={0.55} />
      <Ball p={a.el} r={0.06 * s} color={skin} rough={0.55} />
      <Seg a={a.el} b={a.hand} r={0.06 * s} r2={0.047 * s} color={skin} rough={0.55} />
      {/* wristband */}
      <Seg a={a.el} b={a.hand} r={0.054 * s} color="#ffffff" rough={0.9} from={0.72} to={0.9} />
      <mesh position={a.hand} scale={[1, 1.25, 0.8]} castShadow>
        <sphereGeometry args={[0.068 * s, 16, 12]} />
        <meshStandardMaterial color={skin} roughness={0.55} />
      </mesh>
    </group>
  );
  const limbLeg = (l: typeof rig.legR, toe: number, key: string) => (
    <group key={key}>
      <Seg a={l.hp} b={l.kn} r={0.1 * s} r2={0.075 * s} color={skin} rough={0.55} />
      {/* shorts leg */}
      <Seg a={l.hp} b={l.kn} r={0.135 * s} r2={0.13 * s} color={look.jersey} rough={0.7} from={-0.12} to={0.55} />
      <Seg a={l.hp} b={l.kn} r={0.133 * s} color={look.trim} rough={0.7} from={0.5} to={0.56} />
      <Ball p={l.kn} r={0.075 * s} color={skin} rough={0.55} />
      <Seg a={l.kn} b={l.an} r={0.072 * s} r2={0.052 * s} color={skin} rough={0.55} />
      {/* vintage tube socks */}
      <Seg a={l.kn} b={l.an} r={0.066 * s} r2={0.058 * s} color="#f6f3ec" rough={0.95} from={0.45} to={1} />
      <Seg a={l.kn} b={l.an} r={0.07 * s} color={look.trim === '#ffffff' ? look.jersey : look.trim} rough={0.95} from={0.5} to={0.54} />
      <Seg a={l.kn} b={l.an} r={0.069 * s} color={look.trim === '#ffffff' ? look.jersey : look.trim} rough={0.95} from={0.57} to={0.61} />
      <Shoe p={l.an} yaw={pose.yaw} pitch={toe} s={s} color={look.shoe} />
    </group>
  );

  return (
    <group>
      {/* torso */}
      <group matrixAutoUpdate={false} matrix={rig.torsoM}>
        <mesh position={[0, 0.3, 0]} scale={[1, 1, 0.68]} castShadow>
          <cylinderGeometry args={[0.235, 0.19, 0.64, 32, 1, true, -Math.PI, Math.PI * 2]} />
          <meshStandardMaterial map={jt} roughness={0.75} side={THREE.DoubleSide} />
        </mesh>
        {/* chest cap / shoulders */}
        <mesh position={[0, 0.6, 0]} scale={[1, 0.35, 0.68]} castShadow>
          <sphereGeometry args={[0.235, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={look.jersey} roughness={0.75} />
        </mesh>
        {/* collar trim */}
        <mesh position={[0, 0.66, 0.0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.75, 1]}>
          <torusGeometry args={[0.085, 0.014, 8, 24]} />
          <meshStandardMaterial color={look.trim} roughness={0.7} />
        </mesh>
        {/* neck */}
        <mesh position={[0, 0.68, 0.01]}>
          <cylinderGeometry args={[0.068, 0.078, 0.14, 16]} />
          <meshStandardMaterial color={skin} roughness={0.55} />
        </mesh>
      </group>
      {/* waist / shorts */}
      <group matrixAutoUpdate={false} matrix={rig.pelvisM}>
        <mesh position={[0, 0.04, 0]} scale={[1, 1, 0.72]} castShadow>
          <cylinderGeometry args={[0.19, 0.2, 0.2, 28]} />
          <meshStandardMaterial color={look.jersey} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.14, 0]} scale={[1, 1, 0.72]}>
          <cylinderGeometry args={[0.186, 0.19, 0.04, 28]} />
          <meshStandardMaterial color={look.trim} roughness={0.7} />
        </mesh>
      </group>
      {/* head */}
      <group matrixAutoUpdate={false} matrix={rig.headM}>
        <group position={[0, 0.15, 0.01]}>
          <Head look={look} face={pose.face} />
        </group>
      </group>
      {limbArm(rig.armR, 'ar')}
      {limbArm(rig.armL, 'al')}
      {limbLeg(rig.legR, pose.toeR, 'lr')}
      {limbLeg(rig.legL, pose.toeL, 'll')}
    </group>
  );
};

export const PLAYER_LOOK: Look = {
  scale: 1,
  skin: '#5a3320',
  jersey: '#c8102e',
  trim: '#ffffff',
  team: 'CHICAGO',
  num: '10',
  hair: 'afro',
  mustache: true,
  shoe: '#c8102e',
};

export const DEFENDER_LOOK: Look = {
  scale: 1.12,
  skin: '#8a5636',
  jersey: '#1f4fbf',
  trim: '#ffffff',
  team: 'BAY CITY',
  num: '4',
  hair: 'buzz',
  mustache: false,
  shoe: '#1f4fbf',
};
