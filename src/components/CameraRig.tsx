import React, { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";
import { CamKey, FPS } from "../scenes";
import { STAGE, easeInOut, lerp, prog } from "../theme";

export const CameraCtx = createContext({ s: 1 });
export const useCam = () => useContext(CameraCtx);

/** Computes the camera state for a frame: holds between keys, eases into each key. */
export const cameraAt = (keys: CamKey[], frame: number) => {
  let st = { x: keys[0].x, y: keys[0].y, s: keys[0].s };
  for (const k of keys.slice(1)) {
    const p = prog(frame, k.t * FPS, (k.d ?? 1.2) * FPS, easeInOut);
    st = { x: lerp(st.x, k.x, p), y: lerp(st.y, k.y, p), s: lerp(st.s, k.s, p) };
  }
  // organic handheld drift so the frame is never static
  st.x += Math.sin(frame / 47) * 3 + Math.sin(frame / 19) * 0.8;
  st.y += Math.cos(frame / 61) * 2.5;
  st.s *= 1 + Math.sin(frame / 90) * 0.004;
  return st;
};

/** Stage-space camera (1080×1160). Children draw in stage coordinates. */
export const CameraRig: React.FC<{
  keys: CamKey[];
  children: React.ReactNode;
  clip?: boolean;
  width?: number;
  height?: number;
}> = ({ keys, children, width = STAGE.width, height = STAGE.height }) => {
  const frame = useCurrentFrame();
  const { x, y, s } = cameraAt(keys, frame);
  return (
    <CameraCtx.Provider value={{ s }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <g transform={`translate(${width / 2} ${height / 2}) scale(${s}) translate(${-x} ${-y})`}>{children}</g>
      </svg>
    </CameraCtx.Provider>
  );
};
