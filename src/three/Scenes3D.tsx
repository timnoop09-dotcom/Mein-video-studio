import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, random} from 'remotion';
import * as THREE from 'three';
import {Cam} from './Cam';
import {Person3D, walk3D, STAND_Y, L_FRANKLIN, L_LATER, L_END, L_AGENT, L_LEON, L_CUSTOMER, L_KEVIN} from './Rig';
import {Box, Sky, House3D, Fence3D, Palm3D, Car3D, Pole, BagBottle3D, Briefcase3D, Bill3D, Extra, TrashCan, Tree, StreetSign, Hydrant, PowerLines, CashStack, Duffel} from './Env';
import {tex, textTex} from './Tex';
import {EffectComposer, Bloom, DepthOfField, N8AO} from '@react-three/postprocessing';
import {lerp, lin} from '../lib';
import {FPS} from '../scenes';

const sec = (s: number) => s * FPS;
type V3 = [number, number, number];
const mix = (f: number, a: number, b: number, A: V3, B: V3): V3 => [lerp(f, [a, b], [A[0], B[0]]), lerp(f, [a, b], [A[1], B[1]]), lerp(f, [a, b], [A[2], B[2]])];

const Stage: React.FC<{children: React.ReactNode; bg: string; fog?: [string, number, number]; exposure?: number; focus?: number; range?: number; bokeh?: number; bloom?: number; ao?: boolean}> = ({
  children, bg, fog, exposure = 1, focus, range = 3, bokeh = 3, bloom = 0.6, ao = true,
}) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows
    gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: exposure, preserveDrawingBuffer: true}}
    style={{background: bg}}
  >
    <color attach="background" args={[bg]} />
    {fog && <fog attach="fog" args={fog} />}
    {children}
    <EffectComposer multisampling={4}>
      {ao ? <N8AO aoRadius={0.6} intensity={2.2} distanceFalloff={0.6} quality="medium" halfRes /> : <></>}
      <Bloom intensity={bloom} luminanceThreshold={0.88} luminanceSmoothing={0.3} mipmapBlur />
      {focus !== undefined ? <DepthOfField worldFocusDistance={focus} worldFocusRange={range} bokehScale={bokeh} /> : <></>}
    </EffectComposer>
  </ThreeCanvas>
);

const Sun: React.FC<{pos: V3; color: string; intensity: number; size?: number; target?: V3}> = ({pos, color, intensity, size = 14}) => (
  <directionalLight
    position={pos}
    color={color}
    intensity={intensity}
    castShadow
    shadow-mapSize-width={2048}
    shadow-mapSize-height={2048}
    shadow-camera-left={-size}
    shadow-camera-right={size}
    shadow-camera-top={size}
    shadow-camera-bottom={-size}
    shadow-camera-near={0.5}
    shadow-camera-far={120}
    shadow-bias={-0.0004}
  />
);

// ======== Heruntergekommene Straße (Szene 1 + 8) ========
const RunDownStreet3D: React.FC = () => (
  <group>
    <Sky stops={[[0, '#7f8488'], [0.45, '#a9aba8'], [0.5, '#b9b7ae'], [1, '#6c6a64']]} />
    {/* Straße */}
    <Box p={[0, -0.05, 6]} s={[80, 0.1, 10]} c="#4a4a4a" r={0.95} t={tex('asphalt', '#4a4a4a', [20, 3], 0.22)} />
    <Box p={[0, 0.003, 6.2]} s={[80, 0.004, 0.12]} c="#b8a24a" r={0.9} shadow={false} />
    {Array.from({length: 18}).map((_, i) => (
      <Box key={i} p={[(random('cx' + i) - 0.5) * 30, 0.002, 1.5 + random('cz' + i) * 8]} s={[0.6 + random('cl' + i) * 1.5, 0.004, 0.03]} rot={[0, random('cr' + i) * 3, 0]} c="#2d2d2d" shadow={false} />
    ))}
    {/* Bordstein + Gehweg */}
    <Box p={[0, 0.075, 1.0]} s={[80, 0.15, 0.25]} c="#8f8b82" t={tex('concrete', '#8f8b82', [60, 1], 0.15)} />
    <Box p={[0, 0.07, -0.1]} s={[80, 0.14, 2.0]} c="#a39f96" t={tex('concrete', '#a39f96', [40, 1], 0.14)} />
    {/* Vorgärten (vertrocknetes Gras) */}
    <Box p={[0, 0.06, -4.5]} s={[80, 0.12, 6.8]} c="#7a7352" r={1} t={tex('grass', '#7a7352', [16, 2], 0.3)} />
    <TrashCan p={[-2.4, 0.14, -0.6]} />
    <TrashCan p={[-3.0, 0.14, -0.4]} tipped />
    <Tree p={[-11.5, 0.12, -3.5]} s={1.2} c="#56653a" />
    <Tree p={[11, 0.12, -4]} s={1.0} c="#5a6a3c" />
    <StreetSign p={[-5.5, 0.14, 0.6]} text="W 82nd St" />
    <Hydrant p={[3.4, 0.14, 0.7]} />
    <PowerLines x1={-40} x2={40} z={-0.8} />
    <Pole x={-14} z={-0.8} />
    <Fence3D x1={-30} x2={30} z={-1.15} y={0.14} h={1.2} />
    <House3D x={-8} z={-11} color="#9a8c76" roof="#4a403a" boarded={false} seed="a" graffiti="SOUTH SIDE" />
    <House3D x={0} z={-11} color="#7f8a80" roof="#3d3a37" boarded={false} seed="b" />
    <House3D x={8} z={-11} color="#a28472" roof="#463c36" boarded={false} seed="c" />
    <House3D x={-16} z={-11} color="#8c8a7a" roof="#3a3530" boarded seed="d" />
    <House3D x={16} z={-11} color="#857a6c" roof="#3a3530" boarded seed="e" graffiti="83" graffitiColor="#3a7ad8" />
    <Pole x={4.5} z={-0.8} />
    {/* Müll */}
    <Box p={[-1.6, 0.16, 0.2]} s={[0.3, 0.02, 0.2]} rot={[0, 0.5, 0]} c="#cbc3b0" />
    <mesh position={[2.2, 0.2, 0.3]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.035, 0.035, 0.12, 10]} />
      <meshStandardMaterial color="#7a1f1a" metalness={0.6} roughness={0.4} />
    </mesh>
    <Car3D p={[-7, 0, 3.2]} color="#5b5e55" />
  </group>
);

const Overcast: React.FC = () => (
  <>
    <hemisphereLight args={['#cfd3d6', '#5a564e', 1.4]} />
    <Sun pos={[-6, 14, 8]} color="#e4e2dc" intensity={1.1} />
  </>
);

// ================= Szene 1 =================
export const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const end = sec(6);
  const breath = Math.sin(f / 22) * 1.2;
  return (
    <Stage bg="#a9aaa8" fog={['#a9aaa8', 14, 55]} exposure={0.95} focus={lerp(f, [0, end], [7.8, 1.85])} range={lerp(f, [0, end], [4, 1.2])} bokeh={4}>
      <Extra p={[-9 + f / FPS * 0.8, 0.14, -0.3]} ry={Math.PI / 2} c="#2c2a28" hunch={0.15} />
      <Cam pos={mix(f, 0, end, [1.6, 1.6, 8.5], [0.55, 0.72, 3.0])} look={mix(f, 0, end, [0, 0.8, 0], [0.02, 0.86, 1.25])} fov={lerp(f, [0, end], [34, 31])} />
      <Overcast />
      <RunDownStreet3D />
      <Person3D look={L_END} position={[0, 0.27, 0.95]} ry={-12}
        pose={{lean: 26 + breath, headX: 30, thighL: 105, shinL: -98, thighR: 98, shinR: -92, armL: 55, foreL: 40, armR: 62, foreR: 52, spreadL: 10, spreadR: 4, itemR: <BagBottle3D />}} />
    </Stage>
  );
};

// ================= Szene 2 =================
export const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const fx = -6 + f / FPS * 1.35;
  const nod = lin(f, [sec(5.0), sec(5.4), sec(6.0)], [0, 14, 0]);
  const look = lin(f, [sec(4.4), sec(4.9), sec(6.3), sec(6.8)], [0, -40, -40, 0]);
  const houses = Array.from({length: 9}).map((_, i) => i);
  const cols = ['#e2b77a', '#8fc0b0', '#e6d6a6', '#d9a39a', '#b7c98f', '#f0e2c0'];
  return (
    <Stage bg="#9cc4e4" fog={['#f2d7a8', 25, 110]} exposure={1.05} focus={4.8} range={2.5} bokeh={2.5} bloom={0.8}>
      <Cam pos={[fx + 1.1, 1.5, 4.8]} look={[fx + 0.4, 1.25, 0]} fov={40} />
      <Sky stops={[[0, '#4f8fc0'], [0.42, '#a9cbe0'], [0.5, '#f5d9a8'], [1, '#c9a070']]} />
      <hemisphereLight args={['#a9cdea', '#8a6a48', 1.1]} />
      <Sun pos={[fx - 10, 6, 9]} color="#ffd7a0" intensity={3.6} size={10} />
      {/* Straße / Gehweg / Rasen */}
      <Box p={[0, -0.05, 6]} s={[120, 0.1, 10]} c="#5a5650" r={0.95} t={tex('asphalt', '#5a5650', [30, 3], 0.2)} />
      <Box p={[0, 0.07, 0]} s={[120, 0.14, 2]} c="#d1c7b1" t={tex('concrete', '#d1c7b1', [60, 1], 0.1)} />
      <Box p={[0, 0.075, 1.1]} s={[120, 0.15, 0.25]} c="#bdb39d" t={tex('concrete', '#bdb39d', [80, 1], 0.12)} />
      <Box p={[0, 0.06, -4.5]} s={[120, 0.12, 7]} c="#86a650" r={1} t={tex('grass', '#86a650', [30, 2], 0.28)} />
      {[-2, 6, 15].map((x, i) => <Tree key={i} p={[x, 0.12, -6]} s={0.9 + (i % 2) * 0.3} c={i % 2 ? '#4f7a36' : '#5a8a3a'} />)}
      <Hydrant p={[2.5, 0.14, 0.8]} />
      <StreetSign p={[10, 0.14, 0.8]} text="Crenshaw Blvd" />
      <PowerLines x1={-40} x2={60} z={-1.3} />
      {[-10, 4, 18].map((x, i) => <Pole key={i} x={x} z={-1.3} />)}
      <Extra p={[7 - f / FPS * 1.1, 0.14, -0.5]} ry={-Math.PI / 2} c="#6a3a5a" />
      <Extra p={[4.2, 0.12, -6.4]} ry={0.3} c="#3a4a6a" s={0.95} />
      {houses.map((i) => (
        <House3D key={i} x={-14 + i * 8.5} z={-11} color={cols[i % cols.length]} roof={i % 2 ? '#7a4a35' : '#5b4636'} />
      ))}
      {houses.map((i) => <Palm3D key={i} x={-12 + i * 9} z={-2.4} h={10 + (i % 3) * 1.5} lean={(i % 2 ? 1 : -1) * 0.05} />)}
      <Car3D p={[-2, 0.12, -4.6]} color="#8b3a2c" />
      <Car3D p={[12, 0.12, -4.6]} ry={Math.PI} color="#2f5a7a" />
      {/* Kinder auf Rädern */}
      {[0, 1].map((i) => {
        const kx = i ? 14 - f / FPS * 3.2 : -10 + f / FPS * 2.6;
        return (
          <group key={i} position={[kx, 0.12, -2.2 - i * 0.6]} rotation={[0, i ? Math.PI : 0, 0]}>
            {[-0.5, 0.5].map((wx) => (
              <mesh key={wx} position={[wx, 0.33, 0]}>
                <torusGeometry args={[0.32, 0.025, 8, 24]} />
                <meshStandardMaterial color="#222" />
              </mesh>
            ))}
            <Box p={[0, 0.6, 0]} s={[1.0, 0.05, 0.05]} c="#b52a2a" m={0.5} r={0.4} />
            <Extra p={[0, 0.25, 0]} s={0.68} c={i ? '#a33a2a' : '#2a4a7a'} hunch={0.25} />
          </group>
        );
      })}
      {/* Nachbar auf der Veranda */}
      <Person3D look={{skin: '#3e2619', hair: '#9a9590', jacket: '#d9c9a0', shirt: '#d9c9a0', pants: '#4a4036', shoes: '#2a2018', build: 1.1}}
        position={[1.0, 0.24 + STAND_Y, -7.1]} ry={20}
        pose={{armR: lin(f, [sec(4.6), sec(5.0)], [0, 150]), foreR: 20, spreadR: 20, headY: -20}} />
      <Person3D look={L_FRANKLIN} position={[fx, 0.14 + STAND_Y + Math.abs(Math.sin(f / 5.2)) * 0.02, 0]} ry={90} pose={{...walk3D(f / 5.2), headY: look, headX: nod}} />
    </Stage>
  );
};

// ================= Szene 3 =================
export const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const flick = random(`tube${Math.floor(f / 2)}`) > 0.9 ? 0.4 : 1;
  const bag = mix(f, sec(1.3), sec(2.7), [0.35, 1.06, 0.05], [-0.3, 1.06, 0.3]);
  const billsToF = f > sec(3.6);
  const fArm = lerp(f, [sec(0.8), sec(1.3), sec(2.7), sec(3.1), sec(3.5), sec(4.0)], [10, 55, 62, 15, 50, 10]);
  const cArm = lerp(f, [sec(2.7), sec(3.1), sec(3.5), sec(3.9)], [10, 60, 60, 10]);
  const glance = lerp(f, [sec(4.4), sec(4.9), sec(6.2), sec(6.8)], [-20, 55, 55, 10]);
  const products = Array.from({length: 6 * 16}).map((_, i) => i);
  const pc = ['#c43b2f', '#e3c04a', '#2f6fa3', '#e8e0cc', '#3f8a4a', '#d9822b', '#7a2f6a'];
  return (
    <Stage bg="#1a1a14" exposure={1} focus={4.2} range={1.8} bokeh={2.5} bloom={1}>
      <Cam pos={[1.0, 1.7, 3.9]} look={[-0.1, 1.3, -0.1]} fov={40} />
      <hemisphereLight args={['#d8eadc', '#4a3a28', 0.55]} />
      <pointLight position={[0, 2.75, 0]} color="#eafff2" intensity={6 * flick} distance={10} castShadow />
      <pointLight position={[-2, 2.75, -1.5]} color="#eafff2" intensity={3 * flick} distance={8} />
      {/* Raum */}
      <Box p={[0, 0, 0]} s={[9, 0.02, 8]} c="#7a6f5c" r={0.6} t={tex('tiles', '#9a917c', [9, 8], 0.12)} />
      <Box p={[3.6, 1.5, -2.9]} s={[1.2, 0.8, 0.02]} c="#e9e3d0" t={tex('noise', '#e9e3d0', [1, 1], 0.1)} />
      <Box p={[0, 1.5, -3.0]} s={[9, 3, 0.1]} c="#5d5a44" />
      <Box p={[-4.4, 1.5, 0]} s={[0.1, 3, 8]} c="#615d48" />
      <Box p={[4.4, 1.5, 0]} s={[0.1, 3, 8]} c="#615d48" />
      <Box p={[0, 3.0, 0]} s={[9, 0.05, 8]} c="#cfcabb" />
      {/* Neonröhren */}
      <Box p={[0, 2.9, 0]} s={[2.4, 0.06, 0.12]} c="#f4fff8" e="#f4fff8" ei={2.5 * flick} shadow={false} />
      <Box p={[-2, 2.9, -1.5]} s={[2.4, 0.06, 0.12]} c="#f4fff8" e="#f4fff8" ei={2.5 * flick} shadow={false} />
      {/* Regale mit Waren */}
      {Array.from({length: 6}).map((_, r) => (
        <Box key={r} p={[-0.5, 0.35 + r * 0.42, -2.75]} s={[7, 0.04, 0.45]} c="#3a352a" />
      ))}
      {products.map((i) => {
        const r = Math.floor(i / 16), c = i % 16;
        const h = 0.18 + random('ph' + i) * 0.16;
        return <Box key={i} p={[-3.8 + c * 0.42, 0.37 + r * 0.42 + h / 2, -2.75]} s={[0.32, h, 0.3]} c={pc[Math.floor(random('pc' + i) * 7)]} r={0.6} />;
      })}
      {/* Tür rechts mit Glocke */}
      <Box p={[4.34, 1.1, 1.8]} s={[0.05, 2.2, 1.0]} c="#7d9aa3" r={0.2} opacity={0.6} />
      <mesh position={[4.25, 2.3, 1.4]}><sphereGeometry args={[0.06, 12, 10]} /><meshStandardMaterial color="#c9a84e" metalness={1} roughness={0.3} /></mesh>
      {/* Kühlschrank */}
      <Box p={[-3.9, 1.0, 1.0]} s={[0.8, 2.0, 1.6]} c="#d8dcd8" r={0.4} />
      <Box p={[-3.48, 1.05, 1.0]} s={[0.04, 1.7, 1.4]} c="#a9d4e0" e="#bfe8ff" ei={0.35} r={0.1} />
      {/* Personen */}
      <Person3D look={L_FRANKLIN} position={[0.45, STAND_Y, -0.75]} ry={-20} pose={{headY: glance, armR: fArm, foreR: 25, armL: billsToF ? 35 : 6, foreL: 30, itemL: billsToF ? <Bill3D /> : undefined}} />
      <Person3D look={L_CUSTOMER} position={[-0.4, STAND_Y, 0.85]} ry={160} pose={{lean: 10, headX: 12, armR: cArm, foreR: 25, itemR: !billsToF && f > sec(2.6) ? <Bill3D /> : undefined}} />
      {/* Theke */}
      <Box p={[-0.3, 0.5, 0]} s={[3.6, 1.0, 0.8]} c="#6b4c32" r={0.7} />
      <Box p={[-0.3, 1.02, 0]} s={[3.7, 0.05, 0.9]} c="#a9967a" r={0.4} />
      <Box p={[1.25, 1.2, -0.05]} s={[0.4, 0.3, 0.35]} c="#2a2a2a" r={0.5} />
      {f > sec(1.2) && (
        <mesh position={bag} castShadow>
          <boxGeometry args={[0.16, 0.1, 0.22]} />
          <meshStandardMaterial color="#b08455" roughness={1} />
        </mesh>
      )}
    </Stage>
  );
};

// ================= Szene 4 =================
export const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const end = sec(7);
  const ang = lin(f, [0, end], [-0.75, 0.75]);
  const flick = random(`g${Math.floor(f / 3)}`) > 0.88 ? 0.25 : 1;
  const handover = f > sec(3.0);
  const aArm = lerp(f, [sec(1.0), sec(2.2), sec(3.2), sec(3.8)], [5, 50, 50, 5]);
  const fArm = lerp(f, [sec(2.0), sec(2.8), sec(3.4), sec(4.2)], [5, 48, 48, 18]);
  const r = 3.4;
  return (
    <Stage bg="#030304" fog={['#030304', 6, 26]} exposure={1.1} focus={3.4} range={1.5} bokeh={3} bloom={0.5}>
      <Cam pos={[Math.sin(ang) * r, 1.45, Math.cos(ang) * r]} look={[0, 1.25, 0]} fov={36} />
      <hemisphereLight args={['#3a4a6a', '#000000', 0.15]} />
      <spotLight position={[0, 2.95, 0]} angle={0.75} penumbra={0.5} intensity={38 * flick} distance={12} decay={1.6} color="#f5e3b0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
      <Box p={[0, 2.97, 0]} s={[0.9, 0.05, 0.15]} c="#fff" e="#fff4d6" ei={3 * flick} shadow={false} />
      {/* Boden, Decke */}
      <Box p={[0, -0.01, 0]} s={[60, 0.02, 60]} c="#4a4946" r={0.7} t={tex('concrete', '#56544f', [20, 20], 0.2)} />
      <Box p={[0, 3.05, 0]} s={[60, 0.1, 60]} c="#2a2a2a" r={1} />
      {/* Pfeiler */}
      {[-6, 0, 6].flatMap((x) => [-6, 6].map((z) => (
        <Box key={`${x}${z}`} p={[x + 3, 1.5, z]} s={[0.6, 3, 0.6]} c="#5a5955" t={tex('concrete', '#6a6964', [1, 4], 0.2)} />
      )))}
      {/* Markierungen */}
      {Array.from({length: 8}).map((_, i) => (
        <Box key={i} p={[-7 + i * 2.6, 0.005, -3.5]} s={[0.08, 0.01, 3]} c="#c9b24a" r={0.8} shadow={false} />
      ))}
      <Car3D p={[-4, 0, -4.5]} ry={Math.PI / 2} color="#1d2a3a" />
      <Car3D p={[4.5, 0, -4.5]} ry={Math.PI / 2} color="#3a2a22" />
      <Person3D look={L_FRANKLIN} position={[-0.42, STAND_Y, 0]} ry={90} pose={{armR: fArm, foreR: 8, spreadR: 2, headX: -2, itemR: handover ? <Briefcase3D /> : undefined}} />
      <Person3D look={L_AGENT} position={[0.42, STAND_Y, 0]} ry={-90} pose={{armL: aArm, foreL: 8, spreadL: 2, headX: -4, itemL: !handover ? <Briefcase3D /> : undefined}} />
    </Stage>
  );
};

// ================= Szene 5 =================
export const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const end = sec(6.5);
  const guilt = lerp(f, [sec(2), sec(5)], [-6, 18]);
  const turn = lerp(f, [sec(1.5), sec(4.5)], [-70, -45]);
  return (
    <Stage bg="#05070f" fog={['#0a0f1e', 8, 45]} exposure={1.25} focus={lerp(f, [0, sec(6.5)], [7.5, 1.8])} range={1.2} bokeh={4} bloom={1.4}>
      <Cam pos={mix(f, 0, end, [6.8, 1.9, 3.2], [1.75, 1.38, 0.4])} look={mix(f, 0, end, [-1, 1.0, 0.6], [0.0, 1.38, 0.4])} fov={lerp(f, [0, end], [38, 32])} />
      <Sky stops={[[0, '#03050c'], [0.48, '#1a2236'], [0.5, '#141a28'], [1, '#05070c']]} />
      <hemisphereLight args={['#3b4f86', '#0a0a10', 0.35]} />
      <directionalLight position={[-10, 12, 8]} color="#6a86d0" intensity={0.5} />
      {/* Straße */}
      <Box p={[0, -0.05, 0]} s={[100, 0.1, 30]} c="#2a2c30" r={0.55} t={tex('asphalt', '#34363a', [25, 8], 0.25)} />
      <TrashCan p={[-10, 0.14, 5.4]} tipped />
      <TrashCan p={[-13, 0.14, 5.6]} />
      <Box p={[0, 0.07, 5.2]} s={[100, 0.14, 2]} c="#4a4a4c" />
      <Box p={[0, 0.07, -5.2]} s={[100, 0.14, 2]} c="#4a4a4c" />
      {[-24, -16, -8, 0].map((x, i) => (
        <House3D key={i} x={x} z={11} color={['#3a3f4a', '#424654', '#353a45', '#3e3a40'][i]} roof="#1d2027" boarded seed={'n' + i} />
      ))}
      {[-20, -12, -4].map((x, i) => (
        <House3D key={'b' + i} x={x} z={-11} color="#3a3d44" roof="#1a1c22" boarded={i !== 1} lit={i === 1} seed={'m' + i} />
      ))}
      {/* Laternen: eine funktioniert (Natrium-Orange), eine kaputt */}
      {[[-6, 4.6, true], [-18, 4.6, false]].map(([x, z, ok], i) => (
        <group key={i} position={[x as number, 0, z as number]}>
          <mesh position={[0, 3, 0]}><cylinderGeometry args={[0.07, 0.09, 6, 8]} /><meshStandardMaterial color="#15171c" /></mesh>
          <Box p={[0, 6, -0.5]} s={[0.4, 0.12, 0.25]} c="#222" e={ok ? '#ff9a3c' : undefined} ei={random(`sl${Math.floor(f / 4)}`) > 0.85 ? 0.3 : 3} />
          {ok && <pointLight position={[0, 5.8, -0.6]} color="#ff9a3c" intensity={random(`sl${Math.floor(f / 4)}`) > 0.85 ? 8 : 38} distance={18} decay={1.5} castShadow />}
        </group>
      ))}
      {/* Müll */}
      {Array.from({length: 16}).map((_, i) => (
        <Box key={i} p={[-25 + random('t' + i) * 26, 0.16, 4.5 + random('tz' + i) * 1.4]} s={[0.2 + random('tw' + i) * 0.3, 0.04, 0.2]} rot={[0, random('tr' + i) * 3, 0]} c="#6b6a62" />
      ))}
      {/* einsame Gestalten */}
      {[0, 1, 2].map((i) => (
        <Extra key={i} p={[-22 + i * 6 + f / FPS * (0.25 + i * 0.1), 0.14, 5 - i * 0.3]} ry={Math.PI / 2} hunch={0.3 + i * 0.05} c="#16181e" />
      ))}
      {/* Auto: Front zeigt nach +x, Beifahrer auf +z */}
      <group>
        <Box p={[0, 0.55, 0]} s={[4.8, 0.6, 1.9]} c="#141820" r={0.3} m={0.5} />
        <Box p={[-0.6, 1.65, 0]} s={[1.9, 0.06, 1.8]} c="#141820" r={0.3} m={0.5} />
        {/* A-Säulen + B-Säulen */}
        {[-0.88, 0.88].map((z) => (
          <group key={z}>
            <Box p={[0.6, 1.25, z]} s={[0.08, 0.85, 0.06]} rot={[0, 0, 0.6]} c="#141820" />
            <Box p={[-1.5, 1.25, z]} s={[0.08, 0.8, 0.06]} c="#141820" />
          </group>
        ))}
        {/* Windschutzscheibe */}
        <mesh position={[0.6, 1.25, 0]} rotation={[0, 0, 0.6]}>
          <boxGeometry args={[0.01, 0.85, 1.75]} />
          <meshStandardMaterial color="#7a94b8" transparent opacity={0.1} roughness={0} metalness={0.8} />
        </mesh>
        <Box p={[0.2, 0.92, 0]} s={[0.5, 0.12, 1.8]} c="#0c0d10" />
        {/* Sitze */}
        <Box p={[-0.85, 0.75, 0.42]} s={[0.15, 0.8, 0.55]} rot={[0, 0, 0.15]} c="#3a2a22" />
        <Box p={[-0.85, 0.75, -0.42]} s={[0.15, 0.8, 0.55]} rot={[0, 0, 0.15]} c="#3a2a22" />
        {[[-1.5, 0.92], [1.5, 0.92], [-1.5, -0.92], [1.5, -0.92]].map(([wx, wz], i) => (
          <mesh key={i} position={[wx, 0.34, wz]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.34, 0.34, 0.22, 18]} /><meshStandardMaterial color="#0c0c0c" /></mesh>
        ))}
      </group>
      <Person3D look={L_FRANKLIN} position={[-0.55, 0.62, 0.42]} ry={90}
        pose={{lean: -8, headY: turn, headX: guilt, thighL: 85, shinL: -80, thighR: 85, shinR: -80, armL: 40, foreL: 40, armR: 30, foreR: 60, spreadR: 25}} />
      {/* Natriumlicht-Reflex auf seinem Gesicht */}
      <pointLight position={[-0.2, 1.8, 1.7]} color="#ff9a3c" intensity={5} distance={4} />
      <pointLight position={[1.2, 1.5, 0.4]} color="#ffb070" intensity={1.2} distance={3} />
      <pointLight position={[2, 1.6, -1]} color="#4a6ad0" intensity={1.5} distance={5} />
    </Stage>
  );
};

// ================= Szene 6 =================
export const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const fx = -1 + f / FPS * 0.55; // Zeitlupe
  return (
    <Stage bg="#e88a4a" fog={['#e9935a', 30, 160]} exposure={1.05} focus={3.2} range={2.5} bokeh={3} bloom={1.2}>
      <Cam pos={[fx - 2.0, 0.35, 2.6]} look={[fx + 0.9, 1.45, -0.8]} fov={42} />
      <Sky stops={[[0, '#2e1d3e'], [0.3, '#8a3a4a'], [0.44, '#e0703e'], [0.5, '#f7b46a'], [0.52, '#8a5a48'], [1, '#3a2a28']]} />
      {/* Sonne */}
      <mesh position={[90, 9, -140]}>
        <sphereGeometry args={[9, 32, 32]} />
        <meshBasicMaterial color="#ffe2a8" fog={false} toneMapped={false} />
      </mesh>
      <hemisphereLight args={['#f0a070', '#3a2430', 0.9]} />
      <Sun pos={[40, 6, -60]} color="#ffb070" intensity={3.2} size={14} />
      <directionalLight position={[-20, 10, 20]} color="#7a6aa0" intensity={0.4} />
      {/* Rollfeld */}
      <Box p={[0, -0.05, 0]} s={[300, 0.1, 300]} c="#5e4a40" r={0.95} t={tex('asphalt', '#5e4a40', [80, 80], 0.2)} />
      <Box p={[10, 0.002, -2]} s={[200, 0.004, 14]} c="#3e3330" r={0.9} shadow={false} />
      {Array.from({length: 30}).map((_, i) => (
        <Box key={i} p={[-30 + i * 6, 0.006, -2]} s={[3, 0.004, 0.25]} c="#e9d9b5" shadow={false} />
      ))}
      {/* Privatjet (entlang x, Nase nach -x) */}
      <group position={[17, 0, -9]}>
        <mesh position={[0, 2.0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[1.05, 1.05, 11, 28]} />
          <meshStandardMaterial color="#f1ece4" roughness={0.3} metalness={0.2} />
        </mesh>
        <mesh position={[-6.9, 2.0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <coneGeometry args={[1.05, 2.8, 28]} />
          <meshStandardMaterial color="#f1ece4" roughness={0.3} metalness={0.2} />
        </mesh>
        <mesh position={[7.2, 2.25, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <coneGeometry args={[1.05, 3.4, 28]} />
          <meshStandardMaterial color="#f1ece4" roughness={0.3} metalness={0.2} />
        </mesh>
        <Box p={[7.6, 4.0, 0]} s={[2.0, 3.0, 0.15]} rot={[0, 0, -0.5]} c="#e9e3da" r={0.3} />
        <Box p={[8.3, 5.3, 0]} s={[1.0, 0.1, 3.4]} c="#e9e3da" r={0.3} />
        <Box p={[0.5, 1.4, 0]} s={[2.6, 0.14, 11]} rot={[0, 0.3, 0]} c="#e2dcd2" r={0.3} />
        {[-1.35, 1.35].map((z) => (
          <mesh key={z} position={[5.0, 2.5, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.45, 0.45, 2.4, 20]} />
            <meshStandardMaterial color="#cfc8be" roughness={0.3} metalness={0.4} />
          </mesh>
        ))}
        {Array.from({length: 6}).map((_, i) => (
          <mesh key={i} position={[-3 + i * 1.2, 2.35, 1.03]}>
            <sphereGeometry args={[0.17, 12, 10]} />
            <meshStandardMaterial color="#2c2f38" roughness={0.1} />
          </mesh>
        ))}
        <Box p={[-6.5, 2.4, 0]} s={[0.9, 0.4, 1.6]} rot={[0, 0, -0.4]} c="#2c2f38" r={0.1} />
        {/* offene Tür + Treppe */}
        <Box p={[-4.4, 2.0, 1.06]} s={[0.9, 1.7, 0.05]} c="#1a1a1e" />
        {Array.from({length: 7}).map((_, i) => (
          <Box key={i} p={[-4.4, 1.2 - i * 0.17, 1.5 + i * 0.25]} s={[0.9, 0.06, 0.3]} c="#d4ccc0" />
        ))}
        <Box p={[-4.4, 0.9, 1.9]} s={[1.0, 0.04, 1.9]} rot={[-0.6, 0, 0]} c="#cfc7bc" />
        {[[-6.5, 0], [4.5, 1.6], [4.5, -1.6]].map(([gx, gz], i) => (
          <group key={i}>
            <Box p={[gx, 0.6, gz]} s={[0.12, 1.0, 0.12]} c="#333" />
            <mesh position={[gx, 0.3, gz]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.2, 16]} /><meshStandardMaterial color="#111" /></mesh>
          </group>
        ))}
      </group>
      <Person3D look={L_LATER} position={[fx, STAND_Y + Math.abs(Math.sin(f / 9)) * 0.015, 0]} ry={80} pose={{...walk3D(f / 9, 0.85), headX: -4, armR: 4, foreR: 6, itemR: <Briefcase3D />}} />
    </Stage>
  );
};

// ================= Szene 7 =================
export const Scene7: React.FC = () => {
  const f = useCurrentFrame();
  const end = sec(7);
  const k = lerp(f, [sec(2.6), sec(5.0)], [0, 1]);
  const phase = Math.floor(f / 6) % 2;
  const pulse = 0.6 + 0.4 * Math.abs(Math.sin(f / 3));
  const hipY = STAND_Y - k * 0.42;
  return (
    <Stage bg="#04060c" fog={['#04060c', 12, 40]} exposure={1.15} bloom={1.3}>
      <Cam pos={mix(f, 0, end, [0.9, 1.45, 2.6], [0.3, 2.1, 7.8])} look={mix(f, 0, end, [0, 1.25, 0], [0, 1.0, -1])} fov={lerp(f, [0, end], [34, 40])} />
      <hemisphereLight args={['#2a3a6a', '#0a0a12', 0.35]} />
      <directionalLight position={[-3, 8, -10]} color="#5a7ad0" intensity={0.8} castShadow />
      {/* Polizeilicht durch die Fenster */}
      <pointLight position={[-3, 2.5, -7.5]} color="#ff2028" intensity={(phase ? 60 : 8) * pulse} distance={20} decay={1.4} />
      <pointLight position={[3, 2.5, -7.5]} color="#2a4eff" intensity={(phase ? 8 : 60) * pulse} distance={20} decay={1.4} />
      <spotLight position={[0, 5, -6.5]} target-position={[0, 0, 0]} angle={0.6} penumbra={0.6} color={phase ? '#ff4048' : '#4a6aff'} intensity={50 * pulse} distance={20} castShadow />
      {/* Marmorboden (glänzend) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 18]} />
        <meshStandardMaterial color="#ffffff" map={tex('marble', '#d8d6d0', [8, 9], 0.06)} roughness={0.12} metalness={0.15} />
      </mesh>
      {Array.from({length: 9}).map((_, i) => (
        <Box key={i} p={[-8 + i * 2, 0.002, 0]} s={[0.02, 0.003, 18]} c="#9a9890" shadow={false} />
      ))}
      {Array.from({length: 9}).map((_, i) => (
        <Box key={'z' + i} p={[0, 0.002, -9 + i * 2]} s={[16, 0.003, 0.02]} c="#9a9890" shadow={false} />
      ))}
      {/* Wände */}
      <Box p={[-8, 3.5, 0]} s={[0.2, 7, 18]} c="#2c2e36" />
      <Box p={[8, 3.5, 0]} s={[0.2, 7, 18]} c="#2c2e36" />
      <Box p={[0, 7, 0]} s={[16, 0.2, 18]} c="#1e2028" />
      {/* Rückwand mit hohen Fenstern */}
      {[-6.6, -2.2, 2.2, 6.6].map((x, i) => (
        <Box key={i} p={[x, 3.5, -7]} s={[1.6, 7, 0.3]} c="#2c2e36" />
      ))}
      {[-4.4, 0, 4.4].map((x, i) => (
        <group key={'w' + i}>
          <Box p={[x, 3.4, -7.05]} s={[2.8, 6.0, 0.04]} c="#0a1020" e={(phase + i) % 2 ? '#e0242a' : '#2a4ee0'} ei={0.6 * pulse} r={0.05} />
          <Box p={[x, 3.4, -6.98]} s={[0.08, 6.0, 0.06]} c="#2c2e36" />
          <Box p={[x, 2.0, -6.98]} s={[2.8, 0.08, 0.06]} c="#2c2e36" />
        </group>
      ))}
      <Box p={[0, 0.5, -7]} s={[16, 1.0, 0.3]} c="#2c2e36" />
      <Person3D look={{...L_LATER, shirt: '#e8e4dc'}} position={[0, hipY, 0]} ry={25}
        pose={{lean: 4 + k * 14, headX: 6 + k * 28, thighL: k * 10, shinL: -k * 95, thighR: -k * 2, shinR: -k * 92, armL: 6 + k * 6, foreL: 8, armR: 4 + k * 6, foreR: 10}} />
    </Stage>
  );
};

// ================= Szene 8 =================
export const Scene8: React.FC = () => {
  const f = useCurrentFrame();
  const cut = sec(4.6);
  const end = sec(8.5);
  const leaving = f > sec(2.8);
  const leonX = leaving ? lin(f, [sec(2.8), sec(5)], [0.85, 4.2]) : lerp(f, [0, sec(1.3)], [4.5, 0.85]);
  const lArm = lerp(f, [sec(1.1), sec(1.7), sec(2.3), sec(2.7)], [6, 50, 50, 6]);
  const fArm = lerp(f, [sec(1.5), sec(2.1), sec(2.7), sec(3.3)], [6, 48, 48, 28]);
  const hasBill = f > sec(2.1);
  const close = f >= cut;
  const turnToCam = lerp(f, [cut, cut + sec(1.4)], [90, 8]);
  const camPos: V3 = close ? mix(f, cut, end, [0.08, 1.88, 1.9], [0.0, 1.88, 1.08]) : mix(f, 0, cut, [0.9, 1.5, 3.8], [0.6, 1.55, 2.9]);
  const camLook: V3 = close ? [0, 1.86, 0.2] : [0.45, 1.35, 0.2];
  const tear = lin(f, [cut + sec(1.8), end], [0, 1]);
  return (
    <Stage bg="#a9aaa8" fog={['#a9aaa8', 14, 55]} exposure={close ? 1.05 : 0.95} focus={close ? lerp(f, [cut, end], [1.6, 0.8]) : 3.4} range={close ? 0.5 : 2} bokeh={close ? 5 : 3}>
      <Cam pos={camPos} look={camLook} fov={close ? 28 : 34} />
      <Overcast />
      {close && <pointLight position={[0.6, 2.1, 1.4]} color="#ffe8d0" intensity={1.6} distance={4} />}
      <RunDownStreet3D />
      <group position={[0, 0.14, 0.2]}>
        <Person3D look={L_END} position={[0, STAND_Y, 0]} ry={close ? turnToCam : 90}
          pose={{lean: 4, headX: close ? lerp(f, [cut, cut + sec(1.4)], [22, 2]) : hasBill ? 22 : 8, armR: close ? 30 : fArm, foreR: hasBill ? 45 : 10, itemR: hasBill ? <Bill3D /> : undefined}} />
        {close && (
          <mesh position={[0.05, 1.71 - tear * 0.09, 0.13]} scale={[0.6, 1 + tear * 0.6, 0.6]}>
            <sphereGeometry args={[0.006, 10, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={0} metalness={0.3} transparent opacity={tear > 0 ? 0.85 : 0} />
          </mesh>
        )}
        {!close && (
          <Person3D look={L_LEON} position={[leonX, STAND_Y, 0]} ry={leaving ? 90 : -90}
            pose={leaving ? {...walk3D((f - sec(2.8)) / 5)} : {...(f < sec(1.3) ? walk3D(f / 5) : {}), armR: lArm, foreR: 10, itemR: !hasBill ? <Bill3D /> : undefined}} />
        )}
      </group>
    </Stage>
  );
};

// ================= Crew an der Ecke =================
export const SceneCrew: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const end = sec(9);
  const cust = (start: number, i: number) => {
    // ankommen (1.5 s), Deal (1 s), weggehen (2 s)
    const x = t < start ? -7 : t < start + 1.5 ? lin(t, [start, start + 1.5], [-7, -0.65]) : t < start + 2.5 ? -0.65 : lin(t, [start + 2.5, start + 4.5], [-0.65, -7]);
    const walking = (t > start && t < start + 1.5) || t > start + 2.5;
    const away = t > start + 2.5;
    return (
      <Person3D key={i} look={i ? {...L_CUSTOMER, jacket: '#4a4f5a', hairStyle: 'short'} : L_CUSTOMER} position={[x, 0.14 + STAND_Y, 0.15]} ry={away ? -90 : 90}
        pose={walking ? {...walk3D(t * 6), headX: 10} : {lean: 8, headX: 14, armR: lin(t, [start + 1.5, start + 1.8, start + 2.2, start + 2.5], [5, 45, 45, 5]), foreR: 20}} />
    );
  };
  const leonArm = Math.max(lin(t, [1.6, 1.9, 2.3, 2.5], [5, 50, 50, 5]), lin(t, [4.6, 4.9, 5.3, 5.5], [5, 50, 50, 5]));
  const kidA = t * 0.9;
  return (
    <Stage bg="#3a2a4a" fog={['#4a3048', 12, 60]} exposure={1.15} focus={lerp(f, [0, end], [5.4, 4.4])} range={2.2} bokeh={3} bloom={1.2}>
      <Cam pos={mix(f, 0, end, [-2.6, 1.55, 5.4], [-0.6, 1.5, 4.4])} look={[-0.25, 1.2, -0.4]} fov={42} />
      <Sky stops={[[0, '#1e1838'], [0.4, '#6a3a5a'], [0.49, '#e07a4a'], [0.52, '#3a2a30'], [1, '#141014']]} />
      <hemisphereLight args={['#8a6a9a', '#2a1a1a', 0.6]} />
      <Sun pos={[-20, 5, 10]} color="#ff9a60" intensity={1.2} size={12} />
      {/* Laterne an der Ecke */}
      <group position={[2.6, 0, 0.9]}>
        <mesh position={[0, 2.8, 0]}><cylinderGeometry args={[0.06, 0.08, 5.6, 8]} /><meshStandardMaterial color="#1a1a1e" /></mesh>
        <Box p={[0, 5.6, -0.4]} s={[0.4, 0.12, 0.25]} c="#222" e="#ffb060" ei={4} />
        <pointLight position={[0, 5.3, -0.5]} color="#ffa050" intensity={30} distance={14} decay={1.5} castShadow />
      </group>
      {/* Boden */}
      <Box p={[0, -0.05, 5]} s={[60, 0.1, 10]} c="#3a3a3c" r={0.9} t={tex('asphalt', '#3e3e40', [15, 3], 0.25)} />
      <Box p={[0, 0.07, -0.3]} s={[60, 0.14, 2.6]} c="#8a867e" t={tex('concrete', '#8a867e', [30, 1], 0.18)} />
      <Box p={[0, 0.075, 1.05]} s={[60, 0.15, 0.25]} c="#77736b" t={tex('concrete', '#77736b', [60, 1], 0.15)} />
      {/* Eckladen: Ziegelwand mit Graffiti, Schaufenster, Leuchtschild */}
      <Box p={[-3, 2.2, -2.1]} s={[12, 4.4, 1.2]} c="#7a4a3a" t={tex('brick', '#7a4a3a', [6, 2.5], 0.2)} />
      <Box p={[1.2, 1.2, -1.48]} s={[2.4, 1.6, 0.05]} c="#1a2224" r={0.1} e="#c89a60" ei={0.12} />
      <Box p={[1.2, 3.4, -1.45]} s={[3.2, 0.6, 0.1]} c="#1a1a1a" />
      <mesh position={[1.2, 3.4, -1.39]}>
        <planeGeometry args={[3.0, 0.5]} />
        <meshStandardMaterial map={textTexLocal('LIQUOR')} emissive="#ff3040" emissiveIntensity={1.6} emissiveMap={textTexLocal('LIQUOR')} transparent />
      </mesh>
      <mesh position={[-4, 1.3, -1.48]}>
        <planeGeometry args={[3.2, 1.0]} />
        <meshStandardMaterial map={textTexLocal('SC 83', '#e2c23a')} transparent roughness={0.9} />
      </mesh>
      {/* Telefonzelle */}
      <Box p={[-1.8, 1.1, -1.25]} s={[0.5, 2.2, 0.4]} c="#6a6f74" m={0.6} r={0.4} />
      <TrashCan p={[-2.6, 0.14, -1.1]} />
      <Hydrant p={[2.0, 0.14, 0.75]} />
      <Car3D p={[-5, 0, 2.2]} color="#5a2a5a" />
      {/* Crew */}
      <Person3D look={L_FRANKLIN} position={[-0.6, 0.14 + STAND_Y, -1.2]} ry={35}
        pose={{lean: -4, headY: Math.sin(t * 0.8) * 25 - 10, armL: -8, foreL: 25, spreadL: 8, armR: -8, foreR: 25, spreadR: 8}} />
      <Person3D look={L_LEON} position={[0.1, 0.14 + STAND_Y, -0.1]} ry={-75}
        pose={{armR: leonArm, foreR: 15, headX: 5, itemR: leonArm > 30 ? <Bill3D /> : undefined}} />
      <Person3D look={L_KEVIN} position={[0.85, 0.14 + STAND_Y, 0.35]} ry={-130}
        pose={{armR: 45, foreR: 50 + Math.sin(t * 9) * 8, armL: 40, foreL: 55, headX: 25, itemR: <group position={[0, -0.02, 0.06]} rotation={[0, 0, 0]}><CashStack p={[0, -0.03, 0]} n={2} /></group>}} />
      {cust(0, 0)}
      {cust(3.0, 1)}
      {/* Späher auf dem Fahrrad */}
      <group position={[Math.sin(kidA) * 4 - 1, 0, 4.2 + Math.cos(kidA) * 1.4]} rotation={[0, kidA + Math.PI / 2, 0]}>
        {[-0.5, 0.5].map((wx) => (
          <mesh key={wx} position={[wx, 0.33, 0]}><torusGeometry args={[0.32, 0.025, 8, 24]} /><meshStandardMaterial color="#222" /></mesh>
        ))}
        <Box p={[0, 0.6, 0]} s={[1.0, 0.05, 0.05]} c="#2a6ab5" m={0.5} r={0.4} />
        <Extra p={[0, 0.25, 0]} s={0.72} c="#1a1a20" hunch={0.25} />
      </group>
    </Stage>
  );
};

// ================= Geldzimmer =================
export const SceneMoney: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const end = sec(9.5);
  const stacks: [number, number, number][] = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) stacks.push([-0.75 + i * 0.3, 0.86, -0.3 + j * 0.2]);
  const flying = Array.from({length: 6}).map((_, i) => ((t * 3 + i / 6) % 1));
  return (
    <Stage bg="#0a0806" fog={['#0a0806', 5, 16]} exposure={1.2} focus={lerp(f, [0, end], [3.6, 2.2])} range={1.4} bokeh={3.5} bloom={1}>
      <Cam pos={mix(f, 0, end, [1.8, 2.9, 3.4], [1.1, 1.75, 2.1])} look={mix(f, 0, end, [0, 0.8, 0], [-0.1, 1.15, -0.2])} fov={40} />
      <hemisphereLight args={['#5a4a3a', '#0a0806', 0.25]} />
      {/* Hängelampe */}
      <spotLight position={[0, 2.5, 0]} angle={0.85} penumbra={0.6} intensity={24} distance={8} decay={1.5} color="#ffd9a0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
      <mesh position={[0, 2.55, 0]}><coneGeometry args={[0.3, 0.25, 20, 1, true]} /><meshStandardMaterial color="#2a3a2a" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 2.45, 0]}><sphereGeometry args={[0.07, 12, 8]} /><meshBasicMaterial color="#fff2d0" toneMapped={false} /></mesh>
      <mesh position={[0, 2.9, 0]}><cylinderGeometry args={[0.005, 0.005, 0.7, 4]} /><meshBasicMaterial color="#111" /></mesh>
      {/* Raum */}
      <Box p={[0, 0, 0]} s={[8, 0.02, 8]} c="#5a4030" t={tex('wood', '#5a4030', [6, 6], 0.18)} />
      <Box p={[0, 1.6, -3]} s={[8, 3.2, 0.1]} c="#4a4232" t={tex('noise', '#4a4232', [4, 2], 0.12)} />
      <Box p={[-3.5, 1.6, 0]} s={[0.1, 3.2, 8]} c="#463e30" t={tex('noise', '#463e30', [4, 2], 0.12)} />
      {/* Fenster mit Jalousie, Laternenlicht fällt in Streifen */}
      <group position={[-1.2, 1.7, -2.94]}>
        <Box p={[0, 0, 0]} s={[1.4, 1.2, 0.02]} c="#1a2a3a" e="#ff9a50" ei={0.4} />
        {Array.from({length: 10}).map((_, i) => <Box key={i} p={[0, -0.55 + i * 0.12, 0.03]} s={[1.45, 0.05, 0.02]} c="#c9bfa8" />)}
      </group>
      <spotLight position={[-1.2, 1.9, -4]} target-position={[0.5, 0, 1]} angle={0.35} penumbra={0.3} intensity={12} color="#ff9a50" distance={9} />
      {/* Tisch */}
      <Box p={[0, 0.82, 0]} s={[2.2, 0.06, 1.1]} c="#6a4a32" r={0.5} t={tex('wood', '#6a4a32', [2, 1], 0.2)} />
      {[[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]].map(([x, z], i) => <Box key={i} p={[x, 0.4, z]} s={[0.07, 0.8, 0.07]} c="#4a3222" />)}
      {stacks.map((p, i) => <CashStack key={i} p={p} n={2 + Math.floor(random('cs' + i) * 4)} ry={(random('cr' + i) - 0.5) * 0.3} />)}
      {/* Geldzählmaschine */}
      <group position={[0.75, 0.85, 0.3]}>
        <Box p={[0, 0.1, 0]} s={[0.3, 0.2, 0.28]} c="#d8d4cc" r={0.4} />
        <Box p={[0, 0.16, 0.141]} s={[0.12, 0.04, 0.005]} c="#103010" e="#40ff60" ei={1.5} />
        {flying.map((u, i) => <Box key={i} p={[0, 0.22 + u * 0.05, -0.05 + u * 0.12]} s={[0.15, 0.002, 0.07]} rot={[0.4, 0, 0]} c="#9cb58a" shadow={false} />)}
      </group>
      {/* Sporttaschen voller Geld */}
      <Duffel p={[-1.6, 0, 0.6]} ry={0.4} />
      <Duffel p={[-1.4, 0, -0.8]} ry={-0.3} />
      <Duffel p={[1.6, 0, -0.6]} ry={1.2} />
      {/* Crew */}
      <Person3D look={L_FRANKLIN} position={[0, STAND_Y, -1.05]} ry={0} pose={{lean: 6, headX: 22, armL: 10, foreL: 10, armR: 10, foreR: 10}} />
      <Person3D look={L_LEON} position={[-0.75, STAND_Y, 0.85]} ry={170} pose={{lean: 24, headX: 18, armL: 55, foreL: 25, armR: 50 + Math.sin(t * 5) * 6, foreR: 30, itemR: <Bill3D />}} />
      <Person3D look={L_KEVIN} position={[1.45, STAND_Y, 0.25]} ry={-110} pose={{lean: 20, headX: 20, armL: 50, foreL: 35, armR: 55, foreR: 30 + Math.sin(t * 7) * 10}} />
    </Stage>
  );
};

function textTexLocal(t: string, c = '#ff5060') {
  return textTex(t, c, 'transparent', t === 'LIQUOR' ? 'bold 120px Inter' : 'italic 900 130px Inter', 768, 160, t === 'LIQUOR' ? 0 : -0.06);
}
