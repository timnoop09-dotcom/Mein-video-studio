import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mulberry, eyeTexture, jerseyTexture, legTrimTexture, shortsTexture} from './textures';
import {v3} from './timeline';

const UP = new THREE.Vector3(0, 1, 0);
export const HEAD_SCALE = 1.12;

/** Capsule spanning two points. */
const Bone: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; mat: THREE.Material; r2?: number}> = ({a, b, r, mat, r2}) => {
  const dir = b.clone().sub(a);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  if (r2 !== undefined) {
    // tapered limb: cylinder + end spheres
    return (
      <group>
        <mesh position={mid} quaternion={q} material={mat} castShadow>
          <cylinderGeometry args={[r2, r, len, 20, 1, true]} />
        </mesh>
        <mesh position={a} material={mat} castShadow>
          <sphereGeometry args={[r, 20, 14]} />
        </mesh>
        <mesh position={b} material={mat} castShadow>
          <sphereGeometry args={[r2, 20, 14]} />
        </mesh>
      </group>
    );
  }
  return (
    <mesh position={mid} quaternion={q} material={mat} castShadow>
      <capsuleGeometry args={[r, Math.max(0.001, len), 8, 18]} />
    </mesh>
  );
};

/** Two-bone IK: returns elbow/knee position. */
function solveIK(root: THREE.Vector3, target: THREE.Vector3, a: number, b: number, pole: THREE.Vector3) {
  const toT = target.clone().sub(root);
  const d = Math.min(toT.length(), a + b - 0.002);
  const dir = toT.normalize();
  const cosA = (a * a + d * d - b * b) / (2 * a * d);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const perp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  const joint = root.clone().add(dir.clone().multiplyScalar(a * cosA)).add(perp.multiplyScalar(a * sinA));
  const end = root.clone().add(dir.multiplyScalar(d));
  return {joint, end};
}

export type CharacterProps = {
  bodyY: number;
  breath: number;
  headPitch: number;
  rightHand: THREE.Vector3;
  leftHand: THREE.Vector3;
  dip: number;
  eyeOpen: number; // 1 = open, 0 = closed
  focus: number; // 0..1 brows lower, lids narrow
  celebrate: number;
};

export const Character: React.FC<CharacterProps> = (p) => {
  const mats = useMemo(() => {
    const skin = new THREE.MeshPhysicalMaterial({
      color: '#74432a',
      roughness: 0.52,
      sheen: 0.6,
      sheenColor: new THREE.Color('#ff8a5c'),
      sheenRoughness: 0.5,
      clearcoat: 0.08,
    });
    const skinDark = new THREE.MeshStandardMaterial({color: '#5a321f', roughness: 0.6});
    const lip = new THREE.MeshStandardMaterial({color: '#5c2e22', roughness: 0.45});
    const hair = new THREE.MeshStandardMaterial({color: '#140d09', roughness: 0.95});
    const jersey = new THREE.MeshStandardMaterial({map: jerseyTexture(), roughness: 0.78, side: THREE.DoubleSide});
    const red = new THREE.MeshStandardMaterial({color: '#b5121b', roughness: 0.78});
    const shorts = new THREE.MeshStandardMaterial({map: shortsTexture(), roughness: 0.8, side: THREE.DoubleSide});
    const legTrim = new THREE.MeshStandardMaterial({map: legTrimTexture(), roughness: 0.8, side: THREE.DoubleSide});
    const white = new THREE.MeshStandardMaterial({color: '#f1ece2', roughness: 0.6});
    const sock = new THREE.MeshStandardMaterial({color: '#f4f1ea', roughness: 0.9});
    const sole = new THREE.MeshStandardMaterial({color: '#2a2220', roughness: 0.7});
    const eye = new THREE.MeshPhysicalMaterial({map: eyeTexture(), roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05});
    const spec = new THREE.MeshBasicMaterial({color: '#ffffff'});
    const band = new THREE.MeshStandardMaterial({color: '#f1ece2', roughness: 0.85});
    return {skin, skinDark, lip, hair, jersey, red, shorts, legTrim, white, sock, sole, eye, spec, band};
  }, []);

  const torsoGeo = useMemo(() => {
    // organic torso profile (radius, height) from waist up to the collar
    const prof: [number, number][] = [
      [0.19, -0.25], [0.192, -0.17], [0.197, -0.09], [0.207, -0.01], [0.218, 0.07],
      [0.224, 0.14], [0.218, 0.2], [0.195, 0.245], [0.15, 0.275], [0.095, 0.292], [0.066, 0.3],
    ];
    return new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48);
  }, []);

  // afro: a dense cluster of curls on the upper skull
  const curls = useMemo(() => {
    const rnd = mulberry(42);
    const out: {pos: THREE.Vector3; r: number}[] = [];
    let tries = 0;
    while (out.length < 260 && tries < 5000) {
      tries++;
      const u = rnd() * 2 - 1;
      const th = rnd() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const n = v3(s * Math.cos(th), u, s * Math.sin(th));
      // hairline: keep above forehead, above ears, cover back of head
      const front = -n.z; // >0 toward the face
      const minY = front > 0.55 ? 0.5 + (front - 0.55) * 0.4 : front > 0 ? 0.18 : -0.15;
      if (n.y < minY) continue;
      if (Math.abs(n.x) > 0.8 && n.y < 0.3) continue; // above ears
      out.push({pos: n.multiplyScalar(0.158 + rnd() * 0.012), r: 0.026 + rnd() * 0.012});
    }
    return out;
  }, []);

  const y = p.bodyY;
  const br = p.breath;
  const sh = 0.025 * br; // shoulder rise on inhale
  const shoulderR = v3(0.235, 1.52 + y + sh, 0);
  const shoulderL = v3(-0.235, 1.52 + y + sh, 0);
  const armR = solveIK(shoulderR, p.rightHand, 0.31, 0.29, v3(0.6, -0.5, 0.6));
  const armL = solveIK(shoulderL, p.leftHand, 0.31, 0.29, v3(-0.6, -0.5, 0.6));
  const hipR = v3(0.105, 0.97 + y, 0.0);
  const hipL = v3(-0.105, 0.97 + y, 0.0);
  const footR = v3(0.15, 0.085, -0.07);
  const footL = v3(-0.16, 0.085, 0.06);
  const lift = p.celebrate > 0 && y > 0.01 ? y : 0;
  const legR = solveIK(hipR, footR.clone().add(v3(0, lift, 0)), 0.47, 0.46, v3(0.05, 0, -1));
  const legL = solveIK(hipL, footL.clone().add(v3(0, lift, 0)), 0.47, 0.46, v3(-0.05, 0, -1));

  const head = v3(0, 1.78 + y + sh * 0.6, 0);
  const lid = 1 - p.eyeOpen;
  const lidAngle = 0.55 - p.focus * 0.22 - lid * 1.95; // upper lid rotation (front edge elevation)
  const brow = p.focus;

  const hand = (pos: THREE.Vector3, elbow: THREE.Vector3) => {
    const d = pos.clone().sub(elbow).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(UP, d);
    return (
      <group position={pos} quaternion={q}>
        <mesh material={mats.skin} castShadow scale={[1, 1.15, 0.6]} position={[0, 0.035, 0]}>
          <sphereGeometry args={[0.052, 20, 14]} />
        </mesh>
        {/* fingers */}
        {[-0.03, -0.01, 0.01, 0.03].map((x) => (
          <mesh key={x} material={mats.skin} position={[x, 0.1, 0]} castShadow>
            <capsuleGeometry args={[0.011, 0.05, 4, 8]} />
          </mesh>
        ))}
      </group>
    );
  };

  return (
    <group>
      {/* ---------------- legs */}
      {[legR, legL].map((leg, i) => {
        const hip = i === 0 ? hipR : hipL;
        const foot = (i === 0 ? footR : footL).clone().add(v3(0, lift, 0));
        return (
          <group key={i}>
            <Bone a={hip} b={leg.joint} r={0.075} r2={0.058} mat={mats.skin} />
            <Bone a={leg.joint} b={leg.end} r={0.058} r2={0.045} mat={mats.skin} />
            {/* socks */}
            <Bone a={leg.end.clone().add(v3(0, 0.02, 0))} b={leg.end.clone().add(v3(0, 0.16, 0))} r={0.05} mat={mats.sock} />
            {/* sneaker */}
            <group position={foot}>
              <mesh material={mats.white} position={[0, 0, -0.06]} scale={[0.07, 0.06, 0.15]} castShadow>
                <sphereGeometry args={[1, 24, 16]} />
              </mesh>
              <mesh material={mats.red} position={[0, 0.015, -0.03]} scale={[0.071, 0.035, 0.1]}>
                <sphereGeometry args={[1, 24, 16]} />
              </mesh>
              <mesh material={mats.sole} position={[0, -0.04, -0.06]} scale={[0.072, 0.022, 0.155]}>
                <sphereGeometry args={[1, 24, 12]} />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* ---------------- shorts */}
      <mesh position={[0, 0.94 + y, 0]} material={mats.shorts} scale={[1, 1, 0.72]} castShadow>
        <cylinderGeometry args={[0.2, 0.215, 0.24, 32, 1, true]} />
      </mesh>
      {[hipR, hipL].map((h, i) => {
        const dir = (i === 0 ? legR : legL).joint.clone().sub(h).normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().negate());
        return (
          <mesh key={i} position={h.clone().add(dir.multiplyScalar(0.17))} quaternion={q} material={mats.legTrim} castShadow>
            <cylinderGeometry args={[0.105, 0.125, 0.3, 24, 1, true]} />
          </mesh>
        );
      })}

      {/* ---------------- torso / jersey */}
      <group position={[0, 1.27 + y, 0]} scale={[1 + br * 0.03, 1, 0.72 * (1 + br * 0.08)]}>
        <mesh material={mats.jersey} castShadow geometry={torsoGeo} />
      </group>
      {/* shoulders (deltoids) */}
      {[shoulderR, shoulderL].map((s, i) => (
        <mesh key={i} position={s.clone().add(v3(i === 0 ? 0.005 : -0.005, -0.01, 0))} material={mats.skin} castShadow>
          <sphereGeometry args={[0.07, 24, 16]} />
        </mesh>
      ))}
      {/* neck */}
      <mesh position={[0, 1.6 + y + sh * 0.8, 0.0]} material={mats.skin} castShadow>
        <cylinderGeometry args={[0.058, 0.07, 0.16, 20]} />
      </mesh>

      {/* ---------------- arms */}
      <Bone a={shoulderR} b={armR.joint} r={0.06} r2={0.05} mat={mats.skin} />
      <Bone a={armR.joint} b={armR.end} r={0.05} r2={0.042} mat={mats.skin} />
      <Bone a={shoulderL} b={armL.joint} r={0.06} r2={0.05} mat={mats.skin} />
      <Bone a={armL.joint} b={armL.end} r={0.05} r2={0.042} mat={mats.skin} />
      {/* wristbands */}
      {[armR, armL].map((a, i) => (
        <Bone key={i} a={a.end.clone().lerp(a.joint, 0.05)} b={a.end.clone().lerp(a.joint, 0.22)} r={0.05} mat={mats.band} />
      ))}
      {hand(armR.end, armR.joint)}
      {hand(armL.end, armL.joint)}

      {/* ---------------- head */}
      <group position={head} rotation={[p.headPitch, 0, 0]} scale={HEAD_SCALE}>
        {/* skull + jaw */}
        <mesh material={mats.skin} scale={[0.93, 1.08, 1]} castShadow>
          <sphereGeometry args={[0.155, 48, 36]} />
        </mesh>
        <mesh material={mats.skin} position={[0, -0.07, -0.03]} scale={[0.85, 0.7, 0.9]} castShadow>
          <sphereGeometry args={[0.13, 40, 28]} />
        </mesh>
        {/* ears */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.142, 0.0, 0.01]}>
            <mesh material={mats.skin} scale={[0.45, 1, 0.7]}>
              <sphereGeometry args={[0.04, 20, 14]} />
            </mesh>
            <mesh material={mats.skinDark} position={[s * 0.008, 0, 0]} scale={[0.3, 0.7, 0.45]}>
              <sphereGeometry args={[0.04, 16, 12]} />
            </mesh>
          </group>
        ))}
        {/* nose */}
        <mesh material={mats.skin} position={[0, -0.025, -0.158]} scale={[1.25, 1, 1]} castShadow>
          <sphereGeometry args={[0.028, 24, 16]} />
        </mesh>
        <mesh material={mats.skin} position={[0, 0.01, -0.155]} scale={[0.7, 1.4, 0.8]}>
          <sphereGeometry args={[0.018, 16, 12]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} material={mats.skinDark} position={[s * 0.019, -0.036, -0.163]}>
            <sphereGeometry args={[0.009, 12, 8]} />
          </mesh>
        ))}
        {/* mustache: neat, slightly curved */}
        {[-1, 1].map((s) => (
          <mesh key={s} material={mats.hair} position={[s * 0.027, -0.062, -0.153]} rotation={[0.2, s * -0.5, s * 1.42]}>
            <capsuleGeometry args={[0.0115, 0.042, 6, 12]} />
          </mesh>
        ))}
        {/* lips */}
        <mesh material={mats.lip} position={[0, -0.088, -0.142]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.8]}>
          <capsuleGeometry args={[0.011, 0.045, 6, 12]} />
        </mesh>
        <mesh material={mats.lip} position={[0, -0.1, -0.137]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.8]}>
          <capsuleGeometry args={[0.012, 0.035, 6, 12]} />
        </mesh>
        {/* eyes */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.055, 0.018, -0.118]}>
            <group rotation={[0.12, s * -0.03, 0]}>
              <mesh material={mats.eye}>
                <sphereGeometry args={[0.036, 32, 24]} />
              </mesh>
              {/* catch-light */}
              <mesh material={mats.spec} position={[0.009, 0.01, -0.035]}>
                <sphereGeometry args={[0.0045, 10, 8]} />
              </mesh>
            </group>
            {/* upper lid */}
            <group rotation={[lidAngle, 0, 0]}>
              <mesh material={mats.skin} scale={1.06}>
                <sphereGeometry args={[0.037, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
              </mesh>
            </group>
            {/* lower lid */}
            <group rotation={[Math.PI - 0.5 + 0.12 * p.focus, 0, 0]}>
              <mesh material={mats.skin} scale={1.05}>
                <sphereGeometry args={[0.037, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
              </mesh>
            </group>
            {/* eyebrow: lowers and angles in with focus */}
            <mesh
              material={mats.hair}
              position={[s * 0.004, 0.052 - 0.008 * brow, -0.016]}
              rotation={[0.2, s * -0.35, s * (0.08 + 0.22 * brow) + Math.PI / 2]}
            >
              <capsuleGeometry args={[0.009, 0.045, 6, 12]} />
            </mesh>
          </group>
        ))}
        {/* afro */}
        <mesh material={mats.hair} scale={[0.95, 1.1, 1.02]} position={[0, 0.005, 0.004]}>
          <sphereGeometry args={[0.158, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.32]} />
        </mesh>
        {curls.map((c, i) => (
          <mesh key={i} material={mats.hair} position={[c.pos.x * 0.95, c.pos.y * 1.1, c.pos.z * 1.02]}>
            <icosahedronGeometry args={[c.r, 1]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
