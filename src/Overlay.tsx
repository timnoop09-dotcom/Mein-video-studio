import React from 'react';
import {AbsoluteFill} from 'remotion';
import {T, clamp01, ramp, states} from './timeline';

// Voiceover lines: start time (s) + duration, matching audio/mix.py
const VO: {t: number; d: number; text: string}[] = [
  {t: 0.4, d: 2.21, text: 'Final second. Tie game.'},
  {t: 2.9, d: 1.74, text: 'Ten thousand people, screaming…'},
  {t: 5.5, d: 3.32, text: 'Yet inside his mind, everything goes dead silent.'},
  {t: 9.5, d: 1.35, text: 'This is the flow state.'},
  {t: 11.8, d: 6.65, text: 'His brain filters out every distraction, locks onto a single target, and makes time feel like it’s slowing down.'},
  {t: 18.8, d: 1.35, text: 'No more overthinking.'},
  {t: 20.9, d: 3.41, text: 'Just muscle memory, breath, and that glowing rim.'},
  {t: 24.5, d: 4.05, text: 'When the mind lets go completely, the body hits the shot on its own.'},
];

const Caption: React.FC<{s: number}> = ({s}) => {
  const line = VO.find((l) => s >= l.t - 0.15 && s <= l.t + l.d + 0.35);
  if (!line) return null;
  const words = line.text.split(' ');
  const total = words.reduce((a, w) => a + w.length + 1, 0);
  const prog = clamp01((s - line.t) / (line.d * 0.92));
  let acc = 0;
  const op = Math.min(ramp(s, line.t - 0.15, line.t + 0.05), 1 - ramp(s, line.t + line.d + 0.1, line.t + line.d + 0.35));
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        bottom: 300,
        textAlign: 'center',
        fontFamily: 'Inter, sans-serif',
        fontWeight: 700,
        fontSize: line.text.length > 70 ? 50 : 58,
        lineHeight: 1.22,
        letterSpacing: -0.5,
        opacity: op,
        transform: `translateY(${(1 - op) * 18}px)`,
        textShadow: '0 4px 18px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)',
      }}
    >
      {words.map((w, i) => {
        const start = acc / total;
        acc += w.length + 1;
        const spoken = prog >= start;
        return (
          <span key={i} style={{color: spoken ? '#fff6e6' : 'rgba(255,246,230,0.38)', transition: 'none'}}>
            {w}{' '}
          </span>
        );
      })}
    </div>
  );
};

const Scoreboard: React.FC<{s: number}> = ({s}) => {
  const op = Math.max(ramp(s, 0.2, 0.8) * (1 - ramp(s, T.silence - 0.1, T.silence + 0.5)), ramp(s, 27.3, 27.8));
  if (op <= 0) return null;
  const scored = s > 27.2;
  return (
    <div style={{position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: op}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          fontFamily: 'Inter, sans-serif',
          borderRadius: 18,
          overflow: 'hidden',
          boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
          fontSize: 40,
          fontWeight: 800,
        }}
      >
        <div style={{background: '#b5121b', color: '#fff', padding: '16px 26px', letterSpacing: 2}}>CHICAGO</div>
        <div style={{background: '#141010', color: '#fff', padding: '16px 24px', fontVariantNumeric: 'tabular-nums'}}>
          <span style={{color: scored ? '#ffc04a' : '#fff'}}>{scored ? 99 : 98}</span>
          <span style={{opacity: 0.4, margin: '0 14px'}}>–</span>98
        </div>
        <div style={{background: '#2b2524', color: '#eee', padding: '16px 26px', letterSpacing: 2}}>VISITORS</div>
        <div style={{background: '#ffc04a', color: '#1a1008', padding: '16px 22px', fontVariantNumeric: 'tabular-nums'}}>
          {scored ? 'FINAL' : '4TH 0.0'}
        </div>
      </div>
    </div>
  );
};

export const Overlay: React.FC<{s: number; st: ReturnType<typeof states>; crash: number; beat: number}> = ({s, st, crash, beat}) => {
  const vignette = 0.35 + 0.45 * st.flow + 0.06 * beat * st.flow;
  const titleOp = Math.min(ramp(s, 9.6, 10.2), 1 - ramp(s, 11.6, 12.3));
  const titleSpread = 18 + 22 * ramp(s, 9.6, 12.3);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* vignette tightens as the world falls away */}
      <AbsoluteFill
        style={{background: `radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 40%, rgba(5,3,2,${vignette}) 100%)`}}
      />
      {/* warm golden bloom in the flow state */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 42%, rgba(255,170,60,0.16), rgba(255,170,60,0) 55%)',
          opacity: st.neural,
          mixBlendMode: 'screen',
        }}
      />
      {/* letterbox bars slide in for the "slowed time" section */}
      {(() => {
        const bar = 110 * st.flow;
        return (
          <>
            <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: bar, background: '#000'}} />
            <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: bar, background: '#000'}} />
          </>
        );
      })()}
      <Scoreboard s={s} />
      {titleOp > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 300,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 300,
            fontSize: 64,
            letterSpacing: titleSpread,
            color: '#ffc867',
            opacity: titleOp,
            textShadow: '0 0 30px rgba(255,170,60,0.7)',
            paddingLeft: titleSpread,
          }}
        >
          FLOW STATE
        </div>
      )}
      <Caption s={s} />
      {/* light crash */}
      <AbsoluteFill style={{background: '#fff4dc', opacity: crash * 0.85}} />
    </AbsoluteFill>
  );
};
