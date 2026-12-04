import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Defs} from '../art/Defs';
import {CamKey, CameraRig} from '../components/CameraRig';
import {BG} from '../theme';

/** Full-frame SVG stage inside the virtual camera. */
export const Stage: React.FC<{p: string; cam: CamKey[]; shake?: (f: number) => number; origin?: string; children: React.ReactNode; after?: React.ReactNode}> = ({p, cam, shake, origin, children, after}) => (
  <AbsoluteFill style={{background: BG}}>
    <CameraRig keys={cam} shake={shake} origin={origin}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Defs p={p} />
        {children}
      </svg>
    </CameraRig>
    {after}
  </AbsoluteFill>
);
