import React from 'react';
import { AbsoluteFill } from 'remotion';
import { timing, prog, easeOut, clamp } from './lib';

const FONT = "'Inter Display', 'Inter', 'DejaVu Sans', sans-serif";
const OPTIONS = [
  'Sign the overseas contract right now',
  'Stay home for his family',
  'Play one more year locally and grow',
  'Talk to his family and fight for the move',
];

/** Story captions in the lower third (lines 1-8), then the 4-choice prompt. */
export const Overlay: React.FC<{ t: number }> = ({ t }) => {
  const qi = timing.findIndex((l) => l.text.startsWith('What should'));
  const story = timing.slice(0, qi);
  const cap = story.find((l) => t >= l.start - 0.1 && t < l.end + 0.35);
  const q = timing[qi];
  const opts = timing.slice(qi + 1, qi + 5);
  const final = timing[qi + 5];
  const showChoice = t >= q.start - 0.1;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {cap && !showChoice && (() => {
        const a = clamp((t - cap.start + 0.1) / 0.25) * clamp((cap.end + 0.35 - t) / 0.25);
        return (
          <div style={{ position: 'absolute', left: 90, right: 150, top: 1340, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 14}px)` }}>
            <span style={{ fontSize: 50, lineHeight: 1.28, fontWeight: 700, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,0.9)', letterSpacing: -0.3 }}>
              {cap.text}
            </span>
          </div>
        );
      })()}
      {showChoice && (
        <>
          {/* upper-middle title */}
          <div style={{ position: 'absolute', left: 60, right: 60, top: 250, textAlign: 'center', opacity: easeOut(prog(t, q.start - 0.1, q.start + 0.35)),
            transform: `scale(${0.9 + 0.1 * easeOut(prog(t, q.start - 0.1, q.start + 0.4))})` }}>
            <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: 6, color: '#f3c766', textTransform: 'uppercase', textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>Your choice</div>
            <div style={{ fontSize: 86, fontWeight: 900, color: '#fff', letterSpacing: -1.5, textShadow: '0 4px 24px rgba(0,0,0,0.85)' }}>What should he do?</div>
          </div>
          {/* lower-third choice cards (kept left of TikTok's right-side buttons) */}
          <div style={{ position: 'absolute', left: 56, width: 860, top: 1200, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {OPTIONS.map((o, i) => {
              const s = opts[i].start;
              const a = easeOut(prog(t, s - 0.15, s + 0.25));
              const active = t >= s - 0.15 && t < (opts[i + 1]?.start ?? final.start) - 0.15;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '18px 26px', borderRadius: 22,
                  background: active ? 'rgba(243,199,102,0.95)' : 'rgba(12,14,20,0.72)', border: `2px solid ${active ? '#ffe2a0' : 'rgba(255,255,255,0.22)'}`,
                  opacity: a, transform: `translateX(${(1 - a) * -60}px) scale(${active ? 1.03 : 1})`, boxShadow: active ? '0 8px 30px rgba(243,199,102,0.35)' : '0 6px 20px rgba(0,0,0,0.4)' }}>
                  <div style={{ flex: '0 0 64px', height: 64, borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900,
                    background: active ? '#14233f' : '#f3c766', color: active ? '#f3c766' : '#14233f' }}>{i + 1}</div>
                  <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.2, color: active ? '#14233f' : '#fff' }}>{o}</div>
                </div>
              );
            })}
          </div>
          {t >= final.start - 0.1 && (
            <div style={{ position: 'absolute', left: 0, right: 0, top: 455, textAlign: 'center', opacity: easeOut(prog(t, final.start - 0.1, final.start + 0.25)) }}>
              <span style={{ display: 'inline-block', padding: '12px 34px', borderRadius: 40, background: '#e2402c', color: '#fff', fontSize: 44, fontWeight: 900, letterSpacing: -0.5,
                transform: `scale(${1 + 0.06 * Math.sin((t - final.start) * 8)})`, boxShadow: '0 6px 26px rgba(226,64,44,0.5)' }}>
                You decide! Comment 1, 2, 3 or 4
              </span>
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};
