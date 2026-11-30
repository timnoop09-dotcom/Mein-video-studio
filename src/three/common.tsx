import React, {useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export type V3 = [number, number, number];

export const lerp3 = (a: V3, b: V3, t: number): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

// Positions the default camera every frame.
export const Cam: React.FC<{pos: V3; target: V3; fov?: number; roll?: number}> = ({pos, target, fov = 35, roll = 0}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(...pos);
    cam.up.set(Math.sin(roll), Math.cos(roll), 0);
    cam.lookAt(...target);
    cam.fov = fov;
    cam.near = 0.05;
    cam.far = 300;
    cam.updateProjectionMatrix();
  });
  return null;
};

// Soft studio reflections (gives skin/eyes/metal that glossy animated-film sheen).
export const Env: React.FC<{intensity?: number; fog?: [string, number, number]; exposure?: number}> = ({intensity = 0.35, fog, exposure = 1}) => {
  const {gl, scene} = useThree();
  const envTex = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return t;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = envTex;
    scene.environmentIntensity = intensity;
    scene.fog = fog ? new THREE.Fog(fog[0], fog[1], fog[2]) : null;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
  });
  return null;
};

// Additive volumetric light cone (fake god-ray beam).
const beamMat = (color: string, strength: number) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {uColor: {value: new THREE.Color(color)}, uStrength: {value: strength}},
    vertexShader: `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uStrength;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        float along = pow(vUv.y, 1.6);           // bright at the lamp, fades to floor
        float edge = pow(abs(dot(vN, vV)), 1.8);  // soft edges
        gl_FragColor = vec4(uColor * along * edge * uStrength, 1.0);
      }`,
  });

export const Beam: React.FC<{from: V3; to: V3; radius?: number; color?: string; strength?: number}> = ({from, to, radius = 2, color = '#ffe9c4', strength = 0.25}) => {
  const {geo, mat, pos, quat, len} = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const l = dir.length();
    const g = new THREE.CylinderGeometry(0.15, radius, l, 48, 1, true);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize());
    return {geo: g, mat: beamMat(color, strength), pos: a.clone().add(b).multiplyScalar(0.5), quat: q, len: l};
  }, [from.join(), to.join(), radius, color]);
  mat.uniforms.uStrength.value = strength;
  void len;
  return <mesh geometry={geo} material={mat} position={pos} quaternion={quat} renderOrder={10} />;
};

// A real shadow-casting spotlight aimed at a target.
export const Spot: React.FC<{pos: V3; target: V3; color?: string; intensity?: number; angle?: number; penumbra?: number; shadow?: boolean; distance?: number}> = ({
  pos,
  target,
  color = '#fff1d6',
  intensity = 300,
  angle = 0.4,
  penumbra = 0.6,
  shadow = true,
  distance = 0,
}) => {
  const light = useMemo(() => {
    const l = new THREE.SpotLight(color, intensity, distance, angle, penumbra, 2);
    l.castShadow = shadow;
    l.shadow.mapSize.set(1024, 1024);
    l.shadow.bias = -0.0004;
    l.shadow.radius = 4;
    return l;
  }, [shadow]);
  light.color.set(color);
  light.intensity = intensity;
  light.angle = angle;
  light.penumbra = penumbra;
  light.distance = distance;
  light.position.set(...pos);
  light.target.position.set(...target);
  light.target.updateMatrixWorld();
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
    </>
  );
};

// Canvas texture helper.
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
};

export const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const easeOut = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
