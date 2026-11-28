import * as THREE from 'three';

export type V3 = [number, number, number];
export type Ease = (x: number) => number;

export const linear: Ease = (x) => x;
export const inOut: Ease = (x) => x * x * (3 - 2 * x);
export const out: Ease = (x) => 1 - Math.pow(1 - x, 3);
export const inn: Ease = (x) => x * x * x;
export const outBack: Ease = (x) => {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const deg = (d: number) => (d * Math.PI) / 180;

/** Remap x from [a,b] to [c,d] with easing, clamped. */
export const remap = (x: number, a: number, b: number, c: number, d: number, e: Ease = linear) =>
  lerp(c, d, e(clamp((x - a) / (b - a))));

/** Keyframe track: keys = [time, value, easeIntoThisKey?] */
export type Key = [number, number, Ease?];
export function track(t: number, keys: Key[], def: Ease = inOut): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (t <= t1) {
      const k = t1 === t0 ? 1 : (t - t0) / (t1 - t0);
      return lerp(v0, v1, (e ?? def)(k));
    }
  }
  return keys[keys.length - 1][1];
}

export type KeyV = [number, V3, Ease?];
export function trackV(t: number, keys: KeyV[], def: Ease = inOut): V3 {
  return [0, 1, 2].map((i) => track(t, keys.map(([tt, v, e]) => [tt, v[i], e] as Key), def)) as V3;
}

export const v = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);

/**
 * Two-bone IK: returns joint (elbow/knee) and reachable end position.
 * pole: direction the joint should bend towards (world).
 */
export function twoBone(
  s: THREE.Vector3,
  t: THREE.Vector3,
  l1: number,
  l2: number,
  pole: THREE.Vector3,
): {joint: THREE.Vector3; end: THREE.Vector3} {
  const toT = t.clone().sub(s);
  const dist = toT.length();
  const d = clamp(dist, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.002);
  const dir = dist > 1e-5 ? toT.divideScalar(dist) : new THREE.Vector3(0, -1, 0);
  const a = (l1 * l1 + d * d - l2 * l2) / (2 * d);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  const p = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
  if (p.lengthSq() < 1e-8) p.set(0, 0, 1);
  p.normalize();
  const joint = s.clone().add(dir.clone().multiplyScalar(a)).add(p.multiplyScalar(h));
  const end = s.clone().add(dir.clone().multiplyScalar(d));
  return {joint, end};
}

/** Deterministic pseudo random */
export function rand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
