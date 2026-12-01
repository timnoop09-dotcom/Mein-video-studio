import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { Grade, Grain, Vignette, Flash } from './fx';
import { kf, beats } from './lib';
import { S1Hook, S1Court } from './scenes/S1';
import { S2Tire, S2Shot, S2Cross, S2Face, S2Sunrise } from './scenes/S2';
import { S3Locker, S3Laces, S3Drive, S3Scouts, S3Hero } from './scenes/S3';
import { S4Apartment, S4Street } from './scenes/S4';
import { S5Contract, S5Face } from './scenes/S5';
import { Overlay } from './Overlay';

type Shot = { from: number; to: number; C: React.FC<{ t: number }> };
const SHOTS: Shot[] = [
  { from: 0, to: 2.2, C: S1Hook },
  { from: 2.2, to: 10, C: S1Court },
  { from: 10, to: 12.4, C: S2Tire },
  { from: 12.4, to: 14.8, C: S2Shot },
  { from: 14.8, to: 17.2, C: S2Cross },
  { from: 17.2, to: 19.4, C: S2Face },
  { from: 19.4, to: 22, C: S2Sunrise },
  { from: 22, to: 25.2, C: S3Locker },
  { from: 25.2, to: 28, C: S3Laces },
  { from: 28, to: 31.9, C: S3Drive },
  { from: 31.9, to: 34.2, C: S3Scouts },
  { from: 34.2, to: 36, C: S3Hero },
  { from: 36, to: 41.5, C: S4Apartment },
  { from: 41.5, to: 46, C: S4Street },
  { from: 46, to: 51, C: S5Contract },
  { from: 51, to: 60.1, C: S5Face },
];

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const freezeT = beats.freeze;
  const live = frame / 30;
  const t = Math.min(live, freezeT); // freeze-frame holds the picture, grain keeps moving
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  const warmth = kf(t, [[0, 0], [21, 0.12], [22, 0.05], [28, 0.25], [33, 0.85], [36, 0.6], [46, 0.75], [57, 0.9]]);
  const S = shot.C;
  return (
    <AbsoluteFill style={{ background: 'black' }}>
      <Grade warmth={warmth} desat={live >= freezeT ? 0.35 : 0} exposure={(live >= freezeT ? 0.92 : 1) * kf(t, [[0, 1.35], [22, 1.3], [28, 1.1], [36, 1.15], [60, 1.15]])}>
        <S t={t} />
      </Grade>
      <Vignette strength={0.45} />
      <Grain frame={frame} opacity={0.05} />
      <Flash t={live} at={freezeT} dur={0.35} max={0.6} />
      {[2.2, 10, 12.4, 14.8, 17.2, 19.4, 28, 31.9].map((c) => <Flash key={c} t={live} at={c} dur={0.12} max={0.25} />)}
      <Overlay t={live} />
      <Audio src={staticFile('soundtrack.wav')} />
    </AbsoluteFill>
  );
};
