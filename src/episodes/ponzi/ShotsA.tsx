import React from 'react';
import {interpolate, spring} from 'remotion';
import {easeInOut, easeOut, noise1, prog} from '../../anim';
import {Bill, Lamp, Room, Table} from '../../art/Props';
import {Person, breath} from '../../art/Person';
import {ChartFrame, Coin, CoinStack, LineChart, MiniPerson, Poster, pyramidLayout} from '../../art/Ponzi';
import {AnimatedCounter, CalloutLabel, MapPin} from '../../components/Infographics';
import {ShotProps, Stage, useG} from '../../components/Stage';
import {ACCENT, BG, FONT, INK, gold, tone} from '../../theme';
import {Wd} from './timeline';

const SMOOTH = Array.from({length: 25}).map((_, i) => 0.08 + i * 0.035 + Math.sin(i * 0.9) * 0.004);
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** Wall calendar flipping a page every `every` frames from `a`. */
const Calendar: React.FC<{g: number; a: number; every: number; x: number; y: number}> = ({g, a, every, x, y}) => {
  const n = Math.max(0, Math.floor((g - a) / every));
  const t = g < a ? 1 : ((g - a) % every) / every;
  const flip = Math.min(1, t * 3);
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-130} y={-150} width={260} height={300} rx={14} fill={tone(0.85)} />
      <rect x={-130} y={-150} width={260} height={80} rx={14} fill={tone(0.18)} />
      <rect x={-130} y={-90} width={260} height={20} fill={tone(0.18)} />
      <text x={0} y={-96} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} letterSpacing="0.12em" fill={INK}>
        {MONTHS[n % 12]}
      </text>
      <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={120} fill={gold(0.8)}>
        1
      </text>
      <text x={0} y={120} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing="0.16em" fill={tone(0.3)}>
        PAYDAY
      </text>
      {g >= a && flip < 1 && <rect x={-130} y={-70 - 220 * flip} width={260} height={220 * (1 - flip)} fill={tone(0.75)} opacity={1 - flip} />}
    </g>
  );
};

// ── HOOK ──────────────────────────────────────────────────────

/** l1 — Every month a payday: calendar flips, a coin drops onto a growing stack beside a happy investor. */
export const Hook: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const a = Wd('l1', 'pays') - 4;
  const every = 7;
  const n = Math.max(0, Math.min(12, Math.floor((g - a) / every) + 1));
  const drop = g < a ? 0 : ((g - a) % every) / every;
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.16, y: -30}]} origin="50% 62%">
      <Room horizon={1320} />
      <Lamp x={700} y={600} g={g} swing={Math.sin(g / 40) * 2} spread={500} />
      <Calendar g={g} a={a} every={every} x={300} y={900} />
      <Table x={640} y={1400} w={760} />
      <CoinStack x={720} y={1330} n={n} s={1.1} />
      {g >= a && n < 13 && <Coin x={720} y={700 + 520 * Math.min(1, drop * 1.4) ** 2} s={1.3} opacity={drop < 0.75 ? 1 : 0} />}
      <Person x={360} y={1720} s={1.0} coat="suit" pose={{bob: breath(g), ra: [40 + 8 * Math.sin(g / 6), 80], la: [12, 20], head: 6}} rim={1} />
      <AnimatedCounter g={g} a={a} b={a + every * 12} to={12} x={720} y={1590} prefix="" suffix=" PAYOUTS" w={520} />
    </Stage>
  );
};

/** l2 — A perfectly smooth line climbs; LOSSES 0 and BAD YEARS 0 chips stamp in; on "Ever" it runs off the chart. */
export const Smooth: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const p = prog(g, from + 2, Wd('l2', 'Ever') + 10, (t) => t);
  const chip = (at: number, label: string, y: number) => {
    const s = spring({frame: g - at, fps: 30, config: {damping: 10, stiffness: 200}});
    if (g < at) return null;
    return (
      <g transform={`translate(780,${y}) scale(${s}) rotate(-4)`}>
        <rect x={-190} y={-46} width={380} height={92} rx={12} fill={BG} opacity={0.9} />
        <rect x={-190} y={-46} width={380} height={92} rx={12} fill="none" stroke={ACCENT} strokeWidth={5} />
        <text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.08em" fill={INK}>
          {label}
        </text>
      </g>
    );
  };
  const ever = Wd('l2', 'Ever');
  return (
    <Stage cam={[{f: 0, s: 1.0, x: 0}, {f: ever - from, s: 1.0, x: 0}, {f: dur, s: 1.12, x: -120, y: 80}]} origin="70% 50%">
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.04)} />
      <ChartFrame x={120} y={760} w={840} h={620} title="YOUR INVESTMENT" />
      <LineChart x={120} y={760} w={840 * 1.25} h={620 * 1.2} vals={SMOOTH} p={p} glow />
      {chip(Wd('l2', 'losses'), 'LOSSES:  0', 1460)}
      {chip(Wd('l2', 'years'), 'BAD YEARS:  0', 1580)}
      <Person x={260} y={2000} s={1.15} coat="suit" pose={{bob: breath(g), la: [30, 120], head: -10}} rim={0.9} opacity={0.95} />
    </Stage>
  );
};

/** l3 — A note dangles on a fishing hook; an investor reaches for it; the line leads up to a man with a rod. */
export const Trap: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const t = Wd('l3', 'trap');
  const lower = prog(g, from, Wd('l3', 'That\'s'), easeOut);
  const hy = 760 + 420 * lower + Math.sin(g / 9) * 14;
  const hx = 640 + Math.sin(g / 13) * 12;
  const reveal = prog(g, t - 8, t + 10, easeInOut);
  const jerk = g > t ? Math.exp(-(g - t) / 5) * Math.sin((g - t) / 1.5) * 18 : 0;
  return (
    <Stage cam={[{f: 0, s: 1.25, y: -200}, {f: t - from - 8, s: 1.2, y: -170}, {f: dur, s: 0.98, y: 30}]} origin="55% 62%">
      <rect x={-600} y={-600} width={2280} height={3200} fill="url(#wall)" />
      <circle cx={640} cy={1200} r={420} fill="url(#glow)" opacity={0.5} />
      <Person x={900} y={1020} s={0.75} coat="coat" hat pose={{bob: breath(g), ra: [130, 140], la: [20, 30]}} rim={0.9 * reveal} opacity={0.35 + 0.65 * reveal} />
      <line x1={985} y1={560} x2={hx} y2={hy - 120 + jerk} stroke={tone(0.55)} strokeWidth={3} />
      <line x1={880} y1={760} x2={985} y2={560} stroke={tone(0.35)} strokeWidth={10} strokeLinecap="round" opacity={0.35 + 0.65 * reveal} />
      <path d={`M${hx},${hy - 120 + jerk} L${hx},${hy - 40 + jerk} Q${hx},${hy + 10 + jerk} ${hx - 30},${hy + 4 + jerk} Q${hx - 50},${hy - 10 + jerk} ${hx - 40},${hy - 34 + jerk}`} fill="none" stroke={ACCENT} strokeWidth={8} strokeLinecap="round" />
      <Bill x={hx - 20} y={hy + 70 + jerk} r={Math.sin(g / 11) * 8} s={0.8} glow={0.6} />
      <Person x={420} y={1880} s={1.0} coat="suit" pose={{bob: breath(g), ra: [140 + 6 * Math.sin(g / 7), 160], la: [14, 20], head: -12}} rim={1} />
    </Stage>
  );
};

/** l4 — "Ponzi scheme": a pyramid of people builds itself top-down, money glowing at the tip. */
export const Title: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const at = Wd('l4', 'called') - 4;
  const rows = pyramidLayout([1, 3, 9, 27], 900, 230, 900);
  return (
    <Stage cam={[{f: 0, s: 1.2, y: 120}, {f: dur, s: 1.0, y: 0}]} origin="50% 55%">
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.035)} />
      <circle cx={540} cy={820} r={380} fill="url(#glow)" opacity={0.7} />
      {rows.flat().map((p, i) => {
        const o = prog(g, at + p.lv * 6 + (p.k % 9) * 0.5, at + p.lv * 6 + 8 + (p.k % 9) * 0.5, easeOut);
        if (o <= 0) return null;
        return <MiniPerson key={i} x={p.x} y={p.y + (1 - o) * 40} s={p.s * 1.6} hat={p.lv === 0} opacity={o} pose={p.lv === 0 ? 'cheer' : 'stand'} />;
      })}
      <Coin x={540} y={640 + Math.sin(g / 8) * 8} s={2.2} />
    </Stage>
  );
};

// ── HISTORY ───────────────────────────────────────────────────

/** l5 — Boston street a century ago: brick fronts, gas lamps, the swindler in hat and suit; BOSTON · 1920 pin. */
export const Boston: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const bos = Wd('l5', 'Boston');
  return (
    <Stage cam={[{f: 0, s: 1.25, x: 0, y: -40}, {f: dur, s: 1.0, x: 0, y: 0}]} origin="50% 60%">
      <rect x={-600} y={-600} width={2280} height={2200} fill="url(#sky)" />
      {[-80, 250, 580, 900].map((bx, i) => (
        <g key={bx}>
          <rect x={bx} y={700 + (i % 2) * 80} width={300} height={900} fill={tone(0.1 + (i % 2) * 0.03)} />
          <rect x={bx} y={700 + (i % 2) * 80} width={300} height={30} fill={tone(0.18)} />
          {Array.from({length: 4}).map((_, r) =>
            [0, 1, 2].map((c) => (
              <rect key={`${r}-${c}`} x={bx + 30 + c * 90} y={780 + (i % 2) * 80 + r * 150} width={60} height={90} fill={noise1(`b${i}${r}${c}`, 3) > 0 ? ACCENT : tone(0.2)} opacity={0.5} />
            )),
          )}
        </g>
      ))}
      <rect x={-600} y={1560} width={2280} height={700} fill="url(#floor)" />
      {[150, 930].map((lx) => (
        <g key={lx}>
          <rect x={lx - 7} y={1180} width={14} height={400} fill={tone(0.2)} />
          <path d={`M${lx - 34},1140 L${lx + 34},1140 L${lx + 22},1190 L${lx - 22},1190 Z`} fill={tone(0.22)} />
          <circle cx={lx} cy={1165} r={70} fill="url(#glow)" opacity={0.9 + 0.1 * Math.sin(g / 3 + lx)} />
          <circle cx={lx} cy={1165} r={14} fill={INK} opacity={0.9} />
        </g>
      ))}
      {Array.from({length: 7}).map((_, i) => (
        <MiniPerson key={i} x={250 + i * 95} y={1560} s={1.2} hat={i % 2 === 0} rim={0.5} opacity={0.55} />
      ))}
      <Person x={540} y={1800} s={1.05} coat="suit" hat pose={{bob: breath(g), ra: [18, 8], la: [30, 60], head: 4}} rim={1} />
      <rect x={640} y={1300} width={10} height={500} rx={5} fill={tone(0.3)} transform="rotate(8 645 1800)" />
      <MapPin g={g} at={bos - 4} x={830} y={1000} s={1.1} />
      <CalloutLabel g={g} at={bos} text="BOSTON" sub="1920" x={760} y={800} tx={830} ty={920} w={300} />
    </Stage>
  );
};

/** l6 — The poster: 50% IN 45 DAYS; a queue of eager investors stretches along the wall. */
export const Promise: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const big = prog(g, Wd('l6', 'fifty') - 3, Wd('l6', 'fifty') + 6, easeOut);
  const small = prog(g, Wd('l6', 'forty') - 3, Wd('l6', 'forty') + 6, easeOut);
  const qIn = (i: number) => prog(g, from + 6 + i * 4, from + 16 + i * 4, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 80}, {f: Wd('l6', 'forty') - from, s: 1.05, y: 0}, {f: dur, s: 0.96, y: -150}]} origin="50% 55%">
      <rect x={-600} y={-600} width={2280} height={3200} fill="url(#wall)" />
      <circle cx={540} cy={1000} r={520} fill="url(#glow)" opacity={0.4} />
      <Poster x={540} y={1020} s={0.95} r={-2} big={big} small={small} g={g} />
      <rect x={-600} y={1640} width={2280} height={800} fill="url(#floor)" />
      {Array.from({length: 9}).map((_, i) => {
        const o = qIn(i);
        return <MiniPerson key={i} x={-40 + i * 130 + (1 - o) * -200} y={1800} s={1.9} hat={i % 3 === 1} opacity={o} pose={i === 4 ? 'reach' : 'stand'} />;
      })}
    </Stage>
  );
};

/** l7 — He pays: notes fly from the man at the counter to the cheering crowd. */
export const Paid: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const p = Wd('l7', 'paid');
  const cheer = g > p + 2;
  return (
    <Stage cam={[{f: 0, s: 1.1, x: 40}, {f: dur, s: 1.0, x: 0, y: -20}]} origin="50% 60%">
      <Room horizon={1400} />
      <Lamp x={300} y={600} g={g} spread={480} />
      <Person x={300} y={1650} s={1.05} coat="suit" hat pose={{bob: breath(g), ra: [70 + 20 * Math.sin(g / 5), 100], la: [14, 30]}} rim={1} />
      <rect x={100} y={1400} width={420} height={260} fill={tone(0.16)} />
      <rect x={100} y={1400} width={420} height={8} fill={ACCENT} opacity={0.6} />
      {Array.from({length: 8}).map((_, i) => {
        const t0 = from + 8 + i * 5;
        const t = prog(g, t0, t0 + 20, easeInOut);
        if (t <= 0 || t >= 1) return null;
        const x = 420 + (560 + (i % 3) * 60) * t;
        const y = 1300 - Math.sin(t * Math.PI) * 300 + 220 * t;
        return <Bill key={i} x={x} y={y} r={t * 300 + i * 40} s={0.45} />;
      })}
      {Array.from({length: 6}).map((_, i) => (
        <MiniPerson key={i} x={640 + (i % 3) * 140 + (i > 2 ? 70 : 0)} y={i > 2 ? 1820 : 1640} s={i > 2 ? 2.1 : 1.6} pose={cheer && (i + Math.floor(g / 6)) % 2 === 0 ? 'cheer' : 'stand'} rim={0.9} />
      ))}
    </Stage>
  );
};

/** l8 — The back door opens: an empty room, one bulb, nothing behind it. */
export const Empty1: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const open = prog(g, Wd('l8', 'no') - 8, Wd('l8', 'business') + 4, easeInOut);
  const sway = Math.sin(g / 20) * 4;
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.22, y: -20}]} origin="50% 58%">
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.12)} />
      {/* the empty room behind the door */}
      <rect x={290} y={720} width={500} height={900} fill={tone(0.03)} />
      <g transform={`rotate(${sway} 540 720)`}>
        <line x1={540} y1={720} x2={540} y2={900} stroke={tone(0.3)} strokeWidth={3} />
        <circle cx={540} cy={910} r={130} fill="url(#glow)" opacity={open} />
        <circle cx={540} cy={910} r={12} fill={INK} opacity={0.3 + 0.7 * open} />
      </g>
      <path d="M290,1620 L790,1620 L720,1500 L360,1500 Z" fill={tone(0.07)} />
      <rect x={470} y={1420} width={140} height={90} fill={tone(0.09)} opacity={open} />
      {/* door leaf swinging open */}
      <path d={`M290,720 L${290 + 500 * (1 - open)},${720 + 60 * open} L${290 + 500 * (1 - open)},${1620 - 60 * open} L290,1620 Z`} fill={tone(0.22)} />
      <circle cx={290 + 470 * (1 - open)} cy={1180} r={14} fill={ACCENT} opacity={1 - open * 0.8} />
      <rect x={270} y={700} width={540} height={20} fill={tone(0.3)} />
      <rect x={270} y={700} width={20} height={940} fill={tone(0.3)} />
      <rect x={790} y={700} width={20} height={940} fill={tone(0.3)} />
      <CalloutLabel g={g} at={Wd('l8', 'business')} text="REAL BUSINESS" sub="NONE" x={540} y={1180} tx={540} ty={1430} w={420} />
    </Stage>
  );
};

// ── HOW IT WORKS ──────────────────────────────────────────────

/** The scheme's pot in the middle: a vault-like jar that fills. */
const Pot: React.FC<{g: number; x: number; y: number; fill: number; crack?: number}> = ({g, x, y, fill, crack = 0}) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={260} fill="url(#glow)" opacity={0.35 + 0.3 * fill} />
    <rect x={-150} y={-170} width={300} height={340} rx={40} fill={tone(0.18)} />
    <clipPath id="potClip">
      <rect x={-130} y={-150} width={260} height={300} rx={30} />
    </clipPath>
    <g clipPath="url(#potClip)">
      <rect x={-130} y={-150} width={260} height={300} fill={tone(0.07)} />
      <rect x={-130} y={150 - 300 * fill} width={260} height={300} fill="url(#goldBar)" opacity={0.85} />
      <path d={`M-130,${150 - 300 * fill} ${Array.from({length: 9}).map((_, i) => `L${-130 + i * 33},${150 - 300 * fill + Math.sin(g / 5 + i) * 5}`).join(' ')} L130,${150 - 300 * fill}`} stroke={INK} strokeWidth={3} fill="none" opacity={0.4} />
    </g>
    <rect x={-170} y={-200} width={340} height={44} rx={14} fill={tone(0.26)} />
    <text y={230} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} letterSpacing="0.2em" fill={INK} opacity={0.85}>
      THE SCHEME
    </text>
    {crack > 0 && <path d="M-20,-150 L10,-80 L-25,-20 L20,50 L-5,150" fill="none" stroke={ACCENT} strokeWidth={8} strokeDasharray={360} strokeDashoffset={360 * (1 - crack)} filter="url(#goldGlow)" />}
  </g>
);

/** Coins travelling along a quadratic arc from a to b, launched every `every` frames in [t0, t1). */
const CoinFlow: React.FC<{g: number; a: [number, number]; b: [number, number]; t0: number; t1: number; every?: number; fly?: number; arc?: number; s?: number}> = ({g, a, b, t0, t1, every = 5, fly = 16, arc = 120, s = 0.9}) => {
  const out: React.ReactNode[] = [];
  for (let t = t0; t < t1; t += every) {
    const k = (g - t) / fly;
    if (k <= 0 || k >= 1) continue;
    const e = easeInOut(k);
    const x = a[0] + (b[0] - a[0]) * e;
    const y = a[1] + (b[1] - a[1]) * e - Math.sin(e * Math.PI) * arc;
    out.push(<Coin key={t} x={x} y={y} s={s} />);
  }
  return <g>{out}</g>;
};

const Label: React.FC<{x: number; y: number; text: string; on?: number; gold?: boolean}> = ({x, y, text, on = 1, gold: gd}) => (
  <g opacity={on}>
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} letterSpacing="0.16em" fill={gd ? ACCENT : INK}>
      {text}
    </text>
  </g>
);

const POT: [number, number] = [540, 980];

/** l9 — Early investors put money in: coins flow from the first investor into the scheme. */
export const Early: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const a = Wd('l9', 'put') - 4;
  const fill = 0.12 + 0.2 * prog(g, a + 10, a + 40);
  return (
    <Stage cam={[{f: 0, s: 1.08, x: 60, y: -40}, {f: dur, s: 1.0, x: 0, y: 0}]} origin="30% 60%">
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.035)} />
      <Pot g={g} x={POT[0]} y={POT[1]} fill={fill} />
      <Person x={230} y={1720} s={0.82} coat="suit" pose={{bob: breath(g), ra: [60, 100]}} rim={1} />
      <Label x={230} y={1810} text="EARLY" on={prog(g, Wd('l9', 'Early') - 3, Wd('l9', 'Early') + 6)} gold />
      <CoinFlow g={g} a={[320, 1280]} b={[POT[0], POT[1] - 160]} t0={a} t1={a + 40} every={6} arc={160} />
    </Stage>
  );
};

/** l10 — The "profit" paid to the early investor is really the newer investor's money passing through. */
export const Newer: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const nIn = prog(g, from + 4, from + 16, easeOut);
  const pay = Wd('l10', 'paid') - 2;
  const nw = Wd('l10', 'newer');
  const profitOn = prog(g, Wd('l10', 'profits') - 3, Wd('l10', 'profits') + 6);
  return (
    <Stage cam={[{f: 0, s: 1.0}, {f: dur, s: 1.06, y: -20}]} origin="50% 60%">
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.035)} />
      <Pot g={g} x={POT[0]} y={POT[1]} fill={0.32} />
      <Person x={230} y={1720} s={0.82} coat="suit" pose={{bob: breath(g), ra: [30, 60], la: [30, 60], head: 5}} rim={1} />
      <Label x={230} y={1810} text="EARLY" gold />
      <g opacity={nIn} transform={`translate(${(1 - nIn) * 200},0)`}>
        <Person x={850} y={1720} s={0.82} coat="jacket" pose={{bob: breath(g, 1), la: [60, 100]}} rim={1} rimSide={1} />
        <Label x={850} y={1810} text="NEW" on={1} gold={g > nw} />
      </g>
      {/* new money in ... */}
      <CoinFlow g={g} a={[760, 1280]} b={[POT[0] + 60, POT[1] - 160]} t0={pay - 10} t1={pay + 40} every={6} arc={160} />
      {/* ... straight back out as "profit" */}
      <CoinFlow g={g} a={[POT[0] - 60, POT[1] - 160]} b={[300, 1290]} t0={pay + 6} t1={pay + 56} every={6} arc={160} />
      <g opacity={profitOn}>
        <rect x={110} y={1100} width={240} height={70} rx={10} fill={BG} opacity={0.9} />
        <rect x={110} y={1100} width={240} height={70} rx={10} fill="none" stroke={ACCENT} strokeWidth={4} />
        <text x={230} y={1147} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} letterSpacing="0.12em" fill={INK}>
          “PROFIT”
        </text>
      </g>
      {g > nw && <path d={`M850,1250 Q540,${1500} 260,1260`} fill="none" stroke={ACCENT} strokeWidth={5} strokeDasharray="14 12" strokeDashoffset={-g * 2} opacity={prog(g, nw, nw + 8)} />}
    </Stage>
  );
};

/** l11 — Happy investors bring friends: a growing crowd feeds the pot; payouts keep flowing. */
export const Flows: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const fr = Wd('l11', 'friends');
  const fl = Wd('l11', 'flows');
  const crowd = Array.from({length: 7}).map((_, i) => ({x: 120 + i * 140, y: 1760 + (i % 2) * 40}));
  const n = crowd.filter((_, i) => g > fr - 4 + i * 3).length;
  return (
    <Stage cam={[{f: 0, s: 1.12, y: -60}, {f: dur, s: 0.96, y: 30}]} origin="50% 62%">
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.035)} />
      <Pot g={g} x={POT[0]} y={POT[1]} fill={0.32 + 0.35 * prog(g, fl - 10, from + dur)} />
      <Person x={230} y={1520} s={0.7} coat="suit" pose={{bob: breath(g), ra: [130, 150], la: [20, 30]}} rim={1} />
      <Person x={850} y={1520} s={0.7} coat="jacket" pose={{bob: breath(g, 1), la: [130, 150], ra: [20, 30]}} rim={1} rimSide={1} />
      {crowd.map((c, i) => {
        const o = prog(g, fr - 4 + i * 3, fr + 6 + i * 3, easeOut);
        return o > 0 ? <MiniPerson key={i} x={c.x} y={c.y + (1 - o) * 60} s={1.7} opacity={o} pose={g > fl && i % 2 ? 'cheer' : 'stand'} /> : null;
      })}
      {crowd.map((c, i) => (
        <CoinFlow key={i} g={g} a={[c.x, c.y - 220]} b={[POT[0] + (i - 3) * 30, POT[1] + 170]} t0={fl - 14 + i * 2} t1={fl + 60} every={9} arc={-60} s={0.7} />
      ))}
      <CoinFlow g={g} a={[POT[0] - 120, POT[1] - 160]} b={[260, 1080]} t0={from + 4} t1={from + dur} every={8} arc={120} s={0.75} />
      <CoinFlow g={g} a={[POT[0] + 120, POT[1] - 160]} b={[820, 1080]} t0={from + 8} t1={from + dur} every={8} arc={120} s={0.75} />
      <AnimatedCounter g={g} a={fr - 4} b={fr + 22} from0={2} to={2 + 7} x={540} y={640} prefix="" suffix=" INVESTORS" w={520} />
      <text x={0} y={0} opacity={0}>{n}</text>
    </Stage>
  );
};

/** l12 — "But there's a catch": the scene freezes, the pot cracks. */
export const Catch: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const c = Wd('l12', 'catch');
  const crack = prog(g, c - 4, c + 10, easeOut);
  const shake = g > c && g < c + 8 ? Math.sin(g * 3) * 8 : 0;
  return (
    <Stage cam={[{f: 0, s: 1.0}, {f: c - from - 2, s: 1.0}, {f: c - from + 4, s: 1.35, y: 100}, {f: dur, s: 1.4, y: 110}]} origin="50% 51%" shake={() => (shake ? 10 : 0)}>
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.035)} />
      <Pot g={from} x={POT[0]} y={POT[1]} fill={0.67} crack={crack} />
      {Array.from({length: 7}).map((_, i) => (
        <MiniPerson key={i} x={120 + i * 140} y={1760 + (i % 2) * 40} s={1.7} opacity={0.5} rim={0.3} />
      ))}
      <rect x={-600} y={-600} width={2280} height={3200} fill={BG} opacity={0.35 * prog(g, c - 4, c + 4)} />
      <Pot g={from} x={POT[0]} y={POT[1]} fill={0.67} crack={crack} />
    </Stage>
  );
};

export {interpolate};
