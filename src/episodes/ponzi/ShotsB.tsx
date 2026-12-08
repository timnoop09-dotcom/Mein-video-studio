import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame} from 'remotion';
import {easeInOut, easeOut, noise1, prog} from '../../anim';
import {Bill, Building, Doc, Lamp, Magnifier, Room} from '../../art/Props';
import {Person, breath} from '../../art/Person';
import {Bars, ChartFrame, Coin, LineChart, MiniPerson, Skyline, VaultDoor} from '../../art/Ponzi';
import {AnimatedCounter, CalloutLabel, FocusRing, MapPin} from '../../components/Infographics';
import {ShotProps, Stage, useG} from '../../components/Stage';
import {ACCENT, BG, FONT, INK, acc, gold, tone} from '../../theme';
import {Wd} from './timeline';

// ── The people pyramid: level n holds 3^n people ──────────────

const TOP = 760;
const ROW = 190;
type P = {x: number; y: number; s: number; lv: number; k: number};
const level = (lv: number) => {
  const n = 3 ** lv;
  const w = lv === 0 ? 0 : 300 * lv;
  const sp = lv === 0 ? 0 : w / (n - 1);
  return {n, w, sp, y: TOP + lv * ROW, s: lv === 0 ? 1.5 : Math.min(1.3, sp / 78)};
};
const people = (maxLv: number): P[] => {
  const out: P[] = [];
  for (let lv = 0; lv <= maxLv; lv++) {
    const L = level(lv);
    if (lv > 4) continue; // drawn as a texture band
    for (let k = 0; k < L.n; k++) out.push({x: 540 - L.w / 2 + k * L.sp, y: L.y, s: L.s, lv, k});
  }
  return out;
};

/** Dense band for levels too crowded to draw person by person. */
const Band: React.FC<{lv: number; on: number; g: number}> = ({lv, on, g}) => {
  const L = level(lv);
  return (
    <g opacity={on}>
      {Array.from({length: Math.min(260, L.n)}).map((_, i) => {
        const x = 540 - L.w / 2 + (i / (Math.min(260, L.n) - 1)) * L.w;
        const h = 18 + 6 * noise1(`h${lv}${i}`, 1);
        return (
          <g key={i}>
            <rect x={x - 2.4} y={L.y - h} width={4.8} height={h} rx={2} fill={tone(0.18)} />
            <circle cx={x} cy={L.y - h - 4} r={3} fill={i % 7 === 0 ? ACCENT : tone(0.25)} opacity={0.6 + 0.4 * Math.sin(g / 5 + i)} />
          </g>
        );
      })}
    </g>
  );
};

/** Coins rising level to level (money always flows up). */
const RisingCoins: React.FC<{g: number; maxLv: number; amt?: number}> = ({g, maxLv, amt = 1}) => (
  <g opacity={amt}>
    {Array.from({length: 22}).map((_, i) => {
      const lv = 1 + (i % maxLv);
      const L = level(lv);
      const x0 = 540 + (((i * 73) % 100) / 100 - 0.5) * L.w * 0.9;
      const t = ((g + i * 9) % 40) / 40;
      const x = x0 + (540 - x0) * t * (1 / lv);
      const y = L.y - 60 - t * ROW;
      return <Coin key={i} x={x} y={y} s={0.45} opacity={Math.sin(t * Math.PI)} />;
    })}
  </g>
);

const PyramidPeople: React.FC<{g: number; maxLv: number; on: (p: P) => number; fall?: (p: P) => number; dim?: (p: P) => number}> = ({g, maxLv, on, fall, dim}) => (
  <g>
    {people(maxLv).map((p, i) => {
      const o = on(p);
      if (o <= 0) return null;
      const fl = fall ? fall(p) : 0;
      const dir = noise1(`d${i}`, 1);
      const x = p.x + dir * 160 * fl;
      const y = p.y + (1 - o) * 30 + 900 * fl * fl;
      return <MiniPerson key={i} x={x} y={y} s={p.s} r={dir * 120 * fl} hat={p.lv === 0} opacity={o * (dim ? dim(p) : 1)} rim={p.lv < 4 ? 1 : 0.6} pose={p.lv === 0 ? 'cheer' : 'stand'} />;
    })}
  </g>
);

const LevelTag: React.FC<{lv: number; on: number}> = ({lv, on}) => {
  const L = level(lv);
  return (
    <g opacity={on}>
      <text x={540 + Math.max(L.w / 2, 60) + 50} y={L.y - 20} fontFamily={FONT} fontWeight={800} fontSize={40} fill={ACCENT} style={{fontVariantNumeric: 'tabular-nums'}}>
        {L.n.toLocaleString('en-US')}
      </text>
    </g>
  );
};

/** l13 — More and more new money: the pyramid grows level by level, coins rising to the top. */
export const Pyramid: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const keys = [from, Wd('l13', 'everyone') - 4, Wd('l13', 'scheme') - 4, Wd('l13', 'more', 0) - 4, Wd('l13', 'more', 1) - 4];
  const on = (p: P) => prog(g, keys[p.lv] + (p.k % 27) * 0.3, keys[p.lv] + 8 + (p.k % 27) * 0.3, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.35, y: 380}, {f: keys[2] - from, s: 1.15, y: 200}, {f: dur, s: 0.9, y: -60}]} origin="50% 50%">
      <rect x={-800} y={-800} width={2680} height={3600} fill={tone(0.035)} />
      <circle cx={540} cy={TOP - 60} r={260} fill="url(#glow)" />
      <RisingCoins g={g} maxLv={3} amt={prog(g, keys[2], keys[2] + 10)} />
      <PyramidPeople g={g} maxLv={4} on={on} />
      {[0, 1, 2, 3, 4].map((lv) => (
        <LevelTag key={lv} lv={lv} on={prog(g, keys[lv] + 6, keys[lv] + 12)} />
      ))}
    </Stage>
  );
};

/** l14 — Every level must be bigger: zoom out, the levels explode; level 22 needs more people than exist. */
export const Levels: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const big = Wd('l14', 'bigger');
  const lvl = Math.round(interpolate(g, [Wd('l14', 'level') - 4, Wd('l14', 'before')], [5, 22], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut}));
  const num = 3 ** (lvl - 1);
  const done = prog(g, Wd('l14', 'before'), Wd('l14', 'before') + 6);
  return (
    <Stage cam={[{f: 0, s: 0.9, y: -20}, {f: dur, s: 0.52, y: -240}]} origin="50% 48%">
      <rect x={-1400} y={-1400} width={3880} height={5200} fill={tone(0.035)} />
      <circle cx={540} cy={TOP - 60} r={260} fill="url(#glow)" />
      <RisingCoins g={g} maxLv={4} />
      <PyramidPeople g={g} maxLv={4} on={() => 1} />
      {[5, 6, 7].map((lv) => (
        <Band key={lv} lv={lv} g={g} on={prog(g, from + (lv - 5) * 10, from + 8 + (lv - 5) * 10)} />
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((lv) => {
        // wide levels' tags fade in only once the zoom-out has brought them fully on screen
        const at = [0, 0, 0, 0, 0.2, 0.42, 0.88][lv];
        return <LevelTag key={lv} lv={lv} on={lv < 4 ? 1 : prog(g, from + dur * at, from + dur * (at + 0.1))} />;
      })}
      <g transform={`translate(540,${TOP + 8 * ROW + 230})`}>
        <g transform={`scale(${1.9})`}>
          <text y={-100} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.2em" fill={INK} opacity={0.85}>
            {`LEVEL ${lvl}`}
          </text>
          <rect x={-400} y={-70} width={800} height={140} rx={70} fill={BG} opacity={0.9} />
          <rect x={-400} y={-70} width={800} height={140} rx={70} fill="none" stroke={ACCENT} strokeWidth={5} />
          <text y={26} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={72} fill={done > 0.5 ? ACCENT : INK} style={{fontVariantNumeric: 'tabular-nums'}}>
            {num.toLocaleString('en-US')}
          </text>
          <g opacity={done}>
            <text y={130} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.1em" fill={ACCENT}>
              MORE THAN EVERYONE ON EARTH
            </text>
          </g>
        </g>
      </g>
      <text x={0} y={0} opacity={0}>{big}</text>
    </Stage>
  );
};

/** l15 — New money slows: the bottom empties, then the whole pyramid collapses from the base up. */
export const Collapse: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const slow = Wd('l15', 'slows');
  const col = Wd('l15', 'collapses');
  const dim = (p: P) => (p.lv === 4 ? 1 - 0.8 * prog(g, slow - 6 + (p.k % 9), slow + 8 + (p.k % 9)) : 1);
  const fall = (p: P) => prog(g, col - 8 + (4 - p.lv) * 4 + (p.k % 5), col + 16 + (4 - p.lv) * 4 + (p.k % 5), (t) => t);
  const shake = g > col - 8 && g < col + 20 ? 9 : 0;
  return (
    <Stage cam={[{f: 0, s: 0.92, y: -40}, {f: dur, s: 0.86, y: -60}]} origin="50% 50%" shake={() => shake}>
      <rect x={-800} y={-800} width={2680} height={3600} fill={tone(0.035)} />
      <circle cx={540} cy={TOP - 60} r={260} fill="url(#glow)" opacity={1 - prog(g, col, col + 20)} />
      <RisingCoins g={g} maxLv={3} amt={1 - prog(g, slow, slow + 12)} />
      <PyramidPeople g={g} maxLv={4} on={() => 1} dim={dim} fall={fall} />
      {Array.from({length: 14}).map((_, i) => {
        const t = prog(g, col + i, col + 26 + i, (x) => x);
        if (t <= 0) return null;
        return <Coin key={i} x={540 + (noise1(`c${i}`, 1) * 500) * t} y={TOP + 200 + 1300 * t * t - 300 * t} s={0.6} opacity={1 - t} />;
      })}
      <rect x={-800} y={TOP + 4 * ROW + 20} width={2680} height={8} fill={tone(0.2)} />
    </Stage>
  );
};

/** l16 — The last to join sit in the dark; their money blows away. */
export const Losers: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const last = Wd('l16', 'last');
  const sad = {head: 18, lean: 6, la: [6, 2] as [number, number], ra: [6, 2] as [number, number]};
  return (
    <Stage cam={[{f: 0, s: 1.0, x: 0}, {f: dur, s: 1.18, x: -40, y: -40}]} origin="50% 64%">
      <Room horizon={1500} />
      <Lamp x={540} y={560} g={g} power={0.7} spread={600} />
      {[140, 330, 750, 940].map((x, i) => (
        <Person key={x} x={x} y={1700 + (i % 2) * 30} s={0.75} coat={i % 2 ? 'jacket' : 'suit'} pose={{...sad, bob: breath(g, i), head: i % 2 ? -18 : 18}} rim={0.4} opacity={0.75} blur />
      ))}
      <Person x={540} y={1760} s={0.95} coat="jacket" pose={{...sad, bob: breath(g, 3) - 2}} rim={1} />
      {Array.from({length: 6}).map((_, i) => {
        const t = ((g - from + i * 14) % 70) / 70;
        return <Bill key={i} x={560 + t * 700} y={1500 - t * 500 + Math.sin(t * 8 + i) * 40} r={t * 400 + i * 50} s={0.45} opacity={Math.sin(t * Math.PI)} />;
      })}
      <FocusRing g={g} at={last - 2} x={540} y={1440} w={320} h={660} label="JOINED LAST" />
    </Stage>
  );
};

// ── MADOFF ────────────────────────────────────────────────────

/** l17 — New York at night; the camera rises to one lit office window with a silhouette in it. */
export const Madoff: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const b = Wd('l17', 'Bernie');
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 110}, {f: dur, s: 1.22, y: 130}]} origin="50% 50%">
      <rect x={-600} y={-1000} width={2280} height={4000} fill="url(#sky)" />
      <Skyline g={g} base={2300} seed="ny" n={14} x0={-300} dx={120} lit={0.7} />
      <rect x={380} y={600} width={320} height={1700} fill={tone(0.13)} />
      <path d="M380,600 L540,470 L700,600 Z" fill={tone(0.15)} />
      {Array.from({length: 18}).map((_, r) =>
        [0, 1, 2].map((c) => <rect key={`${r}-${c}`} x={410 + c * 95} y={660 + r * 90} width={70} height={50} fill={tone(0.2)} />),
      )}
      <rect x={410} y={840} width={260} height={140} fill={ACCENT} opacity={0.7} />
      <rect x={410} y={840} width={260} height={140} fill="url(#glow)" />
      <g transform="translate(540,985) scale(0.22)">
        <Person x={0} y={0} coat="suit" pose={{bob: breath(g), ra: [20, 40]}} rim={0} body={tone(0.06)} />
      </g>
      <rect x={-600} y={2300} width={2280} height={600} fill={tone(0.03)} />
      <MapPin g={g} at={from + 10} x={760} y={830} s={1.0} />
      <CalloutLabel g={g} at={from + 14} text="NEW YORK" x={820} y={700} tx={760} ty={770} w={320} />
    </Stage>
  );
};

const MARKET = Array.from({length: 30}).map((_, i) => 0.2 + i * 0.016 + 0.12 * Math.sin(i * 1.3) + 0.08 * Math.sin(i * 2.7 + 1));
const FUND = Array.from({length: 30}).map((_, i) => 0.18 + i * 0.022);

/** l18 — The market zig-zags; his fund's line climbs perfectly smooth. */
export const Chart: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const pm = prog(g, from + 4, Wd('l18', 'reported') + 6, (t) => t);
  const pf = prog(g, Wd('l18', 'fund') - 6, Wd('l18', 'steady') + 4, (t) => t);
  return (
    <Stage cam={[{f: 0, s: 1.08, x: 40}, {f: dur, s: 1.0, x: 0}]} origin="50% 55%">
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.035)} />
      <ChartFrame x={120} y={760} w={840} h={700} title="RETURNS OVER DECADES" />
      <LineChart x={120} y={760} w={840} h={700} vals={MARKET} p={pm} color={tone(0.55)} width={6} />
      <LineChart x={120} y={760} w={840} h={700} vals={FUND} p={pf} glow />
      <g opacity={prog(g, Wd('l18', 'reported'), Wd('l18', 'reported') + 8)}>
        <text x={960} y={1560} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={32} letterSpacing="0.14em" fill={tone(0.6)}>
          — STOCK MARKET
        </text>
      </g>
      <g opacity={prog(g, Wd('l18', 'smooth'), Wd('l18', 'smooth') + 8)}>
        <text x={960} y={1612} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={32} letterSpacing="0.14em" fill={ACCENT}>
          — HIS FUND
        </text>
      </g>
      <Person x={160} y={2010} s={1.2} coat="suit" pose={{bob: breath(g), head: -8, la: [24, 60]}} rim={0.8} opacity={0.9} />
    </Stage>
  );
};

/** l19 — 2008: the market plunges; investors rush the door to get their money back. */
export const Crash: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const cr = Wd('l19', 'crashed');
  const inv = Wd('l19', 'investors');
  const crashVals = [...MARKET.slice(0, 26), 0.42, 0.28, 0.12, 0.05];
  const pm = interpolate(g, [from, cr + 6], [26 / 29, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const shake = g > cr - 2 && g < cr + 14 ? 10 : 0;
  const rush = prog(g, inv - 6, from + dur + 10, (t) => t);
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 80}, {f: inv - from - 6, s: 1.0, y: 80}, {f: inv - from + 12, s: 1.0, y: -560}, {f: dur, s: 1.06, y: -600}]} origin="50% 60%" shake={() => shake}>
      <rect x={-600} y={-600} width={2280} height={4000} fill={tone(0.035)} />
      <g opacity={1 - prog(g, inv - 6, inv + 6)}>
        <ChartFrame x={120} y={760} w={840} h={600} title="STOCK MARKET · 2008" />
        <LineChart x={120} y={760} w={840} h={600} vals={crashVals} p={pm} color={g > cr ? ACCENT : tone(0.55)} width={7} />
        {g > cr && <rect x={80} y={680} width={920} height={760} fill={ACCENT} opacity={0.12 * Math.exp(-(g - cr) / 6)} />}
      </g>
      {/* the fund's office */}
      <rect x={-600} y={1600} width={2280} height={1400} fill="url(#wall)" />
      <rect x={640} y={1700} width={380} height={680} fill={tone(0.14)} />
      <rect x={700} y={1800} width={260} height={580} fill={tone(0.05)} />
      <rect x={700} y={1800} width={260} height={580} fill="url(#glow)" opacity={0.5} />
      <rect x={-600} y={2380} width={2280} height={600} fill="url(#floor)" />
      {Array.from({length: 9}).map((_, i) => {
        const x = -260 + i * 110 + rush * 300 + Math.sin(g / 3 + i) * 6;
        return <MiniPerson key={i} x={Math.min(x, 620 - (8 - i) * 18)} y={2390 + (i % 3) * 30} s={2.2} pose={i % 2 ? 'reach' : 'cheer'} hat={i % 4 === 0} />;
      })}
    </Stage>
  );
};

/** l20 — The vault swings open: empty. */
export const Vault: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const w = Wd('l20', 'money');
  const open = prog(g, w - 4, Wd('l20', 'there'), easeInOut);
  const spin = prog(g, from, w, easeInOut) * 240;
  return (
    <Stage cam={[{f: 0, s: 1.0}, {f: dur, s: 1.25, y: -20}]} origin="50% 58%">
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.07)} />
      <circle cx={540} cy={1120} r={300} fill={tone(0.02)} />
      <circle cx={540} cy={1000} r={140} fill="url(#glowInk)" opacity={open} />
      {Array.from({length: 3}).map((_, i) => (
        <rect key={i} x={340} y={1180 + i * 70} width={400} height={12} fill={tone(0.12)} opacity={open} />
      ))}
      <Bill x={540 + Math.sin(g / 10) * 60} y={980 + ((g - from) * 2.2) % 300} r={Math.sin(g / 7) * 40} s={0.35} opacity={open} />
      <VaultDoor x={540} y={1120} open={open} spin={spin} r={300} />
      <Person x={180} y={1980} s={1.2} coat="coat" pose={{bob: breath(g), head: 10}} rim={0.8} />
    </Stage>
  );
};

/** l21 — Statements pile up to $65 billion on paper — then dissolve: it never existed. */
export const Billions: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const ab = Wd('l21', 'about');
  const nev = Wd('l21', 'never');
  const gone = prog(g, nev - 2, nev + 18);
  return (
    <Stage cam={[{f: 0, s: 1.1, y: 40}, {f: dur, s: 1.0, y: 0}]} origin="50% 60%">
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.035)} />
      {Array.from({length: 4}).map((_, c) =>
        Array.from({length: 9}).map((__, r) => {
          const appear = prog(g, from + c * 3 + r * 3, from + 8 + c * 3 + r * 3, easeOut);
          const i = c * 9 + r;
          const dz = gone * (200 + noise1(`z${i}`, 1) * 300);
          return (
            <g key={`${c}-${r}`} opacity={appear * (1 - gone)} transform={`translate(${noise1(`x${i}`, 2) * 80 * gone},${-dz})`}>
              <rect x={150 + c * 200} y={1560 - r * 52} width={180} height={44} rx={4} fill={tone(0.82 - (r % 2) * 0.06)} />
              <rect x={170 + c * 200} y={1575 - r * 52} width={100} height={8} rx={4} fill={tone(0.5)} />
              <rect x={290 + c * 200} y={1575 - r * 52} width={20} height={8} rx={4} fill={gold(0.7)} />
            </g>
          );
        }),
      )}
      {Array.from({length: 40}).map((_, i) => {
        const t = prog(g, nev + (i % 10), nev + 30 + (i % 10), (x) => x);
        if (t <= 0 || t >= 1) return null;
        return <circle key={i} cx={200 + ((i * 41) % 700) + Math.sin(t * 6 + i) * 30} cy={1500 - (i % 9) * 50 - t * 500} r={3 + (i % 3)} fill={i % 3 ? tone(0.6) : ACCENT} opacity={1 - t} />;
      })}
      <AnimatedCounter g={g} a={ab} b={Wd('l21', 'billion') + 6} to={65000000000} x={540} y={760} w={760} strike={prog(g, nev, nev + 12)} />
      <g opacity={gone}>
        <text x={540} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} letterSpacing="0.16em" fill={ACCENT}>
          ONLY ON PAPER
        </text>
      </g>
    </Stage>
  );
};

/** l22 — Bars slam down in front of him: 150 years. */
export const Prison: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const sen = Wd('l22', 'sentenced');
  const bars = prog(g, sen - 2, sen + 8, (t) => t * t);
  const shake = g > sen + 6 && g < sen + 14 ? 8 : 0;
  return (
    <Stage cam={[{f: 0, s: 1.15, y: -40}, {f: dur, s: 1.0, y: 0}]} origin="50% 60%" shake={() => shake}>
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.05)} />
      <circle cx={540} cy={1200} r={460} fill="url(#glowInk)" opacity={0.5} />
      <rect x={-600} y={1700} width={2280} height={800} fill="url(#floor)" />
      <Person x={540} y={1760} s={1.05} coat="suit" pose={{bob: breath(g), head: 14, la: [8, 30], ra: [8, 30]}} rim={1} />
      <Bars p={bars} y0={560} y1={1900} />
      <AnimatedCounter g={g} a={Wd('l22', 'hundred') - 4} b={Wd('l22', 'years') + 4} to={150} x={540} y={1600} prefix="" suffix=" YEARS" w={520} />
    </Stage>
  );
};

// ── ENDING ────────────────────────────────────────────────────

/** l23 — The smooth statement again; the magnifier reveals the pyramid of people underneath. */
export const Lesson: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const tg = Wd('l23', 'too');
  const lx = interpolate(g, [from, tg + 6], [300, 560], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const ly = interpolate(g, [from, tg + 6], [1300, 1080], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const R = 170;
  const SM = Array.from({length: 20}).map((_, i) => 0.1 + i * 0.042);
  return (
    <Stage cam={[{f: 0, s: 1.0}, {f: dur, s: 1.14, y: -40}]} origin="52% 57%">
      <rect x={-600} y={-600} width={2280} height={3200} fill={tone(0.035)} />
      <Doc x={540} y={1160} w={820} h={900} title="MONTHLY STATEMENT" rows={[]} />
      <LineChart x={200} y={860} w={680} h={560} vals={SM} p={1} glow dot={false} />
      <clipPath id="lens">
        <circle cx={lx} cy={ly} r={R} />
      </clipPath>
      <g clipPath="url(#lens)">
        <rect x={lx - R} y={ly - R} width={R * 2} height={R * 2} fill={tone(0.06)} />
        {[1, 3, 9].map((n, lv) =>
          Array.from({length: n}).map((_, k) => {
            const sp = 260 / Math.max(n - 1, 1);
            const x = n === 1 ? lx : lx - 130 + k * sp;
            return <MiniPerson key={`${lv}-${k}`} x={x} y={ly - 60 + lv * 95} s={lv === 2 ? 0.5 : 0.75} hat={lv === 0} rim={1} />;
          }),
        )}
        <Coin x={lx} y={ly - 150} s={0.8} />
      </g>
      <Magnifier x={lx} y={ly} s={R / 90} r={-30} />
    </Stage>
  );
};

/** l24 — Pull back: the top investor's payout is passed up from everyone beneath him. */
export const Someone: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const so = Wd('l24', 'someone');
  const glowLv = (p: P) => (p.lv > 0 && g > so - 4 ? 1 : 0.85);
  return (
    <Stage cam={[{f: 0, s: 1.8, y: 560}, {f: so - from - 6, s: 1.2, y: 220}, {f: dur, s: 0.92, y: -40}]} origin="50% 40%">
      <rect x={-800} y={-800} width={2680} height={3600} fill={tone(0.035)} />
      <circle cx={540} cy={TOP - 60} r={260} fill="url(#glow)" />
      <RisingCoins g={g} maxLv={4} />
      <PyramidPeople g={g} maxLv={4} on={() => 1} dim={glowLv} />
      <Band lv={5} g={g} on={prog(g, so, so + 10)} />
    </Stage>
  );
};

/** End: the pyramid, receding. */
export const End: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  return (
    <Stage cam={[{f: 0, s: 0.92, y: -40}, {f: dur, s: 0.8, y: -60}]} origin="50% 40%">
      <rect x={-800} y={-800} width={2680} height={3600} fill={tone(0.035)} />
      <circle cx={540} cy={TOP - 60} r={260} fill="url(#glow)" />
      <RisingCoins g={g} maxLv={4} />
      <PyramidPeople g={g} maxLv={4} on={() => 1} />
      <Band lv={5} g={g} on={1} />
    </Stage>
  );
};

/** Closing title card. */
export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const bgIn = interpolate(f, [0, 14], [0, 0.84], {extrapolateRight: 'clamp'});
  const t1 = prog(f, 6, 22, easeOut);
  const line = prog(f, 16, 34, easeOut);
  const t2 = prog(f, 26, 42, easeOut);
  return (
    <AbsoluteFill style={{background: `rgba(8,8,10,${bgIn})`, alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{textAlign: 'center', marginTop: -60, padding: '0 80px'}}>
        <div style={{fontSize: 34, fontWeight: 700, letterSpacing: '0.3em', color: ACCENT, opacity: t1, marginBottom: 28}}>EXPLAINED</div>
        <div style={{fontSize: 104, fontWeight: 800, lineHeight: 1.04, letterSpacing: '-0.03em', color: INK, opacity: t1, transform: `translateY(${(1 - t1) * 30}px)`, filter: `blur(${(1 - t1) * 8}px)`, textShadow: '0 8px 30px rgba(0,0,0,0.9)'}}>
          HOW DOES A <span style={{color: ACCENT}}>PONZI</span> SCHEME WORK?
        </div>
        <div style={{height: 6, width: 520 * line, background: ACCENT, margin: '44px auto 40px', borderRadius: 3, boxShadow: `0 0 24px ${acc(0.7)}`}} />
        <div style={{fontSize: 52, fontWeight: 800, letterSpacing: '0.08em', color: INK, opacity: t2, transform: `translateY(${(1 - t2) * 20}px)`}}>
          QUESTION THE <span style={{color: ACCENT}}>RETURNS.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export {Building, spring};
