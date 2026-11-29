import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {T, clamp, range, smooth, darkness, boost, story} from '../timeline';
import {BALL_R, BallState, RIM, RIM_R} from './rig';
import {FLOOR, ballTexture, beamTexture, courtTexture, glowTexture, ringTexture} from './textures';

export const Floor: React.FC = () => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({map: courtTexture(), roughness: 0.3, metalness: 0.0}), []);
  const w = FLOOR.x1 - FLOOR.x0;
  const d = FLOOR.z1 - FLOOR.z0;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (FLOOR.z0 + FLOOR.z1) / 2]} material={mat} receiveShadow>
      <planeGeometry args={[w, d]} />
    </mesh>
  );
};

export const Ball: React.FC<{b: BallState}> = ({b}) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({map: ballTexture(), roughness: 0.62}), []);
  const geo = useMemo(() => new THREE.SphereGeometry(BALL_R, 48, 32), []);
  return (
    <group position={b.pos} scale={[1 + (1 - b.squash) * 0.5, b.squash, 1 + (1 - b.squash) * 0.5]}>
      <mesh geometry={geo} material={mat} rotation={b.rot} castShadow />
    </group>
  );
};

// ---------------- Netz ----------------
const RINGS = 7;
const STRANDS = 12;
const NET_LEN = 0.44;
function netNodes(t: number, ball: THREE.Vector3) {
  const s = story(t);
  const tau = s - T.release; // >1: Ball im Netz
  const after = Math.max(0, tau - 1);
  const nodes: THREE.Vector3[][] = [];
  for (let k = 0; k < RINGS; k++) {
    const v = k / (RINGS - 1);
    const y0 = RIM.y - v * NET_LEN;
    let r = RIM_R * (1 - 0.42 * v);
    // Ball drückt das Netz auf
    const dy = y0 - ball.y;
    const push = Math.exp(-(dy * dy) / (0.12 * 0.12));
    const inside = Math.hypot(ball.x - RIM.x, ball.z - RIM.z) < 0.15;
    if (inside && tau > 0.9) r = Math.max(r, (BALL_R + 0.012) * push + r * (1 - push));
    // Nachschwingen & Hochschnappen ("Swish")
    const wob = after > 0 ? Math.exp(-after * 3.2) : 0;
    const lift = after > 0 ? 0.07 * v * v * Math.sin(after * 11) * wob : 0;
    const sway = after > 0 ? 0.035 * v * Math.sin(after * 9 + 0.5) * wob : 0;
    const ring: THREE.Vector3[] = [];
    for (let i = 0; i < STRANDS; i++) {
      const a = ((i + (k % 2) * 0.5) / STRANDS) * Math.PI * 2;
      ring.push(new THREE.Vector3(RIM.x + Math.cos(a) * r, y0 + lift, RIM.z + Math.sin(a) * r - sway));
    }
    nodes.push(ring);
  }
  return nodes;
}

const Net: React.FC<{t: number; ball: THREE.Vector3}> = ({t, ball}) => {
  const count = (RINGS - 1) * STRANDS * 2;
  const {mesh} = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.0035, 0.0035, 1, 5, 1, true);
    const mat = new THREE.MeshStandardMaterial({color: '#f4f2ee', roughness: 0.9});
    const m = new THREE.InstancedMesh(geo, mat, count);
    m.frustumCulled = false;
    return {mesh: m};
  }, [count]);
  const nodes = netNodes(t, ball);
  const up = new THREE.Vector3(0, 1, 0);
  const mtx = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  let n = 0;
  for (let k = 0; k < RINGS - 1; k++) {
    for (let i = 0; i < STRANDS; i++) {
      const a = nodes[k][i];
      const odd = k % 2 === 1;
      const b1 = nodes[k + 1][i];
      const b2 = nodes[k + 1][(i + (odd ? 1 : -1) + STRANDS) % STRANDS];
      for (const b of [b1, b2]) {
        const dir = b.clone().sub(a);
        const len = dir.length();
        q.setFromUnitVectors(up, dir.normalize());
        mtx.compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, len, 1));
        mesh.setMatrixAt(n++, mtx);
      }
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

export const Hoop: React.FC<{t: number; ball: THREE.Vector3}> = ({t, ball}) => {
  const m = useMemo(() => {
    const rim = new THREE.MeshStandardMaterial({color: '#e2531d', roughness: 0.35, metalness: 0.6, emissive: new THREE.Color('#ff6a1a'), emissiveIntensity: 0});
    const glass = new THREE.MeshPhysicalMaterial({color: '#cfe3ea', roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false});
    const white = new THREE.MeshStandardMaterial({color: '#f5f3ee', roughness: 0.5});
    const dark = new THREE.MeshStandardMaterial({color: '#4a4542', roughness: 0.5, metalness: 0.4});
    const pad = new THREE.MeshStandardMaterial({color: '#a3121f', roughness: 0.8});
    return {rim, glass, white, dark, pad};
  }, []);
  const bbZ = RIM.z - 0.38;
  // Ring glüht leicht, solange der Fokus auf ihm liegt
  m.rim.emissiveIntensity = 0.35 * smooth(range(t, 8.4, 10)) * (1 - smooth(range(t, 26.0, 27.0)));
  const border = 0.05;
  const bw = 1.8;
  const bh = 1.05;
  const by = RIM.y + 0.15 + bh / 2 - 0.15;
  return (
    <group>
      <mesh material={m.rim} position={RIM} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[RIM_R, 0.011, 16, 64]} />
      </mesh>
      {/* Halterung */}
      <mesh material={m.rim} position={[0, RIM.y - 0.02, bbZ + 0.075]}>
        <boxGeometry args={[0.16, 0.05, 0.15]} />
      </mesh>
      {/* Brett */}
      <mesh material={m.glass} position={[0, by, bbZ]}>
        <boxGeometry args={[bw, bh, 0.03]} />
      </mesh>
      {[
        [0, by + bh / 2 - border / 2, bw, border],
        [0, by - bh / 2 + border / 2, bw, border],
        [-bw / 2 + border / 2, by, border, bh],
        [bw / 2 - border / 2, by, border, bh],
        // kleines Rechteck
        [0, RIM.y + 0.45 - 0.025, 0.59, 0.05],
        [0, RIM.y + 0.025, 0.59, 0.05],
        [-0.27, RIM.y + 0.225, 0.05, 0.45],
        [0.27, RIM.y + 0.225, 0.05, 0.45],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} material={m.white} position={[x, y, bbZ - 0.017]}>
          <boxGeometry args={[w, h, 0.006]} />
        </mesh>
      ))}
      {/* Ständer: Pfosten + Ausleger */}
      <mesh material={m.dark} position={[0, by, bbZ + 0.12]}>
        <boxGeometry args={[0.36, 0.3, 0.2]} />
      </mesh>
      <mesh material={m.dark} position={[0, by, (bbZ + 0.2 - 6.6) / 2]}>
        <boxGeometry args={[0.16, 0.18, -6.6 - bbZ - 0.2]} />
      </mesh>
      <mesh material={m.dark} position={[0, (by + 1.1) / 2, -6.6]}>
        <boxGeometry args={[0.24, by - 1.1, 0.24]} />
      </mesh>
      <mesh material={m.pad} position={[0, 0.55, -6.8]} castShadow>
        <boxGeometry args={[1.0, 1.1, 1.2]} />
      </mesh>
      <Net t={t} ball={ball} />
    </group>
  );
};

/** Goldorange Fokus-Ringe, die sich auf den Korb zusammenziehen */
export const FocusRings: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: ringTexture(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
        color: '#ffb04a',
      }),
    []
  );
  const glowMat = useMemo(
    () => new THREE.MeshBasicMaterial({map: glowTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: '#ff9a3a'}),
    []
  );
  const on = smooth(range(t, 8.2, 9.6)) * (1 - smooth(range(t, 25.4, 26.2)));
  const burst = t > T.swish ? range(t, T.swish, T.swish + 0.9) : 0;
  const rings = [0, 1, 2].map((i) => {
    const ph = ((t * 0.32 + i / 3) % 1 + 1) % 1; // 0 außen → 1 innen
    const r = 1.35 - ph * 1.0;
    const a = Math.sin(ph * Math.PI) * on * 0.85;
    return {r, a};
  });
  const q = camera.quaternion.clone();
  return (
    <group position={RIM}>
      {rings.map((r, i) => {
        const m2 = mat.clone();
        m2.opacity = r.a;
        return (
          <mesh key={i} material={m2} quaternion={q} scale={[r.r, r.r, 1]} renderOrder={10}>
            <planeGeometry args={[1, 1]} />
          </mesh>
        );
      })}
      {/* statischer innerer Fokusring direkt um den Ring */}
      {(() => {
        const m3 = mat.clone();
        m3.opacity = on * (0.55 + 0.15 * Math.sin(t * 3));
        return (
          <mesh material={m3} quaternion={q} scale={[0.62, 0.62, 1]} renderOrder={10}>
            <planeGeometry args={[1, 1]} />
          </mesh>
        );
      })()}
      {(() => {
        const m4 = glowMat.clone();
        m4.opacity = on * 0.35;
        return (
          <mesh material={m4} quaternion={q} scale={[0.9, 0.9, 1]} renderOrder={9}>
            <planeGeometry args={[1, 1]} />
          </mesh>
        );
      })()}
      {/* Druckwelle beim Treffer */}
      {burst > 0 && burst < 1 && (() => {
        const m5 = mat.clone();
        m5.opacity = (1 - burst) * 0.9;
        const s = 0.5 + burst * 3.5;
        return (
          <mesh material={m5} quaternion={q} scale={[s, s, 1]} renderOrder={10}>
            <planeGeometry args={[1, 1]} />
          </mesh>
        );
      })()}
    </group>
  );
};

/** Volumetrischer Spot-Kegel auf den Spieler */
export const Beam: React.FC<{t: number; target: THREE.Vector3}> = ({t, target}) => {
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({map: beamTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, color: '#ffcf96'}),
    []
  );
  const d = darkness(t);
  mat.opacity = 0.05 + 0.12 * d - (t > T.roar ? 0.03 : 0);
  const top = new THREE.Vector3(0.6, 15, 1.2);
  const bottom = new THREE.Vector3(target.x, 0, target.z);
  const dir = top.clone().sub(bottom);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <mesh material={mat} position={bottom.clone().add(top).multiplyScalar(0.5)} quaternion={q}>
      <cylinderGeometry args={[0.05, 1.25, len, 48, 1, true]} />
    </mesh>
  );
};

/** Licht-Setup für Vordergrund (Spieler, Korb, Boden) */
export const Lights: React.FC<{t: number; chest: THREE.Vector3}> = ({t, chest}) => {
  const d = darkness(t);
  const bst = boost(t);
  const {key, rim, keyTarget, rimTarget} = useMemo(() => {
    const key = new THREE.SpotLight('#ffd49a', 1, 0, 0.32, 0.65, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    key.shadow.camera.near = 4;
    key.shadow.camera.far = 30;
    const rim = new THREE.SpotLight('#ff9d55', 1, 0, 0.4, 0.8, 0);
    const keyTarget = new THREE.Object3D();
    const rimTarget = new THREE.Object3D();
    key.target = keyTarget;
    rim.target = rimTarget;
    return {key, rim, keyTarget, rimTarget};
  }, []);
  key.position.set(3.2, 11, -4.5);
  keyTarget.position.copy(chest).add(new THREE.Vector3(0, -0.4, 0));
  key.intensity = 3.4 + 1.0 * bst;
  rim.position.set(-2.8, 7.5, 5.5);
  rimTarget.position.copy(chest);
  rim.intensity = 2.6 + 1.0 * d + bst;
  return (
    <>
      <primitive object={key} />
      <primitive object={keyTarget} />
      <primitive object={rim} />
      <primitive object={rimTarget} />
      <hemisphereLight args={['#ffe3bd', '#3a2414', (0.75 - 0.5 * d + 0.6 * bst) * 1.0]} />
      <directionalLight position={[2, 20, -6]} intensity={1.1 - 0.85 * d + 1.0 * bst} color="#ffe6c2" />
      <directionalLight position={[-3, 2.5, -4]} intensity={0.45 - 0.15 * d} color="#ffc596" />
      <pointLight position={[0, 6, -3]} intensity={(1 - d) * 0.6 + bst * 0.8} distance={0} decay={0} color="#ffd9a8" />
    </>
  );
};
