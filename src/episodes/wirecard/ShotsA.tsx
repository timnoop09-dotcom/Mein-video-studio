import React from 'react';
import {spring} from 'remotion';
import {easeInOut, easeOut, noise1, prog} from '../../anim';
import {CashBrick, Doc, Lamp, Room, Table} from '../../art/Props';
import {Person, breath} from '../../art/Person';
import {ChartFrame, LineChart, MiniPerson, Skyline} from '../../art/Ponzi';
import {Beam, Board, CITY, City, DotMap, GlassTower, Newspaper, PayCard, Route, Stamp, Terminal, arcAt} from '../../art/Wirecard';
import {AnimatedCounter, CalloutLabel, MapPin} from '../../components/Infographics';
import {Building} from '../../art/Props';
import {Over, ShotProps, Stage, useG} from '../../components/Stage';
import {ACCENT, BG, FONT, INK, tone} from '../../theme';
import {Wd} from './timeline';

/** Pop-in label chip (time stamps, places). */
export const Chip: React.FC<{g: number; at: number; x: number; y: number; text: string; size?: number; solid?: boolean}> = ({g, at, x, y, text, size = 34, solid}) => {
  if (g < at) return null;
  const k = spring({frame: g - at, fps: 30, config: {damping: 13, stiffness: 170}});
  const w = text.length * size * 0.7 + 56;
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

/** Rising gold sparks (vanishing money). */
const Sparks: React.FC<{g: number; x: number; y: number; at: number; n?: number; spread?: number}> = ({g, x, y, at, n = 10, spread = 160}) => {
  if (g < at) return null;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const t = Math.min(1, (g - at) / (26 + (i % 5) * 4));
        const dx = noise1(`sp${i}`, 1) * spread;
        return <circle key={i} cx={x + dx * t} cy={y - t * (180 + (i % 4) * 50)} r={4 + (i % 3) * 2} fill={ACCENT} opacity={(1 - t) * 0.9} />;
      })}
    </g>
  );
};

// cash wall layout (hook + never)
const COLS = [150, 345, 540, 735];
const ROWS = [760, 860, 960, 1060, 1160, 1260];
const Shelves: React.FC = () => (
  <g>
    <rect x={90} y={660} width={900} height={640} fill={tone(0.05)} />
    {ROWS.map((y) => (
      <g key={y}>
        <rect x={90} y={y} width={900} height={14} fill={tone(0.16)} />
        <rect x={90} y={y} width={900} height={3} fill={ACCENT} opacity={0.35} />
      </g>
    ))}
    <rect x={80} y={650} width={14} height={680} fill={tone(0.14)} />
    <rect x={986} y={650} width={14} height={680} fill={tone(0.14)} />
  </g>
);

// ── COLD OPEN ─────────────────────────────────────────────────

/** l1 — A wall of cash, a counter rolls to €1.9 billion; on "vanished" the bricks evaporate top-down. */
export const Hook: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const v = Wd('l1', 'vanished');
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.1, y: -20}]} origin="50% 60%">
      <Room horizon={1340} />
      <ellipse cx={540} cy={980} rx={620} ry={420} fill="url(#glow)" opacity={0.55} />
      <Shelves />
      {ROWS.map((y, r) =>
        COLS.map((x, c) => {
          const at = v - 3 + r * 2.2 + c * 0.8 + noise1(`b${r}${c}`, 1) * 2;
          const p = prog(g, at, at + 9, easeOut);
          if (p >= 1) return null;
          return (
            <g key={`${r}-${c}`} transform={`translate(0,${-36 * p})`} opacity={1 - p}>
              <CashBrick x={x} y={y - 2} w={170} h={46} lit={1} />
            </g>
          );
        }),
      )}
      {ROWS.map((y, r) => (
        <Sparks key={r} g={g} at={v - 1 + r * 2.2} x={540} y={y - 40} n={8} spread={380} />
      ))}
      <Person x={540} y={1800} s={0.82} coat="coat" pose={{bob: breath(g), head: -4 + 6 * prog(g, v, v + 14), la: [10, 6], ra: [10, 6]}} rim={1} />
      <AnimatedCounter g={g} a={from + 6} b={Wd('l1', 'euros') + 4} to={1900000000} prefix="€" x={540} y={600} w={760} s={0.86} strike={prog(g, v + 8, v + 22, easeInOut)} />
    </Stage>
  );
};

/** l2 — The empty shelves: ghost outlines of the money flicker, then switch off on "never existed"; €0. */
export const Never: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const nv = Wd('l2', 'never');
  return (
    <Stage cam={[{f: 0, s: 1.1, y: -20}, {f: dur, s: 1.26, y: -10}]} origin="50% 60%">
      <Room horizon={1340} />
      <ellipse cx={540} cy={980} rx={620} ry={420} fill="url(#glow)" opacity={0.3} />
      <Shelves />
      {ROWS.map((y, r) =>
        COLS.map((x, c) => {
          const on = prog(g, from + 2 + r * 2, from + 8 + r * 2);
          const off = nv - 2 + (r * 4 + c) * 0.8;
          const glitch = g > off ? 0 : noise1(`gl${r}${c}`, g / 2) > -0.6 ? 1 : 0.25;
          if (on * glitch <= 0) return null;
          return <rect key={`${r}-${c}`} x={x} y={y - 48} width={170} height={46} rx={4} fill="none" stroke={ACCENT} strokeWidth={3} strokeDasharray="10 8" opacity={0.75 * on * glitch} />;
        }),
      )}
      <Person x={540} y={1800} s={0.82} coat="coat" pose={{bob: breath(g), head: 2, lean: -2, la: [10, 6], ra: [10, 6]}} rim={1} />
      <AnimatedCounter g={g} a={Wd('l2', 'existed')} b={Wd('l2', 'existed') + 2} to={0} prefix="€" x={540} y={1000} w={360} s={1} />
    </Stage>
  );
};

// ── THE RISE ──────────────────────────────────────────────────

/** l3 — Glass tower near Munich at night; tilt up; payment cards and a terminal light up around it. */
export const HQ: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const pay = Wd('l3', 'payment');
  const mun = Wd('l3', 'Munich');
  const card = (i: number, x: number, y: number, r: number) => {
    const k = spring({frame: g - pay - i * 4, fps: 30, config: {damping: 12, stiffness: 120}});
    if (g < pay + i * 4) return null;
    return <PayCard x={x} y={y + (1 - k) * 120 + Math.sin(g / 14 + i) * 8} r={r + Math.sin(g / 20 + i) * 3} s={0.62 * k} />;
  };
  return (
    <Stage cam={[{f: 0, s: 1.18, y: -170}, {f: dur * 0.75, s: 1.0, y: 0}, {f: dur, s: 0.99, y: 4}]} origin="50% 60%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.6} />
      <g filter="url(#blur4)" opacity={0.7}>
        <Skyline g={g} base={1700} seed="hq" n={12} x0={-200} dx={125} lit={0.6} />
      </g>
      <rect x={-300} y={1700} width={1680} height={500} fill={tone(0.04)} />
      <GlassTower x={540} y={1760} g={g} w={360} h={1110} label="WIRECARD" />
      {card(0, 180, 960, -12)}
      {card(1, 900, 1220, 10)}
      {card(2, 190, 1420, 8)}
      <Terminal x={880} y={1690} s={0.7} ok={prog(g, Wd('l3', 'giant'), Wd('l3', 'giant') + 8)} />
      <MapPin g={g} at={mun - 4} x={250} y={1200} s={0.7} />
      <Chip g={g} at={mun} x={250} y={1260} text="NEAR MUNICH" size={28} />
    </Stage>
  );
};

/** l4 — The DAX board: Commerzbank slides out, WIRECARD slides in, gold. */
export const Dax: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const d = Wd('l4', 'Dax');
  const pIn = prog(g, d - 4, d + 10, easeOut);
  const pOut = prog(g, d - 10, d, easeInOut);
  const rows: [string, string][] = [
    ['ADIDAS', ''],
    ['ALLIANZ', ''],
    ['BASF', ''],
    ['BAYER', ''],
    ['WIRECARD', 'NEW'],
    ['BMW', ''],
  ];
  return (
    <Stage cam={[{f: 0, s: 1.04, y: 10}, {f: dur, s: 1.16, y: 30}]} origin="50% 52%">
      <Room horizon={1500} />
      <ellipse cx={540} cy={900} rx={600} ry={460} fill="url(#glowInk)" opacity={0.5} />
      <Board x={540} y={720} w={720} rows={rows} hi={4} p={pIn} g={g} title="DAX · FRANKFURT" />
      {pOut < 1 && (
        <g transform={`translate(${540 - pOut * 900},${4 * 96 + 720})`} opacity={1 - pOut}>
          <text x={-350} y={54} fontFamily={FONT} fontWeight={800} fontSize={44} letterSpacing="0.06em" fill={tone(0.55)}>
            COMMERZBANK
          </text>
        </g>
      )}
      <Chip g={g} at={Wd('l4', 'eighteen') - 2} x={540} y={1430} text="SEPTEMBER 2018" size={34} solid />
      {Array.from({length: 9}).map((_, i) => {
        const cheer = g > d + 4 + (i % 3) * 2;
        return <MiniPerson key={i} x={120 + i * 105} y={1720 + (i % 2) * 40} s={1.5} pose={cheer ? 'cheer' : 'stand'} rim={0.8} />;
      })}
    </Stage>
  );
};

/** l5 — Wirecard's tower grows past the old bank: worth more than Deutsche Bank. */
export const Peak: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const grow = prog(g, Wd('l5', 'worth') - 6, Wd('l5', 'Doycha') + 4, easeInOut);
  const h = 480 + 560 * grow;
  const bank = Wd('l5', 'Doycha');
  return (
    <Stage cam={[{f: 0, s: 1.14, y: -40}, {f: dur, s: 1.0, y: 0}]} origin="50% 70%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.45} />
      <rect x={-300} y={1720} width={1680} height={500} fill={tone(0.05)} />
      <Building x={300} y={1720} s={0.72} label="DEUTSCHE BANK" glow={0.3} />
      <GlassTower x={790} y={1720} g={g} w={300} h={h} label="WIRECARD" />
      <line x1={60} y1={1720 - 560 * 0.72} x2={1020} y2={1720 - 560 * 0.72} stroke={ACCENT} strokeWidth={3} strokeDasharray="12 12" opacity={prog(g, bank - 6, bank + 6) * 0.8} />
      <AnimatedCounter g={g} a={Wd('l5', 'peak')} b={Wd('l5', 'worth') + 20} to={24} prefix="€" suffix=" BN" x={790} y={1720 - h - 120} w={360} s={0.8} />
      {Array.from({length: 8}).map((_, i) => (
        <MiniPerson key={i} x={110 + i * 120} y={1800 + (i % 2) * 30} s={1.3} pose="stand" r={-4} rim={0.7} />
      ))}
    </Stage>
  );
};

// ── THE MONEY ─────────────────────────────────────────────────

const PARTNERS: [number, number][] = [CITY.dubai, CITY.singapore, CITY.manila];

/** l6 — Dot map: dashed "profit" routes from partners in Dubai, Singapore and Manila to Munich. */
export const Asia: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const ats = [Wd('l6', 'profit'), Wd('l6', 'supposedly') + 6, Wd('l6', 'partners')];
  const sup = Wd('l6', 'supposedly');
  const names = ['DUBAI', 'SINGAPORE', 'MANILA'];
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 20}, {f: dur, s: 1.07, y: 30}]} origin="50% 48%">
      <DotMap g={g} reveal={prog(g, from - 4, from + 16)} />
      <City x={CITY.munich[0]} y={CITY.munich[1]} label="MUNICH" on={prog(g, from + 4, from + 12)} g={g} side={1} dy={-40} size={28} />
      {PARTNERS.map((pt, i) => {
        const p = prog(g, ats[i], ats[i] + 18, easeInOut);
        return (
          <g key={i}>
            <Route a={pt} b={CITY.munich} p={p} lift={180 + i * 70} dashed g={g} />
            {p > 0 &&
              [0, 1, 2].map((k) => {
                const t = ((g - ats[i]) / 40 + k / 3) % 1;
                const [cx, cy] = arcAt(pt, CITY.munich, t, 180 + i * 70);
                return <circle key={k} cx={cx} cy={cy} r={9} fill={ACCENT} opacity={Math.sin(t * Math.PI) * p} />;
              })}
            <City x={pt[0]} y={pt[1]} label={names[i]} on={prog(g, ats[i] - 4, ats[i] + 4)} g={g} side={i === 2 ? -1 : 1} dy={i === 1 ? 56 : 0} size={26} />
            {g > sup + i * 4 && (
              <text x={pt[0]} y={pt[1] - 34} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={54} fill={ACCENT} opacity={prog(g, sup + i * 4, sup + i * 4 + 8) * (0.7 + 0.3 * Math.sin(g / 5 + i))}>
                ?
              </text>
            )}
          </g>
        );
      })}
      <CalloutLabel g={g} at={Wd('l6', 'Asia') - 4} text="THIRD-PARTY PARTNERS" sub="PROFITS UNVERIFIED" x={560} y={1500} tx={CITY.singapore[0]} ty={CITY.singapore[1] + 20} w={600} />
    </Stage>
  );
};

/** l7 — Push into Manila; a trust-account statement slides up showing €1.9 billion. */
export const Trust: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const ph = Wd('l7', 'Philippines');
  const [mx, my] = CITY.manila;
  const doc = prog(g, Wd('l7', 'cash') - 2, Wd('l7', 'cash') + 14, easeOut);
  return (
    <Stage
      cam={[
        {f: 0, s: 1.16, x: 0, y: 40},
        {f: 36, s: 2.3, x: 540 - mx, y: 860 - my},
        {f: dur, s: 2.45, x: 540 - mx, y: 860 - my},
      ]}
      origin={`${(mx / 1080) * 100}% ${(my / 1920) * 100}%`}
      over={
        <Over>
          <g transform={`translate(0,${(1 - doc) * 700})`} opacity={doc}>
            <Doc x={540} y={1420} w={680} h={520} title="TRUST ACCOUNT · STATEMENT" rows={['BANK: MANILA', 'HOLDER: WIRECARD', 'BALANCE: €1.9 BN']} hi={2} hiAmt={prog(g, ph, ph + 10)} fill={[0, 0, 0]} />
          </g>
        </Over>
      }
    >
      <DotMap g={g} />
      <Route a={CITY.manila} b={CITY.munich} p={1} lift={320} dashed g={g} w={3} />
      <MapPin g={g} at={from + 20} x={mx} y={my} s={0.4} />
      <City x={mx} y={my} label="PHILIPPINES" on={prog(g, ph - 6, ph + 4)} g={g} side={-1} dy={-40} size={14} />
    </Stage>
  );
};

// ── THE WARNINGS ──────────────────────────────────────────────

/** l8 — A newspaper slaps onto the desk under the lamp; question marks rise from it. */
export const FT: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const k = spring({frame: g - from - 2, fps: 30, config: {damping: 14, stiffness: 120}});
  const q = Wd('l8', 'asking');
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.14, y: 20}]} origin="50% 58%">
      <Room horizon={1300} />
      <Lamp x={540} y={560} g={g} spread={560} />
      <Table x={540} y={1560} w={980} depth={260} />
      <g transform={`translate(0,${(1 - k) * -900}) rotate(${(1 - k) * 30} 540 1100)`}>
        <Newspaper x={540} y={1080} s={0.86} r={-3} head="WIRECARD:" head2="WHAT'S REAL?" />
      </g>
      {[0, 1, 2, 3, 4].map((i) => {
        const at = q + i * 5;
        if (g < at) return null;
        const t = Math.min(1, (g - at) / 40);
        const x = 300 + i * 120 + Math.sin(g / 9 + i) * 14;
        return (
          <text key={i} x={x} y={980 - t * 300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={70 + (i % 2) * 24} fill={ACCENT} opacity={Math.sin(t * Math.PI)}>
            ?
          </text>
        );
      })}
      <Person x={130} y={1900} s={0.72} coat="jacket" pose={{bob: breath(g), ra: [150, 160], la: [12, 14], head: 8}} rim={1} flip />
      <Person x={950} y={1900} s={0.72} coat="suit" pose={{bob: breath(g, 2), la: [40, 70], ra: [10, 8], head: -6}} rim={1} rimSide={1} />
    </Stage>
  );
};

/** l9 — A searchlight swings away from the glowing tower onto the journalists. */
export const Journos: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const sw = prog(g, Wd('l9', 'investigated') - 4, Wd('l9', 'investigated') + 16, easeInOut);
  const tx = 860 + (430 - 860) * sw;
  const ty = 1430 + (1730 - 1430) * sw;
  const j = Wd('l9', 'journalists');
  const react = prog(g, j - 2, j + 8, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.08, x: -60}, {f: dur * 0.6, s: 1.12, x: 30}, {f: dur, s: 1.16, x: 40}]} origin="50% 60%">
      <Room horizon={1560} />
      <GlassTower x={860} y={1560} s={0.5} g={g} w={380} h={1100} label="WIRECARD" glow={1 - 0.6 * sw} />
      <Beam x0={160} y0={650} x1={tx} y1={ty} r={170} />
      {/* searchlight */}
      <g transform={`translate(160,650) rotate(${(Math.atan2(ty - 650, tx - 160) * 180) / Math.PI})`}>
        <rect x={-50} y={-40} width={110} height={80} rx={12} fill={tone(0.2)} />
        <rect x={52} y={-46} width={16} height={92} rx={6} fill={ACCENT} />
      </g>
      <Chip g={g} at={Wd('l9', 'German') - 2} x={360} y={650} text="GERMAN AUTHORITIES" size={28} />
      <Person x={370} y={1800} s={0.62} coat="jacket" pose={{bob: breath(g), lean: -6 * react, la: [20 + 60 * react, 40 + 90 * react], ra: [12, 10], head: -8 * react}} rim={1} />
      <Person x={560} y={1800} s={0.62} coat="suit" pose={{bob: breath(g, 1), lean: -4 * react, ra: [20 + 70 * react, 60 + 80 * react], la: [10, 8], head: 6}} rim={1} rimSide={1} />
      <CalloutLabel g={g} at={j} text="UNDER INVESTIGATION" x={430} y={1150} tx={460} ty={1390} w={560} />
    </Stage>
  );
};

/** l10 — Betting against the share (a short arrow) gets stamped BANNED. */
export const Ban: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const b = Wd('l10', 'banned');
  const vals = Array.from({length: 18}).map((_, i) => 0.25 + i * 0.035 + Math.sin(i * 1.3) * 0.04);
  const arrow = prog(g, from + 6, from + 22, easeOut);
  const dead = prog(g, b + 2, b + 12);
  return (
    <Stage cam={[{f: 0, s: 1.02, y: 0}, {f: dur, s: 1.12, y: 10}]} origin="50% 55%" shake={(f) => (f + from > b && f + from < b + 10 ? 10 : 0)}>
      <Room horizon={1600} />
      <ChartFrame x={170} y={760} w={740} h={520} title="WIRECARD SHARE PRICE" />
      <LineChart x={170} y={760} w={740} h={520} vals={vals} p={prog(g, from, from + 30, easeOut)} />
      <g opacity={arrow * (1 - 0.65 * dead)}>
        <path d={`M760,${830} L760,${830 + 360 * arrow}`} stroke={dead > 0 ? tone(0.4) : INK} strokeWidth={14} strokeDasharray="22 14" />
        <path d={`M720,${1170 + 20 * arrow} L760,${1230 + 20 * arrow} L800,${1170 + 20 * arrow} Z`} fill={dead > 0 ? tone(0.4) : INK} />
        <text x={620} y={1010} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.12em" fill={INK}>
          SHORT BETS
        </text>
      </g>
      <Stamp g={g} at={b} x={560} y={1030} text="BANNED" r={-9} s={0.9} />
      <Chip g={g} at={from + 14} x={540} y={1410} text="FEBRUARY 2019" size={30} solid />
      <Person x={540} y={1950} s={0.7} coat="suit" pose={{bob: breath(g), la: [150 * dead, 170 * dead], ra: [150 * dead, 170 * dead], head: -4}} rim={1} />
    </Stage>
  );
};

