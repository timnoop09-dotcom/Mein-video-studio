import React from 'react';
import {easeInOut, easeOut, prog} from '../../anim';
import {Hit, burst, popIn, windUp, wobble} from '../../motion';
import {AM, AmMap, CCTV, Earth, Monitor, Portrait, PrisonBlock} from '../../art/Narco';
import {Room} from '../../art/Props';
import {Person, breath, walkPose} from '../../art/Person';
import {City, Route, Stamp} from '../../art/Wirecard';
import {Chip, FocusRing} from '../../components/Infographics';
import {ShotProps, Stage, useG} from '../../components/Stage';
import {ACCENT, BG, FONT, INK, RED, acc, tone} from '../../theme';
import {Wd} from './timeline';

/** Top-down-ish cell as seen by the ceiling camera (local coords 0..w × 0..h). */
export const CellView: React.FC<{w: number; h: number; g: number; px?: number; py?: number; show?: number; blind?: number; hole?: number}> = ({w, h, g, px = 0.3, py = 0.62, show = 1, blind = 0, hole = 0}) => (
  <g>
    <rect width={w} height={h} fill={tone(0.1)} />
    {Array.from({length: 10}).map((_, i) => (
      <line key={i} x1={(i * w) / 10} y1={0} x2={(i * w) / 10 - 60} y2={h} stroke={tone(0.13)} strokeWidth={2} />
    ))}
    {/* bed */}
    <rect x={w * 0.06} y={h * 0.14} width={w * 0.36} height={h * 0.3} rx={10} fill={tone(0.2)} />
    <rect x={w * 0.06} y={h * 0.14} width={w * 0.1} height={h * 0.3} rx={10} fill={tone(0.28)} />
    {/* toilet + sink */}
    <circle cx={w * 0.55} cy={h * 0.2} r={h * 0.06} fill={tone(0.26)} />
    {/* shower corner with low partition */}
    <rect x={w * 0.72} y={h * 0.5} width={w * 0.26} height={h * 0.46} fill={tone(0.14)} />
    {hole > 0 && <rect x={w * 0.8} y={h * 0.66} width={w * 0.1 * hole} height={h * 0.14 * hole} fill={BG} />}
    {blind > 0 && (
      <g opacity={blind}>
        <rect x={w * 0.72} y={h * 0.5} width={w * 0.26} height={h * 0.46} fill={acc(0.25)} />
        {Array.from({length: 9}).map((_, i) => (
          <line key={i} x1={w * 0.72 + i * 30} y1={h * 0.5} x2={w * 0.72 + i * 30 - 80} y2={h * 0.96} stroke={ACCENT} strokeWidth={3} opacity={0.6} />
        ))}
        <rect x={w * 0.72} y={h * 0.5} width={w * 0.26} height={h * 0.46} fill="none" stroke={ACCENT} strokeWidth={5} strokeDasharray="14 10" />
      </g>
    )}
    <rect x={w * 0.7} y={h * 0.48} width={w * 0.025} height={h * 0.3} fill={tone(0.32)} />
    {show > 0 && (
      <g transform={`translate(${w * px},${h * py})`} opacity={show}>
        <ellipse rx={34} ry={22} fill={tone(0.04)} />
        <circle cy={-6} r={20} fill={tone(0.45)} />
        <circle cy={-6} r={20} fill="none" stroke={ACCENT} strokeWidth={3} opacity={0.7} />
      </g>
    )}
    {/* noise drift */}
    <rect width={w} height={h} fill={INK} opacity={0.03 + 0.02 * Math.sin(g / 2)} />
  </g>
);

const stamp = (g: number, base: number) => {
  const s = Math.floor(base + g / 30);
  const mm = Math.floor(s / 60) % 60;
  const ss = s % 60;
  return `11.07.2015  20:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};

// ── COLD OPEN ─────────────────────────────────────────────────

/** l1 — Night: a maximum-security prison, searchlight sweeping. */
export const Hook: React.FC<ShotProps> = ({from, dur}) => {
  const se = Wd('l1', 'secure');
  const H: Hit[] = [{at: se, x: 540, y: 1250, s: 0.9}];
  const g = useG(from, H);
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.16, y: 30}]} origin="50% 66%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.4} />
      {Array.from({length: 30}).map((_, i) => (
        <circle key={i} cx={(i * 211) % 1080} cy={560 + ((i * 97) % 500)} r={1.5 + (i % 3)} fill={INK} opacity={0.2 + 0.3 * Math.abs(Math.sin(g / 20 + i))} />
      ))}
      <rect x={-300} y={1500} width={1680} height={700} fill={tone(0.05)} />
      <PrisonBlock x={540} y={1500} s={0.95} g={g} label="ALTIPLANO" />
      <Chip g={g} at={Wd('l1', 'July') - 2} x={540} y={720} text="11 JULY 2015" size={38} solid />
      <Chip g={g} at={Wd('l1', 'secure') - 4} x={540} y={830} text="MAXIMUM SECURITY" size={28} />
    </Stage>
  );
};

/** l2 — CCTV: the prisoner walks to the shower corner, steps behind the partition, and is gone. */
export const Shower: React.FC<ShotProps> = ({from, dur}) => {
  const wk = Wd('l2', 'walks');
  const nv = Wd('l2', 'never');
  const H: Hit[] = [{at: nv, x: 110 + 860 * 0.85, y: 640 + 880 * 0.74, s: 0.5, col: RED}];
  const g = useG(from, H);
  // he walks a curved path to the shower corner and vanishes on "never"
  const walk = prog(g, wk - 4, nv - 6, easeInOut);
  const show = 1 - prog(g, nv - 2, nv + 1, burst);
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.0}, {f: dur, s: 1.12}]} origin="62% 55%">
      <Room horizon={1700} />
      <Monitor x={110} y={640} w={860} h={880} g={g} stamp={stamp(g - from, 52 * 60 + 11)}>
        <CellView w={860} h={880} g={g} px={0.3 + 0.55 * walk} py={0.62 + 0.12 * walk - 0.16 * Math.sin(walk * Math.PI)} show={show} />
      </Monitor>
      <CCTV x={980} y={560} s={0.6} g={g} r={25} />
    </Stage>
  );
};

/** l3 — Portrait: cap and moustache. */
export const Title: React.FC<ShotProps> = ({from, dur}) => {
  const ch = Wd('l3', 'Chapo');
  const H: Hit[] = [{at: ch, x: 540, y: 1200, s: 1.1}];
  const g = useG(from, H);
  const k = windUp(g, ch, {wind: 10, act: Math.max(8, ch - from - 12), amt: 0.15, over: 0.05});
  const vis = prog(g, from, from + 8, easeOut);
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.08, y: 20}, {f: dur, s: 1.0, y: 0}]} origin="50% 60%">
      <Room horizon={1720} />
      <ellipse cx={540} cy={1200} rx={480} ry={520} fill="url(#glow)" opacity={0.7 * Math.max(0, k)} />
      <g opacity={vis} transform={`translate(0,${(1 - k) * 220})`}>
        <Portrait x={540} y={1720} s={1.55} hair="cap" mustache rim={1} expr={g > ch ? 'stern' : 'calm'} />
      </g>
      <Chip g={g} at={Wd('l3', 'Chapo') - 2} x={540} y={1600} text="JOAQUÍN GUZMÁN" size={34} solid />
    </Stage>
  );
};

// ── THE BOSS ──────────────────────────────────────────────────

/** l4 — Map: Sinaloa glows; routes fan out across the US and beyond on "global". */
export const Boss: React.FC<ShotProps> = ({from, dur}) => {
  const si = Wd('l4', 'Sinaloa');
  const gl = Wd('l4', 'global');
  const H: Hit[] = [{at: si, x: AM.culiacan[0], y: AM.culiacan[1], s: 0.45}];
  const g = useG(from, H);
  const glow = prog(g, si - 6, si + 8);
  const targets: [number, number][] = [AM.newyork, AM.miami, [560, 820], [200, 860], [1180, 700], [1200, 1400]];
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.6, x: 260, y: -60}, {f: gl - from - 8, s: 1.4, x: 200, y: -60}, {f: dur, s: 1.0, x: 0, y: -60}]} origin="25% 58%">
      <AmMap g={g} reveal={prog(g, from - 6, from + 18)} hi={(x, y) => glow * (Math.hypot(x - AM.culiacan[0], y - AM.culiacan[1]) < 90 ? 1 : 0)} />
      <City x={AM.culiacan[0]} y={AM.culiacan[1]} label="SINALOA" on={glow} g={g} side={1} dy={-30} size={26} />
      {targets.map((t, i) => (
        <Route key={i} a={AM.culiacan} b={t} p={prog(g, gl - 6 + i * 3, gl + 16 + i * 3, burst)} lift={180 + i * 40} dashed g={g} w={4} />
      ))}
      <Chip g={g} at={Wd('l4', 'Cartel') - 2} x={300} y={1500} text="SINALOA CARTEL" size={32} solid />
    </Stage>
  );
};

/** l5 — A small man; behind him his shadow grows huge. */
export const Shorty: React.FC<ShotProps> = ({from, dur}) => {
  const em = Wd('l5', 'empire');
  const sm = Wd('l5', 'small');
  const H: Hit[] = [{at: sm + 4, x: 640, y: 1000, s: 1}];
  const g = useG(from, H);
  // the shadow shrinks first (anticipation), then shoots up past full size and settles
  const grow = windUp(g, sm + 4, {wind: 8, act: sm + 4 - (em - 6), amt: 0.12, over: 0.06});
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.15, y: 60}, {f: dur, s: 1.0, y: 0}]} origin="50% 70%">
      <g transform="translate(0,-240)">
      <Room horizon={1700} />
      <ellipse cx={300} cy={1700} rx={160} ry={40} fill="url(#pool)" opacity={0.8} />
      <g opacity={0.15 + 0.6 * Math.max(0, Math.min(1, grow))} transform={`translate(640,1700) scale(${0.6 + 1.5 * grow}) translate(-640,-1700)`}>
        <Person x={640} y={1700} s={1.0} coat="jacket" hat body={tone(0.05)} rim={0.5} pose={{bob: breath(g)}} />
      </g>
      <Person x={430} y={1720} s={0.7} coat="jacket" hat pose={{bob: breath(g), head: 4}} rim={1} />
      <Chip g={g} at={Wd('l5', 'nickname') - 2} x={430} y={1790} text="“EL CHAPO”" size={36} solid />
      </g>
    </Stage>
  );
};

/** l6 — Cross-section under the border fence: a tunnel links two houses; parcels slide through. */
export const Tunnels: React.FC<ShotProps> = ({from, dur}) => {
  const tu = Wd('l6', 'tunnels');
  const H: Hit[] = [{at: tu + 30, x: 880, y: 1300, s: 0.6}];
  const g = useG(from, H);
  const dig = prog(g, tu - 8, tu + 30, burst);
  const y0 = 1150;
  const ty = 1520;
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.05, y: -40}, {f: dur, s: 1.0, y: 20}]} origin="50% 60%">
      <rect x={-300} y={-300} width={1680} height={1500} fill="url(#sky)" opacity={0.4} />
      <Earth y0={y0} />
      {/* fence */}
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={530} y={y0 - 260 + i * 0} width={20} height={260} fill={tone(0.28)} transform={`translate(${(i - 6) * 0},0)`} />
      ))}
      <rect x={500} y={y0 - 280} width={80} height={280} fill={tone(0.22)} />
      <rect x={500} y={y0 - 280} width={80} height={8} fill={ACCENT} />
      <text x={260} y={y0 - 320} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.18em" fill={INK}>
        MEXICO
      </text>
      <text x={820} y={y0 - 320} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.18em" fill={INK}>
        USA
      </text>
      {/* houses */}
      {[200, 880].map((hx) => (
        <g key={hx}>
          <rect x={hx - 110} y={y0 - 190} width={220} height={190} fill={tone(0.15)} />
          <path d={`M${hx - 130},${y0 - 190} L${hx},${y0 - 280} L${hx + 130},${y0 - 190} Z`} fill={tone(0.2)} />
          <rect x={hx - 30} y={y0 - 110} width={60} height={110} fill={tone(0.07)} />
        </g>
      ))}
      {/* shafts + tunnel */}
      <rect x={185} y={y0} width={30} height={(ty - y0) * Math.min(1, dig * 3)} fill={BG} />
      <rect x={200} y={ty - 20} width={680 * Math.max(0, Math.min(1, dig * 1.5 - 0.3))} height={40} fill={BG} />
      <rect x={200} y={ty - 20} width={680 * Math.max(0, Math.min(1, dig * 1.5 - 0.3))} height={40} fill="none" stroke={ACCENT} strokeWidth={3} />
      {dig > 0.9 && <rect x={865} y={y0} width={30} height={ty - y0} fill={BG} />}
      {dig >= 1 &&
        [0, 1, 2].map((k) => {
          // parcels hop along the tunnel in little arcs
          const t = ((g - tu) / 50 + k / 3) % 1;
          const hop = Math.abs(Math.sin(t * Math.PI * 8)) * 8;
          return <rect key={k} x={210 + 640 * t} y={ty - 14 - hop} width={34} height={26} rx={4} fill={tone(0.7)} />;
        })}
      <Chip g={g} at={Wd('l6', 'border') - 4} x={540} y={y0 - 410} text="U.S. BORDER" size={30} solid />
    </Stage>
  );
};

// ── THE FIRST ESCAPE ──────────────────────────────────────────

/** l7 — 2001: a laundry cart rolls out through the prison gate. */
export const Laundry: React.FC<ShotProps> = ({from, dur}) => {
  const la = Wd('l7', 'laundry');
  const H: Hit[] = [{at: la + 6, x: 910, y: 1300, s: 0.7}];
  const g = useG(from, H);
  // the cart is pulled back first, then pushed out, accelerating through the gate
  const roll = windUp(g, la + 6, {wind: 10, act: 50, amt: 0.06, over: 0.02});
  const cx = 160 + 760 * roll;
  const rock = Math.sin(g / 2.5) * 2 * Math.min(1, Math.max(0, roll));
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.05, x: 60}, {f: dur, s: 1.12, x: -60}]} origin="50% 62%">
      <Room horizon={1560} />
      {/* corridor bars + gate */}
      <rect x={-200} y={560} width={1480} height={1000} fill={tone(0.06)} />
      {Array.from({length: 9}).map((_, i) => (
        <rect key={i} x={-120 + i * 70} y={700} width={18} height={860} fill={tone(0.2)} />
      ))}
      <rect x={760} y={760} width={300} height={800} fill={tone(0.03)} />
      <rect x={760} y={760} width={300} height={800} fill="none" stroke={tone(0.25)} strokeWidth={12} />
      <ellipse cx={910} cy={1200} rx={260} ry={420} fill="url(#glow)" opacity={0.25 + 0.2 * roll} />
      {/* cart */}
      <g transform={`translate(${cx},1560) rotate(${rock})`}>
        <rect x={-150} y={-260} width={300} height={220} rx={14} fill={tone(0.24)} />
        <rect x={-150} y={-260} width={300} height={8} fill={ACCENT} />
        {Array.from({length: 5}).map((_, i) => (
          <path key={i} d={`M${-140 + i * 56},-260 Q${-120 + i * 56},-${320 + (i % 2) * 20} ${-90 + i * 56},-260`} fill={tone(0.7)} />
        ))}
        <circle cx={-110} cy={-20} r={20} fill={tone(0.1)} />
        <circle cx={110} cy={-20} r={20} fill={tone(0.1)} />
      </g>
      <Person x={cx - 250} y={1560} s={0.62} coat="jacket" pose={{...walkPose(g, 3.6, roll > 0.02 && roll < 0.98 ? 1 : 0), lean: roll < 0 ? -8 : 10, ra: [60, 80], la: [60, 80]}} rim={1} />
      <Chip g={g} at={Wd('l7', 'escaped') - 2} x={380} y={720} text="2001" size={44} solid />
      <Chip g={g} at={Wd('l7', 'reportedly') - 2} x={380} y={830} text="PUENTE GRANDE" size={28} />
    </Stage>
  );
};

/** l8 — Years roll by 2001 → 2014; then the portrait gets stamped CAPTURED. */
export const Caught: React.FC<ShotProps> = ({from, dur}) => {
  const ca = Wd('l8', 'caught');
  const H: Hit[] = [{at: ca + 4, x: 540, y: 1250, s: 1, col: RED}];
  const g = useG(from, H);
  const yr = 2001 + Math.round(13 * prog(g, from + 2, ca - 2, easeInOut));
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.1, y: 30}]} origin="50% 60%">
      <Room horizon={1720} />
      <Portrait x={540} y={1720} s={1.3} hair="cap" mustache rim={0.8} expr={g > ca + 4 ? 'shock' : 'calm'} />
      <g transform={`translate(540,720) scale(${1 + 0.1 * wobble(g, ca - 2, 1, 0.6, 0.2)})`}>
        <rect x={-170} y={-70} width={340} height={140} rx={16} fill={BG} opacity={0.92} />
        <rect x={-170} y={-70} width={340} height={140} rx={16} fill="none" stroke={ACCENT} strokeWidth={5} />
        <text y={34} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={96} fill={yr === 2014 ? ACCENT : INK} style={{fontVariantNumeric: 'tabular-nums'}}>
          {yr}
        </text>
      </g>
      <Stamp g={g} at={ca} x={540} y={1250} text="CAPTURED" r={-8} s={0.85} />
    </Stage>
  );
};

// ── THE BLIND SPOT ────────────────────────────────────────────

/** l9 — A wall of CCTV monitors, all on his cell. */
export const Watched: React.FC<ShotProps> = ({from, dur}) => {
  const cm = Wd('l9', 'cameras');
  const H: Hit[] = [{at: cm + 10, x: 540, y: 1180, s: 1}];
  const g = useG(from, H);
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.25, y: 40}, {f: dur, s: 1.0, y: 0}]} origin="50% 58%">
      <Room horizon={1700} />
      {Array.from({length: 9}).map((_, i) => {
        const c = i % 3;
        const r = Math.floor(i / 3);
        // monitors pop on in a ripple, overshooting with a squash
        const at = cm - 6 + i * 2;
        const on = Math.min(1, prog(g, at - 4, at, burst));
        const sc = g < at ? 0.92 + 0.08 * on : popIn(g, at, 1);
        const cx = 70 + c * 330 + 140;
        const cy = 680 + r * 330 + 130;
        return (
          <g key={i} opacity={0.3 + 0.7 * on} transform={`translate(${cx},${cy}) scale(${sc},${2 - sc}) translate(${-cx},${-cy})`}>
            <Monitor x={70 + c * 330} y={680 + r * 330} w={280} h={260} g={g + i * 13} stamp={`CAM ${i + 1}`}>
              <g transform={`scale(${280 / 860},${260 / 880})`}>
                <CellView w={860} h={880} g={g} px={0.3 + 0.03 * Math.sin(g / 20 + i)} show={1} />
              </g>
            </Monitor>
          </g>
        );
      })}
      <Chip g={g} at={Wd('l9', 'clock') - 4} x={540} y={1720} text="24 / 7" size={40} solid />
    </Stage>
  );
};

/** l10 — The cell feed: the shower corner is outside the camera's view. */
export const Blind: React.FC<ShotProps> = ({from, dur}) => {
  const co = Wd('l10', 'corner');
  const H: Hit[] = [{at: co + 8, x: 110 + 860 * 0.85, y: 640 + 880 * 0.73, s: 0.6}];
  const g = useG(from, H);
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.0, x: 0}, {f: co - from, s: 1.04, x: 0}, {f: dur, s: 1.3, x: -160, y: -80}]} origin="70% 62%">
      <Room horizon={1700} />
      <Monitor x={110} y={640} w={860} h={880} g={g} stamp={stamp(g - from, 30 * 60 + 4)}>
        <CellView w={860} h={880} g={g} px={0.34} py={0.3} show={1} blind={prog(g, Wd('l10', 'spot') - 4, co + 4)} />
      </Monitor>
      <FocusRing g={g} at={co} x={110 + 860 * 0.85} y={640 + 880 * 0.73} w={250} h={420} label="BLIND SPOT" />
    </Stage>
  );
};

