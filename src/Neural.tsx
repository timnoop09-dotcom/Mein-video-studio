import React, {useMemo} from 'react';
import * as THREE from 'three';
import {glowTexture, mulberry} from './textures';
import {v3} from './timeline';

/** Golden-orange "neural energy" radiating from the temples, in head-local space. */
export const Neural: React.FC<{amount: number; s: number; beat: number}> = ({amount, s, beat}) => {
  const res = useMemo(() => {
    const rnd = mulberry(1234);
    const curves: THREE.CatmullRomCurve3[] = [];
    for (const sgn of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const pts: THREE.Vector3[] = [];
        const az0 = sgn * (1.25 + rnd() * 0.25); // azimuth from the face direction
        const el0 = 0.1 + rnd() * 0.15;
        const azEnd = sgn * (1.6 + rnd() * 1.1);
        const elEnd = 0.35 + rnd() * 0.75;
        const steps = 6;
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const az = az0 + (azEnd - az0) * u + Math.sin(u * 7 + j) * 0.08;
          const el = el0 + (elEnd - el0) * u + Math.sin(u * 5 + j * 2) * 0.05;
          const r = 0.175 + u * (0.14 + rnd() * 0.1);
          // face direction is -Z; azimuth rotates toward +-X
          pts.push(v3(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r + 0.02, -Math.cos(az) * Math.cos(el) * r));
        }
        curves.push(new THREE.CatmullRomCurve3(pts));
      }
    }
    const tubes = curves.map((c) => new THREE.TubeGeometry(c, 48, 0.0024, 5, false));
    const lineMat = new THREE.MeshBasicMaterial({
      color: '#ffb347',
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    return {curves, tubes, lineMat, glow: glowTexture()};
  }, []);

  if (amount <= 0.001) return null;
  res.lineMat.opacity = 0.45 * amount * (0.7 + 0.3 * beat);
  const pulse = 0.75 + 0.25 * Math.sin(s * 2.2) + 0.25 * beat;

  return (
    <group>
      {[-1, 1].map((sgn) => (
        <group key={sgn}>
          <sprite position={[sgn * 0.17, 0.04, -0.07]} scale={[0.2 * pulse, 0.2 * pulse, 1]}>
            <spriteMaterial map={res.glow} color="#ff9d2e" transparent opacity={0.75 * amount} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
          </sprite>
          <sprite position={[sgn * 0.172, 0.04, -0.072]} scale={[0.07, 0.07, 1]}>
            <spriteMaterial map={res.glow} color="#fff1c8" transparent opacity={0.9 * amount * pulse} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
          </sprite>
          {/* expanding pulse ring */}
          <sprite
            position={[sgn * 0.172, 0.04, -0.072]}
            scale={[0.12 + ((s * 0.8) % 1) * 0.45, 0.12 + ((s * 0.8) % 1) * 0.45, 1]}
          >
            <spriteMaterial
              map={res.glow}
              color="#ffb347"
              transparent
              opacity={0.35 * amount * (1 - ((s * 0.8) % 1))}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              fog={false}
            />
          </sprite>
        </group>
      ))}
      {res.tubes.map((g, i) => (
        <mesh key={i} geometry={g} material={res.lineMat} />
      ))}
      {res.curves.map((c, i) =>
        [0, 1, 2].map((n) => {
          const u = (s * 0.32 + i * 0.137 + n / 3) % 1;
          const p = c.getPointAt(u);
          const o = Math.sin(Math.PI * u) * amount;
          return (
            <sprite key={`${i}-${n}`} position={p} scale={[0.045, 0.045, 1]}>
              <spriteMaterial map={res.glow} color="#ffd27a" transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
            </sprite>
          );
        }),
      )}
    </group>
  );
};
