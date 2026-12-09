import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';
import {easeInOut, easeOut, prog} from '../anim';
import {ACCENT, BG, FONT, INK, acc, tone} from '../theme';

// SVG infographic pieces, drawn inside a stage (they move with the camera).

/** Rolling money counter chip: counts from 0 to `to` between frames a and b. */
export const AnimatedCounter: React.FC<{g: number; a: number; b: number; to: number; x: number; y: number; prefix?: string; suffix?: string; s?: number; w?: number; from0?: number; strike?: number}> = ({g, a, b, to, x, y, prefix = '$', suffix = '', s = 1, w = 600, from0 = 0, strike = 0}) => {
  const {fps} = useVideoConfig();
  if (g < a - 4) return null;
  const pop = spring({frame: g - a + 4, fps, config: {damping: 13, stiffness: 150}});
  const v = Math.round(from0 + (to - from0) * prog(g, a, b, easeInOut));
  const txt = `${prefix}${v.toLocaleString('en-US')}${suffix}`;
  const done = prog(g, b, b + 6);
  return (
    <g transform={`translate(${x},${y}) scale(${pop * s * (1 + 0.06 * Math.sin(done * Math.PI))})`}>
      <rect x={-w / 2} y={-70} width={w} height={140} rx={70} fill={BG} opacity={0.88} />
      <rect x={-w / 2} y={-70} width={w} height={140} rx={70} fill="none" stroke={ACCENT} strokeWidth={5} />
      <text x={0} y={26} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={w < 520 ? 66 : 74} fill={done > 0.5 ? ACCENT : INK} style={{fontVariantNumeric: 'tabular-nums'}}>
        {txt}
      </text>
      {strike > 0 && <line x1={-w / 2 + 40} y1={0} x2={-w / 2 + 40 + (w - 80) * strike} y2={0} stroke={ACCENT} strokeWidth={10} strokeLinecap="round" />}
    </g>
  );
};

/** Callout box with a leader line from target (tx, ty) to box centre (x, y). */
export const CalloutLabel: React.FC<{g: number; at: number; text: string; sub?: string; x: number; y: number; tx: number; ty: number; w?: number}> = ({g, at, text, sub, x, y, tx, ty, w = 460}) => {
  if (g < at) return null;
  const line = prog(g, at, at + 9, easeOut);
  const box = prog(g, at + 5, at + 14, easeOut);
  const h = sub ? 136 : 100;
  return (
    <g>
      <line x1={tx} y1={ty} x2={tx + (x - tx) * line} y2={ty + (y - ty) * line} stroke={ACCENT} strokeWidth={4} />
      <circle cx={tx} cy={ty} r={11 * line} fill={ACCENT} />
      <circle cx={tx} cy={ty} r={11 + 24 * line} fill="none" stroke={ACCENT} strokeWidth={3} opacity={1 - line} />
      <g transform={`translate(${x},${y}) scale(${0.85 + 0.15 * box})`} opacity={box}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill={BG} opacity={0.92} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill="none" stroke={ACCENT} strokeWidth={4} />
        <text x={0} y={sub ? -6 : 14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.06em" fill={INK}>
          {text}
        </text>
        {sub && (
          <text x={0} y={42} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} letterSpacing="0.14em" fill={ACCENT}>
            {sub}
          </text>
        )}
      </g>
    </g>
  );
};

/** Location / evidence pin dropping onto a point. */
export const MapPin: React.FC<{g: number; at: number; x: number; y: number; s?: number}> = ({g, at, x, y, s = 1}) => {
  const {fps} = useVideoConfig();
  if (g < at) return null;
  const p = spring({frame: g - at, fps, config: {damping: 10, stiffness: 180}});
  const ring = prog(g, at + 4, at + 22);
  return (
    <g transform={`translate(${x},${y})`}>
      <ellipse rx={60 * ring} ry={18 * ring} fill="none" stroke={ACCENT} strokeWidth={3} opacity={1 - ring} />
      <g transform={`translate(0,${(1 - p) * -120}) scale(${s})`}>
        <path d="M0,0 C-14,-30 -40,-48 -40,-80 A40,40 0 1 1 40,-80 C40,-48 14,-30 0,0 Z" fill={ACCENT} />
        <circle cy={-80} r={15} fill={BG} />
      </g>
    </g>
  );
};

/** Gold focus brackets that close in on a target. */
export const FocusRing: React.FC<{g: number; at: number; x: number; y: number; w: number; h: number; label?: string}> = ({g, at, x, y, w, h, label}) => {
  if (g < at) return null;
  const p = prog(g, at, at + 12, easeOut);
  const k = 1.6 - 0.6 * p;
  const hw = (w / 2) * k;
  const hh = (h / 2) * k;
  const L = 60;
  const blink = 0.75 + 0.25 * Math.sin((g - at) / 3);
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  return (
    <g transform={`translate(${x},${y})`} opacity={p}>
      {corners.map(([sx, sy], i) => (
        <path key={i} d={`M${sx * hw},${sy * hh + -sy * L} L${sx * hw},${sy * hh} L${sx * hw + -sx * L},${sy * hh}`} fill="none" stroke={ACCENT} strokeWidth={7} strokeLinecap="round" opacity={blink} />
      ))}
      {label && (
        <g transform={`translate(0,${hh + 56})`}>
          <rect x={-170} y={-34} width={340} height={64} rx={8} fill={ACCENT} />
          <text y={11} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} letterSpacing="0.18em" fill={BG}>
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

/** The three-stage tracker (vertical). active: 0 = none, 1..3 = highlighted stage; reveal: 0..3 how many are drawn. */
export const StageTrack: React.FC<{g: number; x: number; y: number; reveal: number; active: number; dot?: number; s?: number}> = ({g, x, y, reveal, active, dot = -1, s = 1}) => {
  const names = ['PLACEMENT', 'LAYERING', 'INTEGRATION'];
  const gap = 330;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <line x1={0} y1={0} x2={0} y2={gap * 2 * Math.min(1, Math.max(0, (reveal - 1) / 2))} stroke={tone(0.3)} strokeWidth={8} strokeLinecap="round" />
      {dot >= 0 && <line x1={0} y1={0} x2={0} y2={gap * 2 * dot} stroke={ACCENT} strokeWidth={8} strokeLinecap="round" />}
      {names.map((n, i) => {
        const p = Math.min(1, Math.max(0, reveal - i));
        if (p <= 0) return null;
        const on = active === i + 1;
        const dim = active > 0 && !on ? 0.35 : 1;
        const pulse = on ? 1 + 0.05 * Math.sin(g / 5) : 1;
        return (
          <g key={n} transform={`translate(0,${i * gap})`} opacity={p * dim}>
            <g transform={`scale(${(0.6 + 0.4 * p) * pulse})`}>
              {on && <circle r={150} fill="url(#glow)" />}
              <circle r={86} fill={BG} />
              <circle r={86} fill={on ? ACCENT : 'none'} opacity={on ? 0.18 : 1} />
              <circle r={86} fill="none" stroke={ACCENT} strokeWidth={on ? 8 : 5} />
              <text y={30} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={86} fill={on ? ACCENT : INK}>
                {i + 1}
              </text>
            </g>
            <text x={130} y={18} fontFamily={FONT} fontWeight={800} fontSize={58} letterSpacing="0.04em" fill={on ? ACCENT : INK} opacity={interpolate(p, [0.4, 1], [0, 1], {extrapolateLeft: 'clamp'})}>
              {n}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/** Moving glowing dot along a polyline (t = 0..1). */
export const along = (pts: [number, number][], t: number): [number, number] => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const k = segs[i] ? d / segs[i] : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= segs[i];
  }
  return pts[pts.length - 1];
};
export const polyLen = (pts: [number, number][]) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

export {acc};

/** Pop-in label chip (time stamps, places); `solid` = gold fill. */
export const Chip: React.FC<{g: number; at: number; x: number; y: number; text: string; size?: number; solid?: boolean}> = ({g, at, x, y, text, size = 34, solid}) => {
  if (g < at) return null;
  const k = spring({frame: g - at, fps: 30, config: {damping: 13, stiffness: 170}});
  const w = text.length * size * 0.8 + 56;
  const h = size * 1.9;
  return (
    <g transform={`translate(${x},${y}) scale(${k})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={solid ? ACCENT : BG} opacity={solid ? 1 : 0.9} />
      {!solid && <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="none" stroke={ACCENT} strokeWidth={4} />}
      <text y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} letterSpacing="0.14em" fill={solid ? BG : INK}>
        {text}
      </text>
    </g>
  );
};
