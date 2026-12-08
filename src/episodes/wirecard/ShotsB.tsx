import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame} from 'remotion';
import {easeInOut, easeOut, noise1, prog} from '../../anim';
import {Building, Doc, Lamp, Magnifier, PhotoCard, Room, Table} from '../../art/Props';
import {Person, Pose, breath, walkPose} from '../../art/Person';
import {ChartFrame, LineChart, MiniPerson, Skyline, VaultDoor} from '../../art/Ponzi';
import {Beam, CITY, CheckRow, City, DayCal, DotMap, GlassTower, Jet, Route, Stamp, Wanted} from '../../art/Wirecard';
import {AnimatedCounter, CalloutLabel, FocusRing, MapPin} from '../../components/Infographics';
import {Over, ShotProps, Stage, useG} from '../../components/Stage';
import {ACCENT, BG, FONT, INK, acc, gold, tone} from '../../theme';
import {Chip} from './ShotsA';
import {Wd} from './timeline';

// ── THE COLLAPSE ──────────────────────────────────────────────

/** l11 — June 2020: an auditor walks in under the lamp and pins the bank confirmation: proof? */
export const Audit: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const au = Wd('l11', 'auditors');
  const pr = Wd('l11', 'proof');
  const walkIn = prog(g, au - 14, au + 14, easeInOut);
  const walking = g < au + 14;
  const pose: Pose = walking ? walkPose(g, 3.6, 1) : {bob: breath(g), ra: [60 + 20 * prog(g, pr - 4, pr + 4), 90], la: [10, 8], head: 6};
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: pr - from, s: 1.06, y: 0}, {f: dur, s: 1.24, x: 60, y: 30}]} origin="50% 60%">
      <Room horizon={1320} />
      <Lamp x={620} y={540} g={g} spread={520} />
      <Table x={620} y={1560} w={820} depth={240} />
      <Doc x={640} y={1180} w={560} h={600} r={-2} s={0.72} title="BANK CONFIRMATION" rows={['ACCOUNT', 'BALANCE', 'SIGNATURE']} hi={1} hiAmt={prog(g, pr, pr + 10)} />
      <Person x={-120 + 340 * walkIn} y={1820} s={0.86} coat="suit" pose={pose} rim={1} />
      <Chip g={g} at={from + 4} x={800} y={660} text="JUNE 2020" size={34} solid />
      <FocusRing g={g} at={pr} x={640} y={1180} w={460} h={470} label="PROOF?" />
    </Stage>
  );
};

/** l12 — The bank letters get stamped FAKE. */
export const Fake: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const f = Wd('l12', 'fake');
  const d1 = spring({frame: g - Wd('l12', 'documents') + 6, fps: 30, config: {damping: 14, stiffness: 130}});
  return (
    <Stage cam={[{f: 0, s: 1.0}, {f: dur, s: 1.1}]} origin="50% 58%" shake={(fr) => (fr + from > f && fr + from < f + 9 ? 12 : 0)}>
      <Room horizon={1500} />
      <g filter="url(#blur4)" opacity={0.6}>
        <Building x={540} y={1500} s={0.9} label="BANK" glow={0.4} />
      </g>
      <rect x={-300} y={-300} width={1680} height={2520} fill={BG} opacity={0.35} />
      <Doc x={380} y={1200} w={520} h={640} r={-8} s={0.78} title="BANK LETTER" rows={['ACCOUNT', 'BALANCE', 'SIGNATURE']} />
      {g >= Wd('l12', 'documents') - 6 && (
        <g transform={`translate(${(1 - d1) * 700},0)`}>
          <Doc x={640} y={1150} w={520} h={640} r={5} s={0.86} title="BANK CONFIRMATION" rows={['ACCOUNT', 'BALANCE', 'SIGNATURE']} />
        </g>
      )}
      <Stamp g={g} at={f} x={560} y={1170} text="FAKE" r={-12} s={1.1} />
    </Stage>
  );
};

/** l13 — The vault opens: empty. The counter runs from €1.9 billion to zero. */
export const Gone: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const nv = Wd('l13', 'never');
  const open = prog(g, from + 6, nv + 4, easeInOut);
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.18, y: -30}]} origin="50% 52%">
      <Room horizon={1500} />
      <g transform="translate(540,1000)">
        <circle r={300} fill={tone(0.03)} />
        <circle r={300} fill="url(#glowInk)" opacity={0.25 * open} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={-220} y={-150 + i * 110} width={440} height={12} fill={tone(0.12)} />
        ))}
      </g>
      <VaultDoor x={540} y={1000} open={open} spin={open * 200} r={300} />
      <Beam x0={430} y0={1520} x1={540} y1={1120} r={110} o={open} />
      <Person x={400} y={1840} s={0.7} coat="coat" pose={{bob: breath(g), ra: [70, 80], head: -4}} rim={1} />
      <AnimatedCounter g={g} a={nv - 2} b={Wd('l13', 'there') + 6} from0={1900000000} to={0} prefix="€" x={540} y={600} w={760} s={0.86} />
    </Stage>
  );
};

/** l14 — Days flip by; the tower goes dark floor by floor: insolvent, a first for the DAX. */
export const Insolvent: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const dy = Wd('l14', 'days');
  const br = Wd('l14', 'bankrupt');
  const fi = Wd('l14', 'first');
  const day = Math.min(25, 18 + Math.max(0, Math.floor((g - dy + 6) / 3)));
  const off = prog(g, br - 4, br + 26, easeInOut);
  const badge = spring({frame: g - fi, fps: 30, config: {damping: 11, stiffness: 160}});
  return (
    <Stage cam={[{f: 0, s: 1.04, y: 0}, {f: dur, s: 1.0, y: 20}]} origin="50% 60%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.5 * (1 - off * 0.6)} />
      <rect x={-300} y={1760} width={1680} height={500} fill={tone(0.04)} />
      <GlassTower x={680} y={1760} g={g} w={380} h={1100} label="WIRECARD" off={off} glow={1 - 0.5 * off} />
      <DayCal x={220} y={820} s={0.9} month="JUNE" day={day} flip={g < dy - 6 ? 1 : 0.6 + 0.4 * (((g - dy + 6) % 3) / 3)} />
      <CalloutLabel g={g} at={br} text="INSOLVENCY FILED" sub="25 JUNE 2020" x={360} y={1340} tx={600} ty={1180} w={520} />
      {g >= fi && (
        <g transform={`translate(240,1610) scale(${badge})`}>
          <circle r={110} fill={BG} />
          <circle r={110} fill="none" stroke={ACCENT} strokeWidth={8} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={74} fill={ACCENT}>
            1ST
          </text>
          <text y={70} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} letterSpacing="0.2em" fill={INK}>
            IN THE DAX
          </text>
        </g>
      )}
    </Stage>
  );
};

/** l15 — The share price falls off a cliff: €104 → €1; investors slump. */
export const Shares: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const fl = Wd('l15', 'fell');
  const nothing = Wd('l15', 'nothing');
  const vals = [0.82, 0.86, 0.8, 0.84, 0.88, 0.83, 0.85, 0.82, 0.86, 0.84, 0.5, 0.22, 0.08, 0.04, 0.03, 0.02];
  const p = interpolate(g, [from, fl, nothing + 4], [0.25, 0.62, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const crash = prog(g, fl + 6, nothing, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.02, y: 0}, {f: dur, s: 1.12, y: 40}]} origin="60% 60%" shake={(f) => (f + from > fl + 8 && f + from < fl + 22 ? 7 : 0)}>
      <Room horizon={1640} />
      <ChartFrame x={140} y={720} w={800} h={560} title="WIRECARD SHARE · JUNE 2020" />
      <LineChart x={140} y={720} w={800} h={560} vals={vals} p={p} glow />
      <AnimatedCounter g={g} a={fl} b={nothing + 4} from0={104} to={1} prefix="€" x={560} y={1460} w={380} s={0.95} />
      {Array.from({length: 7}).map((_, i) => (
        <MiniPerson key={i} x={150 + i * 130} y={1780 + (i % 2) * 40} s={1.5} pose={crash > 0.3 + (i % 3) * 0.1 ? 'sad' : 'stand'} rim={0.8} />
      ))}
    </Stage>
  );
};

// ── THE MEN AT THE TOP ────────────────────────────────────────

/** l16 — Police lights; two officers lead the former CEO away. He has denied the allegations. */
export const Braun: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const ar = Wd('l16', 'arrested');
  const dn = Wd('l16', 'denied');
  const cops = prog(g, from, ar + 4, easeOut);
  const cuff = prog(g, ar - 2, ar + 8, easeOut);
  const blue = 0.5 + 0.5 * Math.sin(g / 3);
  const shake = g > dn ? Math.sin((g - dn) / 2.5) * 9 * (1 - prog(g, dn, dn + 24)) : 0;
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: dn - from, s: 1.1, y: 10}, {f: dur, s: 1.24, y: 40}]} origin="50% 62%">
      <Room horizon={1500} />
      <ellipse cx={120} cy={760} rx={420} ry={420} fill="url(#glow)" opacity={0.6 * blue} />
      <ellipse cx={960} cy={760} rx={420} ry={420} fill="url(#glowInk)" opacity={0.6 * (1 - blue)} />
      <Person x={540} y={1800} s={0.95} coat="jacket" pose={{bob: breath(g), la: [10 + 18 * cuff, -20 + 60 * cuff], ra: [10 + 18 * cuff, -20 + 60 * cuff], head: shake}} rim={1} />
      <g opacity={1 - prog(g, dn + 4, dn + 16)}>
        <Person x={-60 + 330 * cops} y={1830} s={0.92} hat coat="coat" pose={{bob: breath(g, 1), ra: [40, 50]}} rim={0.9} />
        <Person x={1140 - 330 * cops} y={1830} s={0.92} hat coat="coat" pose={{bob: breath(g, 2), la: [40, 50]}} rim={0.9} rimSide={1} />
      </g>
      <CalloutLabel g={g} at={ar + 2} text="MARKUS BRAUN" sub="FORMER CEO" x={540} y={680} tx={540} ty={1140} w={480} />
      <FocusRing g={g} at={dn} x={540} y={1450} w={360} h={700} />
    </Stage>
  );
};

/** l17 — The number two's photo card; a private jet climbs into the night sky: Vienna → Minsk. */
export const JetShot: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const fl = Wd('l17', 'fled');
  const t = prog(g, fl - 6, from + dur + 6, (x) => x);
  const jx = -380 + 1700 * t;
  const jy = 1560 - 760 * t - 120 * t * t;
  return (
    <Stage cam={[{f: 0, s: 1.0, x: 0}, {f: dur, s: 1.06, x: -30}]} origin="50% 55%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" />
      {Array.from({length: 40}).map((_, i) => (
        <circle key={i} cx={(i * 263) % 1100} cy={560 + ((i * 151) % 900)} r={1.5 + (i % 3)} fill={INK} opacity={0.2 + 0.3 * Math.abs(Math.sin(g / 20 + i))} />
      ))}
      <Skyline g={g} base={1900} seed="jet" n={11} x0={-120} dx={120} lit={0.5} />
      <path d={`M${jx - 330},${jy + 10} L${jx - 900},${jy + 330}`} stroke={INK} strokeWidth={10} strokeLinecap="round" opacity={0.12} />
      <Jet x={jx} y={jy} s={0.75} r={-24 - 6 * t} />
      <PhotoCard x={280} y={770} r={-4} s={1.25} label="MARSALEK" />
      <Chip g={g} at={Wd('l17', 'two') - 2} x={280} y={1010} text="COO · NO. 2" size={28} solid />
      <Chip g={g} at={Wd('l17', 'Belarus') - 3} x={700} y={1500} text="VIENNA → MINSK" size={32} />
      <Chip g={g} at={Wd('l17', 'Belarus') + 6} x={700} y={1600} text="19 JUNE 2020" size={26} solid />
    </Stage>
  );
};

/** l18 — The photo dissolves: the face slot is empty. */
export const Vanish: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const d = Wd('l18', 'disappeared');
  const gone = prog(g, d - 2, d + 14, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.1}, {f: dur, s: 1.22}]} origin="50% 55%">
      <Room horizon={1700} />
      <g transform="translate(540,1080) scale(2.2) rotate(-3)">
        <rect x={-96} y={-116} width={200} height={250} fill="#000" opacity={0.5} filter="url(#blur4)" />
        <rect x={-100} y={-120} width={200} height={250} fill={tone(0.85)} />
        <rect x={-84} y={-104} width={168} height={170} fill={tone(0.25)} />
        <g opacity={1 - gone}>
          <circle cx={0} cy={-38} r={34} fill={tone(0.08)} />
          <path d="M-62,66 Q-62,4 0,4 Q62,4 62,66 Z" fill={tone(0.08)} />
        </g>
        <text y={2} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={90} fill={ACCENT} opacity={gone}>
          ?
        </text>
        <text x={0} y={106} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={20} letterSpacing="0.08em" fill={tone(0.15)}>
          JAN MARSALEK
        </text>
      </g>
      {Array.from({length: 26}).map((_, i) => {
        const t = prog(g, d - 2 + (i % 6), d + 26 + (i % 6));
        if (t <= 0 || t >= 1) return null;
        const a = noise1(`v${i}`, 1) * Math.PI;
        return <rect key={i} x={540 + Math.cos(a) * 60 + Math.cos(a) * 420 * t} y={1000 - 200 * t + Math.sin(a) * 80} width={14} height={14} fill={tone(0.3)} opacity={1 - t} />;
      })}
    </Stage>
  );
};

/** l19 — Map: Vienna → Minsk, then a dashed "?" route on to Moscow; a wanted poster slides up. */
export const Russia: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const ru = Wd('l19', 'Russia');
  const st = Wd('l19', 'still');
  const fx = (CITY.vienna[0] + CITY.moscow[0]) / 2;
  const fy = (CITY.vienna[1] + CITY.moscow[1]) / 2;
  const poster = prog(g, st - 8, st + 8, easeOut);
  return (
    <Stage
      cam={[
        {f: 0, s: 2.4, x: 540 - fx, y: 860 - fy},
        {f: dur, s: 2.7, x: 540 - fx - 20, y: 860 - fy},
      ]}
      origin={`${(fx / 1080) * 100}% ${(fy / 1920) * 100}%`}
      over={
        <Over>
          <g transform={`translate(0,${(1 - poster) * 900})`} opacity={poster}>
            <Wanted x={540} y={1420} s={0.72} r={-3} g={g} sub={prog(g, st + 4, st + 12)} />
          </g>
        </Over>
      }
    >
      <DotMap g={g} />
      <Route a={CITY.vienna} b={CITY.minsk} p={1} lift={40} w={3} />
      <Route a={CITY.minsk} b={CITY.moscow} p={prog(g, ru - 10, ru + 8, easeInOut)} lift={30} dashed g={g} w={3} />
      <City x={CITY.vienna[0]} y={CITY.vienna[1]} label="VIENNA" on={1} g={g} side={-1} size={13} />
      <City x={CITY.minsk[0]} y={CITY.minsk[1]} label="MINSK" on={1} g={g} side={-1} dy={-14} size={13} />
      <MapPin g={g} at={ru} x={CITY.moscow[0]} y={CITY.moscow[1]} s={0.32} />
      <City x={CITY.moscow[0]} y={CITY.moscow[1]} label="RUSSIA?" on={prog(g, ru, ru + 6)} g={g} side={1} dy={-24} size={14} />
    </Stage>
  );
};

// ── THE LESSON ────────────────────────────────────────────────

/** l20 — Years tick by while people walk past the glowing tower without looking up. */
export const Why: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const year = 2015 + Math.min(5, Math.floor(prog(g, from + 4, Wd('l20', 'years') + 4, (x) => x) * 5.99));
  return (
    <Stage cam={[{f: 0, s: 1.12, y: 0}, {f: dur, s: 1.02, y: 0}]} origin="50% 60%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.5} />
      <rect x={-300} y={1700} width={1680} height={500} fill={tone(0.05)} />
      <GlassTower x={540} y={1700} g={g} w={340} h={960} label="WIRECARD" />
      {Array.from({length: 8}).map((_, i) => {
        const x = ((i * 170 + (g - from) * (i % 2 ? 4 : -4)) % 1400 + 1400) % 1400 - 160;
        return (
          <g key={i} transform={`translate(${x},${1790 + (i % 2) * 50}) scale(${i % 2 ? -1 : 1},1)`}>
            <MiniPerson x={0} y={0} s={1.6} pose="stand" r={Math.sin(g / 3 + i) * 3} />
          </g>
        );
      })}
      <g transform="translate(540,630)">
        <rect x={-150} y={-56} width={300} height={112} rx={14} fill={BG} opacity={0.9} />
        <rect x={-150} y={-56} width={300} height={112} rx={14} fill="none" stroke={ACCENT} strokeWidth={5} />
        <text y={26} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={74} fill={INK} style={{fontVariantNumeric: 'tabular-nums'}}>
          {year}
        </text>
      </g>
    </Stage>
  );
};

/** l21 — Three panels in one pan: the auditor signs off, the regulator turns away, investors cheer. */
export const Blind: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const so = Wd('l21', 'signed');
  const rg = Wd('l21', 'Regulators');
  const lk = Wd('l21', 'away');
  const iv = Wd('l21', 'Investors');
  const bl = Wd('l21', 'believed');
  const turn = prog(g, lk - 4, lk + 6, easeInOut);
  const vals = Array.from({length: 14}).map((_, i) => 0.15 + i * 0.06 + Math.sin(i) * 0.03);
  return (
    <Stage
      cam={[
        {f: 0, s: 1.0, x: 0},
        {f: rg - from - 8, s: 1.0, x: 0},
        {f: rg - from + 4, s: 1.0, x: -1080},
        {f: iv - from - 8, s: 1.0, x: -1080},
        {f: iv - from + 4, s: 1.0, x: -2160},
        {f: dur, s: 1.06, x: -2160},
      ]}
      origin="50% 60%"
    >
      <rect x={-600} y={-300} width={3800} height={1960} fill="url(#wall)" />
      <rect x={-600} y={1600} width={3800} height={600} fill="url(#floor)" />
      {/* panel 1: auditor */}
      <Lamp x={540} y={560} g={g} spread={460} />
      <Table x={600} y={1500} w={700} depth={200} />
      <Doc x={640} y={1180} w={520} h={600} r={-3} s={0.66} title="ANNUAL REPORT" rows={['REVENUE', 'PROFIT', 'CASH']} />
      <Stamp g={g} at={so + 2} x={650} y={1200} text="APPROVED" r={-10} s={0.6} />
      <Person x={250} y={1800} s={0.85} coat="suit" pose={{bob: breath(g), ra: [80 - 40 * prog(g, so, so + 6), 110], la: [10, 8], head: 8}} rim={1} />
      {/* panel 2: regulator */}
      <g transform="translate(1080,0)">
        <Building x={720} y={1600} s={0.7} label="REGULATOR" glow={0.3} />
        <GlassTower x={160} y={1600} s={0.5} g={g} w={380} h={1100} label="WIRECARD" />
        <Person x={520} y={1840} s={0.9} coat="suit" flip={turn > 0.5} pose={{bob: breath(g, 2), la: [10, 8], ra: [10, 8], head: 4 * turn}} rim={1} />
      </g>
      {/* panel 3: investors */}
      <g transform="translate(2160,0)">
        <ChartFrame x={180} y={740} w={720} h={460} title="WIRECARD SHARE" />
        <LineChart x={180} y={740} w={720} h={460} vals={vals} p={prog(g, iv - 4, bl + 14, easeOut)} glow />
        {Array.from({length: 7}).map((_, i) => (
          <MiniPerson key={i} x={150 + i * 130} y={1760 + (i % 2) * 40} s={1.6} pose={g > bl - 2 + (i % 3) * 2 ? 'cheer' : 'stand'} rim={0.8} />
        ))}
      </g>
    </Stage>
  );
};

/** l22 — The tower stands in full light; crowds walk right past it. */
export const Lesson: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const bf = Wd('l22', 'biggest');
  const lit = prog(g, bf - 6, bf + 10, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.3, y: 120}, {f: dur, s: 1.0, y: 0}]} origin="50% 70%">
      <Room horizon={1720} />
      <Beam x0={540} y0={300} x1={540} y1={1720} r={420} o={0.4 + 0.6 * lit} />
      <GlassTower x={540} y={1720} g={g} w={360} h={1080} label="WIRECARD" />
      <rect x={-300} y={-300} width={1680} height={2520} fill={BG} opacity={0.35 * (1 - lit)} />
      {Array.from({length: 10}).map((_, i) => {
        const dir = i % 2 ? 1 : -1;
        const x = ((i * 140 + (g - from) * 3 * dir) % 1400 + 1400) % 1400 - 160;
        return (
          <g key={i} transform={`translate(${x},${1810 + (i % 3) * 36}) scale(${dir},1)`}>
            <MiniPerson x={0} y={0} s={1.4} pose="stand" />
          </g>
        );
      })}
    </Stage>
  );
};

/** l23 — The checklist: audited ✓, regulated ✓ — cash verified stays empty. */
export const Checked: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const nv = Wd('l23', 'never');
  const mag = prog(g, nv - 6, nv + 8, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.16, y: 40}]} origin="50% 66%">
      <Room horizon={1500} />
      <g transform="translate(540,1180) rotate(-2)">
        <rect x={-380} y={-430} width={760} height={860} fill="#000" opacity={0.5} filter="url(#blur10)" />
        <rect x={-390} y={-440} width={780} height={860} fill="url(#paper)" />
        <text x={-320} y={-330} fontFamily={FONT} fontWeight={800} fontSize={44} letterSpacing="0.12em" fill={tone(0.15)}>
          CHECKLIST
        </text>
        <line x1={-320} y1={-300} x2={320} y2={-300} stroke={tone(0.3)} strokeWidth={4} />
        <CheckRow x={-320} y={-220} label="AUDITED" checked={prog(g, from, from + 8)} />
        <CheckRow x={-320} y={-60} label="APPROVED" checked={prog(g, from + 6, from + 14)} />
        <CheckRow x={-320} y={100} label="CASH VERIFIED" checked={0} hi={prog(g, nv, nv + 8) * (0.7 + 0.3 * Math.sin(g / 4))} />
      </g>
      <Magnifier x={250} y={1290 - 30 * mag} s={0.75 * mag} r={30} />
    </Stage>
  );
};

/** Final card. */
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
        <div style={{fontSize: 108, fontWeight: 800, lineHeight: 1.04, letterSpacing: '-0.03em', color: INK, opacity: t1, transform: `translateY(${(1 - t1) * 30}px)`, filter: `blur(${(1 - t1) * 8}px)`, textShadow: '0 8px 30px rgba(0,0,0,0.9)'}}>
          THE <span style={{color: ACCENT}}>WIRECARD</span> SCANDAL
        </div>
        <div style={{height: 6, width: 520 * line, background: ACCENT, margin: '44px auto 40px', borderRadius: 3, boxShadow: `0 0 24px ${acc(0.7)}`}} />
        <div style={{fontSize: 52, fontWeight: 800, letterSpacing: '0.08em', color: INK, opacity: t2, transform: `translateY(${(1 - t2) * 20}px)`}}>
          CHECK THE <span style={{color: ACCENT}}>CASH.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const End: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  return (
    <Stage cam={[{f: 0, s: 1.0}, {f: dur, s: 1.08}]} origin="50% 60%">
      <Room horizon={1720} />
      <GlassTower x={540} y={1720} g={g} w={360} h={1080} label="WIRECARD" off={1} glow={0.3} />
    </Stage>
  );
};

