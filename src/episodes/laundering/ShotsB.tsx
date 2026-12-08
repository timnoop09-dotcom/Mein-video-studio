import React from 'react';
import {interpolate, spring} from 'remotion';
import {easeInOut, easeOut, noise1, prog, steps} from '../../anim';
import {Bill, Building, Car, CashStack, House, NodeIcon, Shop} from '../../art/Props';
import {Person, breath, walkPose} from '../../art/Person';
import {CalloutLabel, FocusRing, MapPin, StageTrack, along} from '../../components/Infographics';
import {Over, ShotProps, Stage, useG} from '../../components/Stage';
import {ACCENT, BG, FONT, INK, acc, gold, tone} from '../../theme';
import {Wd} from './timeline';

// ── Scene 3: THE THREE STAGES ─────────────────────────────────

export const Grid: React.FC<{g: number; amt?: number}> = ({g, amt = 1}) => (
  <g opacity={amt}>
    <rect x={-800} y={-800} width={2680} height={3520} fill={tone(0.03)} />
    {Array.from({length: 30}).map((_, i) => (
      <line key={`v${i}`} x1={-800 + i * 100} y1={-800} x2={-800 + i * 100} y2={2720} stroke={tone(0.08)} strokeWidth={2} />
    ))}
    {Array.from({length: 36}).map((_, i) => (
      <line key={`h${i}`} x1={-800} y1={-800 + i * 100 + ((g * 0.6) % 100)} x2={1880} y2={-800 + i * 100 + ((g * 0.6) % 100)} stroke={tone(0.08)} strokeWidth={2} />
    ))}
  </g>
);

/** Drifting notes in the background. */
const DriftBills: React.FC<{g: number; n?: number; amt?: number}> = ({g, n = 7, amt = 0.25}) => (
  <g opacity={amt} filter="url(#blur4)">
    {Array.from({length: n}).map((_, i) => {
      const x = ((i * 157 + g * (0.8 + (i % 3) * 0.3)) % 1400) - 160;
      const y = 600 + ((i * 263) % 1200);
      return <Bill key={i} x={x} y={y + Math.sin(g / 20 + i) * 30} r={Math.sin(g / 30 + i) * 30 + i * 40} s={0.6} />;
    })}
  </g>
);

/** l9 — The three-stage tracker draws itself; a gold dot runs down the line. */
export const Stages: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const reveal = 3 * prog(g, Wd('l9', 'describe') - 4, Wd('l9', 'stages') + 6, easeInOut);
  const dot = prog(g, Wd('l9', 'stages'), from + dur + 10, easeInOut);
  return (
    <Stage cam={[{f: 0, s: 1.08, y: 40}, {f: dur, s: 1.0, y: -10}]} origin="50% 55%">
      <Grid g={g} />
      <DriftBills g={g} />
      <StageTrack g={g} x={230} y={760} reveal={reveal} active={0} dot={dot} />
    </Stage>
  );
};

/** l10 / l13 / l16 — Zoom onto one stage of the tracker. */
const StageZoom: React.FC<ShotProps & {n: 1 | 2 | 3; line: string; word: string}> = ({from, dur, n, line, word}) => {
  const g = useG(from);
  const at = Wd(line, word);
  const ny = 760 + (n - 1) * 330;
  const on = prog(g, at - 6, at + 4);
  const flash = Math.max(0, 1 - Math.abs(g - at) / 8);
  return (
    <Stage
      cam={[
        {f: 0, s: 1.0, x: 0, y: 0},
        {f: at - from, s: 1.18, x: 60, y: (980 - ny) * 0.9},
        {f: dur, s: 1.22, x: 64, y: (980 - ny) * 0.95},
      ]}
      origin={`${(230 / 1080) * 100}% ${(ny / 1920) * 100}%`}
    >
      <Grid g={g} />
      <DriftBills g={g} />
      <circle cx={230} cy={ny} r={300 + 200 * flash} fill="url(#glow)" opacity={0.4 + 0.6 * flash} />
      <StageTrack g={g} x={230} y={760} reveal={3} active={on > 0.5 ? n : 0} dot={(n - 1) / 2} />
      <text x={230} y={ny - 150} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing="0.3em" fill={ACCENT} opacity={on}>
        {`STAGE ${n}`}
      </text>
    </Stage>
  );
};
export const S1: React.FC<ShotProps> = (p) => <StageZoom {...p} n={1} line="l10" word="placement" />;
export const S2: React.FC<ShotProps> = (p) => <StageZoom {...p} n={2} line="l13" word="layering" />;
export const S3: React.FC<ShotProps> = (p) => <StageZoom {...p} n={3} line="l16" word="integration" />;

/** l11 — Dirty notes fly from a pile into the bank; the financial network around it lights up. */
export const Placement: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = g - from;
  const start = Wd('l11', 'cash') - 6;
  const sys = Wd('l11', 'financial');
  const door: [number, number] = [660, 1130];
  const nodes: [number, number][] = [
    [230, 800],
    [540, 700],
    [870, 780],
    [970, 1080],
    [140, 1110],
  ];
  return (
    <Stage cam={[{f: 0, s: 1.14, x: 150, y: -60}, {f: sys - from, s: 1.0, x: 0, y: 0}, {f: dur, s: 0.98, x: 0, y: 10}]} origin="40% 65%">
      <Grid g={g} amt={0.7} />
      {nodes.map(([x, y], i) => {
        const on = prog(g, sys - 4 + i * 3, sys + 6 + i * 3);
        return (
          <g key={i}>
            <line x1={door[0]} y1={door[1] - 120} x2={x} y2={y} stroke={tone(0.25)} strokeWidth={4} />
            <line x1={door[0]} y1={door[1] - 120} x2={door[0] + (x - door[0]) * on} y2={door[1] - 120 + (y - door[1] + 120) * on} stroke={ACCENT} strokeWidth={5} />
            <NodeIcon x={x} y={y} kind={(['account', 'bank', 'account', 'company', 'account'] as const)[i]} s={0.62} on={on} />
          </g>
        );
      })}
      <Building x={660} y={1380} s={0.78} label="BANK" glow={0.5 + 0.5 * prog(g, start + 10, sys)} />
      <CashStack x={210} y={1640} s={0.5} levels={[3, 2, 1]} dirty={1} />
      <Person x={330} y={1780} s={0.62} coat="coat" hat pose={{bob: breath(g), ra: [40, 70]}} rim={0.8} rimSide={1} />
      {Array.from({length: 7}).map((_, i) => {
        const t0 = start + i * 6;
        const t = prog(g, t0, t0 + 16, easeInOut);
        if (t <= 0 || t >= 1) return null;
        const p0: [number, number] = [230, 1560];
        const x = p0[0] + (door[0] - p0[0]) * t;
        const y = p0[1] + (door[1] - p0[1]) * t - Math.sin(t * Math.PI) * 260;
        return <Bill key={i} x={x} y={y} r={t * 260 + i * 30} s={0.55 * (1 - 0.6 * t)} dirty={1} />;
      })}
    </Stage>
  );
};

/** l12 — CCTV view of a bank counter; focus locks on the customer: highest risk of detection. */
export const Cctv: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = g - from;
  const risk = Wd('l12', 'riskiest');
  const caught = Wd('l12', 'caught');
  const sec = Math.floor(g / 30);
  const ts = `23:47:${String(12 + sec - Math.floor(from / 30)).padStart(2, '0')}`;
  const alarm = g >= caught ? 0.5 + 0.5 * Math.sin((g - caught) / 2) : 0;
  return (
    <Stage
      cam={[
        {f: 0, s: 1.0, x: 0, y: 0},
        {f: risk - from - 2, s: 1.0, x: 0, y: 0},
        {f: risk - from + 6, s: 1.3, x: 140, y: -60},
        {f: dur, s: 1.36, x: 150, y: -70},
      ]}
      origin="38% 62%"
      over={
        <Over>
          <rect x={0} y={0} width={1080} height={1920} fill="url(#scan)" />
          {[
            [90, 560],
            [990, 560],
            [990, 1700],
            [90, 1700],
          ].map(([x, y], i) => {
            const sx = x < 540 ? 1 : -1;
            const sy = y < 1000 ? 1 : -1;
            return <path key={i} d={`M${x},${y + sy * 70} L${x},${y} L${x + sx * 70},${y}`} fill="none" stroke={INK} strokeWidth={5} opacity={0.7} />;
          })}
          <circle cx={140} cy={628} r={14} fill={ACCENT} opacity={Math.floor(g / 12) % 2 ? 1 : 0.2} />
          <text x={168} y={640} fontFamily={FONT} fontWeight={800} fontSize={34} letterSpacing="0.1em" fill={INK}>
            REC
          </text>
          <text x={940} y={640} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={32} letterSpacing="0.08em" fill={INK} opacity={0.85}>
            CAM 03
          </text>
          <text x={140} y={1660} fontFamily={FONT} fontWeight={700} fontSize={32} letterSpacing="0.08em" fill={INK} opacity={0.85} style={{fontVariantNumeric: 'tabular-nums'}}>
            {ts}
          </text>
          <rect x={0} y={0} width={1080} height={1920} fill={ACCENT} opacity={0.06 * alarm} />
        </Over>
      }
    >
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.06)} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={80 + i * 250} y={700} width={180} height={300} fill={tone(0.1)} />
      ))}
      <rect x={-600} y={1250} width={2280} height={900} fill={tone(0.09)} />
      <Person x={760} y={1500} s={0.85} coat="suit" pose={{bob: breath(g, 1), la: [14, 40], ra: [14, 40]}} rim={0.4} />
      <rect x={480} y={1200} width={800} height={70} fill={tone(0.2)} />
      <rect x={480} y={1270} width={800} height={320} fill={tone(0.14)} />
      <rect x={480} y={1200} width={800} height={6} fill={ACCENT} opacity={0.5} />
      <Person x={330} y={1720} s={1.0} coat="jacket" pose={{bob: breath(g), ra: [10, 4], head: 4}} bag="duffel" rim={0.9} rimSide={1} />
      <FocusRing g={g} at={risk} x={330} y={1360} w={360} h={560} label="HIGH RISK" />
    </Stage>
  );
};

/** l14 — A gold coin hops between accounts and companies, again and again; the web keeps growing. */
const NET: {p: [number, number]; k: 'account' | 'company' | 'bank'}[] = [
  {p: [540, 1500], k: 'account'},
  {p: [250, 1250], k: 'company'},
  {p: [820, 1230], k: 'bank'},
  {p: [400, 960], k: 'account'},
  {p: [760, 900], k: 'company'},
  {p: [180, 700], k: 'bank'},
  {p: [560, 640], k: 'account'},
  {p: [930, 620], k: 'account'},
  {p: [-120, 1000], k: 'company'},
  {p: [1200, 1000], k: 'company'},
  {p: [-80, 1550], k: 'account'},
  {p: [1180, 1520], k: 'bank'},
];
const EDGES = [
  [0, 1], [0, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6], [6, 7], [4, 7], [1, 8], [2, 9], [8, 5], [9, 7], [10, 1], [11, 2], [10, 0], [11, 0],
];
const ROUTE = [0, 1, 3, 4, 2, 9, 7, 6, 5, 8, 1, 3, 6];

export const Network: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = g - from;
  const a = Wd('l14', 'moved') - 6;
  const pts = ROUTE.map((i) => NET[i].p);
  const t = interpolate(g, [a, from + dur + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * (0.6 + 0.4 * x)});
  const [cx, cy] = along(pts, t);
  // trail: polyline up to t
  const segs = pts.length - 1;
  const done = Math.floor(t * segs);
  const trail = [...pts.slice(0, done + 1), [cx, cy]].map((p) => p.join(',')).join(' ');
  return (
    <Stage cam={[{f: 0, s: 1.2, r: 0, y: -60}, {f: dur, s: 0.9, r: -4, y: 0}]} origin="50% 58%">
      <Grid g={g} amt={0.8} />
      {EDGES.map(([i, j], k) => (
        <line key={k} x1={NET[i].p[0]} y1={NET[i].p[1]} x2={NET[j].p[0]} y2={NET[j].p[1]} stroke={tone(0.22)} strokeWidth={4} strokeDasharray="10 12" strokeDashoffset={-g * 1.5} />
      ))}
      <polyline points={trail} fill="none" stroke={ACCENT} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" opacity={0.85} filter="url(#goldGlow)" />
      {NET.map((n, i) => {
        const visited = ROUTE.slice(0, done + 1).includes(i);
        const appear = prog(g, from + (i > 7 ? 30 : 0) + (i % 4) * 2, from + (i > 7 ? 40 : 8) + (i % 4) * 2);
        return (
          <g key={i} opacity={appear}>
            <NodeIcon x={n.p[0]} y={n.p[1]} kind={n.k} s={0.72} on={visited ? 1 : 0} />
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={70} fill="url(#glow)" />
      <circle cx={cx} cy={cy} r={22} fill={ACCENT} />
      <circle cx={cx} cy={cy} r={12} fill={INK} opacity={0.7} />
    </Stage>
  );
};

/** Layers in perspective with a trail threading through them (used by "bury" and "trail never disappears"). */
const LAYERS = [740, 920, 1100, 1280, 1460];
export const Layers: React.FC<{g: number; cover: (i: number) => number; trail: (i: number) => number; origin: number; glowAll?: number}> = ({g, cover, trail, origin, glowAll = 0}) => {
  const top = 600;
  const bottom = 1640;
  return (
    <g>
      {/* trail segments between layers (drawn under the planes) */}
      {[top, ...LAYERS].map((y0, i) => {
        const y1 = i < LAYERS.length ? LAYERS[i] : bottom;
        const o = trail(i);
        return (
          <g key={i}>
            <line x1={540} y1={y0} x2={540} y2={y1} stroke={tone(0.25)} strokeWidth={6} strokeDasharray="8 14" />
            <line x1={540} y1={y0} x2={540} y2={y1} stroke={ACCENT} strokeWidth={10} strokeLinecap="round" opacity={o} filter={o > 0.6 ? 'url(#goldGlow)' : undefined} />
          </g>
        );
      })}
      {LAYERS.map((y, i) => {
        const c = cover(i);
        const side = i % 2 ? 1 : -1;
        const dx = (1 - c) * side * 1100;
        return (
          <g key={y} transform={`translate(${dx},0)`} opacity={Math.min(1, c * 1.5)}>
            <path d={`M140,${y - 60} L940,${y - 60} L1040,${y + 60} L40,${y + 60} Z`} fill={tone(0.16)} opacity={0.88} />
            <path d={`M140,${y - 60} L940,${y - 60}`} stroke={tone(0.4)} strokeWidth={3} />
            <path d={`M40,${y + 60} L1040,${y + 60}`} stroke={tone(0.08)} strokeWidth={4} />
            <ellipse cx={540} cy={y} rx={60} ry={22} fill={ACCENT} opacity={glowAll * (0.5 + 0.3 * Math.sin(g / 4 + i))} filter="url(#goldGlow)" />
          </g>
        );
      })}
      {/* origin marker */}
      <g transform={`translate(540,${bottom + 40})`}>
        <circle r={150} fill="url(#glow)" opacity={origin} />
        <NodeIcon x={0} y={0} kind="cash" s={0.8} on={origin} />
        <text y={120} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} letterSpacing="0.24em" fill={INK} opacity={0.4 + 0.6 * origin}>
          ORIGIN
        </text>
      </g>
      {/* the money at the top */}
      <g transform={`translate(540,${top - 30})`}>
        <circle r={110} fill="url(#glow)" />
        <circle r={30} fill={ACCENT} />
        <circle r={16} fill={INK} opacity={0.7} />
      </g>
    </g>
  );
};

/** l15 — Layers slide over the trail one after another; the way back to the crime fades out. */
export const Bury: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const a = Wd('l15', 'bury') - 4;
  const cover = (i: number) => prog(g, a + i * 5, a + 10 + i * 5, easeOut);
  const trail = (i: number) => (i === 0 ? 1 : 1 - 0.88 * cover(i - 1));
  const origin = 1 - 0.75 * prog(g, Wd('l15', 'crime') - 6, Wd('l15', 'crime') + 10);
  return (
    <Stage cam={[{f: 0, s: 1.05, y: 260}, {f: dur, s: 0.98, y: -150}]} origin="50% 60%">
      <Grid g={g} amt={0.6} />
      <Layers g={g} cover={cover} trail={trail} origin={origin} />
    </Stage>
  );
};

/** l17 — A businessman walks out of an office tower with a briefcase: it looks legal on paper. */
export const Legit: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = g - from;
  const w = prog(f, 0, dur, (x) => x);
  const leg = Wd('l17', 'legitimate');
  return (
    <Stage cam={[{f: 0, s: 1.08, y: -40}, {f: dur, s: 1.0, y: 30}]} origin="50% 60%">
      <rect x={-600} y={-600} width={2280} height={3200} fill="url(#sky)" />
      <rect x={160} y={560} width={760} height={1000} fill={tone(0.13)} />
      {Array.from({length: 8}).map((_, r) =>
        Array.from({length: 6}).map((__, c) => {
          const lit = noise1(`w${r}-${c}`, g / 40) > 0.1;
          return <rect key={`${r}-${c}`} x={200 + c * 120} y={600 + r * 100} width={80} height={60} fill={lit ? ACCENT : tone(0.2)} opacity={lit ? 0.55 : 1} />;
        }),
      )}
      <rect x={380} y={1360} width={320} height={200} fill={ACCENT} opacity={0.35} />
      <rect x={380} y={1360} width={320} height={200} fill="url(#glow)" />
      <line x1={540} y1={1360} x2={540} y2={1560} stroke={tone(0.13)} strokeWidth={8} />
      <rect x={-600} y={1560} width={2280} height={700} fill="url(#floor)" />
      <Person x={540} y={1620 + 140 * w} s={0.7 + 0.32 * w} coat="suit" bag="briefcase" pose={{...walkPose(g, 4.2, 0.6), la: [10 + Math.sin(g / 4.2) * 12, 6]}} rim={1} />
      <CalloutLabel g={g} at={leg - 4} text="LOOKS LEGAL" sub="ON PAPER" x={770} y={760} tx={660} ty={1380} w={400} />
    </Stage>
  );
};

/** l18 — What the money buys pops up word by word: a house, a car, a business. */
export const Spent: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const pop = (at: number) => Math.max(0, spring({frame: g - at + 4, fps: 30, config: {damping: 11, stiffness: 140}}));
  const items = [
    {x: 290, y: 1290, at: Wd('l18', 'property'), el: <House x={0} y={0} s={0.82} lit={0.8} />},
    {x: 800, y: 1290, at: Wd('l18', 'businesses'), el: <Shop x={0} y={0} s={0.78} label="OPEN" />},
    {x: 600, y: 1640, at: Wd('l18', 'cars'), el: <Car x={0} y={0} s={1.0} g={0} />},
  ];
  return (
    <Stage cam={[{f: 0, s: 1.1, x: 20, y: 30}, {f: dur, s: 1.0, x: -10, y: 0}]} origin="50% 66%">
      <rect x={-600} y={-600} width={2280} height={1900} fill="url(#sky)" />
      {Array.from({length: 16}).map((_, i) => {
        const bh = 160 + ((i * 53) % 7) * 50;
        return <rect key={i} x={-300 + i * 110} y={1300 - bh} width={92} height={bh} fill={tone(0.07)} />;
      })}
      <rect x={-600} y={1290} width={2280} height={900} fill="url(#floor)" />
      {items.map((it, i) => {
        const p = pop(it.at);
        return (
          <g key={i} transform={`translate(${it.x},${it.y}) scale(${p})`}>
            <circle cx={0} cy={-180} r={330} fill="url(#glow)" opacity={0.45 * Math.min(1, p)} />
            {it.el}
          </g>
        );
      })}
      <Person x={190} y={1720} s={0.8} coat="suit" pose={{bob: breath(g), ra: [40, 75], head: -5}} rim={1} />
    </Stage>
  );
};

export {BG, FocusRing, MapPin, acc, gold, steps};
