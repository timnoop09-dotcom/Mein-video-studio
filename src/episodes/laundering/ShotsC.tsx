import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame} from 'remotion';
import {easeInOut, easeOut, noise1, prog} from '../../anim';
import {Building, CashStack, Doc, Lamp, Magnifier, NodeIcon, PhotoCard, Pin, Room, Table} from '../../art/Props';
import {Person, breath} from '../../art/Person';
import {CalloutLabel, FocusRing, MapPin} from '../../components/Infographics';
import {ShotProps, Stage, useG} from '../../components/Stage';
import {ACCENT, BG, FONT, INK, acc, tone} from '../../theme';
import {Grid, Layers} from './ShotsB';
import {Wd} from './timeline';

// ── Scene 4: DETECTION ────────────────────────────────────────

/** l19 — The trail re-ignites through every layer, all the way down to the origin. */
export const TrailBack: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const a = Wd('l19', 'never') - 6;
  const seg = (i: number) => prog(g, a + i * 4, a + 6 + i * 4, easeOut);
  const trail = (i: number) => 0.12 + 0.88 * seg(i);
  const origin = 0.25 + 0.75 * seg(5);
  const pinAt = Wd('l19', 'disappears');
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 120}, {f: a - from, s: 1.0, y: 120}, {f: dur, s: 1.08, y: -220}]} origin="50% 70%">
      <Grid g={g} amt={0.6} />
      <Layers g={g} cover={() => 1} trail={trail} origin={origin} glowAll={seg(4)} />
      <MapPin g={g} at={pinAt} x={540} y={1610} s={1.1} />
    </Stage>
  );
};

/** l20 — Over the shoulder of an analyst: live transaction bars, one cluster flagged as unusual. */
export const Monitor: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const un = Wd('l20', 'unusual');
  const hot = prog(g, un - 4, un + 8, easeOut);
  const box = prog(g, un + 2, un + 12, easeOut);
  const sx = 150;
  const sy = 640;
  const sw = 780;
  const sh = 640;
  const n = 18;
  const bw = (sw - 80) / n;
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.16, y: 40}]} origin="50% 50%">
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.04)} />
      <circle cx={540} cy={960} r={700} fill="url(#glowInk)" opacity={0.35} />
      {/* side screen */}
      <rect x={-260} y={760} width={360} height={440} rx={16} fill={tone(0.12)} />
      <rect x={950} y={780} width={360} height={420} rx={16} fill={tone(0.12)} />
      {Array.from({length: 6}).map((_, i) => (
        <rect key={i} x={980} y={820 + i * 60} width={200 + 80 * noise1(`r${i}`, g / 15)} height={20} rx={10} fill={i === 2 && hot > 0.5 ? ACCENT : tone(0.3)} />
      ))}
      {/* main screen */}
      <rect x={sx - 20} y={sy - 20} width={sw + 40} height={sh + 40} rx={24} fill={tone(0.18)} />
      <rect x={sx} y={sy} width={sw} height={sh} rx={12} fill="url(#screen)" />
      <text x={sx + 40} y={sy + 64} fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing="0.16em" fill={INK} opacity={0.85}>
        TRANSACTION MONITOR
      </text>
      <circle cx={sx + sw - 50} cy={sy + 54} r={10} fill={ACCENT} opacity={0.5 + 0.5 * Math.sin(g / 4)} />
      <line x1={sx + 40} y1={sy + sh - 60} x2={sx + sw - 40} y2={sy + sh - 60} stroke={tone(0.35)} strokeWidth={3} />
      {Array.from({length: n}).map((_, i) => {
        const base = 70 + 60 * (0.5 + 0.5 * noise1(`b${i}`, (g + i * 7) / 10));
        const isHot = i >= 11 && i <= 13;
        const h = base + (isHot ? 260 * hot : 0);
        return <rect key={i} x={sx + 40 + i * bw + 4} y={sy + sh - 60 - h} width={bw - 8} height={h} rx={4} fill={isHot && hot > 0.3 ? ACCENT : tone(0.42)} />;
      })}
      {box > 0 && (
        <g opacity={box}>
          <rect x={sx + 40 + 11 * bw - 10} y={sy + 150} width={bw * 3 + 20} height={sh - 200} rx={10} fill="none" stroke={ACCENT} strokeWidth={6} strokeDasharray="18 10" strokeDashoffset={-g * 2} />
          <rect x={sx + 40 + 11 * bw - 210} y={sy + 96} width={420} height={56} rx={8} fill={ACCENT} />
          <text x={sx + 40 + 12.5 * bw} y={sy + 136} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing="0.14em" fill={BG}>
            UNUSUAL PATTERN
          </text>
        </g>
      )}
      <rect x={sx} y={sy} width={sw} height={sh} rx={12} fill="url(#scan)" />
      <rect x={480} y={sy + sh + 20} width={120} height={120} fill={tone(0.14)} />
      <rect x={380} y={sy + sh + 130} width={320} height={24} rx={8} fill={tone(0.14)} />
      {/* analyst in the foreground */}
      <Person x={300} y={2240} s={1.7} coat="suit" pose={{bob: breath(g), head: 6, la: [14, 40], ra: [18, 50]}} rim={0.9} rimSide={1} body={tone(0.07)} />
    </Stage>
  );
};

/** l21 — An activity report leaves the bank and lands at the financial intelligence unit. */
export const Report: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const a = Wd('l21', 'activity');
  const b = Wd('l21', 'units');
  const t = prog(g, a, b, easeInOut);
  const x = 540 + Math.sin(t * Math.PI) * 300;
  const y = 1050 + t * 620;
  const r = Math.sin(t * Math.PI * 2) * 14;
  const stamp = spring({frame: g - b - 6, fps: 30, config: {damping: 9, stiffness: 220}});
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 220}, {f: a - from, s: 1.0, y: 200}, {f: b - from, s: 1.02, y: -230}, {f: dur, s: 1.1, y: -280}]} origin="50% 70%">
      <rect x={-600} y={-600} width={2280} height={3600} fill="url(#wall)" />
      <Building x={540} y={1130} s={0.62} label="BANK" glow={0.6} />
      <Person x={180} y={1170} s={0.55} coat="suit" pose={{bob: breath(g), ra: [80 - 30 * t, 95 - 40 * t]}} rim={0.9} />
      <path d={`M540,1060 Q840,${1360} 540,1680`} fill="none" stroke={ACCENT} strokeWidth={4} strokeDasharray="8 16" opacity={0.5 * prog(g, a, a + 8)} />
      <Building x={540} y={2000} s={0.66} label="FIU" glow={0.4 + 0.6 * prog(g, b - 4, b + 10)} dome />
      {g >= a - 4 && (
        <g>
          <Doc x={x} y={y} w={470} h={440} r={r} s={0.7} title="REPORT" rows={['SUSPICIOUS', 'ACTIVITY', 'ACCOUNTS']} hi={0} hiAmt={1} />
          {stamp > 0 && (
            <g transform={`translate(${x},${y}) rotate(-12) scale(${1.8 - 0.8 * stamp})`} opacity={Math.min(1, stamp)}>
              <rect x={-150} y={-46} width={300} height={92} rx={10} fill="none" stroke={ACCENT} strokeWidth={8} />
              <text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={48} letterSpacing="0.12em" fill={ACCENT}>
                RECEIVED
              </text>
            </g>
          )}
        </g>
      )}
    </Stage>
  );
};

/** l22 — Two investigators at a desk under a lamp; a gold line follows the money across the papers. */
export const Desk: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const fo = Wd('l22', 'follow');
  const tr = prog(g, fo - 4, fo + 18, easeInOut);
  const pts: [number, number][] = [
    [300, 1300],
    [520, 1240],
    [700, 1310],
    [860, 1250],
  ];
  const len = 700;
  return (
    <Stage cam={[{f: 0, s: 1.0, x: 0, y: 40}, {f: dur, s: 1.15, x: -20, y: -60}]} origin="50% 66%">
      <Room horizon={1150} />
      <Lamp x={540} y={640} g={g} swing={Math.sin(g / 45) * 2} spread={620} />
      <Person x={250} y={1660} s={1.0} coat="suit" pose={{bob: breath(g), lean: 10, ra: [62, 96], la: [20, 40], head: 10}} rim={0.9} />
      <Person x={850} y={1660} s={1.0} coat="coat" pose={{bob: breath(g, 2), lean: -8, ra: [40, 140], la: [20, 40], head: -8}} rim={0.9} rimSide={1} flip />
      <Table x={540} y={1400} w={1040} depth={220} />
      <Doc x={300} y={1300} w={260} h={190} r={-8} s={0.85} title="BANK" rows={[]} />
      <Doc x={540} y={1250} w={260} h={190} r={4} s={0.85} title="ACCOUNT" rows={[]} />
      <Doc x={720} y={1320} w={260} h={190} r={-3} s={0.85} title="COMPANY" rows={[]} />
      <PhotoCard x={880} y={1250} r={9} s={0.55} />
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={ACCENT} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - tr)} filter="url(#goldGlow)" />
      {pts.map((p, i) => (prog(g, fo - 4 + i * 6, fo + i * 6) > 0 ? <Pin key={i} x={p[0]} y={p[1]} s={1.1} /> : null))}
      <Magnifier x={760} y={1190} s={0.55} r={-30} />
    </Stage>
  );
};

/** Graph used by "account by account" and "unravel". */
const GN: {p: [number, number]; k: 'account' | 'company' | 'person'}[] = [
  {p: [280, 760], k: 'account'},
  {p: [280, 1120], k: 'account'},
  {p: [800, 900], k: 'company'},
  {p: [800, 1300], k: 'company'},
  {p: [300, 1500], k: 'account'},
  {p: [820, 1660], k: 'company'},
];
const GE = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [0, 2],
];

/** l23 — Nodes light up one by one on each spoken word: account, account, company, company. */
export const Graph: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const ons = [Wd('l23', 'account', 0), Wd('l23', 'account', 1), Wd('l23', 'company', 0), Wd('l23', 'company', 1), Wd('l23', 'company', 1) + 8, Wd('l23', 'company', 1) + 14];
  const on = (i: number) => prog(g, ons[i] - 3, ons[i] + 5, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.15, y: 120}, {f: dur, s: 0.98, y: -40}]} origin="50% 55%">
      <Grid g={g} amt={0.6} />
      {GE.map(([i, j], k) => {
        const p = Math.min(on(i), on(j));
        const [x1, y1] = GN[i].p;
        const [x2, y2] = GN[j].p;
        return (
          <g key={k}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={tone(0.22)} strokeWidth={4} strokeDasharray="10 12" />
            <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={ACCENT} strokeWidth={6} />
          </g>
        );
      })}
      {GN.map((n, i) => (
        <g key={i} transform={`translate(${n.p[0]},${n.p[1]}) scale(${1 + 0.12 * Math.sin(on(i) * Math.PI)}) translate(${-n.p[0]},${-n.p[1]})`}>
          <NodeIcon x={n.p[0]} y={n.p[1]} kind={n.k} s={0.85} on={on(i)} label={i < 4 ? (n.k === 'account' ? 'ACCOUNT' : 'COMPANY') : undefined} />
        </g>
      ))}
    </Stage>
  );
};

/** l24 — One thread is pulled; every node is dragged to the centre and the person behind it is identified. */
export const Unravel: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const th = Wd('l24', 'thread');
  const un = Wd('l24', 'unravel');
  const net = Wd('l24', 'network');
  const c: [number, number] = [540, 1180];
  const pull = (i: number) => prog(g, un - 4 + i * 3, un + 14 + i * 3, easeInOut);
  const pos = (i: number): [number, number] => {
    const p = pull(i);
    const [x, y] = GN[i].p;
    const ang = Math.atan2(y - c[1], x - c[0]);
    const tx = c[0] + Math.cos(ang) * 300;
    const ty = c[1] + Math.sin(ang) * 300;
    return [x + (tx - x) * p, y + (ty - y) * p];
  };
  const thread = prog(g, th - 6, th + 10, easeOut);
  const face = prog(g, un + 6, un + 20);
  return (
    <Stage cam={[{f: 0, s: 0.98, y: -40}, {f: un - from, s: 1.0, y: 0}, {f: dur, s: 1.12, y: 30}]} origin="50% 61%">
      <Grid g={g} amt={0.6} />
      {GE.map(([i, j], k) => {
        const [x1, y1] = pos(i);
        const [x2, y2] = pos(j);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ACCENT} strokeWidth={5} opacity={1 - pull(Math.max(i, j))} />;
      })}
      {GN.map((_, i) => {
        const [x, y] = pos(i);
        return <line key={`c${i}`} x1={x} y1={y} x2={c[0] + (x - c[0]) * (1 - pull(i) * 0.6)} y2={c[1] + (y - c[1]) * (1 - pull(i) * 0.6)} stroke={ACCENT} strokeWidth={6} opacity={pull(i)} />;
      })}
      {/* the loose thread being pulled from below */}
      <path d={`M${GN[5].p[0]},${GN[5].p[1]} Q${700 + 60 * Math.sin(g / 6)},${1780} ${640 - 120 * thread},${2000}`} fill="none" stroke={ACCENT} strokeWidth={6} opacity={thread * (1 - pull(5))} />
      {GN.map((n, i) => {
        const [x, y] = pos(i);
        return <NodeIcon key={i} x={x} y={y} kind={n.k} s={0.72} on={1} />;
      })}
      <g opacity={face}>
        <circle cx={c[0]} cy={c[1]} r={260} fill="url(#glow)" />
        <circle cx={c[0]} cy={c[1]} r={170} fill={tone(0.14)} />
        <circle cx={c[0]} cy={c[1]} r={170} fill="none" stroke={ACCENT} strokeWidth={6} />
        <clipPath id="faceClip">
          <circle cx={c[0]} cy={c[1]} r={166} />
        </clipPath>
        <g clipPath="url(#faceClip)">
          <Person x={c[0]} y={c[1] + 470} s={0.95} coat="coat" hat rim={1} />
        </g>
      </g>
      <FocusRing g={g} at={net - 4} x={c[0]} y={c[1]} w={400} h={400} label="IDENTIFIED" />
    </Stage>
  );
};

// ── Scene 5: ENDING ───────────────────────────────────────────

/** The investigation board: cards and gold strings. reveal(i) per card, strings 0..1, hi = origin highlight. */
const CARDS = [
  {id: 'subject', p: [270, 820] as [number, number]},
  {id: 'accounts', p: [540, 780] as [number, number]},
  {id: 'associate', p: [810, 830] as [number, number]},
  {id: 'company', p: [260, 1200] as [number, number]},
  {id: 'origin', p: [540, 1170] as [number, number]},
  {id: 'map', p: [820, 1210] as [number, number]},
];
const STRINGS = [
  [0, 1],
  [1, 2],
  [0, 3],
  [3, 4],
  [2, 5],
  [5, 4],
  [1, 4],
];
const Board: React.FC<{g: number; reveal: (i: number) => number; strings: number; hi: number}> = ({g, reveal, strings, hi}) => (
  <g>
    <rect x={70} y={600} width={940} height={820} rx={12} fill={tone(0.18)} />
    <rect x={70} y={600} width={940} height={820} rx={12} fill="none" stroke={tone(0.3)} strokeWidth={14} />
    <rect x={84} y={614} width={912} height={792} fill={tone(0.13)} />
    {STRINGS.map(([i, j], k) => {
      const p = prog(strings, k / STRINGS.length, (k + 1) / STRINGS.length);
      const [x1, y1] = CARDS[i].p;
      const [x2, y2] = CARDS[j].p;
      const toOrigin = j === 4;
      return (
        <line
          key={k}
          x1={x1}
          y1={y1 - 110}
          x2={x1 + (x2 - x1) * p}
          y2={y1 - 110 + (y2 - y1) * p}
          stroke={ACCENT}
          strokeWidth={toOrigin ? 5 + 3 * hi : 4}
          opacity={0.75 + 0.25 * hi * (toOrigin ? 1 : 0)}
          filter={toOrigin && hi > 0.5 ? 'url(#goldGlow)' : undefined}
        />
      );
    })}
    {CARDS.map((c, i) => {
      const r = reveal(i);
      if (r <= 0) return null;
      const [x, y] = c.p;
      const s = 0.7 + 0.3 * r;
      const rot = [-4, 3, 5, -3, 0, 4][i];
      return (
        <g key={c.id} opacity={Math.min(1, r * 1.5)} transform={`translate(0,${(1 - r) * 40})`}>
          {c.id === 'subject' && <PhotoCard x={x} y={y} r={rot} s={s} label="SUBJECT" hat />}
          {c.id === 'associate' && <PhotoCard x={x} y={y} r={rot} s={s} label="ASSOCIATE" />}
          {c.id === 'accounts' && (
            <g>
              <Doc x={x} y={y} w={230} h={270} r={rot} s={s} title="ACCOUNTS" rows={['', '', '']} />
              <Pin x={x} y={y - 120} />
            </g>
          )}
          {c.id === 'company' && (
            <g>
              <Doc x={x} y={y} w={230} h={270} r={rot} s={s} title="COMPANY" rows={['', '', '']} />
              <Pin x={x} y={y - 120} />
            </g>
          )}
          {c.id === 'map' && (
            <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
              <rect x={-110} y={-120} width={220} height={250} fill={tone(0.7)} />
              {[-60, 0, 60].map((ly) => (
                <path key={ly} d={`M-100,${ly} Q-30,${ly - 30} 20,${ly + 10} T100,${ly - 10}`} fill="none" stroke={tone(0.5)} strokeWidth={4} />
              ))}
              <path d="M-40,-120 L-20,130 M50,-120 L30,130" stroke={tone(0.55)} strokeWidth={4} />
              <Pin x={0} y={-112} />
            </g>
          )}
          {c.id === 'origin' && (
            <g transform={`translate(${x},${y}) scale(${s * (1 + 0.06 * hi * Math.sin(g / 4))})`}>
              <circle r={200} fill="url(#glow)" opacity={0.3 + 0.7 * hi} />
              <rect x={-120} y={-120} width={240} height={250} fill={tone(0.85)} />
              <text y={50} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={150} fill={ACCENT}>
                ?
              </text>
              <text y={108} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} letterSpacing="0.16em" fill={tone(0.15)}>
                ORIGIN
              </text>
              <Pin x={0} y={-112} />
            </g>
          )}
        </g>
      );
    })}
  </g>
);

/** l25 — The cash on the table dissolves; its pieces become cards on the investigation board. */
export const BoardShot: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const d = Wd('l25', 'dirty');
  const cl = Wd('l25', 'clean');
  const fade = (i: number) => 1 - prog(g, d - 14 + i * 2.2, d - 4 + i * 2.2);
  // bottom row first; the top row only once the camera has tilted up clear of the caption
  const order = [3, 4, 5, 0, 1, 2];
  const reveal = (i: number) => {
    const k = order.indexOf(i);
    const at = k < 3 ? d - 4 + k * 4 : cl - 10 + (k - 3) * 4;
    return prog(g, at, at + 12, easeOut);
  };
  const strings = prog(g, cl - 4, cl + 22);
  return (
    <Stage cam={[{f: 0, s: 1.18, y: -330}, {f: d - from - 14, s: 1.15, y: -300}, {f: cl - from - 6, s: 1.0, y: 40}, {f: dur, s: 0.98, y: 40}]} origin="50% 62%">
      <Room horizon={1480} />
      <Board g={g} reveal={reveal} strings={strings} hi={0} />
      <Lamp x={540} y={530} g={g} swing={Math.sin(g / 45) * 2} spread={680} cone={1400} />
      <Table x={540} y={1620} w={1000} depth={150} />
      <CashStack x={520} y={1560} s={0.78} levels={[4, 3, 2, 1]} drop={fade} dirty={0.5} />
      {Array.from({length: 10}).map((_, i) => {
        const t = prog(g, d - 10 + i * 2.2, d + 8 + i * 2.2, easeInOut);
        if (t <= 0 || t >= 1) return null;
        const [tx, ty] = CARDS[i % 6].p;
        const x0 = 360 + (i % 4) * 110;
        const y0 = 1480 - Math.floor(i / 4) * 50;
        return <rect key={i} x={x0 + (tx - x0) * t - 40} y={y0 + (ty - y0) * t - 24} width={80} height={48} rx={4} fill={tone(0.75)} opacity={Math.sin(t * Math.PI)} transform={`rotate(${t * 180} ${x0 + (tx - x0) * t} ${y0 + (ty - y0) * t})`} />;
      })}
    </Stage>
  );
};

/** l26 — An investigator studies the board; every string lights up toward the hidden origin. */
export const Hide: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const h = Wd('l26', 'hide');
  const hi = prog(g, h - 4, h + 10);
  return (
    <Stage cam={[{f: 0, s: 1.25, y: 20}, {f: dur, s: 1.0, y: 0}]} origin="50% 55%">
      <Room horizon={1480} />
      <ellipse cx={540} cy={1000} rx={620} ry={520} fill="url(#glow)" opacity={0.35} />
      <Board g={g} reveal={() => 1} strings={1} hi={hi} />
      <FocusRing g={g} at={h + 2} x={540} y={1175} w={300} h={300} />
      <Person x={540} y={2280} s={1.75} coat="coat" pose={{bob: breath(g), head: -3}} rim={0.9} body={tone(0.06)} />
    </Stage>
  );
};

/** End: the board, wide and slowly receding. */
export const End: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  return (
    <Stage cam={[{f: 0, s: 1.0}, {f: dur, s: 0.9}]} origin="50% 55%">
      <Room horizon={1480} />
      <ellipse cx={540} cy={1000} rx={620} ry={520} fill="url(#glow)" opacity={0.35} />
      <Board g={g} reveal={() => 1} strings={1} hi={1} />
      <Person x={540} y={2280} s={1.75} coat="coat" pose={{bob: breath(g)}} rim={0.9} body={tone(0.06)} />
    </Stage>
  );
};

/** Closing title card. */
export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const bgIn = interpolate(f, [0, 14], [0, 0.82], {extrapolateRight: 'clamp'});
  const t1 = prog(f, 6, 22, easeOut);
  const line = prog(f, 16, 34, easeOut);
  const t2 = prog(f, 26, 42, easeOut);
  return (
    <AbsoluteFill style={{background: `rgba(8,8,10,${bgIn})`, alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{textAlign: 'center', marginTop: -60, padding: '0 80px'}}>
        <div style={{fontSize: 34, fontWeight: 700, letterSpacing: '0.3em', color: ACCENT, opacity: t1, marginBottom: 28}}>EXPLAINED</div>
        <div
          style={{
            fontSize: 104,
            fontWeight: 800,
            lineHeight: 1.04,
            letterSpacing: '-0.03em',
            color: INK,
            opacity: t1,
            transform: `translateY(${(1 - t1) * 30}px)`,
            filter: `blur(${(1 - t1) * 8}px)`,
            textShadow: '0 8px 30px rgba(0,0,0,0.9)',
          }}
        >
          HOW DOES MONEY <span style={{color: ACCENT}}>LAUNDERING</span> WORK?
        </div>
        <div style={{height: 6, width: 520 * line, background: ACCENT, margin: '44px auto 40px', borderRadius: 3, boxShadow: `0 0 24px ${acc(0.7)}`}} />
        <div style={{fontSize: 56, fontWeight: 800, letterSpacing: '0.08em', color: INK, opacity: t2, transform: `translateY(${(1 - t2) * 20}px)`}}>
          FOLLOW THE <span style={{color: ACCENT}}>MONEY.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export {CalloutLabel, CashStack, Magnifier, noise1};
