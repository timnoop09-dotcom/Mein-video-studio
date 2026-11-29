import * as THREE from 'three';

// ---------------------------------------------------------------- easing helpers
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};
export const easeInOut = (x: number) => {
  const c = clamp01(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
/** 0 before a, 1 after b, smooth in between */
export const ramp = (s: number, a: number, b: number) => smooth((s - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);

// ---------------------------------------------------------------- world anchors
export const RIM = v3(0, 3.05, -4.3);
export const RIM_R = 0.23;
export const BALL_R = 0.12;

// ---------------------------------------------------------------- key timings (seconds)
export const T = {
  silence: 5.2, // crowd roar collapses into muffled silence
  ecu: 9.0, // extreme close-up of the eyes reached
  orbit: 12.0, // camera swings behind the shoulder
  lock: 14.6, // rim locks in as golden target
  breathCut: 18.4,
  dip: 21.9, // shooting motion begins (slow motion)
  release: 23.6,
  swish: 26.92,
  crash: 27.02, // light + crowd crash back
  wideCut: 27.2,
};

// ---------------------------------------------------------------- global "states"
export function states(s: number) {
  const flowIn = ramp(s, T.silence, T.silence + 1.6);
  const flowOut = ramp(s, T.crash, T.crash + 0.25);
  const flow = flowIn * (1 - flowOut);
  const dissolve = ramp(s, T.orbit, 15.5) * (1 - flowOut);
  const crowdBright = (1 - 0.55 * flow - 0.43 * dissolve) * (1 + 0.45 * flowOut * (1 - ramp(s, 27.8, 29.5)));
  const rimGlow = ramp(s, 13.0, T.lock + 0.6) * (1 - ramp(s, T.crash, 27.6));
  const neural = ramp(s, 8.2, 10.0) * (1 - ramp(s, 26.4, 27.1));
  return {flow, flowOut, dissolve, crowdBright, rimGlow, neural};
}

// ---------------------------------------------------------------- ball path
const DRIBBLE_HITS = [0.95, 1.72, 2.49];
const HAND_Y = 0.98;
const FLOOR_Y = BALL_R;
const SET = v3(0.0, 1.22, -0.33);
const RELEASE = v3(0.07, 2.47, -0.3);

export function ballPos(s: number): THREE.Vector3 {
  if (s < 2.85) {
    // dribbling with the right hand
    let best = 99;
    for (const h of DRIBBLE_HITS) if (Math.abs(s - h) < Math.abs(best)) best = s - h;
    const half = 0.385;
    const k = Math.min(1, Math.abs(best) / half);
    const y = FLOOR_Y + (HAND_Y - FLOOR_Y) * Math.pow(k, 1.25);
    const base = v3(0.24, y, -0.36);
    if (s > 2.49 + half * 0.6) {
      // gather into set position
      return lerpV(base.setY(Math.max(y, 0.9)), SET, ramp(s, 2.49 + half * 0.6, 2.85));
    }
    return base;
  }
  if (s < T.dip) {
    // set position, tiny breathing motion and a slow spin of the fingers at ~3 s
    const breath = ramp(s, 18.6, 20.4) - ramp(s, 20.5, 21.9);
    return SET.clone().add(v3(0, 0.03 * breath, 0));
  }
  if (s < T.release) {
    const dipK = ramp(s, T.dip, 22.6);
    const riseK = easeInOut((s - 22.6) / (T.release - 22.6));
    const low = v3(0.02, 1.08, -0.3);
    const high = v3(0.07, 2.08, -0.12);
    if (s < 22.6) return lerpV(SET, low, dipK);
    // up to the set point above the forehead, then out to the release point
    if (riseK < 0.65) return lerpV(low, high, smooth(riseK / 0.65));
    return lerpV(high, RELEASE, smooth((riseK - 0.65) / 0.35));
  }
  if (s < T.swish) {
    const u = (s - T.release) / (T.swish - T.release);
    const p = lerpV(RELEASE, RIM, u);
    p.y = lerp(RELEASE.y, RIM.y, u) + 4 * 1.25 * u * (1 - u);
    return p;
  }
  // through the net, then falls to the floor and bounces
  const d = s - T.swish;
  const netExit = 0.42;
  if (d < netExit) return v3(0, RIM.y - 0.5 * (d / netExit) - 0.05 * (d / netExit) ** 2, RIM.z);
  const g = 9.8;
  const y0 = RIM.y - 0.55;
  const tt = d - netExit;
  const vy = -1.8;
  let y = y0 + vy * tt - 0.5 * g * tt * tt;
  if (y < FLOOR_Y) {
    // one bounce
    const tHit = (-vy - Math.sqrt(vy * vy + 2 * g * (y0 - FLOOR_Y))) / -g;
    const vHit = Math.abs(vy - g * tHit) * 0.6;
    const t2 = tt - tHit;
    y = Math.max(FLOOR_Y, FLOOR_Y + vHit * t2 - 0.5 * g * t2 * t2);
  }
  return v3(0, y, RIM.z + 0.5 * tt);
}

// ---------------------------------------------------------------- body pose
export function bodyPose(s: number) {
  const dip = 0.13 * (ramp(s, T.dip, 22.6) - ramp(s, 22.6, 23.25));
  const rise = 0.05 * ramp(s, 23.0, T.release) * (1 - ramp(s, 24.4, 25.2));
  const breath = ramp(s, 18.6, 20.4) - ramp(s, 20.5, 21.9);
  const celebrate = ramp(s, 27.35, 28.0);
  const hop = celebrate * Math.max(0, Math.sin(Math.PI * clamp01((s - 27.5) / 0.55))) * 0.18;
  const bodyY = -dip + rise + hop;
  // head pitch: looks up at the rim, tilts further as the ball flies
  const headPitch = 0.1 + 0.08 * ramp(s, T.release, 25.5) - 0.25 * celebrate;
  return {bodyY, breath, celebrate, headPitch, dip};
}

export function handTargets(s: number, ball: THREE.Vector3, bodyY: number) {
  const st = bodyPose(s);
  let right: THREE.Vector3;
  let left: THREE.Vector3;
  if (s < 2.6) {
    right = v3(0.24, Math.max(0.86, ball.y + 0.13), -0.34);
    left = v3(-0.3, 0.92 + bodyY, -0.08);
  } else if (s < T.release) {
    right = ball.clone().add(v3(0.11, -0.03, 0.03));
    left = ball.clone().add(v3(-0.115, 0.0, 0.0));
    if (s > 22.9) {
      // shooting hand slides under the ball, guide hand on the side
      const k = ramp(s, 22.9, 23.3);
      right = lerpV(right, ball.clone().add(v3(0.01, -0.11, 0.07)), k);
    }
  } else {
    // follow-through ("goose neck") then celebration
    const hold = v3(0.1, 2.46 + bodyY, -0.4);
    right = lerpV(RELEASE.clone().add(v3(0.0, -0.08, 0.05)), hold, ramp(s, T.release, 23.9));
    left = lerpV(RELEASE.clone().add(v3(-0.13, -0.02, 0.06)), v3(-0.26, 1.9 + bodyY, -0.2), ramp(s, T.release, 24.4));
  }
  const cel = st.celebrate;
  if (cel > 0) {
    const pump = Math.sin(s * 9) * 0.03;
    right = lerpV(right, v3(0.38, 2.42 + bodyY + pump, -0.12), cel);
    left = lerpV(left, v3(-0.38, 2.42 + bodyY - pump, -0.12), cel);
  }
  return {right, left};
}

// ---------------------------------------------------------------- camera
type Cam = {pos: THREE.Vector3; target: THREE.Vector3; fov: number};

export const HEAD_BASE = v3(0, 1.78, 0);

export function camera(s: number, ball: THREE.Vector3, bodyY: number): Cam {
  const head = HEAD_BASE.clone().add(v3(0, bodyY, 0));
  const eyes = head.clone().add(v3(0, 0.018, 0));
  if (s < T.silence) {
    const k = easeInOut(s / T.silence);
    return {
      pos: lerpV(v3(3.4, 3.6, -7.8), v3(1.0, 1.98, -3.0), k),
      target: lerpV(v3(0, 1.25, 0), v3(0, 1.68, 0), k),
      fov: lerp(44, 34, k),
    };
  }
  if (s < T.ecu) {
    // push all the way into an extreme close-up of the eyes
    const k = easeInOut((s - T.silence) / (T.ecu - T.silence));
    return {
      pos: lerpV(v3(1.0, 1.98, -3.0), eyes.clone().add(v3(0.0, 0.01, -0.74)), k),
      target: lerpV(v3(0, 1.68, 0), eyes, k),
      fov: lerp(34, 30, k),
    };
  }
  if (s < T.orbit) {
    // ease back just enough to reveal the energy at the temples
    const k = smooth((s - T.ecu - 0.4) / (T.orbit - T.ecu - 0.4));
    return {
      pos: eyes.clone().add(v3(0.015 * Math.sin(s * 1.3), 0.012 + 0.04 * k, lerp(-0.74, -1.95, k))),
      target: eyes.clone().add(v3(0, 0.03 * k, 0)),
      fov: 30,
    };
  }
  if (s < 15.0) {
    // orbit around the head to an over-the-right-shoulder view of the rim
    const k = easeInOut((s - T.orbit) / (15.0 - T.orbit));
    const a = lerp(0, (158 * Math.PI) / 180, k);
    const r = lerp(1.95, 0.98, k);
    const pos = head.clone().add(v3(Math.sin(a) * r, lerp(0.06, 0.22, k), -Math.cos(a) * r));
    return {pos, target: lerpV(eyes, RIM, smooth(k * 1.15)), fov: lerp(30, 38, k)};
  }
  if (s < T.breathCut) {
    const k = easeInOut((s - 15.0) / (T.breathCut - 15.0));
    const a = (158 * Math.PI) / 180;
    const base = head.clone().add(v3(Math.sin(a) * 0.98, 0.22, -Math.cos(a) * 0.98));
    return {pos: base.add(v3(-0.04, 0.05, -0.3 * k)), target: RIM.clone(), fov: lerp(38, 29, k)};
  }
  if (s < T.dip) {
    const k = (s - T.breathCut) / (T.dip - T.breathCut);
    return {
      pos: lerpV(v3(-0.98, 1.74, -1.98), v3(-0.86, 1.71, -1.74), smooth(k)),
      target: v3(0, 1.62 + bodyY * 0.5, -0.1),
      fov: 32,
    };
  }
  if (s < T.release) {
    // side view of the slow-motion shooting motion
    const k = easeInOut((s - T.dip) / (T.release - T.dip));
    return {
      pos: lerpV(v3(-3.7, 1.3, -0.5), v3(-3.5, 1.55, -0.7), k),
      target: lerpV(v3(0, 1.3, -0.1), v3(0, 1.55, -0.3), k),
      fov: 46,
    };
  }
  if (s < T.wideCut) {
    // cut behind the shooter, then ride with the ball to the glowing rim
    const k = easeInOut((s - T.release) / (T.swish - T.release));
    const b = s < T.swish ? ball : RIM.clone();
    const off = lerpV(v3(-0.6, -0.4, 2.35), v3(-0.55, 0.05, 1.55), k);
    const pos = b.clone().add(off);
    if (s >= T.swish) pos.copy(RIM.clone().add(v3(-0.55, 0.05, 1.55)));
    const target = lerpV(ball, RIM, lerp(0.35, 0.5, k));
    if (s >= T.swish) target.copy(lerpV(RIM, ball, 0.4));
    return {pos, target, fov: lerp(42, 38, k)};
  }
  const k = easeInOut((s - T.wideCut) / (30 - T.wideCut));
  return {
    pos: lerpV(v3(2.1, 1.25, -3.9), v3(3.1, 1.75, -5.4), k),
    target: v3(0, 1.55, 0),
    fov: lerp(42, 46, k),
  };
}
