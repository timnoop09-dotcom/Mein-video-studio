import React from 'react';
import {interpolate, spring} from 'remotion';
import {easeInOut, easeOut, noise1, prog, steps} from '../../anim';
import {Bill, Building, Car, CashStack, Dust, Doc, Flag, House, Lamp, Magnifier, Room, Table} from '../../art/Props';
import {Person, breath} from '../../art/Person';
import {AnimatedCounter, CalloutLabel} from '../../components/Infographics';
import {ShotProps, Stage, useG} from '../../components/Stage';
import {ACCENT, FONT, INK, acc, gold, tone} from '../../theme';
import {Wd} from './timeline';

// ── Scene 1: HOOK ─────────────────────────────────────────────

/** l1 — Bricks of cash drop onto a table under a swinging lamp; counter rolls into the millions. */
export const Hook: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = g - from;
  const swing = Math.sin(g / 38) * 3;
  const drop = (i: number) => prog(f, 6 + i * 3.2, 14 + i * 3.2, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 40}, {f: dur, s: 1.2, y: -40}]} origin="50% 66%">
      <Room horizon={1300} />
      <Lamp x={540} y={640} g={g} swing={swing} spread={560} />
      <Dust g={g} cx={540} cy={1000} w={800} h={600} />
      <Table x={540} y={1380} w={1020} />
      <CashStack x={520} y={1300} s={0.86} levels={[4, 3, 2, 1]} drop={drop} />
      <AnimatedCounter g={g} a={Wd('l1', 'making')} b={Wd('l1', 'activities') + 8} to={2500000} x={540} y={1570} />
    </Stage>
  );
};

/** Shared "money room": lamp, table, cash and a figure standing up behind it. */
const MoneyRoom: React.FC<{g: number; power?: number; figY: number; pose?: React.ComponentProps<typeof Person>['pose']; hat?: boolean; showFig?: boolean; cash?: React.ReactNode}> = ({
  g,
  power = 1,
  figY,
  pose,
  hat,
  showFig = true,
  cash,
}) => (
  <>
    <Room horizon={1300} />
    <Lamp x={540} y={640} g={g} swing={Math.sin(g / 38) * 3} power={power} spread={560} />
    <Dust g={g} cx={540} cy={1000} w={800} h={600} amt={power} />
    {showFig && <Person x={540} y={figY} s={1.08} coat="coat" hat={hat} pose={{bob: breath(g), ...pose}} rim={0.9 * power} />}
    <Table x={540} y={1380} w={1020} lit={power} />
    {cash ?? <CashStack x={520} y={1300} s={0.86} levels={[4, 3, 2, 1]} lit={power} />}
  </>
);

/** l2 — "There's just one problem": the lamp stutters, a figure rises behind the money. */
export const Problem: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = g - from;
  const w = Wd('l2', 'problem');
  const dip = g >= w - 2 ? Math.max(0, 1 - Math.abs(g - w - 2) / 5) : 0;
  const stutter = g > w - 2 && g < w + 10 ? (Math.floor(g / 2) % 2 ? 0.35 : 1) : 1;
  const power = Math.min(stutter, 1 - 0.6 * dip);
  const rise = prog(g, from + 2, w + 4, easeInOut);
  return (
    <Stage cam={[{f: 0, s: 1.32, y: -120}, {f: dur, s: 1.18, y: -40}]} origin="50% 62%">
      <MoneyRoom g={g} power={power} figY={1860 - 260 * rise} />
    </Stage>
  );
};

/** l3 — The figure shrugs; a callout pinned to the cash reads SOURCE / UNKNOWN. */
export const Explain: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = g - from;
  const w = Wd('l3', 'explain');
  const sh = prog(g, w - 4, w + 8, easeOut);
  const pose = {la: [8 + 34 * sh, 4 + 112 * sh] as [number, number], ra: [8 + 34 * sh, 4 + 112 * sh] as [number, number], head: 8 * sh};
  const q = spring({frame: g - Wd('l3', 'where'), fps: 30, config: {damping: 9, stiffness: 140}});
  return (
    <Stage cam={[{f: 0, s: 1.25, y: -160}, {f: w - from + 6, s: 1.04, y: 0}, {f: dur, s: 1.0, y: 10}]} origin="50% 60%">
      <MoneyRoom g={g} figY={1600} pose={pose} />
      {g >= Wd('l3', 'where') && (
        <text x={540} y={860 - 20 * Math.sin(g / 8)} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={150} fill={ACCENT} opacity={0.9} transform={`translate(0,0) scale(1)`} style={{transformOrigin: '540px 820px', transform: `scale(${q})`}}>
          ?
        </text>
      )}
      <CalloutLabel g={g} at={Wd('l3', 'money') - 4} text="SOURCE" sub="UNKNOWN" x={790} y={1000} tx={720} ty={1130} w={340} />
    </Stage>
  );
};

// ── Scene 2: THE PROBLEM ──────────────────────────────────────

/** l4 — A bank facade; a customer walks in; the customer profile slides up and checks the source of funds. */
export const Bank: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = g - from;
  const know = Wd('l4', 'know');
  const card = spring({frame: g - know + 6, fps: 30, config: {damping: 14, stiffness: 120}});
  const hi = prog(g, Wd('l4', 'customers'), Wd('l4', 'customers') + 10);
  const walk = prog(f, 0, dur, (t) => t);
  return (
    <Stage cam={[{f: 0, s: 1.06, y: 120}, {f: know - from, s: 1.0, y: 0}, {f: dur, s: 1.04, y: -220}]} origin="50% 55%">
      <rect x={-600} y={-600} width={2280} height={3200} fill="url(#wall)" />
      <circle cx={540} cy={900} r={600} fill="url(#glow)" opacity={0.35} />
      <Building x={540} y={1300} s={1.05} label="BANK" glow={0.6 + 0.2 * Math.sin(g / 10)} />
      <rect x={-600} y={1300} width={2280} height={900} fill="url(#floor)" />
      <Person x={540} y={1430 - 70 * walk} s={0.42 - 0.06 * walk} coat="suit" pose={{bob: Math.sin(g / 4) * 3, ll: [Math.sin(g / 4) * 10, 4], rl: [Math.sin(g / 4) * 10, 4]}} rim={0.9} />
      <g transform={`translate(0,${(1 - card) * 700})`} opacity={Math.min(1, card * 2)}>
        <Doc x={540} y={1640} w={760} h={560} title="CUSTOMER PROFILE" rows={['IDENTITY', 'ADDRESS', 'OCCUPATION', 'SOURCE OF FUNDS']} hi={3} hiAmt={hi} fill={[1, 1, 0.8, 0.25 + 0.75 * hi]} />
        {[0, 1, 2].map((i) => {
          const c = prog(g, know + 4 + i * 5, know + 10 + i * 5);
          return (
            <path key={i} d={`M${820},${1490 + i * 92} l14,16 l28,-34`} fill="none" stroke={ACCENT} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - c)} />
          );
        })}
      </g>
    </Stage>
  );
};

/** l5 — Income declaration under a magnifying glass; it stops on the empty "source" row. */
export const Tax: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = g - from;
  const src = Wd('l5', 'source');
  const rowsY = [950, 1093, 1235, 1377];
  const t = prog(g, Wd('l5', 'expect'), src, (x) => x);
  const my = steps(g, rowsY[0], [
    [Wd('l5', 'income'), rowsY[1]],
    [Wd('l5', 'have'), rowsY[2]],
    [src - 6, rowsY[3]],
  ], 8);
  const mx = 650 + Math.sin(g / 7) * 60 * (1 - prog(g, src - 4, src + 4));
  const hi = prog(g, src, src + 8);
  return (
    <Stage cam={[{f: 0, s: 1.12, r: -2, y: 30}, {f: dur, s: 1.0, r: 0, y: -40}]} origin="50% 62%">
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.04)} />
      <Person x={860} y={1980} s={1.3} coat="suit" pose={{bob: breath(g), la: [20, 60], head: -6}} rim={0.5} opacity={0.6} blur />
      <circle cx={540} cy={1170} r={560} fill="url(#glowInk)" opacity={0.5} />
      <Doc x={540} y={1180} w={760} h={760} r={-1.5} title="INCOME DECLARATION" rows={['SALARY', 'BUSINESS', 'INVESTMENTS', 'SOURCE:  ?']} hi={3} hiAmt={hi} fill={[0.7, 0.45, 0.3, 0.08]} />
      <Magnifier x={mx} y={my} s={1.05} r={30} />
      {hi > 0 && (
        <text x={850} y={1400} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={90} fill={ACCENT} opacity={hi} style={{transformOrigin: '850px 1370px', transform: `scale(${0.6 + 0.4 * hi + 0.06 * Math.sin(g / 4)})`}}>
          ?
        </text>
      )}
      <rect x={-600} y={1600 + 0 * t} width={2280} height={600} fill={tone(0.02)} opacity={0} />
    </Stage>
  );
};

/** l6 — A sudden fortune: mansion and car pop up behind a man; gold flags shoot up around him. */
export const Flags: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = g - from;
  const pop = (at: number) => spring({frame: g - at, fps: 30, config: {damping: 12, stiffness: 120}});
  const house = pop(Wd('l6', 'fortune'));
  const car = pop(Wd('l6', 'nowhere') - 2);
  const red = Wd('l6', 'red');
  const flags = [
    [170, 1560, 0],
    [930, 1600, 4],
    [330, 1290, 8],
    [770, 1300, 11],
  ];
  const man = pop(Wd('l6', 'sudden') - 4);
  return (
    <Stage cam={[{f: 0, s: 1.28, y: -60}, {f: red - from, s: 1.04, y: 0}, {f: dur, s: 1.0, y: 0}]} origin="50% 70%">
      <rect x={-600} y={-600} width={2280} height={2100} fill="url(#sky)" />
      {Array.from({length: 14}).map((_, i) => {
        const bx = -200 + i * 110;
        const bh = 180 + ((i * 73) % 5) * 70;
        return <rect key={i} x={bx} y={1500 - bh} width={96} height={bh} fill={tone(0.07)} />;
      })}
      <rect x={-600} y={1500} width={2280} height={700} fill="url(#floor)" />
      <g transform={`translate(300,1500) scale(${house}) translate(-300,-1500)`}>
        <House x={300} y={1500} s={1.05} lit={0.6 + 0.4 * Math.sin(g / 9)} />
      </g>
      <g transform={`translate(${(1 - car) * 500},0)`} opacity={Math.min(1, car * 2)}>
        <Car x={780} y={1560} s={0.9} g={g * (1 - car)} />
      </g>
      <g transform={`translate(540,1640) scale(${man}) translate(-540,-1640)`}>
        <circle cx={540} cy={1340} r={360} fill="url(#glow)" opacity={0.6} />
        <Person x={540} y={1640} s={0.88} coat="suit" pose={{bob: breath(g), la: [30, 70], ra: [30, 70], head: -4}} rim={1} />
      </g>
      {flags.map(([x, y, d], i) => (
        <Flag key={i} x={x} y={y} p={prog(g, red - 6 + d, red + 6 + d, easeOut)} g={g + i * 7} s={0.9} />
      ))}
    </Stage>
  );
};

/** l7 — A man in a coat and hat drags a dark sheet over the money. */
export const Disguise: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = g - from;
  const p = prog(g, Wd('l7', 'try') - 2, Wd('l7', 'disguise') + 6, (x) => x * x);
  const settle = prog(g, Wd('l7', 'disguise') + 6, Wd('l7', 'disguise') + 16, easeOut);
  const yT = interpolate(p, [0, 1], [-420, 1080]) - 18 * Math.sin(settle * Math.PI);
  const yB = Math.min(1320, yT + 300);
  const wob = Math.sin(g / 3) * 30 * (1 - settle);
  const cloth = `M230,${yT + 30 + wob} Q380,${yT - 30} 520,${yT + 10 - wob} Q680,${yT - 40} 990,${yT + 20 + wob} L1010,${yB} Q860,${yB - 24} 740,${yB + 6} Q600,${yB - 20} 470,${yB + 4} Q340,${yB - 22} 210,${yB} Z`;
  const ra: [number, number] = [60 + 70 * p, 70 + 50 * p];
  return (
    <Stage cam={[{f: 0, s: 1.0, x: 0, y: 0}, {f: dur, s: 1.14, x: -40, y: -60}]} origin="56% 62%">
      <Room horizon={1300} />
      <Lamp x={620} y={620} g={g} swing={Math.sin(g / 38) * 3} spread={560} />
      <Table x={600} y={1380} w={960} />
      <CashStack x={600} y={1300} s={0.8} levels={[4, 3, 2, 1]} />
      <path d={cloth} fill={tone(0.13)} opacity={0.97} />
      <path d={`M230,${yT + 30 + wob} Q380,${yT - 30} 520,${yT + 10 - wob} Q680,${yT - 40} 990,${yT + 20 + wob}`} fill="none" stroke={ACCENT} strokeWidth={5} opacity={0.7} />
      {[360, 560, 760].map((x, i) => (
        <path key={x} d={`M${x},${yT + 10} Q${x + 30},${(yT + yB) / 2} ${x - 10},${yB - 10}`} fill="none" stroke={tone(0.06)} strokeWidth={10} opacity={0.6} />
      ))}
      <Person x={150} y={1700} s={1.12} coat="coat" hat pose={{bob: breath(g), ra, la: [10, 20], lean: 4}} rim={1} rimSide={1} />
    </Stage>
  );
};

/** l8 — "Money laundering": notes tumble in a washing-machine drum. */
export const Title: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = g - from;
  const L = Wd('l8', 'laundering');
  const speed = 2 + 6 * prog(g, Wd('l8', 'money') - 6, L + 6);
  const rot = (g - from) * 2 + Math.max(0, g - Wd('l8', 'money') + 6) * speed;
  const cx = 540;
  const cy = 1170;
  const R = 320;
  const dirty = 1 - 0.6 * prog(g, L, L + 30);
  return (
    <Stage cam={[{f: 0, s: 0.98, r: 1.5}, {f: dur, s: 1.12, r: -1}]} origin="50% 61%">
      <rect x={-600} y={-600} width={2280} height={3200} fill="url(#wall)" />
      <rect x={90} y={640} width={900} height={1160} rx={60} fill={tone(0.14)} />
      <rect x={90} y={640} width={900} height={170} rx={60} fill={tone(0.19)} />
      <rect x={90} y={760} width={900} height={50} fill={tone(0.19)} />
      <circle cx={210} cy={725} r={34} fill={tone(0.08)} />
      <circle cx={210} cy={725} r={34} fill="none" stroke={ACCENT} strokeWidth={4} />
      <line x1={210} y1={725} x2={210 + 26 * Math.cos(g / 12)} y2={725 + 26 * Math.sin(g / 12)} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <rect x={560} y={705} width={260} height={40} rx={8} fill={tone(0.06)} />
      <rect x={570} y={715} width={240 * prog(g, from, from + dur)} height={20} rx={5} fill={ACCENT} opacity={0.8} />
      <circle cx={880} cy={725} r={14} fill={ACCENT} opacity={0.5 + 0.5 * Math.sin(g / 3)} />
      <circle cx={cx} cy={cy} r={R + 60} fill={tone(0.22)} />
      <circle cx={cx} cy={cy} r={R + 60} fill="none" stroke={ACCENT} strokeWidth={6} opacity={0.8} />
      <circle cx={cx} cy={cy} r={R + 18} fill={tone(0.3)} />
      <clipPath id="drum">
        <circle cx={cx} cy={cy} r={R} />
      </clipPath>
      <g clipPath="url(#drum)">
        <rect x={cx - R} y={cy - R} width={R * 2} height={R * 2} fill={tone(0.05)} />
        <g transform={`rotate(${rot} ${cx} ${cy})`}>
          {Array.from({length: 9}).map((_, i) => {
            const a = (i / 9) * Math.PI * 2;
            const rr = 120 + (i % 3) * 70;
            return <Bill key={i} x={cx + Math.cos(a) * rr} y={cy + Math.sin(a) * rr} r={(a * 180) / Math.PI + 90 + i * 20} s={0.62} dirty={dirty} />;
          })}
        </g>
        <path
          d={`M${cx - R},${cy + 90 + Math.sin(g / 5) * 14} ${Array.from({length: 13})
            .map((_, i) => `L${cx - R + i * 55},${cy + 90 + Math.sin(g / 5 + i * 0.8) * 16}`)
            .join(' ')} L${cx + R},${cy + R} L${cx - R},${cy + R} Z`}
          fill={INK}
          opacity={0.12}
        />
        {Array.from({length: 16}).map((_, i) => {
          const bx = cx - R + ((i * 83) % 100) * (R * 2) / 100;
          const by = cy + R - ((g * (3 + (i % 4)) + i * 60) % (R * 2));
          return <circle key={i} cx={bx + Math.sin(g / 6 + i) * 10} cy={by} r={6 + (i % 3) * 5} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.4} />;
        })}
        <path d={`M${cx - R * 0.7},${cy - R * 0.5} Q${cx - R * 0.3},${cy - R * 0.95} ${cx + R * 0.3},${cy - R * 0.9}`} stroke={INK} strokeWidth={22} strokeLinecap="round" fill="none" opacity={0.08} />
      </g>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={tone(0.08)} strokeWidth={14} />
      <circle cx={cx} cy={cy} r={R + 200} fill="url(#glow)" opacity={0.25 * prog(g, L, L + 12)} />
    </Stage>
  );
};

export {acc, gold, noise1};
