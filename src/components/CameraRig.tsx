import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { kf, wobble } from "../lib/anim";

export type CamKey = { f: number; s?: number; x?: number; y?: number; r?: number };

/**
 * Virtual camera: eased keyframed zoom/pan/roll + organic handheld drift + optional impact shake.
 * x/y are the point (in 1080x1920 space) the camera looks at; s is zoom.
 */
export const CameraRig: React.FC<{
  keys: CamKey[];
  drift?: number;
  shakeAt?: number;
  shakeAmount?: number;
  children: React.ReactNode;
}> = ({ keys, drift = 1, shakeAt, shakeAmount = 18, children }) => {
  const f = useCurrentFrame();
  const frames = keys.map((k) => k.f);
  const pick = (k: keyof CamKey, d: number) => {
    if (keys.length === 1) return (keys[0][k] as number) ?? d;
    return kf(f, frames, keys.map((kk) => (kk[k] as number) ?? d));
  };
  const s = pick("s", 1);
  const cx = pick("x", 540);
  const cy = pick("y", 960);
  const r = pick("r", 0);
  let sx = wobble(f, 1, 0.8) * 6 * drift;
  let sy = wobble(f, 7, 0.7) * 5 * drift;
  let sr = wobble(f, 3, 0.5) * 0.25 * drift;
  if (shakeAt !== undefined && f >= shakeAt) {
    const t = f - shakeAt;
    const decay = Math.exp(-t / 5);
    sx += Math.sin(t * 2.7) * shakeAmount * decay;
    sy += Math.cos(t * 3.3) * shakeAmount * 0.8 * decay;
    sr += Math.sin(t * 1.9) * 0.8 * decay;
  }
  const tx = 540 - cx * s + sx;
  const ty = 960 - cy * s + sy;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformOrigin: "0 0",
          transform: `translate(${tx}px, ${ty}px) scale(${s}) rotate(${r + sr}deg)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
