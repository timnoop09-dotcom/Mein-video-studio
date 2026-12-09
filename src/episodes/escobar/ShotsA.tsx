import React from 'react';
import {spring} from 'remotion';
import {easeInOut, easeOut, noise1, prog} from '../../anim';
import {AM, AmMap, Bundle, Donut, Earth, Hippo, Portrait, PropPlane, Rat} from '../../art/Narco';
import {CashStack, House, Lamp, Room, Table} from '../../art/Props';
import {Person, breath} from '../../art/Person';
import {MiniPerson} from '../../art/Ponzi';
import {City, Route, arcAt} from '../../art/Wirecard';
import {AnimatedCounter, Chip, FocusRing} from '../../components/Infographics';
import {ShotProps, Stage, useG} from '../../components/Stage';
import {ACCENT, BG, FONT, INK, tone} from '../../theme';
import {Wd} from './timeline';

// ── COLD OPEN ─────────────────────────────────────────────────

const PILE: [number, number, number][] = [
  [360, 1350, -4],
  [600, 1342, 3],
  [830, 1352, -2],
  [470, 1268, 2],
  [720, 1262, -3],
  [590, 1186, 1],
];

/** l1 — A man behind a table of cash; gold rubber bands snap onto each bundle; $2,500 a month. */
export const Hook: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const rb = Wd('l1', 'rubber');
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: rb - from - 6, s: 1.08, y: 0}, {f: dur, s: 1.3, y: 60}]} origin="50% 66%">
      <Room horizon={1300} />
      <Lamp x={560} y={540} g={g} spread={520} />
      <Person x={560} y={1430} s={0.9} coat="suit" pose={{bob: breath(g), la: [36, 70], ra: [36, 70], head: 10}} rim={1} />
      <Table x={590} y={1500} w={940} depth={300} />
      {PILE.map(([x, y, r], i) => {
        const at = from + 12 + i * 16;
        const band = prog(g, at, at + 5, easeOut);
        const pulse = g > rb ? 1 + 0.05 * Math.sin((g - rb) / 3 + i) : 1;
        return <Bundle key={i} x={x} y={y} r={r} s={0.95 * pulse} band={band} />;
      })}
      <AnimatedCounter g={g} a={Wd('l1', 'twenty')} b={Wd('l1', 'dollars') + 4} to={2500} prefix="$" x={560} y={660} w={460} s={0.9} />
      <Chip g={g} at={Wd('l1', 'month') - 2} x={560} y={790} text="EVERY MONTH" size={30} solid />
      <FocusRing g={g} at={rb} x={600} y={1270} w={620} h={260} label="RUBBER BANDS" />
    </Stage>
  );
};

/** l2 — Pull back: a warehouse full of cash pallets. */
export const Cash: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const rows = [
    {y: 1120, s: 0.45, n: 6},
    {y: 1330, s: 0.62, n: 5},
    {y: 1600, s: 0.85, n: 4},
  ];
  return (
    <Stage cam={[{f: 0, s: 1.5, y: 120}, {f: dur, s: 1.0, y: 0}]} origin="50% 70%">
      <Room horizon={1050} />
      {[200, 540, 880].map((lx) => (
        <Lamp key={lx} x={lx} y={560} g={g + lx} spread={260} cone={900} power={0.7} />
      ))}
      {rows.map((r, ri) =>
        Array.from({length: r.n}).map((_, i) => {
          const x = 540 + (i - (r.n - 1) / 2) * (1080 / r.n) * 1.05;
          return <CashStack key={`${ri}-${i}`} x={x - 60 * r.s} y={r.y} s={r.s} levels={[4, 3, 2]} />;
        }),
      )}
      <Person x={540} y={1520} s={0.42} coat="suit" pose={{bob: breath(g), head: -4}} rim={1} />
    </Stage>
  );
};

/** l3 — The portrait emerges from the dark. */
export const Title: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const k = prog(g, from, from + 24, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.08, y: 20}, {f: dur, s: 1.0, y: 0}]} origin="50% 60%">
      <Room horizon={1720} />
      <ellipse cx={540} cy={1200} rx={480} ry={520} fill="url(#glow)" opacity={0.7 * k} />
      <g opacity={k} transform={`translate(0,${(1 - k) * 60})`}>
        <Portrait x={540} y={1720} s={1.55} hair="curly" mustache rim={1} />
      </g>
      <Chip g={g} at={Wd('l3', 'Pablo')} x={540} y={1560} text="1949 – 1993" size={34} solid />
      <Chip g={g} at={Wd('l3', 'Escobar') + 4} x={540} y={1660} text="MEDELLÍN · COLOMBIA" size={28} />
    </Stage>
  );
};

// ── THE EMPIRE ────────────────────────────────────────────────

/** l4 — Map of the Americas: a small plane flies Colombia → Bahamas → Miami. */
export const Start: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const sm = Wd('l4', 'smuggling');
  const us = Wd('l4', 'United');
  const p1 = prog(g, sm - 4, sm + 26, easeInOut);
  const p2 = prog(g, sm + 26, us + 10, easeInOut);
  const leg1 = arcAt(AM.medellin, AM.bahamas, p1, 90);
  const leg2 = arcAt(AM.bahamas, AM.miami, p2, 40);
  const pos = p2 > 0 ? leg2 : leg1;
  const prev = p2 > 0 ? arcAt(AM.bahamas, AM.miami, Math.max(0, p2 - 0.05), 40) : arcAt(AM.medellin, AM.bahamas, Math.max(0, p1 - 0.05), 90);
  const ang = (Math.atan2(pos[1] - prev[1], pos[0] - prev[0]) * 180) / Math.PI;
  return (
    <Stage cam={[{f: 0, s: 1.4, x: -60, y: -360}, {f: sm - from + 20, s: 1.25, x: -40, y: -260}, {f: dur, s: 1.0, x: 0, y: -110}]} origin="50% 60%">
      <AmMap g={g} reveal={prog(g, from - 6, from + 20)} hi={(x, y) => (Math.hypot(x - AM.medellin[0], y - AM.medellin[1]) < 70 ? 1 : 0)} />
      <City x={AM.medellin[0]} y={AM.medellin[1]} label="MEDELLÍN" on={prog(g, from + 4, from + 12)} g={g} side={-1} size={28} />
      <Route a={AM.medellin} b={AM.bahamas} p={p1} lift={90} dashed g={g} />
      <Route a={AM.bahamas} b={AM.miami} p={p2} lift={40} dashed g={g} />
      {p1 > 0 && <PropPlane x={pos[0]} y={pos[1]} s={0.3} r={ang} g={g} />}
      <City x={AM.miami[0]} y={AM.miami[1]} label="MIAMI" on={prog(g, us - 4, us + 6)} g={g} side={-1} size={28} />
      <Chip g={g} at={Wd('l4', 'nineteen') - 2} x={300} y={1720} text="1970s" size={40} solid />
    </Stage>
  );
};

/** l5 — The cartel as a factory: conveyor belts of packages, workers, more belts on "industry". */
export const Cartel: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const ind = Wd('l5', 'industry');
  const belt = (y: number, s: number, o: number, key: number) => (
    <g key={key} opacity={o}>
      <rect x={-200} y={y} width={1480} height={36 * s} fill={tone(0.2)} />
      <rect x={-200} y={y} width={1480} height={5} fill={ACCENT} opacity={0.5} />
      {Array.from({length: 12}).map((_, i) => {
        const x = ((i * 150 + (g - from) * 5 * s) % 1500) - 220;
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
            <rect x={0} y={-60} width={110} height={60} rx={6} fill={tone(0.72)} />
            <rect x={48} y={-60} width={14} height={60} fill={ACCENT} />
          </g>
        );
      })}
      {Array.from({length: 6}).map((_, i) => (
        <MiniPerson key={`w${i}`} x={90 + i * 180} y={y - 4} s={1.4 * s} pose={Math.sin(g / 6 + i) > 0 ? 'reach' : 'stand'} rim={0.7} />
      ))}
    </g>
  );
  return (
    <Stage cam={[{f: 0, s: 1.2, y: 0}, {f: ind - from - 6, s: 1.14, y: 0}, {f: dur, s: 0.98, y: 0}]} origin="50% 66%">
      <Room horizon={1700} />
      {[220, 540, 860].map((lx) => (
        <Lamp key={lx} x={lx} y={600} g={g + lx * 3} spread={220} cone={1000} power={0.8} />
      ))}
      {belt(980, 0.6, prog(g, ind - 4, ind + 10), 1)}
      {belt(1200, 0.8, prog(g, ind, ind + 14), 2)}
      {belt(1460, 1.0, 1, 3)}
      <Chip g={g} at={Wd('l5', 'Cartel') - 4} x={540} y={800} text="MEDELLÍN CARTEL" size={36} solid />
    </Stage>
  );
};

/** l6 — Routes pour into the US; a donut fills to 80 %. */
export const Peak: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const e = Wd('l6', 'eighty');
  const p = prog(g, e - 10, Wd('l6', 'percent') + 10, easeInOut) * 0.8;
  const show = prog(g, Wd('l6', 'reportedly') - 6, Wd('l6', 'reportedly') + 8, easeOut);
  const targets: [number, number][] = [AM.miami, AM.newyork, [250, 870], [420, 980]];
  return (
    <Stage cam={[{f: 0, s: 1.0, y: -110}, {f: dur, s: 1.06, y: -90}]} origin="50% 55%">
      <AmMap g={g} dim={1 - 0.55 * show} />
      {targets.map((t, i) => (
        <Route key={i} a={AM.medellin} b={t} p={prog(g, from + i * 8, from + 30 + i * 8, easeInOut)} lift={160 + i * 60} dashed g={g} w={4} />
      ))}
      <g opacity={show} transform={`translate(540,1180) scale(${0.8 + 0.2 * show}) translate(-540,-1180)`}>
        <circle cx={540} cy={1180} r={300} fill={BG} opacity={0.85} />
        <Donut x={540} y={1180} r={230} p={p} w={66} />
        <text x={540} y={1220} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={150} fill={p > 0.79 ? ACCENT : INK} style={{fontVariantNumeric: 'tabular-nums'}}>
          {Math.round(p * 100)}%
        </text>
      </g>
      <Chip g={g} at={Wd('l6', 'cocaine') - 2} x={540} y={1560} text="OF U.S. COCAINE" size={32} />
    </Stage>
  );
};

/** l7 — Cash piles up to the ceiling faster than anyone can stash it. */
export const Hide: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const t = prog(g, from, from + dur, (x) => x);
  const hd = Wd('l7', 'hidden');
  const items: [number, number][] = [];
  for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) items.push([170 + c * 230 + (r % 2) * 60, 1640 - r * 82]);
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.08, y: 20}]} origin="50% 60%" shake={(f) => (f + from > hd && f + from < hd + 8 ? 6 : 0)}>
      <Room horizon={1700} />
      <rect x={60} y={560} width={960} height={1150} fill="none" stroke={tone(0.2)} strokeWidth={10} />
      {items.map(([x, y], i) => {
        const at = from + i * 1.6;
        if (g < at) return null;
        const k = prog(g, at, at + 6, easeOut);
        return <Bundle key={i} x={x} y={y - (1 - k) * 200} s={0.8} r={noise1(`h${i}`, 1) * 6} band={1} />;
      })}
      <Person x={900} y={1820} s={0.7} coat="jacket" pose={{bob: breath(g), la: [140, 160], ra: [140, 170], lean: -6 * t, head: -8}} rim={1} rimSide={1} />
    </Stage>
  );
};

/** l8 — Cross-section: barrels buried in a field; then a pan to cash stuffed inside a wall. */
export const Buried: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const st = Wd('l8', 'stuffed');
  const dig = Math.sin(g / 5);
  return (
    <Stage cam={[{f: 0, s: 1.0, x: 0}, {f: st - from - 8, s: 1.04, x: 0}, {f: st - from + 8, s: 1.04, x: -1080}, {f: dur, s: 1.1, x: -1080}]} origin="50% 60%">
      <rect x={-600} y={-300} width={2900} height={1500} fill="url(#sky)" opacity={0.4} />
      <Earth y0={1180} />
      <Person x={300} y={1180} s={0.62} coat="jacket" pose={{bob: breath(g), lean: 14 + 6 * dig, la: [60 + 20 * dig, 30], ra: [50 + 20 * dig, 20]}} rim={1} />
      <line x1={400 + 20 * dig} y1={900} x2={470 + 20 * dig} y2={1200} stroke={tone(0.35)} strokeWidth={10} />
      {[0, 1, 2].map((i) => {
        const at = Wd('l8', 'buried') - 6 + i * 6;
        const k = prog(g, at, at + 10, easeOut);
        return (
          <g key={i} transform={`translate(${440 + i * 200},${1500 + (i % 2) * 120})`} opacity={k}>
            <rect x={-80} y={-110} width={160} height={220} rx={20} fill={tone(0.2)} stroke={ACCENT} strokeWidth={4} />
            <rect x={-80} y={-40} width={160} height={14} fill={tone(0.3)} />
            <rect x={-80} y={30} width={160} height={14} fill={tone(0.3)} />
            <rect x={-46} y={-90} width={92} height={40} fill={tone(0.7)} />
            <rect x={-8} y={-90} width={16} height={40} fill={ACCENT} />
          </g>
        );
      })}
      <Chip g={g} at={Wd('l8', 'fields')} x={540} y={1060} text="FIELDS" size={34} />
      {/* panel 2: a wall cut open */}
      <g transform="translate(1080,0)">
        <rect x={60} y={640} width={960} height={1100} fill={tone(0.12)} />
        <rect x={160} y={760} width={760} height={860} fill={tone(0.04)} />
        {[160, 413, 666, 920].map((sx) => (
          <rect key={sx} x={sx - 16} y={760} width={32} height={860} fill={tone(0.22)} />
        ))}
        {Array.from({length: 15}).map((_, i) => {
          const c = i % 3;
          const r = Math.floor(i / 3);
          const at = st + i * 1.5;
          const k = prog(g, at, at + 6, easeOut);
          return <Bundle key={i} x={287 + c * 253} y={840 + r * 160 - (1 - k) * 80} s={0.85} band={1} r={noise1(`w${i}`, 1) * 5} />;
        })}
        <path d="M160,760 L240,700 L330,770 L420,690 L520,760 L610,700 L700,770 L800,690 L920,760" fill="none" stroke={tone(0.3)} strokeWidth={8} />
        <Chip g={g} at={Wd('l8', 'walls') - 2} x={540} y={1700} text="WALLS" size={34} />
      </g>
    </Stage>
  );
};

/** l9 — Rats scurry over damp bundles, shredding notes. */
export const Rats: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const r = Wd('l9', 'rats');
  return (
    <Stage cam={[{f: 0, s: 1.14, y: 30}, {f: dur, s: 1.28, y: 60}]} origin="50% 64%">
      <Room horizon={1250} />
      <ellipse cx={540} cy={1300} rx={520} ry={300} fill="url(#glowInk)" opacity={0.35} />
      {[
        [300, 1360, -6],
        [560, 1380, 4],
        [800, 1350, -3],
        [420, 1280, 3],
        [690, 1270, -5],
      ].map(([x, y, rr], i) => (
        <Bundle key={i} x={x} y={y} r={rr} s={1} band={1} />
      ))}
      {[0, 1, 2].map((i) => {
        const x = ((g - from) * (7 + i * 2) + i * 400) % 1400 - 200;
        return <Rat key={i} x={x} y={1240 + i * 70} s={1.1 - i * 0.1} g={g + i * 7} />;
      })}
      {g > r - 4 && <Rat x={600} y={1210} s={1.4} g={g} flip />}
      {Array.from({length: 14}).map((_, i) => {
        const at = r - 6 + (i % 7) * 3;
        const t = prog(g, at, at + 30);
        if (t <= 0 || t >= 1) return null;
        const a = noise1(`r${i}`, 1) * Math.PI;
        return <rect key={i} x={560 + Math.cos(a) * 300 * t} y={1250 - 260 * t * (1 - t) * 3 + Math.sin(a) * 40} width={26} height={14} fill={tone(0.65)} opacity={1 - t} transform={`rotate(${i * 40} ${560 + Math.cos(a) * 300 * t} 1250)`} />;
      })}
    </Stage>
  );
};

// ── THE KING OF MEDELLÍN ──────────────────────────────────────

/** l10 — A billionaires magazine cover slides in with his silhouette. */
export const Richest: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const k = spring({frame: g - from - 2, fps: 30, config: {damping: 14, stiffness: 110}});
  const ri = Wd('l10', 'richest');
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.12, y: 30}]} origin="50% 58%">
      <Room horizon={1600} />
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${540 + sd * 360},1150) rotate(${sd * 12}) scale(0.7)`} opacity={0.35} filter="url(#blur4)">
          <rect x={-300} y={-400} width={600} height={800} fill="url(#paper)" />
        </g>
      ))}
      <g transform={`translate(${(1 - k) * 900},0) rotate(${(1 - k) * 20} 540 1150)`}>
        <g transform="translate(540,1150) rotate(-3)">
          <rect x={-300} y={-390} width={610} height={800} fill="#000" opacity={0.5} filter="url(#blur10)" />
          <rect x={-310} y={-410} width={620} height={820} fill="url(#paper)" />
          <text x={0} y={-320} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={60} letterSpacing="0.1em" fill={tone(0.12)}>
            THE RICH LIST
          </text>
          <rect x={-270} y={-290} width={540} height={500} fill={tone(0.55)} />
          <g transform="translate(0,210) scale(0.95)">
            <Portrait x={0} y={0} s={1.05} hair="curly" mustache rim={0.8} />
          </g>
          <text x={0} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={66} letterSpacing="0.02em" fill={tone(0.12)}>
            BILLIONAIRES
          </text>
          <text x={0} y={354} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing="0.2em" fill={tone(0.4)}>
            THE WORLD'S RICHEST · 1989
          </text>
        </g>
      </g>
      <FocusRing g={g} at={ri} x={540} y={1000} w={520} h={460} />
    </Stage>
  );
};

const Palm: React.FC<{x: number; y: number; s?: number; g: number}> = ({x, y, s = 1, g}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M0,0 Q20,-200 -10,-420" fill="none" stroke={tone(0.14)} strokeWidth={22} />
    {[0, 1, 2, 3, 4].map((i) => {
      const a = -165 + i * 42 + Math.sin(g / 20 + i) * 4;
      return <path key={i} d="M0,0 Q90,-60 190,10 Q90,-14 0,0 Z" fill={tone(0.18)} stroke={ACCENT} strokeWidth={2} strokeOpacity={0.4} transform={`translate(-10,-420) rotate(${a})`} />;
    })}
  </g>
);

/** l11 — Hacienda gate with a small plane on top; hippos wander in. */
export const Zoo: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const pl = Wd('l11', 'planes');
  const hp = Wd('l11', 'hippos');
  const planeK = spring({frame: g - pl + 4, fps: 30, config: {damping: 12, stiffness: 140}});
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: hp - from - 10, s: 1.04, y: 0}, {f: dur, s: 0.98, y: -20}]} origin="50% 60%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.6} />
      <rect x={-300} y={1500} width={1680} height={700} fill={tone(0.07)} />
      <Palm x={90} y={1520} s={1.1} g={g} />
      <Palm x={1000} y={1520} s={0.95} g={g + 30} />
      {/* gate */}
      <rect x={250} y={1000} width={90} height={520} fill={tone(0.2)} />
      <rect x={740} y={1000} width={90} height={520} fill={tone(0.2)} />
      <rect x={220} y={960} width={640} height={60} fill={tone(0.24)} />
      <rect x={220} y={960} width={640} height={6} fill={ACCENT} opacity={0.6} />
      <text x={540} y={1002} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing="0.24em" fill={INK}>
        HACIENDA NÁPOLES
      </text>
      {g >= pl - 4 && <PropPlane x={540} y={930 - (1 - planeK) * 300} s={0.75} r={0} g={0} />}
      <Chip g={g} at={Wd('l11', 'zoo') - 2} x={540} y={1260} text="PRIVATE ZOO" size={30} solid />
      {[0, 1].map((i) => {
        const at = hp - 12 + i * 8;
        const x = prog(g, at, at + 50, easeOut);
        if (g < at) return null;
        return <Hippo key={i} x={-260 + (560 + i * 260) * x} y={1700 + i * 90} s={0.95 - i * 0.12} g={g + i * 5} />;
      })}
    </Stage>
  );
};

/** l12 — New houses rise in a poor barrio; kids play on a new football pitch. */
export const Poor: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const hs = Wd('l12', 'houses');
  const fb = Wd('l12', 'football');
  const ball = ((g - fb) / 16) % 1;
  return (
    <Stage cam={[{f: 0, s: 1.12, y: 120}, {f: fb - from - 6, s: 1.04, y: 60}, {f: dur, s: 1.0, y: -30}]} origin="50% 55%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.5} />
      <rect x={-300} y={1260} width={1680} height={900} fill={tone(0.08)} />
      {[0, 1, 2, 3].map((i) => {
        const at = from + 14 + i * 14;
        const k = spring({frame: g - at, fps: 30, config: {damping: 12, stiffness: 150}});
        if (g < at) {
          return <path key={i} d={`M${150 + i * 260 - 90},1260 L${150 + i * 260 - 90},1160 L${150 + i * 260 + 90},1140 L${150 + i * 260 + 90},1260 Z`} fill={tone(0.12)} />;
        }
        return <House key={i} x={150 + i * 260} y={1260} s={0.5 * k} lit={g > hs ? 1 : 0.4} />;
      })}
      {/* pitch */}
      <g opacity={0.25 + 0.75 * prog(g, fb - 8, fb + 4)}>
        <rect x={120} y={1400} width={840} height={420} fill="none" stroke={tone(0.35)} strokeWidth={6} />
        <line x1={540} y1={1400} x2={540} y2={1820} stroke={tone(0.35)} strokeWidth={6} />
        <circle cx={540} cy={1610} r={80} fill="none" stroke={tone(0.35)} strokeWidth={6} />
        <rect x={120} y={1540} width={50} height={140} fill="none" stroke={ACCENT} strokeWidth={6} />
        <rect x={910} y={1540} width={50} height={140} fill="none" stroke={ACCENT} strokeWidth={6} />
        {Array.from({length: 6}).map((_, i) => (
          <MiniPerson key={i} x={260 + i * 110} y={1650 + (i % 2) * 70} s={1.3} pose={Math.sin(g / 5 + i) > 0.3 ? 'cheer' : 'stand'} rim={0.8} />
        ))}
        <circle cx={300 + 480 * ball} cy={1600 - 140 * Math.sin(ball * Math.PI)} r={16} fill={INK} />
      </g>
    </Stage>
  );
};
