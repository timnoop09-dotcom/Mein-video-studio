import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Defs} from '../art/Defs';
import {ACCENT, BG, COOL, LOOK, rgba} from '../theme';
import {CamKey, CameraRig, camAt} from './CameraRig';

export type ShotProps = {from: number; dur: number};
/** Global frame inside a shot's Sequence. */
export const useG = (from: number) => useCurrentFrame() + from;

const rnd = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Near layer: big soft out-of-focus bokeh that moves faster than the scene (parallax). */
const Bokeh: React.FC<{cam: CamKey[]}> = ({cam}) => {
  const f = useCurrentFrame();
  const c = camAt(cam, f);
  const par = 1.8;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', transform: `translate(${c.x * par + c.ry * -9}px, ${c.y * par}px) scale(${1 + (c.s - 1) * par})`}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{overflow: 'visible'}}>
        {Array.from({length: 11}).map((_, i) => {
          const x = rnd(i, 1) * 1280 - 100 + Math.sin(f / 70 + i) * 30;
          const y = 560 + rnd(i, 2) * 1500 - ((f * (0.4 + rnd(i, 3) * 0.6)) % 400);
          const r = 18 + rnd(i, 4) * 46;
          const col = i % 3 === 0 ? COOL : ACCENT;
          return <circle key={i} cx={x} cy={y} r={r} fill={rgba(col, 0.08 + rnd(i, 5) * 0.12)} filter="url(#blur10)" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Mid layer: fine dust drifting in the scene's light. */
const Dust: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g style={{mixBlendMode: 'screen'}}>
      {Array.from({length: 26}).map((_, i) => {
        const x = -200 + rnd(i, 7) * 1480 + Math.sin(f / 50 + i * 2) * 20;
        const y = 500 + ((rnd(i, 8) * 1500 - f * (0.3 + rnd(i, 9) * 0.5)) % 1500 + 1500) % 1500;
        return <circle key={i} cx={x} cy={y} r={1.5 + rnd(i, 6) * 3} fill={rgba(i % 4 === 0 ? COOL : ACCENT, 0.35 + 0.3 * Math.sin(f / 9 + i))} />;
      })}
    </g>
  );
};

/** Full-frame SVG stage inside the virtual camera; `over` is drawn in screen space. */
export const Stage: React.FC<{cam: CamKey[]; origin?: string; shake?: (f: number) => number; children: React.ReactNode; over?: React.ReactNode; bg?: string}> = ({cam, origin, shake, children, over, bg = BG}) => (
  <AbsoluteFill style={{background: bg}}>
    <CameraRig keys={cam} origin={origin} shake={shake}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{overflow: 'visible'}}>
        <Defs />
        {LOOK.depth ? (
          <>
            <g filter="url(#relief)">{children}</g>
            <rect x={-800} y={-600} width={2680} height={3200} fill="url(#haze)" style={{mixBlendMode: 'screen'}} />
            <Dust />
          </>
        ) : (
          children
        )}
      </svg>
    </CameraRig>
    {LOOK.depth && <Bokeh cam={cam} />}
    {over}
  </AbsoluteFill>
);

/** Screen-space SVG overlay (does not move with the camera). */
export const Over: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Defs />
      {children}
    </svg>
  </AbsoluteFill>
);
