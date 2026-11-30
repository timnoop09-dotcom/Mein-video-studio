import React, {useMemo} from 'react';
import * as THREE from 'three';
import {canvasTex, Spot} from './common';
import {PLAYERS} from './cast';

const nameplate = (name: string, num: string, color: string) =>
  canvasTex(512, 128, (g) => {
    g.fillStyle = '#0d0f14';
    g.fillRect(0, 0, 512, 128);
    g.fillStyle = color;
    g.fillRect(0, 0, 16, 128);
    g.fillStyle = '#f5f2ea';
    g.font = '900 72px Anton, Impact, sans-serif';
    g.textBaseline = 'middle';
    g.fillText(name, 40, 66);
    g.textAlign = 'right';
    g.fillStyle = color === '#f4f4f2' ? '#9fb7ff' : color;
    g.fillText(num, 492, 66);
  });

const carpetTex = () =>
  canvasTex(1024, 1024, (g) => {
    g.fillStyle = '#1b1d24';
    g.fillRect(0, 0, 1024, 1024);
    g.fillStyle = '#5c0f1d';
    g.beginPath();
    g.arc(512, 512, 300, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#e5b53a';
    g.lineWidth = 14;
    g.stroke();
    g.fillStyle = '#e5b53a';
    g.font = '900 150px Anton, Impact, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('TITANS', 512, 520);
  });

const whiteboardTex = () =>
  canvasTex(1024, 640, (g) => {
    g.fillStyle = '#eef0f2';
    g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = '#1d4ed8';
    g.lineWidth = 6;
    g.strokeRect(40, 40, 944, 560);
    g.beginPath();
    g.arc(512, 600, 160, Math.PI, 0);
    g.stroke();
    g.font = '700 60px Oswald, sans-serif';
    g.fillStyle = '#c8102e';
    const pts = [
      [300, 200],
      [520, 160],
      [720, 240],
      [420, 380],
      [640, 420],
    ];
    pts.forEach(([x, y]) => g.fillText('X', x, y));
    g.fillStyle = '#1d4ed8';
    [
      [360, 280],
      [560, 250],
      [760, 330],
      [470, 470],
      [690, 500],
    ].forEach(([x, y]) => {
      g.beginPath();
      g.arc(x, y, 22, 0, Math.PI * 2);
      g.lineWidth = 6;
      g.stroke();
    });
    g.strokeStyle = '#111';
    g.setLineDash([16, 12]);
    g.beginPath();
    g.moveTo(320, 190);
    g.quadraticCurveTo(450, 90, 700, 220);
    g.stroke();
    g.font = '700 44px Oswald, sans-serif';
    g.fillStyle = '#111';
    g.fillText('GAME 1 — "BLACKOUT"', 60, 100);
  });

// Laptop screen drawn into a texture so it can be seen in the wide 3D shots.
export const laptopScreen = (alert: boolean) =>
  canvasTex(640, 400, (g) => {
    g.fillStyle = '#0b1220';
    g.fillRect(0, 0, 640, 400);
    g.fillStyle = '#1f2a44';
    g.fillRect(0, 0, 640, 34);
    g.fillStyle = '#e7ecf5';
    g.fillRect(40, 60, 560, 300);
    g.strokeStyle = '#1d4ed8';
    g.lineWidth = 4;
    g.strokeRect(60, 80, 520, 260);
    g.fillStyle = '#c8102e';
    g.font = '700 34px Oswald, sans-serif';
    for (const [x, y] of [
      [160, 150],
      [300, 130],
      [430, 180],
      [230, 260],
      [380, 280],
    ])
      g.fillText('X', x, y);
    if (alert) {
      g.fillStyle = 'rgba(200,16,46,0.92)';
      g.fillRect(90, 150, 460, 110);
      g.fillStyle = '#fff';
      g.font = '900 72px Anton, Impact, sans-serif';
      g.textAlign = 'center';
      g.fillText('LEAKED', 320, 232);
    }
  });

const Locker: React.FC<{x: number; label?: THREE.Texture; jersey?: string}> = ({x, label, jersey}) => (
  <group position={[x, 0, -5]}>
    <mesh position={[0, 1.3, 0.25]} castShadow receiveShadow>
      <boxGeometry args={[1.0, 2.6, 0.5]} />
      <meshStandardMaterial color="#3b2a1e" roughness={0.55} />
    </mesh>
    <mesh position={[0, 1.25, 0.46]}>
      <boxGeometry args={[0.86, 2.0, 0.1]} />
      <meshStandardMaterial color="#120d0a" roughness={0.9} />
    </mesh>
    {jersey && (
      <mesh position={[0, 1.55, 0.44]}>
        <boxGeometry args={[0.56, 0.75, 0.05]} />
        <meshStandardMaterial color={jersey} roughness={0.7} />
      </mesh>
    )}
    {label && (
      <mesh position={[0, 2.42, 0.505]}>
        <planeGeometry args={[0.86, 0.215]} />
        <meshStandardMaterial map={label} emissive="#ffffff" emissiveMap={label} emissiveIntensity={0.35} />
      </mesh>
    )}
  </group>
);

export const LockerRoom: React.FC<{lights?: number; desk?: boolean; screenAlert?: boolean; mood?: 'night' | 'team'}> = ({lights = 1, desk = true, screenAlert = false, mood = 'team'}) => {
  const tex = useMemo(
    () => ({
      plates: PLAYERS.map((p) => nameplate(p.name, p.number, p.jersey)),
      carpet: carpetTex(),
      board: whiteboardTex(),
    }),
    [],
  );
  const screen = useMemo(() => laptopScreen(screenAlert), [screenAlert]);
  const night = mood === 'night';
  const L = lights;
  return (
    <group>
      <color attach="background" args={['#020203']} />
      {/* floor + carpet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 14]} />
        <meshStandardMaterial color="#202228" roughness={0.35} metalness={0.1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -0.5]} receiveShadow>
        <circleGeometry args={[3.4, 64]} />
        <meshStandardMaterial map={tex.carpet} roughness={0.95} />
      </mesh>
      {/* walls */}
      <mesh position={[0, 2, -5.3]} receiveShadow>
        <planeGeometry args={[16, 4.4]} />
        <meshStandardMaterial color="#2a2d35" roughness={0.8} />
      </mesh>
      <mesh position={[-7, 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[14, 4.4]} />
        <meshStandardMaterial color="#25272e" roughness={0.8} />
      </mesh>
      <mesh position={[7, 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[14, 4.4]} />
        <meshStandardMaterial color="#25272e" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2, 6.5]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[16, 4.4]} />
        <meshStandardMaterial color="#1d1f25" roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 14]} />
        <meshStandardMaterial color="#111216" />
      </mesh>
      {/* lockers: five player lockers in the middle, generic ones around */}
      {[-6, -5, -4, -3.0, 3.0, 4, 5, 6].map((x) => (
        <Locker key={x} x={x} />
      ))}
      {PLAYERS.map((p, i) => (
        <Locker key={p.id} x={(i - 2) * 1.0} label={tex.plates[i]} jersey={p.jersey} />
      ))}
      {/* bench */}
      <mesh position={[0, 0.45, -3.9]} castShadow receiveShadow>
        <boxGeometry args={[9, 0.1, 0.5]} />
        <meshStandardMaterial color="#6b4a2f" roughness={0.6} />
      </mesh>
      {[-4, 0, 4].map((x) => (
        <mesh key={x} position={[x, 0.22, -3.9]}>
          <boxGeometry args={[0.1, 0.45, 0.4]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      ))}
      {/* whiteboard on side wall */}
      <mesh position={[6.95, 2.0, 1.0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.6, 1.6]} />
        <meshStandardMaterial map={tex.board} roughness={0.3} />
      </mesh>
      {/* ceiling light panels */}
      {[-3, 0, 3].map((x) =>
        [-2.5, 1.5].map((z) => (
          <mesh key={`${x}_${z}`} position={[x, 4.18, z]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.6, 0.5]} />
            <meshBasicMaterial color={new THREE.Color('#fff4dc').multiplyScalar(0.15 + 0.85 * L * (night ? 0.25 : 1))} toneMapped={false} />
          </mesh>
        )),
      )}
      {/* desk with laptop */}
      {desk && (
        <group position={[3.4, 0, 1.9]}>
          <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.8, 0.07, 0.9]} />
            <meshStandardMaterial color="#4a3324" roughness={0.45} />
          </mesh>
          {[
            [-0.8, -0.38],
            [0.8, -0.38],
            [-0.8, 0.38],
            [0.8, 0.38],
          ].map(([x, z]) => (
            <mesh key={`${x}${z}`} position={[x, 0.45, z]}>
              <boxGeometry args={[0.06, 0.9, 0.06]} />
              <meshStandardMaterial color="#111" />
            </mesh>
          ))}
          {/* laptop: screen faces -z (towards the coach standing behind) */}
          <group position={[0, 0.96, 0.05]} rotation={[0, Math.PI, 0]}>
            <mesh position={[0, 0.01, 0]}>
              <boxGeometry args={[0.62, 0.02, 0.42]} />
              <meshStandardMaterial color="#9aa0aa" metalness={0.8} roughness={0.3} />
            </mesh>
            <group position={[0, 0.02, -0.2]} rotation={[-0.32, 0, 0]}>
              <mesh position={[0, 0.2, 0]}>
                <boxGeometry args={[0.62, 0.4, 0.015]} />
                <meshStandardMaterial color="#9aa0aa" metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.2, 0.009]}>
                <planeGeometry args={[0.58, 0.36]} />
                <meshBasicMaterial map={screen} toneMapped={false} />
              </mesh>
            </group>
          </group>
          {/* coffee mug + papers */}
          <mesh position={[0.6, 1.0, 0.1]}>
            <cylinderGeometry args={[0.05, 0.045, 0.12, 20]} />
            <meshStandardMaterial color="#c8102e" roughness={0.4} />
          </mesh>
          <mesh position={[-0.55, 0.96, 0.05]} rotation={[0, 0.3, 0]}>
            <boxGeometry args={[0.32, 0.01, 0.42]} />
            <meshStandardMaterial color="#e8e4da" />
          </mesh>
          <pointLight position={[0, 1.4, -0.25]} color="#8fb6ff" intensity={screenAlert ? 3.2 : 2.2} distance={4} />
          {screenAlert && <pointLight position={[0, 1.3, -0.3]} color="#ff2a3a" intensity={2.5} distance={3} />}
        </group>
      )}
      {/* lighting */}
      <hemisphereLight args={['#5a6a8f', '#1a120c', night ? 0.08 : 0.3 * L]} />
      <ambientLight intensity={0.03} />
      {night ? (
        <>
          <Spot pos={[3.4, 4.1, 1.5]} target={[3.4, 0.9, 1.6]} intensity={45} angle={0.55} penumbra={0.9} color="#ffd9a0" />
          <Spot pos={[-6, 3.5, 5]} target={[0, 1, -3]} intensity={18} angle={0.7} penumbra={1} color="#3d5bb0" shadow={false} />
        </>
      ) : (
        <>
          <Spot pos={[0, 4.1, 0.5]} target={[0, 1, -2.8]} intensity={160 * L} angle={0.9} penumbra={0.8} color="#fff0d8" />
          <Spot pos={[-3, 4.1, -1]} target={[-1.5, 1, -3]} intensity={50 * L} angle={0.9} penumbra={1} color="#fff0d8" shadow={false} />
          <Spot pos={[3, 4.1, -1]} target={[1.5, 1, -3]} intensity={50 * L} angle={0.9} penumbra={1} color="#fff0d8" shadow={false} />
          <Spot pos={[0, 2.5, -4.8]} target={[0, 2, 0]} intensity={30 * L} angle={1.0} penumbra={1} color="#5f86ff" shadow={false} />
        </>
      )}
    </group>
  );
};
