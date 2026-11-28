import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ballPos, ballSpin, BALL_R, gapAt, playerPose, RELEASE} from './choreo';
import {ballTexture, glowTexture, labelTexture} from './textures';
import {clamp, rand, remap, out} from './math';

export const Basketball: React.FC<{a: number}> = ({a}) => {
  const p = ballPos(a);
  const t = ballTexture();
  return (
    <mesh position={p} rotation={[ballSpin(a), 0.4, 0.2]} castShadow>
      <sphereGeometry args={[BALL_R, 32, 24]} />
      <meshStandardMaterial map={t} roughness={0.62} />
    </mesh>
  );
};

/** Chevron arrow shape lying flat on the floor, pointing towards -z (local) */
function chevronShape() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.28);
  s.lineTo(0.32, -0.06);
  s.lineTo(0.2, -0.06);
  s.lineTo(0, 0.14);
  s.lineTo(-0.2, -0.06);
  s.lineTo(-0.32, -0.06);
  s.closePath();
  return s;
}

const Chevron: React.FC<{pos: [number, number, number]; dir: number; color: string; opacity: number; scale?: number}> = ({pos, dir, color, opacity, scale = 1}) => {
  const geo = useMemo(() => new THREE.ShapeGeometry(chevronShape()), []);
  if (opacity <= 0.001) return null;
  return (
    <group position={pos} rotation={[0, dir, 0]} scale={scale}>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <sprite position={[0, 0.02, -0.06]} scale={[0.9, 0.9, 1]}>
        <spriteMaterial map={glowTexture()} color={color} transparent opacity={opacity * 0.35} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  );
};

/** Forward momentum arrows during the fake drive (pushing the defender back) */
const MomentumArrows: React.FC<{a: number}> = ({a}) => {
  const vis = remap(a, 4.05, 4.3, 0, 1) * (1 - remap(a, 5.15, 5.4, 0, 1));
  const back = remap(a, 5.25, 5.45, 0, 1) * (1 - remap(a, 6.3, 6.6, 0, 1));
  const items: React.ReactNode[] = [];
  if (vis > 0) {
    for (let i = 0; i < 5; i++) {
      const k = ((a * 1.6 + i / 5) % 1);
      const z = 6.9 - k * 2.6;
      const fade = Math.sin(k * Math.PI);
      items.push(<Chevron key={`f${i}`} pos={[0.55, 0.012, z]} dir={0} color="#ffb347" opacity={vis * fade * 0.9} scale={0.9} />);
    }
  }
  if (back > 0) {
    for (let i = 0; i < 5; i++) {
      const k = ((a * 1.4 + i / 5) % 1);
      const z = 6.0 + k * 2.2;
      items.push(<Chevron key={`b${i}`} pos={[0.6, 0.012, z]} dir={Math.PI} color="#5fe3ff" opacity={back * Math.sin(k * Math.PI) * 0.9} scale={0.9} />);
    }
  }
  return <>{items}</>;
};

/** Skid streak + sparks at the planted sneaker */
const PlantFX: React.FC<{a: number}> = ({a}) => {
  const t = a - 5.08;
  if (t < 0 || t > 0.7) return null;
  const g = glowTexture();
  const f = 1 - t / 0.7;
  const parts = [];
  for (let i = 0; i < 26; i++) {
    const ang = rand(i) * Math.PI - Math.PI / 2;
    const sp = 0.6 + rand(i * 3) * 1.4;
    const x = 0.84 + Math.sin(ang) * sp * t * 0.6;
    const z = 5.86 + Math.abs(Math.cos(ang)) * sp * t * 0.5;
    const y = 0.02 + sp * t * 0.9 - 2.5 * t * t;
    if (y < 0) continue;
    parts.push(
      <sprite key={i} position={[x, y, z]} scale={[0.05, 0.05, 1]}>
        <spriteMaterial map={g} color={i % 3 ? '#ffd38a' : '#ffffff'} transparent opacity={f} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>,
    );
  }
  return (
    <group>
      {/* skid mark glow */}
      <mesh position={[0.84, 0.006, 5.95]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.12, 0.42]} />
        <meshBasicMaterial map={g} color="#ffb070" transparent opacity={0.8 * f} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* shock ring */}
      <mesh position={[0.84, 0.008, 5.82]} rotation={[-Math.PI / 2, 0, 0]} scale={0.2 + t * 1.6}>
        <ringGeometry args={[0.85, 1, 48]} />
        <meshBasicMaterial color="#ffe0a0" transparent opacity={0.6 * f} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {parts}
    </group>
  );
};

/** Glowing orb marking the shooter's center of gravity during the shift */
const CenterOfGravity: React.FC<{a: number}> = ({a}) => {
  const vis = remap(a, 5.1, 5.25, 0, 1) * (1 - remap(a, 6.1, 6.3, 0, 1));
  if (vis <= 0) return null;
  const p = playerPose(a);
  const g = glowTexture();
  return (
    <group>
      {/* projection on the floor */}
      <mesh position={[p.root[0], 0.01, p.root[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.16, 0.2, 40]} />
        <meshBasicMaterial color="#7fe8ff" transparent opacity={vis * 0.8} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Distance marker on the floor between defender and shooter */
const DistanceMarker: React.FC<{a: number}> = ({a}) => {
  const grow = remap(a, 6.45, 6.62, 0, 1, out);
  const vis = 1 - remap(a, 7.3, 7.5, 0, 1);
  if (grow <= 0 || vis <= 0) return null;
  const {pz, dz, gap} = gapAt(Math.min(a, 7.1));
  const z0 = dz + 0.12;
  const z1 = z0 + (pz - 0.12 - z0) * grow;
  const len = Math.max(0.01, z1 - z0);
  const x = 0.55;
  const label = labelTexture(`${gap.toFixed(1)} M  OPEN`);
  const g = glowTexture();
  const color = '#ffc864';
  return (
    <group>
      <mesh position={[x, 0.01, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.1, len]} />
        <meshBasicMaterial color={color} transparent opacity={vis} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[x, 0.009, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.4, len + 0.3]} />
        <meshBasicMaterial map={g} color={color} transparent opacity={vis * 0.8} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {[z0, z1].map((z, i) => (
        <mesh key={i} position={[x, 0.011, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.5, 0.04]} />
          <meshBasicMaterial color={color} transparent opacity={vis * (i === 1 ? grow : 1)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {grow > 0.95 && (
        <sprite position={[x + 0.5, 0.45, (z0 + z1) / 2]} scale={[1.7, 0.42, 1]}>
          <spriteMaterial map={label} transparent opacity={vis * remap(a, 6.6, 6.7, 0, 1)} depthWrite={false} toneMapped={false} />
        </sprite>
      )}
    </group>
  );
};

/** Soft glowing arc trail behind the ball */
const BallTrail: React.FC<{a: number}> = ({a}) => {
  if (a < RELEASE + 0.02 || a > RELEASE + 1.6) return null;
  const g = glowTexture();
  const items = [];
  const fadeAll = 1 - clamp((a - (RELEASE + 1.25)) / 0.35);
  for (let i = 1; i <= 26; i++) {
    const tt = a - i * 0.025;
    if (tt < RELEASE) break;
    const p = ballPos(tt);
    const f = (1 - i / 26) * fadeAll;
    items.push(
      <sprite key={i} position={p} scale={[0.22 * f + 0.05, 0.22 * f + 0.05, 1]}>
        <spriteMaterial map={g} color="#ffb768" transparent opacity={0.55 * f} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>,
    );
  }
  return <>{items}</>;
};

export const Effects: React.FC<{a: number; shot: number}> = ({a, shot}) => (
  <>
    {(shot === 1 || shot === 2) && <MomentumArrows a={a} />}
    {shot === 2 && <PlantFX a={a} />}
    {shot === 2 && <CenterOfGravity a={a} />}
    {shot === 3 && <DistanceMarker a={a} />}
    {(shot === 4 || shot === 3) && <BallTrail a={a} />}
  </>
);
