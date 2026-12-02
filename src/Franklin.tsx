import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import {FilmLook, Weave} from './lib';
import {SCENE_MAP} from './three/Shots3D';
import timeline from './timeline.json';

// Eine Schrift (Inter), drei Farben: Weiß, Gold, Rot
export const FONT = 'Inter';
export const WHITE = '#FFFFFF';
export const GOLD = '#FFC531';
export const RED = '#FF3B3B';

// Farbstimmung pro Szene
const GRADES: Record<string, {tint: string; tintOpacity: number}> = {
  street1: {tint: '#8a8f94', tintOpacity: 0.18},
  summer: {tint: '#e0a050', tintOpacity: 0.22},
  store: {tint: '#a8c090', tintOpacity: 0.15},
  crew: {tint: '#c97a60', tintOpacity: 0.16},
  agent: {tint: '#c9a060', tintOpacity: 0.15},
  money: {tint: '#d9a050', tintOpacity: 0.16},
  night: {tint: '#4a6aa8', tintOpacity: 0.2},
  jet: {tint: '#ff9040', tintOpacity: 0.2},
  mansion: {tint: '#5a6ab0', tintOpacity: 0.15},
  street8: {tint: '#8a8f94', tintOpacity: 0.18},
};

type Shot = (typeof timeline.shots)[number];

/** Satz groß oben, Schlüsselwort farbig */
export const Headline: React.FC<{shot: Shot}> = ({shot}) => {
  const f = useCurrentFrame();
  if (!shot.text) return null;
  const pop = interpolate(f, [0, 7], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.6))});
  const keyPop = interpolate(f, [4, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
  const fadeOut = interpolate(f, [shot.frames - 4, shot.frames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const color = shot.color === 'r' ? RED : GOLD;
  // Satz in Wörter zerlegen; Wörter des Schlüsselbegriffs werden farbig
  const i = shot.text.indexOf(shot.key);
  const keyStart = i, keyEnd = i >= 0 ? i + shot.key.length : -1;
  const words: {w: string; key: boolean}[] = [];
  let pos = 0;
  for (const w of shot.text.split(' ')) {
    words.push({w, key: i >= 0 && pos >= keyStart && pos < keyEnd});
    pos += w.length + 1;
  }
  const len = shot.text.length;
  const size = len < 14 ? 118 : len < 26 ? 96 : len < 40 ? 84 : 74;
  const stroke: React.CSSProperties = {WebkitTextStroke: `${Math.round(size * 0.16)}px #000`, paintOrder: 'stroke fill'};
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 250}}>
      <div
        style={{
          width: 960, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.1, letterSpacing: 0,
          color: WHITE, textTransform: 'uppercase', ...stroke,
          textShadow: '0 6px 24px rgba(0,0,0,0.55)',
          transform: `scale(${0.8 + 0.2 * pop}) translateY(${(1 - pop) * -30}px)`, opacity: Math.min(pop * 1.5, 1) * fadeOut,
        }}
      >
        {words.map((x, k) => (
          <span key={k} style={{display: 'inline-block', marginRight: k < words.length - 1 ? '0.42em' : 0, ...(x.key ? {color, fontSize: `${1 + 0.12 * Math.min(1, keyPop)}em`} : {})}}>{x.w}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Franklin: React.FC = () => {
  const f = useCurrentFrame();
  const total = timeline.totalFrames;
  const endFade = interpolate(f, [total - 24, total - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // Einblende am Anfang aus dem Schwarz
  const startFade = interpolate(f, [0, 24], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('audio/mix.wav')} />
      {timeline.shots.map((s, i) => {
        const S = SCENE_MAP[s.scene];
        return (
          <Sequence key={i} from={s.start} durationInFrames={s.frames} name={`${i + 1}: ${s.text}`}>
            <Weave>
              <S shot={s.shot} dur={s.frames} />
            </Weave>
            <FilmLook {...GRADES[s.scene]} />
            <Headline shot={s} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{background: '#000', opacity: Math.max(endFade, startFade)}} />
    </AbsoluteFill>
  );
};
