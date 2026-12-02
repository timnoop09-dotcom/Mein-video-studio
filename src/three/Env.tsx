import React, {useMemo} from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {tex, textTex} from './Tex';

export const Box: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string; r?: number; m?: number; rot?: [number, number, number]; e?: string; ei?: number; shadow?: boolean; opacity?: number; t?: THREE.Texture}> = ({
  p, s, c, r = 0.85, m = 0, rot = [0, 0, 0], e, ei = 1, shadow = true, opacity, t,
}) => (
  <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={t ? '#ffffff' : c} map={t ?? null} roughness={r} metalness={m} emissive={e ?? '#000'} emissiveIntensity={e ? ei : 0} transparent={opacity !== undefined} opacity={opacity ?? 1} />
  </mesh>
);

/** Vertikaler Farbverlauf als Himmelskugel */
export const Sky: React.FC<{stops: [number, string][]; radius?: number}> = ({stops, radius = 300}) => {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = 4; cv.height = 512;
    const g = cv.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 0, 512);
    stops.forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [JSON.stringify(stops)]);
  return (
    <mesh>
      <sphereGeometry args={[radius, 32, 32]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} toneMapped={false} />
    </mesh>
  );
};

const Gable: React.FC<{w: number; d: number; h: number; y: number; c: string}> = ({w, d, h, y, c}) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, h); sh.lineTo(-d / 2, 0);
    const g = new THREE.ExtrudeGeometry(sh, {depth: w, bevelEnabled: false});
    g.translate(0, 0, -w / 2);
    return g;
  }, [w, d, h]);
  return (
    <mesh geometry={geo} position={[0, y, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
      <meshStandardMaterial color={c} roughness={0.95} />
    </mesh>
  );
};

/** Kleines einstöckiges Haus (Front zeigt nach +z). */
export const House3D: React.FC<{x: number; z: number; w?: number; d?: number; h?: number; color: string; roof: string; boarded?: boolean; lit?: boolean; trim?: string; seed?: string; graffiti?: string; graffitiColor?: string}> = ({
  x, z, w = 7, d = 6, h = 2.9, color, roof, boarded, lit, trim = '#e8e2d6', seed = 'h', graffiti, graffitiColor,
}) => {
  const roofH = 1.4;
  const win = (wx: number) => (
    <group position={[wx, 1.5, d / 2 + 0.02]}>
      <Box p={[0, 0, 0]} s={[1.3, 1.1, 0.06]} c={trim} />
      <Box p={[0, 0, 0.02]} s={[1.1, 0.9, 0.06]} c={lit ? '#f0b96a' : '#1b2026'} r={0.15} e={lit ? '#e9a24c' : undefined} ei={1.4} />
      {boarded && (
        <>
          <Box p={[0, 0.2, 0.08]} s={[1.4, 0.18, 0.04]} c="#7a6448" rot={[0, 0, 0.15]} />
          <Box p={[0, -0.2, 0.08]} s={[1.4, 0.18, 0.04]} c="#6a573f" rot={[0, 0, -0.18]} />
        </>
      )}
    </group>
  );
  return (
    <group position={[x, 0, z]}>
      <Box p={[0, h / 2, 0]} s={[w, h, d]} c={color} t={tex('siding', color, [2, 1], 0.1)} />
      {graffiti && (
        <mesh position={[-w * 0.3, 0.75, d / 2 + 0.04]}>
          <planeGeometry args={[2.4, 0.75]} />
          <meshStandardMaterial map={textTex(graffiti, graffitiColor ?? '#d8402a', 'transparent', 'italic 900 110px Inter')} transparent roughness={0.9} />
        </mesh>
      )}
      <Gable w={w + 0.8} d={d + 0.8} h={roofH} y={h} c={roof} />
      {win(-w * 0.3)}
      {win(w * 0.3)}
      {/* Tür + Veranda */}
      <Box p={[0, 1.05, d / 2 + 0.03]} s={[1.0, 2.1, 0.06]} c={new THREE.Color(color).multiplyScalar(0.55).getStyle()} />
      <Box p={[0, 0.12, d / 2 + 0.7]} s={[2.6, 0.24, 1.4]} c="#8c8678" />
      <Box p={[-1.2, 1.3, d / 2 + 1.3]} s={[0.12, 2.4, 0.12]} c={trim} />
      <Box p={[1.2, 1.3, d / 2 + 1.3]} s={[0.12, 2.4, 0.12]} c={trim} />
      <Box p={[0, 2.55, d / 2 + 0.75]} s={[2.8, 0.12, 1.6]} c={roof} />
      {/* Risse */}
      {boarded !== undefined && Array.from({length: 4}).map((_, i) => (
        <Box key={'c' + i} p={[(random(seed + i) - 0.5) * w, 0.5 + random(seed + 'y' + i) * 2, d / 2 + 0.012]} s={[0.02, 0.4 + random(seed + 'l' + i) * 0.5, 0.01]} rot={[0, 0, random(seed + 'r' + i) - 0.5]} c="#3a3a36" shadow={false} />
      ))}
    </group>
  );
};

export const Fence3D: React.FC<{x1: number; x2: number; z: number; y?: number; h?: number}> = ({x1, x2, z, y = 0, h = 1.2}) => {
  const posts = Math.ceil((x2 - x1) / 2.5);
  return (
    <group>
      <mesh position={[(x1 + x2) / 2, y + h / 2, z]}>
        <planeGeometry args={[x2 - x1, h]} />
        <meshStandardMaterial color="#9aa0a4" metalness={0.6} roughness={0.5} transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[(x1 + x2) / 2, y + h, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, x2 - x1, 8]} />
        <meshStandardMaterial color="#9aa0a4" metalness={0.7} roughness={0.4} />
      </mesh>
      {Array.from({length: posts + 1}).map((_, i) => (
        <mesh key={i} position={[x1 + i * 2.5, y + h / 2, z]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, h, 8]} />
          <meshStandardMaterial color="#8d9397" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};

export const Palm3D: React.FC<{x: number; z: number; h?: number; lean?: number}> = ({x, z, h = 11, lean = 0.06}) => (
  <group position={[x, 0, z]} rotation={[0, 0, lean]}>
    <mesh position={[0, h / 2, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.24, h, 10]} />
      <meshStandardMaterial color="#6b5a46" roughness={1} />
    </mesh>
    {Array.from({length: 11}).map((_, i) => {
      const a = (i / 11) * Math.PI * 2;
      return (
        <group key={i} position={[0, h, 0]} rotation={[0, a, 0]}>
          <mesh position={[1.1, -0.35, 0]} rotation={[0, 0, -0.45]} castShadow>
            <boxGeometry args={[2.4, 0.04, 0.45]} />
            <meshStandardMaterial color="#3f5a2c" roughness={0.9} />
          </mesh>
        </group>
      );
    })}
  </group>
);

/** Boxiges Auto der 70er/80er (Länge entlang x) */
const Paint: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string}> = ({p, s, c}) => (
  <mesh position={p} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshPhysicalMaterial color={c} roughness={0.35} metalness={0.4} clearcoat={1} clearcoatRoughness={0.08} />
  </mesh>
);

export const Car3D: React.FC<{p: [number, number, number]; ry?: number; color: string}> = ({p, ry = 0, color}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Paint p={[0, 0.55, 0]} s={[4.8, 0.6, 1.85]} c={color} />
    <Paint p={[-0.2, 1.1, 0]} s={[2.4, 0.55, 1.7]} c={color} />
    <mesh position={[-0.2, 1.1, 0]}>
      <boxGeometry args={[2.2, 0.45, 1.72]} />
      <meshPhysicalMaterial color="#1c232a" roughness={0.05} metalness={0.2} clearcoat={1} />
    </mesh>
    <Box p={[0, 0.5, 0]} s={[4.9, 0.12, 1.9]} c="#c9c6bd" r={0.2} m={0.9} />
    {[[-1.5, 0.92], [1.5, 0.92], [-1.5, -0.92], [1.5, -0.92]].map(([wx, wz], i) => (
      <mesh key={i} position={[wx, 0.34, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.34, 0.34, 0.22, 18]} />
        <meshStandardMaterial color="#141414" roughness={0.9} />
      </mesh>
    ))}
    <Box p={[2.41, 0.62, 0.6]} s={[0.04, 0.16, 0.3]} c="#fff6dd" e="#fff2c8" ei={0.3} />
    <Box p={[2.41, 0.62, -0.6]} s={[0.04, 0.16, 0.3]} c="#fff6dd" e="#fff2c8" ei={0.3} />
  </group>
);

export const Pole: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 5, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.15, 10, 8]} />
      <meshStandardMaterial color="#4a3c30" roughness={1} />
    </mesh>
    <Box p={[0, 9.3, 0]} s={[2.2, 0.12, 0.12]} c="#4a3c30" />
  </group>
);

/** Papiertüte mit Flasche (in der Hand) */
export const BagBottle3D = () => (
  <group position={[0, -0.08, 0.03]}>
    <mesh position={[0, 0.02, 0]} castShadow>
      <cylinderGeometry args={[0.045, 0.05, 0.22, 10]} />
      <meshStandardMaterial color="#a0754a" roughness={1} />
    </mesh>
    <mesh position={[0, 0.17, 0]}>
      <cylinderGeometry args={[0.016, 0.03, 0.1, 10]} />
      <meshStandardMaterial color="#2e5233" roughness={0.1} metalness={0.2} />
    </mesh>
  </group>
);

export const Briefcase3D: React.FC<{open?: boolean}> = () => (
  <group position={[0, -0.2, 0]}>
    <Box p={[0, 0, 0]} s={[0.1, 0.32, 0.45]} c="#121010" r={0.35} />
    <Box p={[0, 0.17, 0]} s={[0.04, 0.04, 0.14]} c="#121010" r={0.35} />
    <Box p={[0.055, 0.1, 0.12]} s={[0.01, 0.04, 0.03]} c="#c4a14e" r={0.2} m={1} />
    <Box p={[0.055, 0.1, -0.12]} s={[0.01, 0.04, 0.03]} c="#c4a14e" r={0.2} m={1} />
  </group>
);

export const Bill3D = () => (
  <Box p={[0, -0.02, 0.05]} s={[0.15, 0.003, 0.07]} rot={[0.3, 0.2, 0]} c="#9cb58a" r={0.9} />
);

/** Einfache Statisten-Figur (Silhouette im Hintergrund) */
export const Extra: React.FC<{p: [number, number, number]; ry?: number; c?: string; hunch?: number; s?: number}> = ({p, ry = 0, c = '#2a2a30', hunch = 0, s = 1}) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <group rotation={[hunch, 0, 0]} position={[0, 0.95, 0]}>
      <mesh position={[0, 0.35, 0]} castShadow><capsuleGeometry args={[0.17, 0.35, 6, 12]} /><meshStandardMaterial color={c} roughness={1} /></mesh>
      <mesh position={[0, 0.8, 0]} castShadow><sphereGeometry args={[0.12, 14, 10]} /><meshStandardMaterial color={c} roughness={1} /></mesh>
    </group>
    <mesh position={[-0.09, 0.47, 0]} castShadow><capsuleGeometry args={[0.065, 0.8, 6, 10]} /><meshStandardMaterial color={c} roughness={1} /></mesh>
    <mesh position={[0.09, 0.47, 0]} castShadow><capsuleGeometry args={[0.065, 0.8, 6, 10]} /><meshStandardMaterial color={c} roughness={1} /></mesh>
  </group>
);

// ---------- Details ----------
export const TrashCan: React.FC<{p: [number, number, number]; tipped?: boolean}> = ({p, tipped}) => (
  <group position={p} rotation={[tipped ? Math.PI / 2 : 0, 0, 0]}>
    <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.28, 0.25, 0.9, 16]} />
      <meshStandardMaterial color="#6d7066" metalness={0.6} roughness={0.55} map={tex('noise', '#6d7066', [2, 1], 0.25)} />
    </mesh>
    <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.3, 0.3, 0.05, 16]} /><meshStandardMaterial color="#5d6058" metalness={0.6} roughness={0.5} /></mesh>
  </group>
);

export const Tree: React.FC<{p: [number, number, number]; s?: number; c?: string}> = ({p, s = 1, c = '#4a6a34'}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 1.4, 0]} castShadow><cylinderGeometry args={[0.12, 0.2, 2.8, 8]} /><meshStandardMaterial color="#5a4636" roughness={1} /></mesh>
    {[[0, 3.4, 0, 1.4], [0.8, 3.0, 0.3, 1.0], [-0.7, 3.1, -0.2, 1.1], [0.2, 3.9, -0.5, 1.0], [-0.3, 2.8, 0.6, 0.9]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow>
        <icosahedronGeometry args={[r, 1]} />
        <meshStandardMaterial color={c} roughness={1} flatShading />
      </mesh>
    ))}
  </group>
);

export const StreetSign: React.FC<{p: [number, number, number]; text: string; ry?: number}> = ({p, text, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 1.5, 0]} castShadow><cylinderGeometry args={[0.04, 0.04, 3, 8]} /><meshStandardMaterial color="#8a8e90" metalness={0.8} roughness={0.4} /></mesh>
    <mesh position={[0.45, 2.85, 0]}>
      <boxGeometry args={[1.1, 0.25, 0.02]} />
      <meshStandardMaterial map={textTex(text, '#ffffff', '#1f6b3a', 'bold 64px Inter', 512, 116, 0)} roughness={0.5} />
    </mesh>
  </group>
);

export const Hydrant: React.FC<{p: [number, number, number]}> = ({p}) => (
  <group position={p}>
    <mesh position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.1, 0.12, 0.6, 12]} /><meshStandardMaterial color="#c8b23a" metalness={0.4} roughness={0.5} /></mesh>
    <mesh position={[0, 0.63, 0]}><sphereGeometry args={[0.11, 12, 8]} /><meshStandardMaterial color="#c8b23a" metalness={0.4} roughness={0.5} /></mesh>
  </group>
);

export const PowerLines: React.FC<{x1: number; x2: number; z: number; y?: number}> = ({x1, x2, z, y = 9.2}) => (
  <group>
    {[-0.9, -0.3, 0.3, 0.9].map((dz, i) => (
      <mesh key={i} position={[(x1 + x2) / 2, y - 0.25 - Math.abs(dz) * 0.1, z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, x2 - x1, 4]} />
        <meshBasicMaterial color="#1a1a1a" />
      </mesh>
    ))}
  </group>
);

/** Geldstapel (Bündel) */
export const CashStack: React.FC<{p: [number, number, number]; n?: number; ry?: number}> = ({p, n = 4, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {Array.from({length: n}).map((_, i) => (
      <group key={i} position={[0, 0.03 + i * 0.062, 0]}>
        <Box p={[0, 0, 0]} s={[0.16, 0.06, 0.07]} c="#8faa7c" r={0.9} t={tex('cloth', '#8faa7c', [1, 1], 0.12)} />
        <Box p={[0, 0, 0]} s={[0.03, 0.062, 0.072]} c="#e6e0cf" r={0.9} />
      </group>
    ))}
  </group>
);

export const Duffel: React.FC<{p: [number, number, number]; ry?: number; open?: boolean}> = ({p, ry = 0, open = true}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.8]} castShadow>
      <capsuleGeometry args={[0.2, 0.5, 6, 14]} />
      <meshStandardMaterial color="#15161a" roughness={0.75} map={tex('cloth', '#15161a', [3, 2], 0.3)} />
    </mesh>
    {open && Array.from({length: 6}).map((_, i) => (
      <Box key={i} p={[-0.25 + (i % 3) * 0.17, 0.4, (i < 3 ? -0.05 : 0.05)]} s={[0.16, 0.06, 0.07]} rot={[0, 0.2 * i, 0.15]} c="#8faa7c" r={0.9} />
    ))}
  </group>
);

// ---------- Waffen (Requisiten) ----------
const gunMat = (c = '#1b1b1d', m = 0.75, r = 0.35) => <meshStandardMaterial color={c} metalness={m} roughness={r} />;

/** Pistole: Lauf zeigt nach +z, Griff nach -y (Ursprung = Griff) */
export const Pistol3D: React.FC<{s?: number}> = ({s = 1}) => (
  <group scale={s}>
    <mesh position={[0, 0.05, 0.05]} castShadow><boxGeometry args={[0.028, 0.035, 0.17]} />{gunMat('#1a1a1c', 0.85, 0.3)}</mesh>
    <mesh position={[0, 0.03, 0.05]}><boxGeometry args={[0.026, 0.02, 0.15]} />{gunMat('#222225')}</mesh>
    <mesh position={[0, -0.02, -0.005]} rotation={[0.25, 0, 0]} castShadow><boxGeometry args={[0.03, 0.1, 0.045]} />{gunMat('#141414', 0.3, 0.7)}</mesh>
    <mesh position={[0, 0.005, 0.04]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.017, 0.004, 6, 12, Math.PI]} />{gunMat()}</mesh>
  </group>
);

/** Maschinenpistole (Uzi-Bauart) */
export const SMG3D: React.FC<{s?: number}> = ({s = 1}) => (
  <group scale={s}>
    <mesh position={[0, 0.05, 0.06]} castShadow><boxGeometry args={[0.045, 0.07, 0.26]} />{gunMat('#202022', 0.8, 0.35)}</mesh>
    <mesh position={[0, 0.06, 0.23]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.009, 0.009, 0.08, 8]} />{gunMat()}</mesh>
    <mesh position={[0, -0.06, 0.07]} castShadow><boxGeometry args={[0.032, 0.18, 0.04]} />{gunMat('#141414', 0.3, 0.7)}</mesh>
    <mesh position={[0, -0.17, 0.07]}><boxGeometry args={[0.026, 0.06, 0.03]} />{gunMat('#2a2a2c')}</mesh>
    <mesh position={[0, 0.06, -0.12]}><boxGeometry args={[0.012, 0.02, 0.14]} />{gunMat()}</mesh>
    <mesh position={[0, 0.0, -0.19]}><boxGeometry args={[0.04, 0.1, 0.012]} />{gunMat()}</mesh>
  </group>
);

/** Sturmgewehr (AK-Bauart, Holzschaft) */
export const Rifle3D: React.FC<{s?: number}> = ({s = 1}) => (
  <group scale={s}>
    <mesh position={[0, 0.04, 0.05]} castShadow><boxGeometry args={[0.045, 0.07, 0.36]} />{gunMat('#1c1c1e', 0.8, 0.35)}</mesh>
    <mesh position={[0, 0.06, 0.42]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.01, 0.01, 0.42, 8]} />{gunMat()}</mesh>
    <mesh position={[0, 0.03, 0.31]} castShadow><boxGeometry args={[0.042, 0.05, 0.2]} /><meshStandardMaterial color="#7a3e1c" roughness={0.6} /></mesh>
    <mesh position={[0, -0.02, -0.25]} rotation={[-0.12, 0, 0]} castShadow><boxGeometry args={[0.04, 0.09, 0.3]} /><meshStandardMaterial color="#7a3e1c" roughness={0.6} /></mesh>
    <mesh position={[0, -0.05, -0.04]} rotation={[0.3, 0, 0]}><boxGeometry args={[0.03, 0.1, 0.04]} />{gunMat('#141414', 0.3, 0.7)}</mesh>
    {/* gebogenes Magazin */}
    <mesh position={[0, -0.09, 0.1]} rotation={[-0.35, 0, 0]} castShadow><boxGeometry args={[0.028, 0.18, 0.05]} />{gunMat('#26262a', 0.7, 0.4)}</mesh>
  </group>
);
