import {ThreeCanvas} from '@remotion/three';
import {Cam} from './three/Cam';
import {useCurrentFrame} from 'remotion';
import {Person3D, L_FRANKLIN, L_LATER, L_END, L_AGENT, L_LEON, STAND_Y, walk3D} from './three/Rig';
export const Test3D = () => { const f = useCurrentFrame(); return (
  <ThreeCanvas width={1080} height={1920} shadows camera={{position: [0, 1.2, 5.5], fov: 35}} style={{background: '#556'}}>
    <Cam pos={f ? [0.3, 1.62, 1.6] : [0, 1.1, 5.5]} look={f ? [0, 1.6, 0] : [0, 0.9, 0]} fov={f ? 30 : 38} />
    <hemisphereLight args={['#dde', '#443', 0.8]} />
    <directionalLight position={[3, 6, 4]} intensity={2.5} castShadow />
    {[L_FRANKLIN, L_LATER, L_END, L_AGENT, L_LEON].map((l, i) => (
      <Person3D key={i} look={l} position={[-1.6 + i * 0.8, STAND_Y, i % 2 ? -0.5 : 0]} ry={i * 20 - 30} pose={i === 2 ? walk3D(1) : {}} />
    ))}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#777" /></mesh>
  </ThreeCanvas>
);};
