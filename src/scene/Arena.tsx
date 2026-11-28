import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {COURT, courtTexture, crowdTexture, coneTexture, glowTexture} from './textures';
import {RIM, SWISH, ballPos} from './choreo';
import {rand, clamp} from './math';

export const SceneSetup: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    (scene as unknown as {environmentIntensity: number}).environmentIntensity = 0.28;
    scene.background = new THREE.Color('#140b07');
    scene.fog = new THREE.Fog('#24140d', 18, 46);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
  }, [gl, scene]);
  return null;
};

const Lights: React.FC = () => {
  const main = useMemo(() => {
    const l = new THREE.SpotLight('#ffd7a3', 700, 40, 0.42, 0.7, 1.6);
    l.position.set(3.5, 13, 10);
    l.target.position.set(0.5, 0, 5.8);
    l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024);
    l.shadow.bias = -0.0004;
    l.shadow.camera.near = 4;
    l.shadow.camera.far = 30;
    return l;
  }, []);
  const hoopSpot = useMemo(() => {
    const l = new THREE.SpotLight('#ffe2b8', 380, 30, 0.35, 0.8, 1.6);
    l.position.set(-2, 12, 3);
    l.target.position.set(0, 2.5, 0);
    return l;
  }, []);
  const rim = useMemo(() => {
    const l = new THREE.SpotLight('#9cc4ff', 520, 30, 0.5, 0.9, 1.6);
    l.position.set(-1.5, 7, -3);
    l.target.position.set(0.5, 1, 6.5);
    return l;
  }, []);
  const warmFill = useMemo(() => {
    const l = new THREE.SpotLight('#ff9f5a', 380, 30, 0.6, 0.9, 1.6);
    l.position.set(-7, 6, 9);
    l.target.position.set(0.5, 1, 6.2);
    return l;
  }, []);
  return (
    <>
      <hemisphereLight args={['#ffdcb0', '#3b2013', 0.6]} />
      <ambientLight intensity={0.12} color="#ffcf9e" />
      {[main, hoopSpot, rim, warmFill].map((l, i) => (
        <React.Fragment key={i}>
          <primitive object={l} />
          <primitive object={l.target} />
        </React.Fragment>
      ))}
    </>
  );
};

const Floor: React.FC = () => {
  const t = courtTexture();
  const w = COURT.x1 - COURT.x0;
  const h = COURT.z1 - COURT.z0;
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(COURT.x0 + COURT.x1) / 2, 0, (COURT.z0 + COURT.z1) / 2]} receiveShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={t} roughness={0.38} metalness={0.0} envMapIntensity={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 8]}>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#2a1610" roughness={0.8} />
      </mesh>
    </>
  );
};

const Crowd: React.FC<{cheer: number; t: number}> = ({cheer, t}) => {
  const seated = crowdTexture(0);
  const up = crowdTexture(1);
  const bounce = cheer > 0 ? Math.abs(Math.sin(t * 9)) * 0.004 * cheer : 0;
  up.offset.y = -bounce;
  return (
    <group position={[0, 0, 6]}>
      <mesh position={[0, 5.8, 0]}>
        <cylinderGeometry args={[25, 15.5, 10.5, 96, 1, true]} />
        <meshBasicMaterial map={seated} side={THREE.BackSide} fog toneMapped={false} color="#d8b89a" />
      </mesh>
      <mesh position={[0, 5.8, 0]} scale={[0.998, 1, 0.998]}>
        <cylinderGeometry args={[25, 15.5, 10.5, 96, 1, true]} />
        <meshBasicMaterial map={up} side={THREE.BackSide} transparent opacity={cheer} fog toneMapped={false} color="#f0d2b0" depthWrite={false} />
      </mesh>
      {/* courtside LED ring */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[15.2, 15.2, 0.9, 96, 1, true]} />
        <meshStandardMaterial color="#5a0f12" emissive="#b3141c" emissiveIntensity={0.55 + cheer * 0.6} side={THREE.BackSide} />
      </mesh>
      {/* upper deck darkness */}
      <mesh position={[0, 16, 0]}>
        <cylinderGeometry args={[30, 25, 11, 64, 1, true]} />
        <meshBasicMaterial color="#0d0705" side={THREE.BackSide} />
      </mesh>
    </group>
  );
};

/** Camera flashes popping in the stands */
const Flashes: React.FC<{t: number; amount: number}> = ({t, amount}) => {
  const g = glowTexture();
  if (amount <= 0) return null;
  const items = [];
  for (let i = 0; i < 60; i++) {
    const period = 0.6 + rand(i) * 1.2;
    const ph = ((t + rand(i * 3) * 5) % period) / period;
    const on = ph < 0.08 ? 1 - ph / 0.08 : 0;
    if (on <= 0) continue;
    const ang = rand(i * 7) * Math.PI * 2;
    const r = 19 + rand(i * 2) * 3;
    const y = 2 + rand(i * 5) * 6;
    items.push(
      <sprite key={i} position={[Math.cos(ang) * r, y, 6 + Math.sin(ang) * r]} scale={[1.1, 1.1, 1]}>
        <spriteMaterial map={g} color="#ffffff" transparent opacity={on * amount} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>,
    );
  }
  return <>{items}</>;
};

const LightCones: React.FC = () => {
  const ct = coneTexture();
  const cones: [number, number, number][] = [
    [3.5, 13, 10],
    [-2, 12.5, 3],
    [6, 13, 2],
    [-6, 13, 9],
  ];
  return (
    <>
      {cones.map((p, i) => (
        <mesh key={i} position={[p[0] * 0.8, p[1] / 2 + 0.6, p[2]]}>
          <cylinderGeometry args={[0.25, 3.4, p[1] - 1, 32, 1, true]} />
          <meshBasicMaterial map={ct} color="#ffcf8a" transparent opacity={0.07} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} fog={false} />
        </mesh>
      ))}
      {cones.map((p, i) => (
        <sprite key={`s${i}`} position={[p[0] * 0.8, p[1] + 0.2, p[2]]} scale={[2.2, 2.2, 1]}>
          <spriteMaterial map={glowTexture()} color="#ffe3b5" transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </sprite>
      ))}
    </>
  );
};

/** Hoop with animated net */
const Net: React.FC<{a: number}> = ({a}) => {
  const geom = useMemo(() => new THREE.BufferGeometry(), []);
  const rings = 7;
  const strands = 14;
  const depth = 0.44;
  const t = a - SWISH;
  const ball = ballPos(a);
  const pos: number[] = [];
  const pt = (si: number, ri: number) => {
    const k = ri / (rings - 1);
    let r = 0.225 * (1 - k) + 0.14 * k;
    let y = -k * depth;
    // ball pushing through
    const by = ball[1] - RIM[1];
    const near = Math.exp(-Math.pow((y - by) / 0.12, 2)) * (t > -0.05 && t < 0.35 ? 1 : 0);
    r = Math.max(r, near * 0.17);
    // swish ripple
    if (t > 0) {
      const decay = Math.exp(-t * 3.2);
      y -= Math.sin(t * 22 - k * 3) * 0.05 * decay * k;
      r += Math.sin(t * 18 + k * 4) * 0.025 * decay * k;
      y -= 0.06 * decay * k * clamp(t * 8);
    }
    const ang = (si / strands) * Math.PI * 2 + (ri % 2) * (Math.PI / strands);
    return [Math.cos(ang) * r, y, Math.sin(ang) * r];
  };
  for (let ri = 0; ri < rings - 1; ri++) {
    for (let si = 0; si < strands; si++) {
      const p0 = pt(si, ri);
      const p1 = pt(si, ri + 1);
      const p2 = pt((si + (ri % 2 === 0 ? 0 : 1)) % strands, ri + 1);
      const p3 = pt((si + (ri % 2 === 0 ? strands - 1 : 0)) % strands, ri + 1);
      void p1;
      pos.push(...p0, ...p2, ...p0, ...p3);
    }
  }
  geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geom.attributes.position.needsUpdate = true;
  return (
    <lineSegments geometry={geom} position={RIM}>
      <lineBasicMaterial color="#fffaf2" />
    </lineSegments>
  );
};

const Hoop: React.FC<{a: number}> = ({a}) => {
  const glow = a > SWISH && a < SWISH + 1.2 ? Math.exp(-(a - SWISH) * 2.5) : 0;
  return (
    <group>
      {/* rim */}
      <mesh position={RIM} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.23, 0.012, 10, 40]} />
        <meshStandardMaterial color="#ff5a1f" emissive="#ff5a1f" emissiveIntensity={0.15 + glow * 2.5} roughness={0.35} metalness={0.4} />
      </mesh>
      {/* bracket */}
      <mesh position={[0, RIM[1] - 0.04, -0.3]}>
        <boxGeometry args={[0.14, 0.06, 0.16]} />
        <meshStandardMaterial color="#ff5a1f" roughness={0.4} metalness={0.4} />
      </mesh>
      {/* backboard */}
      <mesh position={[0, 3.45, -0.38]}>
        <boxGeometry args={[1.8, 1.05, 0.03]} />
        <meshPhysicalMaterial color="#d8eefc" transparent opacity={0.22} roughness={0.05} transmission={0} />
      </mesh>
      {[
        [0, 3.97, 1.8, 0.05],
        [0, 2.93, 1.8, 0.05],
        [-0.875, 3.45, 0.05, 1.05],
        [0.875, 3.45, 0.05, 1.05],
        [0, 3.2, 0.59, 0.04],
        [0, 3.6, 0.59, 0.04],
        [-0.295, 3.4, 0.04, 0.45],
        [0.295, 3.4, 0.04, 0.45],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, -0.36]}>
          <boxGeometry args={[w, h, 0.012]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.15} />
        </mesh>
      ))}
      {/* support */}
      <mesh position={[0, 3.9, -1.3]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.18, 0.18, 2.2]} />
        <meshStandardMaterial color="#202024" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0, 2.2, -2.2]}>
        <boxGeometry args={[0.3, 4.4, 0.3]} />
        <meshStandardMaterial color="#202024" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.5, -2.6]}>
        <boxGeometry args={[1.6, 1.0, 1.6]} />
        <meshStandardMaterial color="#8a1018" roughness={0.6} />
      </mesh>
      <Net a={a} />
      {glow > 0 && (
        <sprite position={RIM} scale={[1.6 * glow + 0.4, 1.6 * glow + 0.4, 1]}>
          <spriteMaterial map={glowTexture()} color="#ffb062" transparent opacity={glow} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </sprite>
      )}
    </group>
  );
};

export const Arena: React.FC<{a: number; t: number; cheer: number}> = ({a, t, cheer}) => (
  <>
    <SceneSetup />
    <Lights />
    <Floor />
    <Crowd cheer={cheer} t={t} />
    <Flashes t={t} amount={cheer} />
    <LightCones />
    <Hoop a={a} />
  </>
);
