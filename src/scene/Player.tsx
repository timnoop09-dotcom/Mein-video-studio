import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Pose} from './rig';
import {jerseyTexture, shortsTexture, socksTexture} from './textures';

const UP = new THREE.Vector3(0, 1, 0);

// ---------- Materialien (stilisiert, warm) ----------
function useMaterials() {
  return useMemo(() => {
    const skin = new THREE.MeshPhysicalMaterial({color: '#8a5232', roughness: 0.5, sheen: 0.6, sheenColor: new THREE.Color('#ff9a6a'), sheenRoughness: 0.6, clearcoat: 0.08});
    const skinDark = new THREE.MeshStandardMaterial({color: '#6e3f25', roughness: 0.55});
    const jersey = new THREE.MeshStandardMaterial({map: jerseyTexture(), roughness: 0.75});
    const shorts = new THREE.MeshStandardMaterial({map: shortsTexture(), roughness: 0.7, side: THREE.DoubleSide});
    const red = new THREE.MeshStandardMaterial({color: '#c4122f', roughness: 0.7, side: THREE.DoubleSide});
    const white = new THREE.MeshStandardMaterial({color: '#f3efe6', roughness: 0.6});
    const socks = new THREE.MeshStandardMaterial({map: socksTexture(), roughness: 0.85});
    const hair = new THREE.MeshStandardMaterial({color: '#17100c', roughness: 0.95});
    const eyeWhite = new THREE.MeshPhysicalMaterial({color: '#f6f1ea', roughness: 0.15, clearcoat: 1});
    const iris = new THREE.MeshPhysicalMaterial({color: '#4a2812', roughness: 0.25, clearcoat: 1});
    const pupil = new THREE.MeshStandardMaterial({color: '#050302', roughness: 0.2});
    const glint = new THREE.MeshBasicMaterial({color: '#ffffff'});
    const lip = new THREE.MeshStandardMaterial({color: '#5a2a1c', roughness: 0.45});
    const sole = new THREE.MeshStandardMaterial({color: '#d9d4c8', roughness: 0.8});
    return {skin, skinDark, jersey, shorts, red, white, socks, hair, eyeWhite, iris, pupil, glint, lip, sole};
  }, []);
}

/** Zylinder zwischen zwei Punkten (verjüngt), plus Kugel-Gelenke */
const Limb: React.FC<{a: THREE.Vector3; b: THREE.Vector3; ra: number; rb: number; mat: THREE.Material; caps?: boolean}> = ({a, b, ra, rb, mat, caps = true}) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(rb, ra, 1, 28, 1, true), [ra, rb]);
  const sa = useMemo(() => new THREE.SphereGeometry(ra, 24, 16), [ra]);
  const sb = useMemo(() => new THREE.SphereGeometry(rb, 24, 16), [rb]);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return (
    <group>
      <mesh geometry={geo} material={mat} position={mid} quaternion={q} scale={[1, len, 1]} castShadow />
      {caps && <mesh geometry={sa} material={mat} position={a} castShadow />}
      {caps && <mesh geometry={sb} material={mat} position={b} castShadow />}
    </group>
  );
};

/** Orientierung entlang a→b als Gruppe */
const Along: React.FC<{a: THREE.Vector3; b: THREE.Vector3; children: React.ReactNode}> = ({a, b, children}) => {
  const dir = b.clone().sub(a);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
  return (
    <group position={a} quaternion={q}>
      <group scale={[1, len, 1]}>{children}</group>
    </group>
  );
};

function torsoGeometry() {
  // Profil (Radius, Höhe 0..1): Taille → Brust → Schultern → Hals
  const prof: [number, number][] = [
    [0.165, 0.0],
    [0.172, 0.12],
    [0.185, 0.35],
    [0.205, 0.58],
    [0.215, 0.74],
    [0.205, 0.86],
    [0.17, 0.94],
    [0.105, 0.99],
    [0.07, 1.0],
  ];
  const pts = prof.map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 48);
  g.scale(1, 1, 0.72);
  g.computeVertexNormals();
  return g;
}

function shortsGeometry() {
  const prof: [number, number][] = [
    [0.2, 0.0],
    [0.215, 0.35],
    [0.205, 0.8],
    [0.18, 1.0],
  ];
  const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 40);
  g.scale(1, 1, 0.78);
  return g;
}

const CURLS: THREE.Vector3[] = (() => {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < 900; i++) {
    const y = 1 - (2 * (i + 0.5)) / 900;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    out.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).add(new THREE.Vector3(Math.sin(i * 7.1) * 0.03, Math.sin(i * 3.7) * 0.03, Math.sin(i * 5.3) * 0.03)).normalize());
  }
  return out;
})();

/** Afro: Kugel, die oberhalb des Haaransatzes mit Locken-Struktur aufquillt */
function afroGeometry(headR: number) {
  const g = new THREE.IcosahedronGeometry(1, 48);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    // Haaransatz: vorne hoch, hinten tiefer (vorn = -z)
    const h = v.y + 0.42 * v.z;
    const m = THREE.MathUtils.smoothstep(h, 0.12, 0.42);
    let curls = 0;
    for (const c of CURLS) {
      const dd = 1 - v.dot(c);
      if (dd < 0.02) curls = Math.max(curls, 1 - dd / 0.02);
    }
    curls = Math.sqrt(curls);
    const thick = 0.036 + 0.014 * curls;
    const r = headR - 0.006 + m * (thick + 0.006);
    pos.setXYZ(i, v.x * r, v.y * r, v.z * r);
  }
  g.computeVertexNormals();
  return g;
}

const Eye: React.FC<{x: number; m: ReturnType<typeof useMaterials>; up: number; lo: number}> = ({x, m, up, lo}) => {
  const geos = useMemo(
    () => ({
      ball: new THREE.SphereGeometry(0.033, 32, 24),
      iris: new THREE.SphereGeometry(0.0185, 24, 16),
      pupil: new THREE.SphereGeometry(0.0095, 16, 12),
      glint: new THREE.SphereGeometry(0.0036, 8, 8),
      lid: new THREE.SphereGeometry(0.0358, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    }),
    []
  );
  const gaze = new THREE.Vector3(0, 0.0, -1).normalize();
  return (
    <group position={[x, 0.032, -0.126]}>
      <mesh geometry={geos.ball} material={m.eyeWhite} />
      <mesh geometry={geos.iris} material={m.iris} position={gaze.clone().multiplyScalar(0.0215)} scale={[1, 1, 0.55]} />
      <mesh geometry={geos.pupil} material={m.pupil} position={gaze.clone().multiplyScalar(0.0305)} scale={[1, 1, 0.5]} />
      <mesh geometry={geos.glint} material={m.glint} position={gaze.clone().multiplyScalar(0.0335).add(new THREE.Vector3(0.007, 0.009, 0))} />
      {/* Oberlid: Kante bei Elevation "up" */}
      <mesh geometry={geos.lid} material={m.skin} rotation={[up, 0, 0]} />
      {/* Unterlid */}
      <mesh geometry={geos.lid} material={m.skin} rotation={[Math.PI - lo, 0, 0]} />
    </group>
  );
};

const HEAD_R = 0.155;

const Head: React.FC<{p: Pose; m: ReturnType<typeof useMaterials>}> = ({p, m}) => {
  const g = useMemo(
    () => ({
      skull: new THREE.SphereGeometry(HEAD_R, 48, 36),
      jaw: new THREE.SphereGeometry(0.118, 40, 30),
      nose: new THREE.SphereGeometry(0.034, 24, 16),
      nostril: new THREE.SphereGeometry(0.017, 16, 12),
      ear: new THREE.SphereGeometry(0.04, 20, 14),
      afro: afroGeometry(HEAD_R),
      brow: new THREE.CapsuleGeometry(0.0085, 0.042, 4, 10),
      stache: new THREE.TorusGeometry(0.037, 0.0115, 12, 32, Math.PI * 0.82),
      mouth: new THREE.TorusGeometry(0.03, 0.0045, 8, 24, Math.PI * 0.6),
      lipLow: new THREE.SphereGeometry(0.024, 20, 12),
    }),
    []
  );
  return (
    <group position={p.head} rotation={[p.headPitch, 0, p.headRoll]}>
      <group scale={[0.96, 1.08, 1]}>
        <mesh geometry={g.skull} material={m.skin} castShadow />
        <mesh geometry={g.afro} material={m.hair} castShadow />
      </group>
      <mesh geometry={g.jaw} material={m.skin} position={[0, -0.06, -0.03]} scale={[0.98, 0.84, 0.96]} castShadow />
      <mesh geometry={g.nose} material={m.skin} position={[0, -0.012, -0.152]} scale={[1.05, 0.85, 0.85]} />
      <mesh geometry={g.nostril} material={m.skin} position={[-0.022, -0.024, -0.145]} scale={0.8} />
      <mesh geometry={g.nostril} material={m.skin} position={[0.022, -0.024, -0.145]} scale={0.8} />
      <mesh geometry={g.ear} material={m.skin} position={[-0.148, 0.0, 0.005]} scale={[0.45, 1, 0.8]} />
      <mesh geometry={g.ear} material={m.skin} position={[0.148, 0.0, 0.005]} scale={[0.45, 1, 0.8]} />
      <Eye x={-0.056} m={m} up={p.lidUpper} lo={p.lidLower} />
      <Eye x={0.056} m={m} up={p.lidUpper} lo={p.lidLower} />
      {/* Augenbrauen – ruhig, minimal gesenkt */}
      <mesh geometry={g.brow} material={m.hair} position={[-0.058, 0.083, -0.137]} rotation={[0.2, 0, Math.PI / 2 + 0.1]} scale={[1, 1, 0.6]} />
      <mesh geometry={g.brow} material={m.hair} position={[0.058, 0.083, -0.137]} rotation={[0.2, 0, Math.PI / 2 - 0.1]} scale={[1, 1, 0.6]} />
      {/* gepflegter Schnurrbart */}
      <mesh geometry={g.stache} material={m.hair} position={[0, -0.072, -0.146]} rotation={[0.3, 0, Math.PI * 0.09]} scale={[1.15, 0.75, 0.75]} />
      {/* Mund */}
      <mesh geometry={g.mouth} material={m.lip} position={[0, -0.072, -0.14]} rotation={[0.3, 0, Math.PI * 1.2]} scale={[0.9, 0.7, 1]} />
      <mesh geometry={g.lipLow} material={m.lip} position={[0, -0.098, -0.132]} scale={[1.0, 0.4, 0.5]} />
    </group>
  );
};

const Hand: React.FC<{wrist: THREE.Vector3; elbow: THREE.Vector3; flick: number; fist: number; side: number; m: ReturnType<typeof useMaterials>}> = ({wrist, elbow, flick, fist, side, m}) => {
  const g = useMemo(() => ({palm: new THREE.SphereGeometry(1, 24, 16), thumb: new THREE.CapsuleGeometry(0.014, 0.04, 4, 8)}), []);
  const fore = wrist.clone().sub(elbow).normalize();
  const flickDir = new THREE.Vector3(0, -0.75, -1).normalize();
  const dir = fore.clone().lerp(flickDir, flick * 0.8).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir);
  const len = 0.105 * (1 - 0.35 * fist);
  return (
    <group position={wrist} quaternion={q}>
      <mesh geometry={g.palm} material={m.skin} position={[0, len * 0.5, 0]} scale={[0.046, len * 0.62, 0.027 + 0.01 * fist]} castShadow />
      <mesh geometry={g.thumb} material={m.skin} position={[side * 0.035, 0.035, -0.012]} rotation={[0, 0, -side * 0.6]} castShadow />
    </group>
  );
};

const Shoe: React.FC<{ankle: THREE.Vector3; pitch: number; m: ReturnType<typeof useMaterials>}> = ({ankle, pitch, m}) => {
  const g = useMemo(
    () => ({upper: new THREE.SphereGeometry(1, 32, 20), sole: new THREE.BoxGeometry(1, 1, 1), stripe: new THREE.BoxGeometry(1, 1, 1)}),
    []
  );
  // Rotation um die Zehen (Fersen heben)
  return (
    <group position={[ankle.x, ankle.y - 0.1, ankle.z]}>
      <group position={[0, 0, -0.17]} rotation={[-pitch, 0, 0]}>
        <group position={[0, 0, 0.17]}>
          <mesh geometry={g.upper} material={m.white} position={[0, 0.07, -0.05]} scale={[0.068, 0.062, 0.155]} castShadow />
          <mesh geometry={g.upper} material={m.sole} position={[0, 0.02, -0.05]} scale={[0.066, 0.02, 0.158]} castShadow />
          <mesh geometry={g.stripe} material={m.red} position={[0.062, 0.06, -0.05]} scale={[0.012, 0.025, 0.17]} />
          <mesh geometry={g.stripe} material={m.red} position={[-0.062, 0.06, -0.05]} scale={[0.012, 0.025, 0.17]} />
        </group>
      </group>
    </group>
  );
};

export const Player: React.FC<{p: Pose}> = ({p}) => {
  const m = useMaterials();
  const geo = useMemo(
    () => ({
      torso: torsoGeometry(),
      shorts: shortsGeometry(),
      shortLeg: new THREE.CylinderGeometry(0.105, 0.125, 1, 28, 1, true),
      trim: new THREE.TorusGeometry(0.124, 0.009, 8, 32),
      deltoid: new THREE.SphereGeometry(0.072, 24, 16),
      band: new THREE.CylinderGeometry(0.045, 0.045, 0.07, 20),
      sock: new THREE.CylinderGeometry(0.058, 0.052, 1, 24, 1, true),
    }),
    []
  );
  const breathScale = 1 + 0.03 * p.breath;
  const torsoLen = p.chest.distanceTo(p.pelvis) + 0.1;
  const torsoBase = p.pelvis.clone().add(new THREE.Vector3(0, -0.05, 0));
  const tq = new THREE.Quaternion().setFromUnitVectors(UP, p.chest.clone().sub(torsoBase).normalize());
  const thighShortEnd = (hip: THREE.Vector3, knee: THREE.Vector3) => hip.clone().lerp(knee, 0.38);
  const sockTop = (ankle: THREE.Vector3, knee: THREE.Vector3) => ankle.clone().lerp(knee, 0.5);
  return (
    <group>
      {/* Beine */}
      <Limb a={p.hipL} b={p.kneeL} ra={0.088} rb={0.062} mat={m.skin} />
      <Limb a={p.hipR} b={p.kneeR} ra={0.088} rb={0.062} mat={m.skin} />
      <Limb a={p.kneeL} b={p.ankleL} ra={0.06} rb={0.042} mat={m.skin} />
      <Limb a={p.kneeR} b={p.ankleR} ra={0.06} rb={0.042} mat={m.skin} />
      {/* Röhrensocken */}
      {[
        [p.ankleL, p.kneeL],
        [p.ankleR, p.kneeR],
      ].map(([a, k], i) => (
        <Along key={i} a={a} b={sockTop(a, k)}>
          <mesh geometry={geo.sock} material={m.socks} position={[0, 0.5, 0]} castShadow />
        </Along>
      ))}
      <Shoe ankle={p.ankleL} pitch={p.footPitch} m={m} />
      <Shoe ankle={p.ankleR} pitch={p.footPitch} m={m} />
      {/* Shorts */}
      <group position={torsoBase} quaternion={tq}>
        <mesh geometry={geo.shorts} material={m.shorts} position={[0, -0.06, 0]} scale={[1.02, 0.24, 1.02]} castShadow />
      </group>
      {[
        [p.hipL, p.kneeL],
        [p.hipR, p.kneeR],
      ].map(([h, k], i) => {
        const e = thighShortEnd(h, k);
        const start = h.clone().add(new THREE.Vector3(0, 0.05, 0));
        const dir = e.clone().sub(start).normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(UP, dir);
        return (
          <group key={i}>
            <Along a={start} b={e}>
              <mesh geometry={geo.shortLeg} material={m.red} position={[0, 0.5, 0]} castShadow />
            </Along>
          </group>
        );
      })}
      {/* Oberkörper / Trikot */}
      <group position={torsoBase} quaternion={tq}>
        <mesh geometry={geo.torso} material={m.jersey} scale={[breathScale, torsoLen, breathScale]} castShadow />
      </group>
      {/* Hals */}
      <Limb a={p.chest.clone().add(new THREE.Vector3(0, -0.02, 0.01))} b={p.head.clone().add(new THREE.Vector3(0, -0.1, 0.03))} ra={0.07} rb={0.064} mat={m.skin} caps={false} />
      {/* Schultern & Arme */}
      <mesh geometry={geo.deltoid} material={m.skin} position={p.shoulderL} castShadow />
      <mesh geometry={geo.deltoid} material={m.skin} position={p.shoulderR} castShadow />
      <Limb a={p.shoulderL} b={p.elbowL} ra={0.06} rb={0.047} mat={m.skin} />
      <Limb a={p.shoulderR} b={p.elbowR} ra={0.06} rb={0.047} mat={m.skin} />
      <Limb a={p.elbowL} b={p.handL} ra={0.046} rb={0.034} mat={m.skin} />
      <Limb a={p.elbowR} b={p.handR} ra={0.046} rb={0.034} mat={m.skin} />
      {/* Schweißbänder */}
      <Along a={p.elbowL.clone().lerp(p.handL, 0.78)} b={p.handL}>
        <mesh geometry={geo.band} material={m.white} position={[0, 0.5, 0]} scale={[1, 14, 1]} />
      </Along>
      <Along a={p.elbowR.clone().lerp(p.handR, 0.78)} b={p.handR}>
        <mesh geometry={geo.band} material={m.white} position={[0, 0.5, 0]} scale={[1, 14, 1]} />
      </Along>
      <Hand wrist={p.handL} elbow={p.elbowL} flick={0} fist={0} side={1} m={m} />
      <Hand wrist={p.handR} elbow={p.elbowR} flick={p.flick} fist={p.fist} side={-1} m={m} />
      <Head p={p} m={m} />
    </group>
  );
};
