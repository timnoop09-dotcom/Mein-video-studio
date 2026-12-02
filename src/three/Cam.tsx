import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
/** Setzt Kameraposition, Blickziel und Brennweite bei jedem Frame */
export const Cam: React.FC<{pos: [number, number, number]; look: [number, number, number]; fov?: number}> = ({pos, look, fov = 35}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...pos);
  c.fov = fov;
  c.near = 0.05;
  c.far = 400;
  c.lookAt(new THREE.Vector3(...look));
  c.updateProjectionMatrix();
  return null;
};
