import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Beam, canvasTex, Spot} from './common';

const courtTexture = () =>
  canvasTex(2048, 1100, (g) => {
    // hardwood
    g.fillStyle = '#c98a4b';
    g.fillRect(0, 0, 2048, 1100);
    let seed = 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < 1100; y += 22) {
      for (let x = -((y / 22) % 5) * 60; x < 2048; x += 300) {
        const l = 0.85 + r() * 0.25;
        g.fillStyle = `rgb(${201 * l},${138 * l},${75 * l})`;
        g.fillRect(x, y, 300, 21);
        g.fillStyle = 'rgba(60,30,10,0.25)';
        g.fillRect(x, y + 21, 300, 1);
        g.fillRect(x, y, 1, 22);
      }
    }
    const W = 2048;
    const H = 1100;
    const cx = W / 2;
    const cy = H / 2;
    // painted keys
    g.fillStyle = '#7a1020';
    g.fillRect(0, cy - 175, 420, 350);
    g.fillRect(W - 420, cy - 175, 420, 350);
    // center circle logo
    g.beginPath();
    g.arc(cx, cy, 130, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#f5f0e6';
    g.lineWidth = 8;
    g.strokeRect(10, 10, W - 20, H - 20);
    g.beginPath();
    g.moveTo(cx, 10);
    g.lineTo(cx, H - 10);
    g.stroke();
    g.beginPath();
    g.arc(cx, cy, 130, 0, Math.PI * 2);
    g.stroke();
    g.strokeRect(10, cy - 175, 410, 350);
    g.strokeRect(W - 420, cy - 175, 410, 350);
    for (const [x, dir] of [
      [10, 1],
      [W - 10, -1],
    ] as const) {
      g.beginPath();
      g.arc(x + dir * 410, cy, 130, -Math.PI / 2, Math.PI / 2, dir < 0);
      g.stroke();
      g.beginPath();
      g.moveTo(x, cy - 470);
      g.lineTo(x + dir * 200, cy - 470);
      g.arc(x + dir * 90, cy, 485, -Math.PI / 2 + 0.25, Math.PI / 2 - 0.25, dir < 0);
      g.stroke();
      g.beginPath();
      g.moveTo(x, cy + 470);
      g.lineTo(x + dir * 200, cy + 470);
      g.stroke();
    }
    g.fillStyle = '#f5f0e6';
    g.font = '900 96px Anton, Impact, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('TITANS', cx, cy + 4);
    g.save();
    g.globalAlpha = 0.85;
    g.font = '900 120px Anton, Impact, sans-serif';
    g.translate(150, cy);
    g.rotate(-Math.PI / 2);
    g.fillText('FINALS', 0, 0);
    g.restore();
  });

const seatTexture = (color: string) =>
  canvasTex(
    256,
    64,
    (g) => {
      g.fillStyle = '#0c0d12';
      g.fillRect(0, 0, 256, 64);
      for (let i = 0; i < 8; i++) {
        g.fillStyle = color;
        g.fillRect(i * 32 + 3, 6, 26, 40);
        g.fillStyle = 'rgba(255,255,255,0.08)';
        g.fillRect(i * 32 + 3, 6, 26, 6);
      }
    },
    [30, 1],
  );

export const jumboTexture = (lines: string[]) =>
  canvasTex(1024, 512, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, '#1b0710');
    grd.addColorStop(1, '#050308');
    g.fillStyle = grd;
    g.fillRect(0, 0, 1024, 512);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffd35a';
    g.font = '900 150px Anton, Impact, sans-serif';
    g.fillText(lines[0], 512, 190);
    g.fillStyle = '#ffffff';
    g.font = '700 70px Oswald, sans-serif';
    g.fillText(lines[1], 512, 350);
    g.fillStyle = 'rgba(0,0,0,0.25)';
    for (let y = 0; y < 512; y += 4) g.fillRect(0, y, 1024, 1);
  });

const Stand: React.FC<{side: 'n' | 's' | 'e' | 'w'; mats: THREE.Material[]}> = ({side, mats}) => {
  const rows = 16;
  const len = side === 'n' || side === 's' ? 40 : 28;
  const start = side === 'n' || side === 's' ? 9.5 : 17;
  const items = [];
  for (let i = 0; i < rows; i++) {
    const d = start + i * 0.85;
    const h = 0.6 + i * 0.55;
    const pos: [number, number, number] =
      side === 'n' ? [0, h / 2, -d] : side === 's' ? [0, h / 2, d] : side === 'e' ? [d, h / 2, 0] : [-d, h / 2, 0];
    const size: [number, number, number] = side === 'n' || side === 's' ? [len + i * 1.8, h, 0.86] : [0.86, h, len + i * 1.8];
    items.push(
      <mesh key={i} position={pos} material={mats[i % 2]} receiveShadow>
        <boxGeometry args={size} />
      </mesh>,
    );
  }
  return <group>{items}</group>;
};

const Hoop: React.FC<{x: number}> = ({x}) => {
  const dir = Math.sign(x);
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[dir * 1.4, 1.6, 0]}>
        <boxGeometry args={[0.5, 3.2, 0.5]} />
        <meshStandardMaterial color="#1a1c24" roughness={0.5} />
      </mesh>
      <mesh position={[dir * 0.9, 3.2, 0]} rotation={[0, 0, dir * -0.6]}>
        <boxGeometry args={[1.4, 0.18, 0.18]} />
        <meshStandardMaterial color="#1a1c24" />
      </mesh>
      <mesh position={[0, 3.55, 0]}>
        <boxGeometry args={[0.05, 1.05, 1.8]} />
        <meshPhysicalMaterial color="#cfe8ff" transparent opacity={0.35} roughness={0} transmission={0.5} />
      </mesh>
      <mesh position={[-dir * 0.03, 3.55, 0]}>
        <boxGeometry args={[0.02, 0.45, 0.6]} />
        <meshBasicMaterial color="#ffffff" wireframe />
      </mesh>
      <mesh position={[-dir * 0.3, 3.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.23, 0.02, 10, 32]} />
        <meshStandardMaterial color="#ff5a14" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[-dir * 0.3, 2.82, 0]}>
        <cylinderGeometry args={[0.23, 0.15, 0.42, 16, 3, true]} />
        <meshStandardMaterial color="#f4f4f4" wireframe transparent opacity={0.8} />
      </mesh>
    </group>
  );
};

export const Trophy: React.FC<{position?: [number, number, number]; scale?: number; pedestal?: boolean}> = ({position = [0, 0, 0], scale = 1, pedestal = true}) => {
  const {cup, gold} = useMemo(() => {
    const pts = [
      [0, 0],
      [0.22, 0],
      [0.22, 0.06],
      [0.16, 0.1],
      [0.07, 0.16],
      [0.05, 0.4],
      [0.09, 0.46],
      [0.2, 0.52],
      [0.24, 0.62],
      [0.2, 0.66],
      [0.0, 0.67],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return {
      cup: new THREE.LatheGeometry(pts, 64),
      gold: new THREE.MeshStandardMaterial({color: '#f2c14e', metalness: 1, roughness: 0.18}),
    };
  }, []);
  return (
    <group position={position} scale={scale}>
      {pedestal && (
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.45, 0.5, 1, 48]} />
          <meshStandardMaterial color="#0b0b0f" roughness={0.25} metalness={0.4} />
        </mesh>
      )}
      <group position={[0, pedestal ? 1 : 0, 0]}>
        <mesh geometry={cup} material={gold} castShadow />
        {/* ball resting on top */}
        <mesh material={gold} position={[0.05, 0.86, 0.04]} castShadow>
          <sphereGeometry args={[0.2, 48, 32]} />
        </mesh>
        <mesh position={[0.05, 0.86, 0.04]} rotation={[0.3, 0, 0.4]}>
          <torusGeometry args={[0.2, 0.006, 6, 48]} />
          <meshStandardMaterial color="#b0801c" metalness={1} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
};

export const Arena: React.FC<{t: number; beams?: number; jumbo?: string[]; spotsOn?: number}> = ({t, beams = 1, jumbo = ['THE FINALS', 'GAME 1 · TOMORROW 8PM'], spotsOn = 1}) => {
  const tex = useMemo(() => {
    const court = new THREE.MeshPhysicalMaterial({map: courtTexture(), roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15});
    const seatA = new THREE.MeshStandardMaterial({map: seatTexture('#5c0f1d'), roughness: 0.8});
    const seatB = new THREE.MeshStandardMaterial({map: seatTexture('#3a0a13'), roughness: 0.8});
    const screen = new THREE.MeshBasicMaterial({map: jumboTexture(jumbo), toneMapped: false});
    return {court, seats: [seatA, seatB], screen};
  }, [jumbo.join('|')]);
  const pulse = 0.9 + Math.sin(t * 1.7) * 0.1;
  return (
    <group>
      <color attach="background" args={['#030407']} />
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#14100e" roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={tex.court} receiveShadow>
        <planeGeometry args={[30, 16.1]} />
      </mesh>
      {(['n', 's', 'e', 'w'] as const).map((s) => (
        <Stand key={s} side={s} mats={tex.seats} />
      ))}
      <Hoop x={-14} />
      <Hoop x={14} />
      {/* jumbotron */}
      <group position={[0, 12.5, 0]}>
        <mesh>
          <boxGeometry args={[6.2, 3.3, 6.2]} />
          <meshStandardMaterial color="#09090c" metalness={0.6} roughness={0.4} />
        </mesh>
        {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((r) => (
          <mesh key={r} rotation={[0, r, 0]} position={[Math.sin(r) * 3.11, 0, Math.cos(r) * 3.11]} material={tex.screen}>
            <planeGeometry args={[5.8, 2.9]} />
          </mesh>
        ))}
        <pointLight color="#ffb347" intensity={60 * pulse} distance={30} position={[0, -2.5, 0]} />
      </group>
      {/* catwalk light ring */}
      {Array.from({length: 24}).map((_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 22, 17, Math.sin(a) * 15]}>
            <sphereGeometry args={[0.25, 12, 8]} />
            <meshBasicMaterial color={i % 3 === 0 ? '#ffe7b0' : '#4a5470'} toneMapped={false} />
          </mesh>
        );
      })}
      {/* exit signs */}
      {[-12, 12].map((x) => (
        <mesh key={x} position={[x, 6, -21]}>
          <planeGeometry args={[1.2, 0.4]} />
          <meshBasicMaterial color="#25ff7a" toneMapped={false} />
        </mesh>
      ))}
      <hemisphereLight args={['#33405e', '#120a06', 0.35]} />
      <ambientLight intensity={0.05} />
      <Spot pos={[0, 16, 5]} target={[0, 0, 0]} intensity={2600 * spotsOn} angle={0.28} penumbra={0.5} />
      <Spot pos={[-9, 15, -6]} target={[-1, 0, 0]} intensity={1200 * spotsOn} angle={0.22} penumbra={0.7} color="#bcd3ff" shadow={false} />
      <Spot pos={[9, 15, -6]} target={[1, 0, 0]} intensity={1200 * spotsOn} angle={0.22} penumbra={0.7} color="#bcd3ff" shadow={false} />
      <Spot pos={[0, 8, -14]} target={[0, 2, 0]} intensity={900 * spotsOn} angle={0.35} penumbra={0.8} color="#4f7dff" shadow={false} />
      {beams > 0 && (
        <>
          <Beam from={[0, 16, 5]} to={[0, 0, 0]} radius={4.4} strength={0.16 * beams * spotsOn} />
          <Beam from={[-9, 15, -6]} to={[-1, 0, 0]} radius={3.3} color="#bcd3ff" strength={0.09 * beams * spotsOn} />
          <Beam from={[9, 15, -6]} to={[1, 0, 0]} radius={3.3} color="#bcd3ff" strength={0.09 * beams * spotsOn} />
        </>
      )}
    </group>
  );
};
