import React from 'react';
import {DIM, Joints, V, smooth, solve} from './rig';
import {ActorState, DIR, FLOOR, HOOP, bballAt, soccerAt} from './poses';
import {Ghost} from './Character';
import TL from './timeline.json';

const O = '#ff9a2e';
const OL = '#ffd2a1';
const C = TL.contact;

const lerpV = (a: V, b: V, s: number): V => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];

export const OverlayDefs: React.FC = () => (
  <radialGradient id="musc" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stopColor="#ffb347" stopOpacity="0.95" />
    <stop offset="0.5" stopColor="#ff7a1a" stopOpacity="0.45" />
    <stop offset="1" stopColor="#ff7a1a" stopOpacity="0" />
  </radialGradient>
);

/** fade window helper: 0 before a, ramps to 1, holds, ramps out to 0 at d */
const win = (t: number, a: number, b: number, c: number, d: number) => smooth(a, b, t) * (1 - smooth(c, d, t));

export const Tag: React.FC<{x: number; y: number; text: string; sub?: string; o: number; size?: number}> = ({x, y, text, sub, o, size = 22}) => {
  if (o <= 0.01) return null;
  const w = Math.max(text.length, sub ? sub.length * 0.8 : 0) * size * 0.6 + 26;
  const h = sub ? size * 2.5 : size * 1.6;
  const cx = Math.max(8, Math.min(540 - w - 8, x));
  return (
    <g opacity={o} transform={`translate(${cx},${y}) scale(${0.85 + 0.15 * o})`}>
      <rect width={w} height={h} rx={h / 2.6} fill="#1a0d04" fillOpacity={0.72} stroke={O} strokeWidth={2.5} filter="url(#softglow)" />
      <text x={14} y={size * 1.12} fontFamily="Inter" fontWeight={800} fontSize={size} fill={OL} letterSpacing={1}>{text}</text>
      {sub && <text x={14} y={size * 2.15} fontFamily="Inter" fontWeight={600} fontSize={size * 0.78} fill={O}>{sub}</text>}
    </g>
  );
};

const Glow: React.FC<{p: V; r: number; o: number}> = ({p, r, o}) =>
  o > 0.01 ? <circle cx={p[0]} cy={p[1]} r={r * (0.9 + 0.1 * o)} fill="url(#musc)" opacity={o} style={{mixBlendMode: 'screen'}} /> : null;

const Timer: React.FC<{t: number; label: string; o: number}> = ({t, label, o}) => {
  const real = Math.max(0, Math.min(0.92, ((t - 7.0) / (C - 7.0)) * 0.92));
  return (
    <g opacity={o} transform="translate(24,470)">
      <text fontFamily="Inter" fontWeight={700} fontSize={20} fill={O} letterSpacing={3}>{label}</text>
      <text y={52} fontFamily="'JetBrains Mono',monospace" fontWeight={800} fontSize={46} fill={OL} filter="url(#softglow)">{real.toFixed(2)}s</text>
    </g>
  );
};

const trail = (fn: (t: number) => ActorState, t: number, from: number, step = 0.18, n = 16) => {
  const pts: V[] = [];
  for (let k = 0; k < n; k++) {
    const tt = t - k * step;
    if (tt < from) break;
    pts.push(fn(tt).ball);
  }
  return pts;
};

export const BballOverlay: React.FC<{t: number; s: ActorState}> = ({t, s}) => {
  const j = s.j;
  const air = win(t, 6.1, 6.6, C + 0.3, C + 0.9);
  const lowest = Math.max(j.nAnkle[1], j.fAnkle[1]);
  const lift = Math.max(0, FLOOR - DIM.ankle - lowest);
  const inches = lift * 0.161;
  const mx = Math.min(510, j.hip[0] + 110);
  const legs = win(t, 5.6, 6.1, 8.6, 9.6);
  const grip = win(t, 11.3, 12.0, 17.4, 18.2);
  const force = win(t, 18.3, 18.9, C + 0.2, C + 0.6);
  const pts = trail(bballAt, t, 6.0);
  return (
    <g>
      {/* rim height reference */}
      <g opacity={air * 0.8}>
        <line x1={HOOP.rimX + 60} y1={HOOP.rimY} x2={540} y2={HOOP.rimY} stroke={O} strokeWidth={2} strokeDasharray="10 8" />
        <text x={530} y={HOOP.rimY - 10} textAnchor="end" fontFamily="Inter" fontWeight={700} fontSize={18} fill={O} letterSpacing={2}>RIM · 10 FT</text>
      </g>
      {/* ball arc trail */}
      <g opacity={air}>
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={6 - i * 0.3} fill={O} opacity={0.75 - i * 0.045} />)}
      </g>
      {/* vertical leap meter */}
      <g opacity={air} filter="url(#softglow)">
        <line x1={mx} y1={FLOOR} x2={mx} y2={lowest + DIM.ankle} stroke={O} strokeWidth={4} />
        <line x1={mx - 14} y1={FLOOR} x2={mx + 14} y2={FLOOR} stroke={O} strokeWidth={4} />
        <line x1={mx - 14} y1={lowest + DIM.ankle} x2={mx + 14} y2={lowest + DIM.ankle} stroke={OL} strokeWidth={4} />
        {Array.from({length: Math.floor(lift / 31)}).map((_, i) => (
          <line key={i} x1={mx - 7} y1={FLOOR - (i + 1) * 31} x2={mx + 7} y2={FLOOR - (i + 1) * 31} stroke={O} strokeWidth={2} />
        ))}
      </g>
      <Tag x={mx - 150} y={lowest - 10 > 1200 ? 1220 : lowest - 40} text={`VERTICAL ${inches.toFixed(0)}"`} o={air * smooth(6.6, 7.2, t)} />
      {/* muscle engagement */}
      <Glow p={lerpV(j.hip, j.nKnee, 0.5)} r={46} o={legs} />
      <Glow p={lerpV(j.hip, j.fKnee, 0.5)} r={40} o={legs * 0.8} />
      <Glow p={lerpV(j.nKnee, j.nAnkle, 0.4)} r={34} o={legs} />
      <Glow p={lerpV(j.fKnee, j.fAnkle, 0.4)} r={30} o={legs * 0.8} />
      <Tag x={20} y={1340} text="QUADS + CALVES" sub="explosive triple extension" o={legs} />
      <Glow p={j.shoulder} r={44} o={grip} />
      <Glow p={lerpV(j.nElbow, j.nHand, 0.5)} r={34} o={grip} />
      <Glow p={j.nHand} r={30} o={grip} />
      <Tag x={j.nHand[0] + 50} y={j.nHand[1] - 70} text="ONE-HAND GRIP" sub="shoulder + forearm load" o={grip} />
      {/* downward force arrow */}
      <g opacity={force} filter="url(#softglow)">
        <line x1={s.ball[0] + 40} y1={s.ball[1] - 70} x2={s.ball[0] + 6} y2={s.ball[1] + 60} stroke={O} strokeWidth={8} strokeLinecap="round" />
        <polygon points={`${s.ball[0] - 12},${s.ball[1] + 48} ${s.ball[0] + 22},${s.ball[1] + 58} ${s.ball[0] + 2},${s.ball[1] + 88}`} fill={O} />
      </g>
      <Tag x={s.ball[0] + 60} y={s.ball[1] - 30} text="DOWNWARD FORCE" sub="at the apex" o={force} />
      <Timer t={t} label="HANG TIME" o={air} />
    </g>
  );
};

export const SoccerOverlay: React.FC<{t: number; s: ActorState}> = ({t, s}) => {
  const j = s.j;
  const air = win(t, 6.1, 6.6, C + 0.3, C + 0.9);
  const rotDeg = Math.max(0, -s.pose.rot);
  const R = 135;
  const a0 = -Math.PI / 2; // start at "head up"
  const a1 = a0 - (DIR * rotDeg * Math.PI) / 180;
  const arcEnd: V = [j.hip[0] + R * Math.cos(a1), j.hip[1] + R * Math.sin(a1)];
  const large = rotDeg > 180 ? 1 : 0;
  const sweep = DIR < 0 ? 1 : 0;
  const eye = win(t, 11.8, 12.6, C, C + 0.4);
  const core = win(t, 8.8, 9.6, 15.6, 16.6);
  const snap = win(t, 17.8, 18.6, C + 0.15, C + 0.6);
  const window = win(t, 16.8, 17.6, C, C + 0.3);
  const ring = 80 - 46 * smooth(16.8, C, t);
  const pts = trail(soccerAt, t, 5.2);
  return (
    <g>
      <g opacity={air}>
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={6 - i * 0.3} fill={O} opacity={0.7 - i * 0.04} />)}
      </g>
      {/* rotation dial */}
      <g opacity={air} filter="url(#softglow)">
        <circle cx={j.hip[0]} cy={j.hip[1]} r={R} fill="none" stroke={O} strokeWidth={1.5} strokeDasharray="4 10" opacity={0.6} />
        {rotDeg > 1 && (
          <path d={`M ${j.hip[0]} ${j.hip[1] - R} A ${R} ${R} 0 ${large} ${sweep} ${arcEnd[0]} ${arcEnd[1]}`} fill="none" stroke={O} strokeWidth={6} strokeLinecap="round" />
        )}
        <circle cx={arcEnd[0]} cy={arcEnd[1]} r={8} fill={OL} />
      </g>
      <Tag x={j.hip[0] - 230} y={j.hip[1] + 150} text={`ROTATION ${rotDeg.toFixed(0)}°`} sub="backward, inverted" o={air * smooth(7.0, 7.6, t)} />
      {/* eye–foot lock line */}
      <g opacity={eye}>
        <line x1={j.head[0]} y1={j.head[1]} x2={s.ball[0]} y2={s.ball[1]} stroke={OL} strokeWidth={3} strokeDasharray="8 8" />
        <circle cx={j.head[0]} cy={j.head[1]} r={10} fill="none" stroke={O} strokeWidth={3} />
      </g>
      <Tag x={j.head[0] - 260} y={j.head[1] - 20} text="EYE–FOOT LOCK" sub="tracking while upside down" o={eye * (1 - snap)} />
      {/* contact window reticle */}
      <g opacity={window} filter="url(#softglow)">
        <circle cx={s.ball[0]} cy={s.ball[1]} r={ring} fill="none" stroke={O} strokeWidth={4} />
        {[0, 90, 180, 270].map((d) => (
          <line key={d} x1={s.ball[0] + Math.cos((d * Math.PI) / 180) * (ring + 6)} y1={s.ball[1] + Math.sin((d * Math.PI) / 180) * (ring + 6)} x2={s.ball[0] + Math.cos((d * Math.PI) / 180) * (ring + 20)} y2={s.ball[1] + Math.sin((d * Math.PI) / 180) * (ring + 20)} stroke={O} strokeWidth={4} />
        ))}
      </g>
      <Tag x={s.ball[0] - 300} y={s.ball[1] - 140} text="CONTACT WINDOW" sub="± 0.05 s" o={window} />
      {/* muscles */}
      <Glow p={lerpV(j.hip, j.shoulder, 0.4)} r={56} o={core} />
      <Glow p={j.hip} r={44} o={core} />
      <Tag x={20} y={1340} text="CORE + HIP FLEXORS" sub="mid-air balance" o={core} />
      <Glow p={lerpV(j.hip, j.nKnee, 0.5)} r={42} o={snap} />
      <Glow p={lerpV(j.nKnee, j.nAnkle, 0.5)} r={36} o={snap} />
      <Tag x={20} y={1340} text="SCISSOR SNAP" sub="leg switch, full-body whip" o={snap} />
      <Timer t={t} label="AIRTIME" o={air} />
    </g>
  );
};

// ---------- analysis replay (ghost poses + stat bars) ----------
const GHOST_TIMES = [7.2, 12.5, 17.0, C];

export const Analysis: React.FC<{t: number; which: 'bb' | 'sc'}> = ({t, which}) => {
  const a = win(t, TL.analysisStart, TL.analysisStart + 0.5, TL.endCardStart - 0.2, TL.endCardStart + 0.4);
  if (a <= 0.01) return null;
  const fn = which === 'bb' ? bballAt : soccerAt;
  const stats = which === 'bb'
    ? [['POWER', 96], ['COORDINATION', 72], ['MID-AIR BALANCE', 68]]
    : [['POWER', 78], ['COORDINATION', 97], ['MID-AIR BALANCE', 95]];
  const barStart = which === 'bb' ? 24.3 : 27.0;
  const ghostStart = TL.analysisStart + 0.3;
  return (
    <g opacity={a}>
      <rect width={540} height={1920} fill="#05030a" opacity={0.55} />
      {GHOST_TIMES.map((gt, i) => {
        const o = smooth(ghostStart + i * 0.3, ghostStart + i * 0.3 + 0.35, t);
        const st = fn(gt);
        return <Ghost key={i} j={st.j} opacity={o * (0.3 + 0.5 * (i / (GHOST_TIMES.length - 1)))} />;
      })}
      {/* motion path of the hip */}
      <path
        d={GHOST_TIMES.map((gt, i) => {
          const h = fn(gt).j.hip;
          return `${i ? 'L' : 'M'} ${h[0]} ${h[1]}`;
        }).join(' ')}
        stroke="#ffd2a1" strokeWidth={3} strokeDasharray="6 8" fill="none" opacity={smooth(ghostStart + 2, ghostStart + 2.5, t)}
      />
      <g transform="translate(30,330)">
        <text fontFamily="Inter" fontWeight={800} fontSize={22} fill={O} letterSpacing={4}>DIFFICULTY PROFILE</text>
        {stats.map(([label, v], i) => {
          const p = smooth(barStart + i * 0.35, barStart + i * 0.35 + 0.9, t);
          return (
            <g key={label as string} transform={`translate(0,${40 + i * 74})`}>
              <text fontFamily="Inter" fontWeight={700} fontSize={20} fill="#fff" y={18}>{label}</text>
              <text x={480} textAnchor="end" fontFamily="'JetBrains Mono',monospace" fontWeight={800} fontSize={22} fill={OL} y={18}>{Math.round((v as number) * p)}</text>
              <rect y={28} width={480} height={16} rx={8} fill="#ffffff" opacity={0.12} />
              <rect y={28} width={480 * ((v as number) / 100) * p} height={16} rx={8} fill={O} filter="url(#softglow)" />
            </g>
          );
        })}
      </g>
    </g>
  );
};

export {solve};
export type {Joints};
