import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Defs} from '../art/Kitchen';
import {BG} from '../theme';
import {CamKey, CameraRig} from './CameraRig';

export type ShotProps = {from: number; dur: number};
/** Global frame inside a shot's Sequence. */
export const useG = (from: number) => useCurrentFrame() + from;
export const breathe = (g: number) => Math.sin(g / 15) * 5;

/** Full-frame SVG stage inside the virtual camera; `over` is drawn in screen space. */
export const Stage: React.FC<{cam: CamKey[]; origin?: string; shake?: (f: number) => number; children: React.ReactNode; over?: React.ReactNode; bg?: string}> = ({cam, origin, shake, children, over, bg = BG}) => (
  <AbsoluteFill style={{background: bg}}>
    <CameraRig keys={cam} origin={origin} shake={shake}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{overflow: 'visible'}}>
        <Defs />
        {children}
      </svg>
    </CameraRig>
    {over}
  </AbsoluteFill>
);

/** Screen-space SVG overlay (does not move with the camera). */
export const Over: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>{children}</svg>
  </AbsoluteFill>
);

/** Warm light flash that decays after `at`. */
export const Flash: React.FC<{g: number; at: number; amt?: number; color?: string}> = ({g, at, amt = 0.55, color = '#FFF3D0'}) => {
  const o = g < at ? 0 : amt * Math.exp(-(g - at) / 5);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 60% 50%, ${color} 0%, rgba(255,214,140,0.6) 45%, rgba(255,200,120,0) 80%)`, opacity: o, mixBlendMode: 'screen'}} />;
};
