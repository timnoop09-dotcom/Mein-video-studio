import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from '../theme';
import {clamp01, easeOut, pop, prog} from '../lib/anim';
import type {Line} from '../data/scenes';

const clean = (w: string) => w.replace(/[^A-Za-z']/g, '').toUpperCase();

/**
 * Headline: the sentence currently spoken, big & uppercase at the top.
 * Words appear as they are spoken (phrase timestamps), the key word is in the accent colour.
 */
export const Headline: React.FC<{line: Line; t: number; hideAt: number}> = ({line, t, hideAt}) => {
  const words = line.text.toUpperCase().split(' ');
  // map every word to an onset time inside its phrase
  const onsets: number[] = [];
  let wi = 0;
  for (const ph of line.phrases) {
    const pw = ph.text.split(' ');
    const chars = pw.reduce((a, w) => a + w.length + 1, 0);
    let acc = 0;
    for (const w of pw) {
      onsets[wi++] = ph.t0 + ((ph.t1 - ph.t0) * acc) / chars;
      acc += w.length + 1;
    }
  }
  const appear = prog(t, line.start - 0.25, line.start + 0.1, easeOut);
  const out = prog(t, hideAt - 0.25, hideAt, easeOut);
  if (appear <= 0 || out >= 1) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 640,
          background: 'linear-gradient(180deg, rgba(4,5,10,0.92) 0%, rgba(4,5,10,0.7) 55%, rgba(4,5,10,0) 100%)',
          opacity: (1 - out) * appear,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 170,
          left: 70,
          right: 70,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 76,
          lineHeight: 1.08,
          letterSpacing: -1.5,
          color: C.light,
          opacity: 1 - out,
          transform: `translateY(${(1 - appear) * 20 - out * 16}px)`,
        }}
      >
        {words.map((w, i) => {
          const on = onsets[i] ?? line.start;
          const a = prog(t, on - 0.12, on + 0.18, easeOut);
          const isAccent = clean(w) === line.accent;
          const p = isAccent ? pop(t, on - 0.05, 0.5) : a;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                marginRight: '0.24em',
                opacity: 0.18 + 0.82 * a,
                color: isAccent && a > 0.05 ? C.accent : C.light,
                transform: `translateY(${(1 - a) * 14}px) scale(${isAccent ? 0.9 + 0.1 * p + 0.06 * clamp01(1 - (t - on) * 2) : 1})`,
                textShadow: isAccent && a > 0.05
                  ? `0 0 26px rgba(255,46,63,0.75), 0 0 60px rgba(255,46,63,0.35), 0 4px 0 rgba(0,0,0,0.6)`
                  : `0 0 18px rgba(255,46,63,0.22), 0 4px 0 rgba(0,0,0,0.65)`,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Punchy on-screen title with red glow (lower third); slam variant hits on beat drops. */
export const PunchTitle: React.FC<{text: string; t: number; start: number; end: number; slam?: boolean; y?: number}> = ({
  text,
  t,
  start,
  end,
  slam,
  y = 1500,
}) => {
  if (t < start - 0.05 || t > end + 0.05) return null;
  const local = t - start;
  const outP = prog(t, end - 0.35, end, easeOut);
  const inP = slam ? clamp01(local / 0.14) : prog(t, start, start + 0.6, easeOut);
  const scale = slam ? 1.5 - 0.5 * inP + 0.04 * Math.max(0, 1 - local * 3) : 1;
  const long = text.length > 16;
  const spacing = slam || long ? 2 : 2 + (1 - inP) * 12;
  const size = long ? 92 : 112;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: y,
          left: 50,
          right: 50,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.0,
          letterSpacing: spacing,
          whiteSpace: long ? 'normal' : 'nowrap',
          color: C.light,
          opacity: inP * (1 - outP),
          transform: `translateY(-50%) scale(${scale})`,
          filter: slam && local < 0.1 ? `blur(${(1 - inP) * 8}px)` : undefined,
          textShadow: `0 0 18px rgba(255,46,63,0.85), 0 0 48px rgba(255,46,63,0.55), 0 0 110px rgba(255,46,63,0.3), 0 6px 0 rgba(0,0,0,0.55)`,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** Counts up a number with easing. */
export const AnimatedCounter: React.FC<{t: number; start: number; dur: number; from?: number; to: number; prefix?: string; suffix?: string}> = ({
  t,
  start,
  dur,
  from = 0,
  to,
  prefix = '',
  suffix = '',
}) => {
  const v = from + (to - from) * prog(t, start, start + dur, easeOut);
  return (
    <span style={{fontVariantNumeric: 'tabular-nums'}}>
      {prefix}
      {Math.round(v).toLocaleString('en-US')}
      {suffix}
    </span>
  );
};

/** Callout box with a leader line pointing at (tx, ty) in screen space. */
export const CalloutLabel: React.FC<{
  t: number;
  start: number;
  end: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  label: string;
  children: React.ReactNode;
  accent?: boolean;
  width?: number;
}> = ({t, start, end, x, y, tx, ty, label, children, accent, width = 380}) => {
  if (t < start || t > end) return null;
  const line = prog(t, start, start + 0.35, easeOut);
  const box = prog(t, start + 0.2, start + 0.55, easeOut);
  const out = prog(t, end - 0.3, end, easeOut);
  const color = accent ? C.accent : C.light;
  const bx = x + width / 2;
  const by = y + 70;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={tx} cy={ty} r={9 * line} fill={color} />
        <circle cx={tx} cy={ty} r={9 + 18 * ((t * 1.5) % 1)} fill="none" stroke={color} strokeWidth={2} opacity={1 - ((t * 1.5) % 1)} />
        <line x1={tx} y1={ty} x2={tx + (bx - tx) * line} y2={ty + (by - ty) * line} stroke={color} strokeWidth={3} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width,
          padding: '18px 24px',
          background: 'rgba(7,10,18,0.88)',
          border: `3px solid ${color}`,
          borderRadius: 10,
          fontFamily: FONT,
          color: C.light,
          clipPath: `inset(0 ${(1 - box) * 100}% 0 0)`,
          boxShadow: accent ? '0 0 30px rgba(255,46,63,0.35)' : '0 0 30px rgba(0,0,0,0.6)',
        }}
      >
        <div style={{fontSize: 24, fontWeight: 700, letterSpacing: 4, opacity: 0.75}}>{label}</div>
        <div style={{fontSize: 54, fontWeight: 900, color, letterSpacing: -1, marginTop: 4}}>{children}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Small location / timestamp tag. */
export const TimelineHeader: React.FC<{t: number; start: number; end: number; place: string; time: string; y?: number}> = ({t, start, end, place, time, y = 560}) => {
  if (t < start || t > end) return null;
  const a = prog(t, start, start + 0.5, easeOut);
  const out = prog(t, end - 0.4, end, easeOut);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: y,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          opacity: a * (1 - out),
          transform: `translateY(${(1 - a) * 12}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: 6,
            color: C.light,
            padding: '12px 26px',
            background: 'rgba(7,10,18,0.75)',
            borderLeft: `5px solid ${C.accent}`,
          }}
        >
          <span style={{width: 12, height: 12, borderRadius: 6, background: C.accent, opacity: Math.floor(t * 2) % 2 ? 1 : 0.3}} />
          <span>{place}</span>
          <span style={{opacity: 0.55}}>{time}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
