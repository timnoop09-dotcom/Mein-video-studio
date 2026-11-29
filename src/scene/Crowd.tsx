import React, {useMemo} from 'react';
import * as THREE from 'three';
import {T, clamp, darkness, boost, hash, range, smooth} from '../timeline';
import {glowTexture, ledTexture, scoreTexture} from './textures';

type Fan = {pos: THREE.Vector3; rotY: number; shirt: number; skin: number; phase: number; energy: number; wave: boolean; behind: boolean; height: number};

const SHIRTS = ['#b5121b', '#b5121b', '#c8202a', '#e8e4dc', '#1b1b1d', '#b5121b', '#8e0f16', '#f0e9dd', '#2b2b30', '#d9482b'];
const SKINS = ['#f1c7a3', '#d9a17a', '#a8704b', '#7a4a2e', '#5a3420', '#e8b48e'];

function buildFans(): Fan[] {
  const fans: Fan[] = [];
  let id = 0;
  const add = (pos: THREE.Vector3, rotY: number, behind: boolean) => {
    const r = (k: number) => hash(id * 13.7 + k * 3.1);
    fans.push({
      pos,
      rotY,
      shirt: Math.floor(r(1) * SHIRTS.length),
      skin: Math.floor(r(2) * SKINS.length),
      phase: r(3) * Math.PI * 2,
      energy: 0.4 + r(4) * 0.6,
      wave: r(5) < (behind ? 0.75 : 0.35),
      behind,
      height: 0.92 + r(6) * 0.16,
    });
    id++;
  };
  const ROWS = 15;
  // hinter der Grundlinie (hinter dem Brett!)
  for (let row = 0; row < ROWS; row++) {
    const z = -8.6 - row * 0.85;
    const y = 0.45 + row * 0.55;
    for (let x = -13; x <= 13; x += 0.62) add(new THREE.Vector3(x + (row % 2) * 0.31, y, z), 0, true);
  }
  // Seiten
  for (const side of [-1, 1]) {
    for (let row = 0; row < ROWS; row++) {
      const x = side * (10.4 + row * 0.85);
      const y = 0.45 + row * 0.55;
      for (let z = -12; z <= 23; z += 0.62) add(new THREE.Vector3(x, y, z + (row % 2) * 0.31), (side * Math.PI) / 2, false);
    }
  }
  // gegenüberliegende Seite (hinter dem Spieler)
  for (let row = 0; row < ROWS; row++) {
    const z = 25.6 + row * 0.85;
    const y = 0.45 + row * 0.55;
    for (let x = -13; x <= 13; x += 0.62) add(new THREE.Vector3(x + (row % 2) * 0.31, y, z), Math.PI, false);
  }
  return fans;
}

export const Crowd: React.FC<{t: number}> = ({t}) => {
  const data = useMemo(() => {
    const fans = buildFans();
    const n = fans.length;
    const mat = new THREE.MeshLambertMaterial({color: '#ffffff'});
    const body = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.2, 0.62, 10), mat, n);
    const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 12, 10), mat, n);
    const armGeo = new THREE.BoxGeometry(0.07, 0.5, 0.07);
    armGeo.translate(0, -0.25, 0);
    const armL = new THREE.InstancedMesh(armGeo, mat, n);
    const armR = new THREE.InstancedMesh(armGeo, mat, n);
    const c = new THREE.Color();
    fans.forEach((f, i) => {
      body.setColorAt(i, c.set(SHIRTS[f.shirt]));
      head.setColorAt(i, c.set(SKINS[f.skin]));
      armL.setColorAt(i, c.set(SKINS[f.skin]));
      armR.setColorAt(i, c.set(SKINS[f.skin]));
    });
    for (const m of [body, head, armL, armR]) m.frustumCulled = false;
    return {fans, body, head, armL, armR};
  }, []);

  const roar = t >= T.roar ? smooth(range(t, T.roar, T.roar + 0.4)) : 0;
  const tense = 1 - smooth(range(t, T.quietStart, T.quietEnd)) * 0.7;
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s = new THREE.Vector3(1, 1, 1);
  const p = new THREE.Vector3();
  data.fans.forEach((f, i) => {
    const excite = Math.max(tense * f.energy * (f.behind ? 1 : 0.55), roar * (0.8 + 0.2 * f.energy));
    const speed = 1.6 + f.energy * 1.5 + roar * 3;
    const ph = t * speed + f.phase;
    const jump = Math.max(0, Math.sin(ph)) * 0.09 * excite + roar * Math.max(0, Math.sin(ph * 1.3)) * 0.12;
    const by = f.pos.y + 0.31 * f.height + jump;
    q.setFromEuler(e.set(0, f.rotY, 0));
    m.compose(p.set(f.pos.x, by, f.pos.z), q, s.set(1, f.height, 1));
    data.body.setMatrixAt(i, m);
    m.compose(p.set(f.pos.x, by + 0.42 * f.height, f.pos.z), q, s.set(1, 1, 1));
    data.head.setMatrixAt(i, m);
    // Arme: winken / hochreißen
    const waving = f.wave || roar > 0.5;
    const up = waving ? Math.min(1, excite * 1.4) : 0.1 * excite;
    for (const side of [-1, 1]) {
      const swing = Math.sin(ph * 1.7 + side) * 0.5 * excite;
      const a = 0.12 + (Math.PI * 0.85 + swing * 0.6) * up;
      q.setFromEuler(e.set(0, f.rotY, 0));
      const off = new THREE.Vector3(side * 0.19, 0.24 * f.height, 0).applyQuaternion(q);
      const qa = q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, side * a)));
      m.compose(p.set(f.pos.x + off.x, by + off.y, f.pos.z + off.z), qa, s.set(1, 1, 1));
      (side < 0 ? data.armL : data.armR).setMatrixAt(i, m);
    }
  });
  for (const mm of [data.body, data.head, data.armL, data.armR]) mm.instanceMatrix.needsUpdate = true;
  return (
    <group>
      <primitive object={data.body} />
      <primitive object={data.head} />
      <primitive object={data.armL} />
      <primitive object={data.armR} />
    </group>
  );
};

/** Tribünen, Decke, Lampen, LED-Banden, Videowürfel */
export const ArenaShell: React.FC<{t: number}> = ({t}) => {
  const mats = useMemo(
    () => ({
      tier: new THREE.MeshLambertMaterial({color: '#2a1410'}),
      seat: new THREE.MeshLambertMaterial({color: '#5c0d12'}),
      floor: new THREE.MeshLambertMaterial({color: '#1a0f0b'}),
      wall: new THREE.MeshLambertMaterial({color: '#120a08'}),
      led: new THREE.MeshBasicMaterial({map: ledTexture(), color: '#ffffff'}),
      cube: new THREE.MeshLambertMaterial({color: '#151010'}),
      score0: new THREE.MeshBasicMaterial({map: scoreTexture(false)}),
      score1: new THREE.MeshBasicMaterial({map: scoreTexture(true)}),
      glow: new THREE.SpriteMaterial({map: glowTexture(), color: '#ffd9a0', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true}),
      flash: new THREE.SpriteMaterial({map: glowTexture(), color: '#ffffff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true}),
    }),
    []
  );
  const tiers = useMemo(() => {
    const out: {pos: [number, number, number]; size: [number, number, number]}[] = [];
    for (let row = 0; row < 16; row++) {
      const y = 0.45 + row * 0.55;
      out.push({pos: [0, y / 2, -8.6 - row * 0.85], size: [28, y, 0.85]});
      out.push({pos: [0, y / 2, 25.6 + row * 0.85], size: [28, y, 0.85]});
      out.push({pos: [-(10.4 + row * 0.85), y / 2, 5.5], size: [0.85, y, 37]});
      out.push({pos: [10.4 + row * 0.85, y / 2, 5.5], size: [0.85, y, 37]});
    }
    return out;
  }, []);
  const lamps = useMemo(() => {
    const out: THREE.Vector3[] = [];
    for (let i = 0; i < 14; i++) {
      const z = -6 + i * 2.2;
      out.push(new THREE.Vector3(-6.5, 16, z), new THREE.Vector3(6.5, 16, z));
    }
    for (let x = -4.5; x <= 4.5; x += 3) out.push(new THREE.Vector3(x, 16, -7), new THREE.Vector3(x, 16, 24));
    return out;
  }, []);
  const flashes = useMemo(() => {
    const out: {pos: THREE.Vector3; t: number}[] = [];
    for (let i = 0; i < 260; i++) {
      const r = (k: number) => hash(i * 7.3 + k * 1.9);
      const zone = r(1);
      let pos: THREE.Vector3;
      if (zone < 0.4) pos = new THREE.Vector3(-13 + r(2) * 26, 1 + r(3) * 8, -9 - r(3) * 12);
      else if (zone < 0.7) pos = new THREE.Vector3(-13 + r(2) * 26, 1 + r(3) * 8, 26 + r(3) * 12);
      else pos = new THREE.Vector3((r(4) < 0.5 ? -1 : 1) * (10.6 + r(3) * 12), 1 + r(3) * 8, -12 + r(2) * 35);
      // vor dem Wurf vereinzelt, nach dem Treffer ein Gewitter
      const tt = r(5) < 0.25 ? r(6) * 7.5 : T.roar + r(6) * 3.8;
      out.push({pos, t: tt});
    }
    return out;
  }, []);
  const final = t >= T.roar + 0.4;
  const d = darkness(t);
  const bst = boost(t);
  mats.glow.opacity = 0.9 - 0.75 * d + 0.3 * bst;
  return (
    <group>
      <mesh material={mats.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 8]}>
        <planeGeometry args={[80, 80]} />
      </mesh>
      {tiers.map((tr, i) => (
        <mesh key={i} material={i % 8 < 4 ? mats.tier : mats.seat} position={tr.pos}>
          <boxGeometry args={tr.size} />
        </mesh>
      ))}
      {/* Rückwände */}
      <mesh material={mats.wall} position={[0, 10, -22.5]}>
        <boxGeometry args={[60, 20, 1]} />
      </mesh>
      <mesh material={mats.wall} position={[0, 10, 40]}>
        <boxGeometry args={[60, 20, 1]} />
      </mesh>
      <mesh material={mats.wall} position={[-25, 10, 8]}>
        <boxGeometry args={[1, 20, 70]} />
      </mesh>
      <mesh material={mats.wall} position={[25, 10, 8]}>
        <boxGeometry args={[1, 20, 70]} />
      </mesh>
      {/* LED-Banden am Spielfeldrand */}
      <mesh material={mats.led} position={[0, 0.45, -8.1]}>
        <planeGeometry args={[26, 0.8]} />
      </mesh>
      <mesh material={mats.led} position={[0, 0.45, 25.1]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[26, 0.8]} />
      </mesh>
      <mesh material={mats.led} position={[-9.9, 0.45, 5.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[36, 0.8]} />
      </mesh>
      <mesh material={mats.led} position={[9.9, 0.45, 5.5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[36, 0.8]} />
      </mesh>
      {/* Ring-Band zwischen Unter- und Oberrang */}
      <mesh material={mats.led} position={[0, 9.3, -21.8]}>
        <planeGeometry args={[40, 0.9]} />
      </mesh>
      {/* Videowürfel über Mittelkreis */}
      <group position={[0, 11.5, 8.5]}>
        <mesh material={mats.cube}>
          <boxGeometry args={[4.2, 2.8, 4.2]} />
        </mesh>
        {[0, 1, 2, 3].map((k) => (
          <mesh key={k} material={final ? mats.score1 : mats.score0} rotation={[0, (k * Math.PI) / 2, 0]} position={[Math.sin((k * Math.PI) / 2) * 2.12, 0, Math.cos((k * Math.PI) / 2) * 2.12]}>
            <planeGeometry args={[3.8, 2.4]} />
          </mesh>
        ))}
      </group>
      {/* Deckenlampen */}
      {lamps.map((p, i) => (
        <sprite key={i} material={mats.glow} position={p} scale={[2.6, 2.6, 1]} />
      ))}
      {/* Kamerablitze */}
      {flashes.map((f, i) => {
        const k = t - f.t;
        if (k < 0 || k > 0.12) return null;
        const a = 1 - k / 0.12;
        const mm = mats.flash.clone();
        mm.opacity = a;
        return <sprite key={i} material={mm} position={f.pos} scale={[0.9, 0.9, 1]} />;
      })}
      <hemisphereLight args={['#ffd7a8', '#3a2010', 0.5]} />
      <directionalLight position={[0, 20, 5]} intensity={0.85} color="#ffd2a0" />
      <pointLight position={[0, 12, 8]} intensity={0.8} decay={0} color="#ffb070" />
    </group>
  );
};
