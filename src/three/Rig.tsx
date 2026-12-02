import React from 'react';
import * as THREE from 'three';

const D = Math.PI / 180;

export type Look3D = {
  skin: string; hair: string; jacket: string; shirt: string; pants: string; shoes: string;
  hairStyle?: 'short' | 'messy' | 'curly'; beard?: boolean; stubble?: boolean; mustache?: boolean; chain?: boolean;
  shades?: boolean; tie?: string; hood?: boolean; build?: number; watch?: boolean; suit?: boolean; open?: boolean;
  eyeWhite?: string; stripes?: string; cap?: string;
};

export type Pose3D = {
  lean?: number; twist?: number; headX?: number; headY?: number;
  thighL?: number; shinL?: number; thighR?: number; shinR?: number; // relative: thigh vs Hüfte, shin vs thigh (Grad, + = vorn)
  armL?: number; foreL?: number; armR?: number; foreR?: number;
  spreadL?: number; spreadR?: number; // Abspreizen des Arms (Grad)
  itemR?: React.ReactNode; itemL?: React.ReactNode;
};

export const STAND_Y = 0.97;
const TH = 0.44, SH = 0.44, UA = 0.29, FA = 0.27, TORSO = 0.52;

/** Stoff/Haar bekommt eine feine Struktur, glatte Flächen nicht */
const mat = (c: string, r = 0.8, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  r >= 0.8 && !extra.metalness ? (
    <meshStandardMaterial color={c} roughness={r} {...extra} />
  ) : (
    <meshStandardMaterial color={c} roughness={r} {...extra} />
  );
/** Haut: physikalisches Material mit leichtem Schimmer (Sheen) */
const skin = (c: string) => (
  <meshPhysicalMaterial color={c} roughness={0.46} sheen={0.5} sheenColor="#ff9f7a" sheenRoughness={0.55} clearcoat={0.06} clearcoatRoughness={0.6} />
);

const Capsule: React.FC<{r: number; l: number; color: string; rough?: number; sx?: number; sz?: number}> = ({r, l, color, rough = 0.85, sx = 1, sz = 1}) => (
  <mesh position={[0, -l / 2, 0]} scale={[sx, 1, sz]} castShadow receiveShadow>
    <capsuleGeometry args={[r, l, 6, 14]} />
    {mat(color, rough)}
  </mesh>
);

/** Gliedmaße: Gelenk am Ursprung, zeigt nach unten (-y) */
const Limb: React.FC<{a1: number; a2: number; l1: number; l2: number; r1: number; r2: number; c1: string; c2: string; spread?: number; end?: React.ReactNode; foot?: string; cuff?: string}> = ({
  a1, a2, l1, l2, r1, r2, c1, c2, spread = 0, end, foot, cuff,
}) => (
  <group rotation={[-a1 * D, 0, spread * D]}>
    <Capsule r={r1} l={l1} color={c1} />
    <group position={[0, -l1, 0]} rotation={[-a2 * D, 0, 0]}>
      <Capsule r={r2} l={l2} color={c2} />
      {cuff && (
        <mesh position={[0, -l2 + 0.01, 0]} castShadow>
          <cylinderGeometry args={[r2 * 0.95, r2 * 0.95, 0.03, 12]} />
          {mat(cuff, 0.4)}
        </mesh>
      )}
      {foot && (
        <group position={[0, -l2 - 0.02, 0]} rotation={[a1 * D + a2 * D, 0, 0]}>
          <mesh position={[0, -0.02, 0.06]} castShadow>
            <boxGeometry args={[0.11, 0.08, 0.28]} />
            {mat(foot, 0.6)}
          </mesh>
          <mesh position={[0, -0.058, 0.06]}>
            <boxGeometry args={[0.115, 0.02, 0.29]} />
            {mat('#e8e6e0', 0.7)}
          </mesh>
        </group>
      )}
      {end && <group position={[0, -l2 - 0.04, 0]}>{end}</group>}
    </group>
  </group>
);

const Head: React.FC<{look: Look3D}> = ({look}) => {
  const s = look.skin;
  const lip = new THREE.Color(s).multiplyScalar(0.7).getStyle();
  const hairM = mat(look.hair, 0.95);
  const eyeW = look.eyeWhite ?? '#e9e2d8';
  return (
    <group>
      {/* Schädel */}
      <mesh scale={[0.92, 1.08, 1]} castShadow receiveShadow>
        <sphereGeometry args={[0.112, 32, 24]} />
        {skin(s)}
      </mesh>
      {/* Kiefer / Kinn */}
      <mesh position={[0, -0.06, 0.025]} scale={[0.78, 0.7, 0.85]} castShadow>
        <sphereGeometry args={[0.1, 24, 16]} />
        {skin(s)}
      </mesh>
      {/* Nase */}
      <mesh position={[0, -0.01, 0.104]} rotation={[-0.25, 0, 0]} scale={[0.75, 1.5, 0.85]} castShadow>
        <sphereGeometry args={[0.019, 16, 12]} />
        {skin(s)}
      </mesh>
      <mesh position={[0, -0.03, 0.107]} scale={[1.4, 0.8, 1]}>
        <sphereGeometry args={[0.016, 12, 8]} />
        {skin(s)}
      </mesh>
      {/* Augen */}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.038, 0.018, 0.1]}>
          <mesh scale={[1.25, 0.8, 0.6]}>
            <sphereGeometry args={[0.016, 16, 12]} />
            {mat(eyeW, 0.25)}
          </mesh>
          <mesh position={[0, 0, 0.008]}>
            <sphereGeometry args={[0.0085, 14, 10]} />
            {mat('#1c0f08', 0.15)}
          </mesh>
          <mesh position={[0.003, 0.003, 0.0165]}>
            <sphereGeometry args={[0.0018, 8, 6]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {/* Lid */}
          <mesh position={[0, 0.012, -0.002]} rotation={[0.4, 0, 0]} scale={[1.3, 0.3, 0.6]}>
            <sphereGeometry args={[0.017, 14, 8]} />
            {skin(s)}
          </mesh>
          {/* Augenbraue */}
          <mesh position={[0, 0.027, 0.006]} rotation={[0, 0, k * -0.12]}>
            <boxGeometry args={[0.034, 0.005, 0.008]} />
            {hairM}
          </mesh>
          {look.shades && (
            <mesh position={[0, 0, 0.018]}>
              <boxGeometry args={[0.04, 0.026, 0.006]} />
              {mat('#08080a', 0.1, {metalness: 0.6})}
            </mesh>
          )}
        </group>
      ))}
      {look.shades && (
        <mesh position={[0, 0.03, 0.112]}>
          <boxGeometry args={[0.1, 0.004, 0.004]} />
          {mat('#b9a463', 0.3, {metalness: 0.9})}
        </mesh>
      )}
      {/* Mund */}
      <mesh position={[0, -0.062, 0.1]} scale={[1, 0.35, 0.5]}>
        <sphereGeometry args={[0.022, 14, 8]} />
        {mat(lip, 0.5)}
      </mesh>
      {look.mustache && (
        <mesh position={[0, -0.047, 0.106]} scale={[1, 0.25, 0.4]}>
          <sphereGeometry args={[0.027, 14, 8]} />
          {hairM}
        </mesh>
      )}
      {(look.beard || look.stubble) && (
        <mesh position={[0, -0.07, 0.03]} scale={[0.78, 0.7, 0.86]}>
          <sphereGeometry args={[0.102, 24, 16, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58]} />
          <meshStandardMaterial color={look.hair} roughness={1} transparent opacity={look.beard ? 0.62 : 0.3} />
        </mesh>
      )}
      {/* Ohren */}
      {[-1, 1].map((k) => (
        <mesh key={k} position={[k * 0.1, 0, 0]} scale={[0.4, 1, 0.7]} castShadow>
          <sphereGeometry args={[0.03, 12, 10]} />
          {skin(s)}
        </mesh>
      ))}
      {/* Haare */}
      {look.hairStyle === 'curly' ? (
        <group>
          {Array.from({length: 26}).map((_, i) => {
            const a = (i / 26) * Math.PI * 2;
            const ring = i % 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.085 * (ring ? 0.6 : 1), 0.08 + ring * 0.035, Math.sin(a) * 0.085 * (ring ? 0.6 : 1) - 0.01]}>
                <sphereGeometry args={[0.034, 10, 8]} />
                {hairM}
              </mesh>
            );
          })}
        </group>
      ) : (
        <mesh position={[0, 0.02, -0.012]} scale={look.hairStyle === 'messy' ? [1.0, 1.14, 1.06] : [0.96, 1.1, 1.02]} castShadow>
          <sphereGeometry args={[0.115, 32, 16, 0, Math.PI * 2, 0, Math.PI * (look.hairStyle === 'messy' ? 0.37 : 0.31)]} />
          {mat(look.hair, 1)}
        </mesh>
      )}
      {look.cap && (
        <group position={[0, 0.045, -0.004]}>
          <mesh scale={[1.0, 0.9, 1.06]} castShadow>
            <sphereGeometry args={[0.122, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            {mat(look.cap, 0.8)}
          </mesh>
          <mesh position={[0, 0.0, 0.13]} rotation={[0.12, 0, 0]} scale={[1, 0.12, 1]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.08, 20, 1, false, -Math.PI / 2, Math.PI]} />
            {mat(look.cap, 0.8)}
          </mesh>
        </group>
      )}
      {look.hairStyle === 'messy' &&
        Array.from({length: 10}).map((_, i) => (
          <mesh key={i} position={[Math.cos(i * 1.7) * 0.07, 0.1 + (i % 3) * 0.01, Math.sin(i * 1.7) * 0.06 - 0.02]} rotation={[i, i * 2, 0]}>
            <boxGeometry args={[0.03, 0.02, 0.05]} />
            {hairM}
          </mesh>
        ))}
    </group>
  );
};

export const Person3D: React.FC<{look: Look3D; pose: Pose3D; position: [number, number, number]; ry?: number; scale?: number}> = ({
  look, pose, position, ry = 0, scale = 1,
}) => {
  const b = look.build ?? 1;
  const {
    lean = 0, twist = 0, headX = 0, headY = 0, thighL = 0, shinL = 0, thighR = 0, shinR = 0,
    armL = 0, foreL = 10, armR = 0, foreR = 10, spreadL = 6, spreadR = 6,
  } = pose;
  const hand = (
    <group>
      <mesh castShadow position={[0, -0.01, 0]} scale={[1, 1.15, 0.55]}>
        <sphereGeometry args={[0.042, 14, 10]} />
        {skin(look.skin)}
      </mesh>
      {[-0.022, -0.007, 0.008, 0.022].map((x, i) => (
        <mesh key={i} position={[x, -0.062 + Math.abs(x) * 0.25, 0.004]} rotation={[0.25, 0, 0]} castShadow>
          <capsuleGeometry args={[0.0085, 0.035 - Math.abs(x) * 0.25, 4, 8]} />
          {skin(look.skin)}
        </mesh>
      ))}
      <mesh position={[0.03, -0.02, 0.018]} rotation={[0.5, 0, -0.6]} castShadow>
        <capsuleGeometry args={[0.009, 0.03, 4, 8]} />
        {skin(look.skin)}
      </mesh>
    </group>
  );
  const sleeveCuff = look.suit ? look.shirt : undefined;
  return (
    <group position={position} rotation={[0, ry * D, 0]} scale={scale}>
      {/* Becken */}
      <mesh position={[0, 0.02, 0]} scale={[1.3 * b, 0.7, 0.8]} castShadow>
        <sphereGeometry args={[0.13, 20, 14]} />
        {mat(look.pants, 0.85)}
      </mesh>
      {/* Beine */}
      <group position={[-0.1 * b, -0.02, 0]}>
        <Limb a1={thighL} a2={shinL} l1={TH} l2={SH} r1={0.075 * b} r2={0.06 * b} c1={look.pants} c2={look.pants} foot={look.shoes} />
      </group>
      <group position={[0.1 * b, -0.02, 0]}>
        <Limb a1={thighR} a2={shinR} l1={TH} l2={SH} r1={0.075 * b} r2={0.06 * b} c1={look.pants} c2={look.pants} foot={look.shoes} />
      </group>
      {/* Oberkörper */}
      <group rotation={[lean * D, twist * D, 0]}>
        <mesh position={[0, TORSO / 2 + 0.02, 0]} scale={[1.12 * b, 1, 0.66 * b]} castShadow receiveShadow>
          <capsuleGeometry args={[0.16, TORSO - 0.22, 8, 20]} />
          {mat(look.jacket, look.suit ? 0.55 : 0.85)}
        </mesh>
        {/* Shirt-Front (offene Jacke) */}
        {!look.hood && (
          <mesh position={[0, TORSO / 2 + 0.06, 0.103 * b]} scale={[1, 1, 0.3]}>
            <boxGeometry args={[look.open === false ? 0.0 : 0.11, TORSO - 0.12, 0.05]} />
            {mat(look.shirt, 0.8)}
          </mesh>
        )}
        {look.tie && (
          <mesh position={[0, TORSO / 2 + 0.06, 0.118 * b]}>
            <boxGeometry args={[0.04, TORSO - 0.2, 0.01]} />
            {mat(look.tie, 0.5)}
          </mesh>
        )}
        {look.stripes && [-1, 1].map((k) => (
          <mesh key={k} position={[k * 0.2 * b, TORSO / 2 + 0.03, 0]} scale={[1, 1, 0.68]}>
            <boxGeometry args={[0.012, TORSO - 0.08, 0.2]} />
            {mat(look.stripes!, 0.6)}
          </mesh>
        ))}
        {look.chain && (
          <mesh position={[0, TORSO - 0.06, 0.06]} rotation={[1.2, 0, 0]}>
            <torusGeometry args={[0.07, 0.004, 6, 30]} />
            {mat('#d8b25a', 0.25, {metalness: 1})}
          </mesh>
        )}
        {look.hood && (
          <mesh position={[0, TORSO - 0.01, -0.06]} rotation={[1.3, 0, 0]} castShadow>
            <torusGeometry args={[0.1, 0.045, 10, 20]} />
            {mat(look.jacket, 0.95)}
          </mesh>
        )}
        {/* Hals + Kopf */}
        <mesh position={[0, TORSO + 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.048, 0.055, 0.12, 14]} />
          {skin(look.skin)}
        </mesh>
        {look.suit && (
          <mesh position={[0, TORSO + 0.01, 0.02]} rotation={[0.2, 0, 0]}>
            <cylinderGeometry args={[0.065, 0.075, 0.06, 16, 1, true]} />
            <meshStandardMaterial color={look.shirt} roughness={0.7} side={THREE.DoubleSide} />
          </mesh>
        )}
        <group position={[0, TORSO + 0.22, 0.01]} rotation={[headX * D, headY * D, 0]} scale={1.08}>
          <Head look={look} />
        </group>
        {/* Arme */}
        <group position={[-0.22 * b, TORSO - 0.04, 0]}>
          <Limb a1={armL} a2={foreL} l1={UA} l2={FA} r1={0.05 * b} r2={0.043 * b} c1={look.jacket} c2={look.jacket} spread={-spreadL} cuff={sleeveCuff}
            end={<group>{hand}{pose.itemL}</group>} />
        </group>
        <group position={[0.22 * b, TORSO - 0.04, 0]}>
          <Limb a1={armR} a2={foreR} l1={UA} l2={FA} r1={0.05 * b} r2={0.043 * b} c1={look.jacket} c2={look.jacket} spread={spreadR} cuff={sleeveCuff}
            end={<group>{hand}{look.watch && (
              <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.05, 0.05, 0.025, 14]} />{mat('#d8b25a', 0.2, {metalness: 1})}</mesh>
            )}{pose.itemR}</group>} />
        </group>
      </group>
    </group>
  );
};

export const walk3D = (t: number, amp = 1): Pose3D => {
  const s = Math.sin(t);
  return {
    thighL: 26 * s * amp, shinL: -Math.max(0, -Math.cos(t)) * 40 * amp - 4,
    thighR: -26 * s * amp, shinR: -Math.max(0, Math.cos(t)) * 40 * amp - 4,
    armL: -20 * s * amp, foreL: 15, armR: 20 * s * amp, foreR: 15, lean: 3,
  };
};

// ---------- Figuren ----------
export const L_FRANKLIN: Look3D = {skin: '#5b3826', hair: '#0d0a09', jacket: '#7f9ec4', shirt: '#f3f0ea', pants: '#1d2433', shoes: '#f2f0ec', chain: true, mustache: true};
export const L_LATER: Look3D = {skin: '#583624', hair: '#0d0a09', jacket: '#1b1c22', shirt: '#f1efea', pants: '#1b1c22', shoes: '#0c0c0e', mustache: true, stubble: true, watch: true, suit: true, eyeWhite: '#e3c8bd'};
export const L_END: Look3D = {skin: '#513222', hair: '#0d0a09', jacket: '#6c6b67', shirt: '#6c6b67', pants: '#3a4150', shoes: '#8f8a80', hairStyle: 'messy', beard: true, hood: true, build: 0.92, eyeWhite: '#dcbab0'};
export const L_AGENT: Look3D = {skin: '#b98a6e', hair: '#5a3b24', jacket: '#55565c', shirt: '#cfccc4', pants: '#4c4d52', shoes: '#1a1614', mustache: true, shades: true, tie: '#23262e', build: 1.05, suit: true};
export const L_LEON: Look3D = {skin: '#4d2e1f', hair: '#0d0a09', jacket: '#b3232a', shirt: '#f2efe8', pants: '#b3232a', shoes: '#efefef', hairStyle: 'curly', build: 1.15, stripes: '#f2f2f2'};
export const L_CUSTOMER: Look3D = {skin: '#7a5340', hair: '#2a1d16', jacket: '#55443a', shirt: '#9c8b6d', pants: '#2a2a2e', shoes: '#1a1a1a', hairStyle: 'messy', build: 0.9};
export const L_KEVIN: Look3D = {skin: '#3f2719', hair: '#0d0a09', jacket: '#2f5a3a', shirt: '#f2efe8', pants: '#26262c', shoes: '#efefef', build: 1.22, cap: '#151515', mustache: false};
