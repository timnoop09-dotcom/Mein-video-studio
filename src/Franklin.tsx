import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {FilmLook, Weave} from './lib';
import {Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8, SceneCrew, SceneMoney} from './three/Scenes3D';
import {DURATIONS, STARTS, FPS, LINES, VO_LEN, VO_OFFSET, TOTAL_FRAMES} from './scenes';

const SCENES = [Scene1, Scene2, Scene3, SceneCrew, Scene4, SceneMoney, Scene5, Scene6, Scene7, Scene8];
// Farbstimmung pro Szene
const GRADES = [
  {tint: '#8a8f94', tintOpacity: 0.18},
  {tint: '#e0a050', tintOpacity: 0.22},
  {tint: '#a8c090', tintOpacity: 0.15},
  {tint: '#c97a60', tintOpacity: 0.16},
  {tint: '#c9a060', tintOpacity: 0.15},
  {tint: '#d9a050', tintOpacity: 0.16},
  {tint: '#4a6aa8', tintOpacity: 0.2},
  {tint: '#ff9040', tintOpacity: 0.2},
  {tint: '#5a6ab0', tintOpacity: 0.15},
  {tint: '#8a8f94', tintOpacity: 0.18},
];

const Fade: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, dur - 4, dur], [0, 1, 1, 0.85], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

/** Untertitel: Sätze werden proportional zur Zeichenzahl über die VO-Länge verteilt */
const Subtitle: React.FC<{text: string; voLen: number}> = ({text, voLen}) => {
  const f = useCurrentFrame();
  const t = f / FPS - VO_OFFSET;
  const parts = text.match(/[^.!?]+[.!?]+/g)?.map((s) => s.trim()) ?? [text];
  const total = parts.reduce((a, p) => a + p.length + 12, 0);
  let acc = 0;
  let current = '';
  for (const p of parts) {
    const len = ((p.length + 12) / total) * voLen;
    if (t >= acc && t < acc + len + 0.25) current = p;
    acc += len;
  }
  if (t < 0 || t > voLen + 0.3 || !current) return null;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 400}}>
      <div
        style={{
          maxWidth: 900, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 60, lineHeight: 1.18,
          color: '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', textShadow: '0 4px 14px rgba(0,0,0,0.6)',
        }}
      >
        {current}
      </div>
    </AbsoluteFill>
  );
};

const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  const text = 'Summer 1983 – South Central, Los Angeles';
  const n = Math.floor(interpolate(f, [12, 60], [0, text.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const o = interpolate(f, [0, 10, 200, 240], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 300, opacity: o}}>
      <div style={{fontFamily: '"Courier 10 Pitch", "DejaVu Sans Mono", monospace', fontSize: 40, color: '#fff', letterSpacing: 1, whiteSpace: 'nowrap', textShadow: '0 0 6px #000, 0 2px 4px #000', background: 'rgba(0,0,0,0.35)', padding: '14px 26px'}}>
        {text.slice(0, n)}
        <span style={{opacity: f % 20 < 10 ? 1 : 0}}>▌</span>
      </div>
    </AbsoluteFill>
  );
};

export const Franklin: React.FC = () => {
  const f = useCurrentFrame();
  const endFade = interpolate(f, [TOTAL_FRAMES - 24, TOTAL_FRAMES - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('audio/mix.wav')} />
      {SCENES.map((S, i) => {
        const from = Math.round(STARTS[i] * FPS);
        const dur = Math.round(DURATIONS[i] * FPS);
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`Szene ${i + 1}`}>
            <Fade dur={dur}>
              <Weave>
                <S />
              </Weave>
              <FilmLook {...GRADES[i]} />
            </Fade>
            {i === 1 && <TitleCard />}
            <Subtitle text={LINES[i]} voLen={VO_LEN[i]} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{background: '#000', opacity: endFade}} />
    </AbsoluteFill>
  );
};
