import React, {useMemo} from 'react';
import * as THREE from 'three';
import {COURT_SIZE, ballTexture, courtTexture, crowdTexture, focusRingTexture, glowTexture, mulberry} from './textures';
import {BALL_R, RIM, RIM_R, clamp01, v3} from './timeline';

// ---------------------------------------------------------------- court + crowd + rafters
export const Arena: React.FC<{crowdBright: number; courtBright: number; s: number; flashes: number}> = ({
  crowdBright,
  courtBright,
  s,
  flashes,
}) => {
  const res = useMemo(() => {
    const court = new THREE.MeshStandardMaterial({map: courtTexture(), roughness: 0.32, metalness: 0.0});
    const crowd = new THREE.MeshBasicMaterial({map: crowdTexture(), side: THREE.BackSide, fog: false});
    crowd.map!.repeat.set(-3, 1); // BackSide flips u; negative repeat un-mirrors the LED text
    const glow = glowTexture();
    const rnd = mulberry(77);
    const flashPts = Array.from({length: 70}, () => {
      const a = rnd() * Math.PI * 2;
      const h = 1.5 + rnd() * 8.5;
      return {pos: v3(Math.sin(a) * 16.5, h, -1 + Math.cos(a) * 16.5), phase: rnd() * 40, speed: 0.6 + rnd()};
    });
    const beam = new THREE.MeshBasicMaterial({
      color: '#ffcf8a',
      transparent: true,
      opacity: 0.05,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    });
    return {court, crowd, glow, flashPts, beam};
  }, []);

  res.crowd.color.setScalar(crowdBright);
  res.court.color.setScalar(courtBright);
  res.beam.opacity = 0.055 * crowdBright;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} material={res.court} receiveShadow>
        <planeGeometry args={[COURT_SIZE, COURT_SIZE]} />
      </mesh>
      {/* dark floor beyond the court */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -1]}>
        <circleGeometry args={[17, 48]} />
        <meshStandardMaterial color={new THREE.Color('#1a0f0a').multiplyScalar(courtBright)} roughness={0.9} />
      </mesh>
      {/* stands */}
      <mesh position={[0, 6.5, -1]} material={res.crowd}>
        <cylinderGeometry args={[17, 17, 14, 96, 1, true]} />
      </mesh>
      {/* rafters / ceiling */}
      <mesh position={[0, 13.4, -1]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[17.2, 48]} />
        <meshBasicMaterial color={new THREE.Color('#120b08').multiplyScalar(crowdBright)} side={THREE.DoubleSide} fog={false} />
      </mesh>
      {/* camera flashes in the crowd */}
      {res.flashPts.map((f, i) => {
        const ph = (s * f.speed * 3 + f.phase) % 3.1;
        const on = ph < 0.09 ? 1 - ph / 0.09 : 0;
        if (on <= 0 || flashes <= 0) return null;
        return (
          <sprite key={i} position={f.pos} scale={[1.6 * on + 0.3, 1.6 * on + 0.3, 1]}>
            <spriteMaterial map={res.glow} color="#fff6e8" transparent opacity={on * flashes} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
          </sprite>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- hoop + net
export const Hoop: React.FC<{glow: number; s: number; netPull: number; netSwing: number; boardBright: number}> = ({
  glow,
  s,
  netPull,
  netSwing,
  boardBright,
}) => {
  const res = useMemo(() => {
    const rim = new THREE.MeshStandardMaterial({color: '#e2541b', roughness: 0.35, metalness: 0.6, emissive: new THREE.Color('#ffb53a')});
    const glass = new THREE.MeshPhysicalMaterial({color: '#dfe9ee', transparent: true, opacity: 0.22, roughness: 0.05, transmission: 0, depthWrite: false});
    const white = new THREE.MeshStandardMaterial({color: '#f5f2ec', roughness: 0.5, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0});
    const steel = new THREE.MeshStandardMaterial({color: '#2b2b30', roughness: 0.4, metalness: 0.7});
    const pad = new THREE.MeshStandardMaterial({color: '#b5121b', roughness: 0.7});
    const net = new THREE.LineBasicMaterial({color: '#fbf7ef', transparent: true, opacity: 0.95});
    const glowTex = glowTexture();
    const ringTex = focusRingTexture();
    return {rim, glass, white, steel, pad, net, glowTex, ringTex};
  }, []);

  res.rim.emissiveIntensity = glow * 2.2;
  res.rim.color.set(glow > 0.01 ? '#f07a28' : '#e2541b');
  res.white.color.setScalar(boardBright);

  // net geometry: 12 strands, diamond lattice, deformed by the ball passing through
  const netGeo = useMemo(() => new THREE.BufferGeometry(), []);
  const strands = 12;
  const rows = 6;
  const depth = 0.42;
  const pts: number[] = [];
  const node = (i: number, r: number) => {
    const k = r / rows;
    const radius = RIM_R * (1 - 0.42 * k) * (1 - netPull * 0.25 * Math.sin(Math.PI * k));
    const a = ((i + (r % 2) * 0.5) / strands) * Math.PI * 2 + netSwing * 0.3 * k;
    const sway = Math.sin(s * 9 + k * 3) * 0.02 * netSwing * k;
    return [
      RIM.x + Math.cos(a) * radius + sway,
      RIM.y - k * depth * (1 + netPull * 0.35) ,
      RIM.z + Math.sin(a) * radius + netSwing * 0.04 * k,
    ];
  };
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < strands; i++) {
      const a = node(i, r);
      const b = node(i, r + 1);
      const c = node(i - 1 + ((r + 1) % 2), r + 1);
      const bb = r % 2 === 0 ? node(i, r + 1) : node(i + 1, r + 1);
      pts.push(...a, ...b, ...a, ...(r % 2 === 0 ? node(i - 1, r + 1) : bb));
      void c;
    }
  }
  netGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  netGeo.attributes.position.needsUpdate = true;

  const ringScale = 2.6 - 1.55 * clamp01((s - 13.6) / 1.4) ** 0.7;
  return (
    <group>
      {/* backboard */}
      <group position={[0, 3.45, -4.68]}>
        <mesh material={res.glass}>
          <boxGeometry args={[1.83, 1.07, 0.03]} />
        </mesh>
        {/* border + shooter's square */}
        {[
          [0, 0.515, 1.83, 0.05],
          [0, -0.515, 1.83, 0.05],
          [0.89, 0, 0.05, 1.07],
          [-0.89, 0, 0.05, 1.07],
          [0, -0.17, 0.59, 0.04],
          [0, -0.39, 0.59, 0.04],
          [0.275, -0.28, 0.04, 0.45],
          [-0.275, -0.28, 0.04, 0.45],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.017]} material={res.white}>
            <boxGeometry args={[w, h, 0.005]} />
          </mesh>
        ))}
        <mesh position={[0, -0.56, 0.0]} material={res.pad}>
          <boxGeometry args={[1.86, 0.08, 0.08]} />
        </mesh>
      </group>
      {/* support arm + stanchion */}
      <mesh position={[0, 3.45, -5.25]} material={res.steel}>
        <boxGeometry args={[0.18, 0.18, 1.1]} />
      </mesh>
      <mesh position={[0, 1.8, -6.9]} rotation={[0.35, 0, 0]} material={res.steel}>
        <boxGeometry args={[0.22, 3.9, 0.22]} />
      </mesh>
      <mesh position={[0, 0.5, -7.5]} material={res.pad}>
        <boxGeometry args={[1.1, 1.0, 1.6]} />
      </mesh>
      {/* rim */}
      <mesh position={RIM} rotation={[Math.PI / 2, 0, 0]} material={res.rim} castShadow>
        <torusGeometry args={[RIM_R, 0.011, 12, 64]} />
      </mesh>
      <mesh position={[0, RIM.y, RIM.z - RIM_R - 0.07]} material={res.rim}>
        <boxGeometry args={[0.12, 0.03, 0.15]} />
      </mesh>
      <lineSegments geometry={netGeo} material={res.net} />
      {/* golden target glow + focus ring */}
      {glow > 0.001 && (
        <>
          <sprite position={RIM} scale={[2.6 * glow, 2.0 * glow, 1]}>
            <spriteMaterial map={res.glowTex} color="#ffb23e" transparent opacity={0.9 * glow} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
          </sprite>
          <sprite position={RIM} scale={[0.9, 0.5, 1]}>
            <spriteMaterial map={res.glowTex} color="#fff0c4" transparent opacity={0.7 * glow} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
          </sprite>
          <sprite position={RIM.clone().add(v3(0, 0.02, 0))} scale={[ringScale, ringScale, 1]}>
            <spriteMaterial
              map={res.ringTex}
              color="#ffc95a"
              transparent
              opacity={0.75 * glow}
              rotation={s * 0.25}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              depthTest={false}
              fog={false}
            />
          </sprite>
          <pointLight position={RIM.clone().add(v3(0, 0.3, 0.6))} color="#ffb040" intensity={6 * glow} distance={5} decay={2} />
        </>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- ball (+ slow-motion trail)
export const Ball: React.FC<{pos: THREE.Vector3; spin: number; trail: THREE.Vector3[]; trailAmt: number}> = ({pos, spin, trail, trailAmt}) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({map: ballTexture(), roughness: 0.62}), []);
  const ghost = useMemo(() => glowTexture(), []);
  return (
    <group>
      <mesh position={pos} rotation={[spin, 0.4, 0.2]} material={mat} castShadow>
        <sphereGeometry args={[BALL_R, 48, 32]} />
      </mesh>
      {trailAmt > 0 &&
        trail.map((p, i) => (
          <sprite key={i} position={p} scale={[0.32, 0.32, 1]}>
            <spriteMaterial
              map={ghost}
              color="#ffb050"
              transparent
              opacity={trailAmt * 0.22 * (1 - i / trail.length)}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        ))}
    </group>
  );
};
