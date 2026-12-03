import React from 'react';
import {AbsoluteFill} from 'remotion';

/** Wraps a shot and applies a virtual camera (zoom / pan / roll / shake). */
export const CameraRig: React.FC<{
  scale?: number;
  x?: number;
  y?: number;
  rotate?: number;
  originX?: number; // px in 1080x1920 space
  originY?: number;
  filter?: string;
  children: React.ReactNode;
}> = ({scale = 1, x = 0, y = 0, rotate = 0, originX = 540, originY = 960, filter, children}) => (
  <AbsoluteFill
    style={{
      transformOrigin: `${originX}px ${originY}px`,
      transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`,
      willChange: 'transform',
      filter,
    }}
  >
    {children}
  </AbsoluteFill>
);
