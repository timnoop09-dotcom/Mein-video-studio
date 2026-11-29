import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { SceneAB } from './SceneAB';
import { SceneC } from './SceneC';
import { Vignette } from './Arena';
import { FPS, NARRATION, CUT_C, SLOW_IN, SLOW_OUT, smooth } from './timeline.js';

// Narration clip lengths (seconds) of the generated voice lines
const DURS = [4.17, 4.28, 3.74, 3.4, 1.71];

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const idx = NARRATION.findIndex((n, i) => t >= n.start - 0.15 && t < n.start + DURS[i] + 0.5);
  if (idx < 0) return null;
  const n = NARRATION[idx];
  const words = n.text.split(' ');
  const total = words.reduce((a, w) => a + w.length + 1, 0);
  const dur = DURS[idx] - 0.35;
  let acc = 0;
  const op = smooth((t - n.start + 0.15) / 0.2) * (1 - smooth((t - n.start - DURS[idx] - 0.2) / 0.3));
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, bottom: 260, textAlign: 'center', opacity: op, transform: `translateY(${(1 - op) * 20}px)` }}>
      <div style={{ display: 'inline', fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 50, lineHeight: 1.32, color: '#fff', textShadow: '0 4px 18px rgba(0,0,0,0.85), 0 0 2px #000' }}>
        {words.map((w, i) => {
          const ws = n.start + 0.1 + (acc / total) * dur;
          acc += w.length + 1;
          const on = t >= ws;
          return (
            <span key={i} style={{ color: on ? '#fff' : 'rgba(255,255,255,0.38)', transition: 'none' }}>
              {w}{' '}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Chapter: React.FC<{ t: number }> = ({ t }) => {
  const chapters = [
    { a: 0.4, b: 9.9, n: '01', label: 'SELL THE DRIVE' },
    { a: 10.6, b: 19.7, n: '02', label: 'THE CROSSOVER' },
    { a: 20.4, b: 26.8, n: '03', label: 'THE FINISH' },
  ];
  const c = chapters.find((c) => t >= c.a && t < c.b);
  if (!c) return null;
  const op = smooth((t - c.a) / 0.35) * (1 - smooth((t - c.b + 0.35) / 0.35));
  return (
    <div style={{ position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: op }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '14px 30px', borderRadius: 999, background: 'rgba(20,8,4,0.55)', border: '2px solid rgba(255,214,150,0.45)', backdropFilter: 'blur(6px)' }}>
        <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, color: '#ffb347' }}>{c.n}</span>
        <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 30, letterSpacing: 6, color: '#fff3dc' }}>{c.label}</span>
      </div>
    </div>
  );
};

const SlowTag: React.FC<{ t: number }> = ({ t }) => {
  const op = smooth((t - SLOW_IN - 0.4) / 0.3) * (1 - smooth((t - SLOW_OUT + 0.3) / 0.3));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', top: 240, left: 0, right: 0, textAlign: 'center', opacity: op * 0.85, fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 24, letterSpacing: 8, color: '#ffd9a0' }}>
      ● SLOW MOTION 0.3×
    </div>
  );
};

const EndTitle: React.FC<{ t: number }> = ({ t }) => {
  const op = smooth((t - 26.9) / 0.6);
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', top: 210, left: 0, right: 0, textAlign: 'center', opacity: op, transform: `scale(${0.92 + 0.08 * op})` }}>
      <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 104, letterSpacing: 4, color: '#fff3dc', textShadow: '0 8px 30px rgba(0,0,0,0.8), 0 0 40px rgba(255,150,60,0.45)' }}>
        ANKLE<br />BREAKER
      </div>
      <div style={{ marginTop: 20, fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 34, letterSpacing: 8, color: '#ffb347', textShadow: '0 4px 14px rgba(0,0,0,0.8)' }}>
        WEIGHT TRANSFER + TIMING
      </div>
    </div>
  );
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const fadeIn = 1 - smooth(t / 0.8);
  const fadeOut = smooth((t - 29.3) / 0.7);
  const flash = t >= CUT_C && t < CUT_C + 0.2 ? 1 - (t - CUT_C) / 0.2 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#0b0606' }}>
      {t < CUT_C ? <SceneAB t={t} /> : <SceneC t={t} />}
      <Vignette k={t > SLOW_IN && t < SLOW_OUT ? 0.85 : 0.6} />
      <Chapter t={t} />
      <SlowTag t={t} />
      <EndTitle t={t} />
      <Captions t={t} />
      <AbsoluteFill style={{ background: '#fff2dc', opacity: flash * 0.35 }} />
      <AbsoluteFill style={{ background: '#000', opacity: Math.max(fadeIn, fadeOut) }} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
