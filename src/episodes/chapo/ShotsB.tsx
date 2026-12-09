import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame} from 'remotion';
import {easeInOut, easeOut, noise1, prog} from '../../anim';
import {Hit, arcPath, burst, flight, flightTf, popIn, windUp, wobble} from '../../motion';
import {ImpactFlash} from '../../components/Impact';
import {AM, AmMap, Earth, Monitor, PrisonBlock, RailBike, Rooftops} from '../../art/Narco';
import {Car, Room} from '../../art/Props';
import {Person, breath} from '../../art/Person';
import {MiniPerson} from '../../art/Ponzi';
import {Beam, City, Jet, Route, Stamp, arcAt} from '../../art/Wirecard';
import {AnimatedCounter, Chip} from '../../components/Infographics';
import {ShotProps, Stage, useG} from '../../components/Stage';
import {ACCENT, BG, FONT, INK, RED, acc, tone} from '../../theme';
import {CellView} from './ShotsA';
import {Wd} from './timeline';

/** Shower floor tiles seen close up; the hole opens (0..1). */
const Tiles: React.FC<{open: number; g: number}> = ({open, g}) => (
  <g>
    {Array.from({length: 7}).map((_, r) =>
      Array.from({length: 6}).map((__, c) => (
        <rect key={`${r}-${c}`} x={60 + c * 165} y={600 + r * 190} width={157} height={182} rx={6} fill={tone(0.2 + ((r + c) % 2) * 0.03)} />
      )),
    )}
    <circle cx={540} cy={1180} r={30} fill={tone(0.1)} />
    <g transform="translate(540,1350)">
      <rect x={-170} y={-130} width={340} height={260} fill={BG} opacity={open} />
      <ellipse cx={0} cy={0} rx={220 * open} ry={170 * open} fill="url(#glow)" opacity={0.6 * open} />
      {Array.from({length: 6}).map((_, i) => (
        <rect key={i} x={-160} y={-120 + i * 44} width={20} height={6} fill={tone(0.35)} opacity={open} />
      ))}
      <g transform={`translate(${200 * open},${-60 * open - Math.sin(Math.min(1, Math.max(0, open)) * Math.PI) * 120}) rotate(${25 * open})`}>
        <rect x={-170} y={-130} width={340} height={260} rx={6} fill={tone(0.24)} />
        <rect x={-170} y={-130} width={340} height={260} rx={6} fill="none" stroke={ACCENT} strokeWidth={4} opacity={open} />
      </g>
    </g>
    <rect x={0} y={0} width={1080} height={1920} fill={INK} opacity={0.02 + 0.01 * Math.sin(g)} />
  </g>
);

/** l11 — Close on the shower floor: a tile lifts off a dark shaft. */
export const Hole: React.FC<ShotProps> = ({from, dur}) => {
  const ho = Wd('l11', 'hole');
  const H: Hit[] = [{at: ho, x: 540, y: 1350, s: 0.9}];
  const g = useG(from, H);
  // the tile shudders (anticipation), then flips off on an arc on "hole"
  const shud = g > ho - 14 && g < ho - 6 ? Math.sin(g * 2.6) * 0.04 : 0;
  const open = Math.max(shud, windUp(g, ho, {wind: 6, act: 8, amt: 0.04, over: 0.04}));
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.45, y: -120}]} origin="50% 70%">
      <rect x={-300} y={-300} width={1680} height={2520} fill={tone(0.08)} />
      <Tiles open={open} g={g} />
    </Stage>
  );
};

/** l12 — Cross-section: a tunnel runs from under the prison far out to a distant house; 1,500 m. */
export const Tunnel: React.FC<ShotProps> = ({from, dur}) => {
  const tu = Wd('l12', 'tunnel');
  const lg = Wd('l12', 'long');
  const H: Hit[] = [{at: lg + 4, x: 540, y: 1700, s: 0.8}];
  const g = useG(from, H);
  // the drill head races on in step with the counter and slams into the far end on "long"
  const len = prog(g, Wd('l12', 'one') - 2, lg + 4, easeInOut);
  const y0 = 1150;
  const ty = 1450;
  const x0 = 260;
  const x1 = 2600;
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.0, x: 0}, {f: tu - from, s: 1.0, x: 0}, {f: dur, s: 0.62, x: 0}]} origin="20% 62%">
      <rect x={-600} y={-300} width={4200} height={1500} fill="url(#sky)" opacity={0.35} />
      <Earth y0={y0} />
      <rect x={1880} y={y0} width={2000} height={1600} fill={tone(0.07)} />
      <g transform={`translate(${x0},${y0}) scale(0.55)`}>
        <PrisonBlock x={0} y={0} g={g} />
      </g>
      <rect x={x0 - 15} y={y0} width={30} height={ty - y0} fill={BG} />
      <rect x={x0} y={ty - 18} width={(x1 - x0) * len} height={36} fill={BG} />
      <rect x={x0} y={ty - 18} width={(x1 - x0) * len} height={36} fill="none" stroke={ACCENT} strokeWidth={3} />
      {len > 0 && <circle cx={x0 + (x1 - x0) * len} cy={ty} r={16} fill={ACCENT} filter="url(#goldGlow)" />}
      <g opacity={prog(g, Wd('l12', 'long') - 4, Wd('l12', 'long') + 6)}>
        <rect x={x1 - 15} y={y0} width={30} height={ty - y0} fill={BG} />
        <rect x={x1 - 110} y={y0 - 170} width={220} height={170} fill={tone(0.16)} />
        <path d={`M${x1 - 130},${y0 - 170} L${x1},${y0 - 250} L${x1 + 130},${y0 - 170} Z`} fill={tone(0.2)} />
      </g>
      <AnimatedCounter g={g} a={Wd('l12', 'one') - 2} b={Wd('l12', 'long') + 4} to={1500} prefix="" suffix=" M" x={540} y={1700} w={560} s={1.3} />
      <Chip g={g} at={Wd('l12', 'kilometers')} x={540} y={1530} text="≈10 M DEEP" size={44} />
    </Stage>
  );
};

/** l13 — Inside the tunnel: bulbs switch on, an air pipe, a motorbike on rails rolls past. */
export const Motor: React.FC<ShotProps> = ({from, dur}) => {
  const li = Wd('l13', 'lights');
  const ai = Wd('l13', 'air');
  const mo = Wd('l13', 'motorcycle');
  const H: Hit[] = [{at: mo + 6, x: 540, y: 1420, s: 0.7}];
  const g = useG(from, H);
  // the bike rolls back a little, then launches and accelerates past (stretched along its speed)
  const bk = windUp(g, mo + 6, {wind: 8, act: 12, amt: 0.05, over: 0});
  const run = bk < 1 ? bk * 0.5 : 0.5 + 0.5 * prog(g, mo + 6, from + dur + 6, easeInOut);
  const bx = -100 + 1300 * run;
  const st = g > mo - 6 && g < mo + 30 ? 0.12 : 0;
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.05, x: 0}, {f: dur, s: 1.12, x: -40}]} origin="50% 58%">
      <rect x={-300} y={-300} width={1680} height={2520} fill={tone(0.07)} />
      {/* tunnel tube */}
      <path d="M-200,900 Q540,820 1280,900 L1280,1560 Q540,1620 -200,1560 Z" fill={tone(0.12)} />
      <path d="M-200,900 Q540,820 1280,900" fill="none" stroke={tone(0.2)} strokeWidth={10} />
      {Array.from({length: 8}).map((_, i) => (
        <rect key={i} x={-120 + i * 180} y={880} width={20} height={680} fill={tone(0.16)} />
      ))}
      {/* lights */}
      <line x1={-200} y1={930} x2={1280} y2={930} stroke={tone(0.3)} strokeWidth={3} />
      {Array.from({length: 6}).map((_, i) => {
        const on = prog(g, li - 6 + i * 3, li + i * 3);
        return (
          <g key={i}>
            <ellipse cx={-40 + i * 220} cy={1060} rx={160} ry={200} fill="url(#glow)" opacity={0.6 * on} />
            <circle cx={-40 + i * 220} cy={950} r={14} fill={on > 0.5 ? INK : tone(0.3)} />
          </g>
        );
      })}
      {/* air pipe */}
      <g opacity={prog(g, ai - 6, ai + 6)}>
        <rect x={-200} y={990} width={1480} height={46} rx={23} fill={tone(0.3)} />
        <rect x={-200} y={994} width={1480} height={8} fill={ACCENT} opacity={0.5} />
      </g>
      {/* rails */}
      <rect x={-200} y={1500} width={1480} height={10} fill={tone(0.4)} />
      {Array.from({length: 18}).map((_, i) => (
        <rect key={i} x={-200 + i * 90} y={1510} width={50} height={14} fill={tone(0.22)} />
      ))}
      <g transform={`translate(${bx},1500) scale(${1 + st},${1 - st * 0.5}) translate(${-bx},-1500)`}>
        <RailBike x={bx} y={1500} s={1.3} g={g} />
      </g>
      <Chip g={g} at={mo - 2} x={540} y={720} text="MOTORBIKE ON RAILS" size={30} solid />
    </Stage>
  );
};

/** l14 — Security monitor: the audio meter spikes with hammering. */
export const Noise: React.FC<ShotProps> = ({from, dur}) => {
  const hm = Wd('l14', 'hammering');
  const H: Hit[] = [
    {at: hm, x: 540, y: 1550, s: 0.8},
    {at: hm + 9, x: 300, y: 1550, s: 0.5, flash: 0.15, shake: 8},
    {at: hm + 18, x: 780, y: 1550, s: 0.5, flash: 0.15, shake: 8},
  ];
  const g = useG(from, H);
  // the meter dips (anticipation) before it spikes on "hammering"
  const lw = Wd('l14', 'loud');
  const loud = g < lw - 4 ? 0 : g < hm - 6 ? -0.4 * Math.sin(prog(g, lw - 4, hm - 6) * Math.PI) : prog(g, hm - 6, hm, burst);
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.0}, {f: dur, s: 1.1}]} origin="50% 60%" shake={(f) => (f + from > hm - 2 && f + from < hm + 24 ? 3 : 0)}>
      <Room horizon={1700} />
      <Monitor x={110} y={640} w={860} h={640} g={g} stamp="11.07.2015">
        <g transform="scale(1,0.73)">
          <CellView w={860} h={880} g={g} px={0.84} py={0.7} show={1} />
        </g>
      </Monitor>
      <g transform="translate(110,1400)">
        <rect x={-24} y={-24} width={908} height={300} rx={18} fill={tone(0.12)} />
        <text x={10} y={20} fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing="0.2em" fill={ACCENT}>
          AUDIO
        </text>
        {Array.from({length: 40}).map((_, i) => {
          const base = 10 + 14 * Math.abs(noise1(`a${i}`, g / 3));
          const spike = Math.abs(Math.sin(g / 2.2 + i * 0.4)) > 0.6 ? 1 : 0.4;
          const h = Math.max(6, base * (1 + Math.min(0, loud)) + Math.max(0, loud) * 160 * spike * Math.abs(noise1(`b${i}`, g / 2)));
          return <rect key={i} x={10 + i * 21.5} y={150 - h / 2} width={14} height={h} rx={4} fill={loud > 0.4 ? ACCENT : tone(0.45)} />;
        })}
      </g>
    </Stage>
  );
};

/** l15 — Guards burst into the cell: the shower corner is empty, a dark hole in the floor. */
export const Gone: React.FC<ShotProps> = ({from, dur}) => {
  const gu = Wd('l15', 'guards');
  const gn = Wd('l15', 'gone');
  const H: Hit[] = [{at: gn, x: 110 + 860 * 0.85, y: 640 + 880 * 0.73, s: 0.6, col: RED}];
  const g = useG(from, H);
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.18, y: 20}]} origin="62% 60%">
      <Room horizon={1700} />
      <Monitor x={110} y={640} w={860} h={880} g={g} stamp="11.07.2015" noise={0.3}>
        <CellView w={860} h={880} g={g} show={0} hole={prog(g, from, from + 6)} />
        {[0, 1, 2].map((i) => {
          // guards crouch at the door, then burst in on curved paths
          const k = windUp(g, gu + 12 + i * 4, {wind: 5, act: 12, amt: 0.05, over: 0.04});
          const p = arcPath([60 + i * 70, 780 + i * 40], [480 + i * 70, 520 + i * 40], Math.max(0, Math.min(1.04, k)), 140);
          return (
            <g key={i} transform={`translate(${p[0]},${p[1]})`} opacity={g > gu - 12 ? 1 : 0}>
              <ellipse rx={30} ry={20} fill={tone(0.04)} />
              <circle cy={-6} r={18} fill={tone(0.5)} />
            </g>
          );
        })}
        <ellipse cx={860 * 0.85} cy={880 * 0.73} rx={90} ry={70} fill="url(#glow)" opacity={prog(g, gn - 6, gn + 4)} />
      </Monitor>
      <Beam x0={200} y0={1560} x1={110 + 860 * 0.85} y1={640 + 880 * 0.73} r={90} o={prog(g, gn - 8, gn)} />
    </Stage>
  );
};

/** l16 — Surface pan: from the prison wall to a half-built house where the tunnel comes up. */
export const House: React.FC<ShotProps> = ({from, dur}) => {
  const hs = Wd('l16', 'house');
  const H: Hit[] = [{at: hs + 2, x: 1620, y: 1380, s: 0.8}];
  const g = useG(from, H);
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.0, x: 0}, {f: hs - from - 2, s: 1.0, x: -1080}, {f: dur, s: 1.08, x: -1100}]} origin="50% 60%">
      <rect x={-600} y={-300} width={3000} height={1700} fill="url(#sky)" opacity={0.5} />
      <Earth y0={1400} />
      <PrisonBlock x={420} y={1400} s={0.8} g={g} />
      <line x1={420} y1={1600} x2={1620} y2={1600} stroke={ACCENT} strokeWidth={6} strokeDasharray="20 16" strokeDashoffset={-g * 3} />
      {/* half-built house */}
      <g transform="translate(1620,1400)">
        <rect x={-260} y={-300} width={520} height={300} fill="none" stroke={tone(0.35)} strokeWidth={14} />
        {Array.from({length: 6}).map((_, r) => (
          <rect key={r} x={-260} y={-50 * (r + 1)} width={r < 3 ? 520 : 300} height={44} fill={tone(0.18)} />
        ))}
        <rect x={-30} y={0} width={60} height={200} fill={BG} />
        <ellipse cx={0} cy={-20} rx={180} ry={120} fill="url(#glow)" opacity={0.5 + 0.3 * Math.sin(g / 6)} />
        <rect x={150} y={-420} width={16} height={420} fill={tone(0.3)} />
      </g>
      <Chip g={g} at={hs - 2} x={1620} y={900} text="1.5 KM AWAY" size={36} solid />
    </Stage>
  );
};

// ── THE MANHUNT ───────────────────────────────────────────────

const Heli: React.FC<{x: number; y: number; s?: number; g: number}> = ({x, y, s = 1, g}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={110} ry={50} fill={tone(0.2)} />
    <rect x={80} y={-14} width={160} height={22} fill={tone(0.2)} />
    <rect x={226} y={-50} width={14} height={56} fill={tone(0.2)} />
    <rect x={-60} y={44} width={140} height={8} fill={tone(0.3)} />
    <rect x={-180 * Math.abs(Math.cos(g * 1.3))} y={-60} width={360 * Math.abs(Math.cos(g * 1.3))} height={6} fill={tone(0.4)} />
    <circle cx={-80} cy={-6} r={18} fill={ACCENT} opacity={0.6} />
  </g>
);

/** l17 — Helicopters with searchlights sweep the city at night. */
export const Manhunt: React.FC<ShotProps> = ({from, dur}) => {
  const mh = Wd('l17', 'manhunt');
  const H: Hit[] = [{at: mh, x: 540, y: 1300, s: 0.9}];
  const g = useG(from, H);
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.12, y: 0}, {f: dur, s: 1.0, y: 0}]} origin="50% 55%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.4} />
      <Rooftops g={g} base={1650} seed="hunt" />
      {[0, 1].map((i) => {
        // helicopters dip, then swing in on arcs from either side and hover
        const k = windUp(g, from + 18 + i * 6, {wind: 6, act: 14, amt: 0.06, over: 0.05});
        const p = arcPath([i ? 1400 : -320, 520], [260 + i * 520, 760 + i * 80], Math.max(0, Math.min(1.05, k)), -120);
        const hx = p[0] + Math.sin(g / 30 + i) * 60;
        const hy = p[1] + Math.sin(g / 11 + i) * 8;
        return (
          <g key={i}>
            <Beam x0={hx} y0={hy + 40} x1={hx + Math.sin(g / 18 + i * 2) * 220} y1={1500} r={120} o={0.8} />
            <g transform={`rotate(${(1 - Math.min(1, Math.max(0, k))) * (i ? -14 : 14)} ${hx} ${hy})`}>
              <Heli x={hx} y={hy} s={0.8} g={g} />
            </g>
          </g>
        );
      })}
      <Chip g={g} at={Wd('l17', 'manhunt') - 4} x={540} y={1720} text="MEXICO-WIDE MANHUNT" size={40} solid />
    </Stage>
  );
};

/** l18 — Night raid: marines move in on a house in Los Mochis. */
export const Marines: React.FC<ShotProps> = ({from, dur}) => {
  const ma = Wd('l18', 'marines');
  const st = Wd('l18', 'stormed');
  const H: Hit[] = [{at: st, x: 700, y: 1400, s: 0.9, col: RED}];
  const g = useG(from, H);
  // marines crouch, then advance in bounding steps
  const adv = windUp(g, st + 4, {wind: 6, act: st + 4 - (ma - 6), amt: 0.04, over: 0.02});
  const flash = g > st && g < st + 20 ? (1 - (g - st) / 20) * (Math.sin(g * 2) > 0 ? 1 : 0.4) : 0;
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.0, x: 0}, {f: dur, s: 1.14, x: 40}]} origin="50% 62%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.3} />
      <rect x={-300} y={1600} width={1680} height={600} fill={tone(0.06)} />
      <g transform="translate(700,1600)">
        <rect x={-260} y={-380} width={520} height={380} fill={tone(0.14)} />
        <rect x={-280} y={-400} width={560} height={30} fill={tone(0.2)} />
        <rect x={-200} y={-300} width={100} height={110} fill={acc(0.4 + 0.5 * flash)} />
        <rect x={100} y={-300} width={100} height={110} fill={acc(0.3)} />
        <rect x={-50} y={-200} width={100} height={200} fill={tone(0.05)} />
      </g>
      <ellipse cx={700} cy={1300} rx={500} ry={400} fill="url(#glow)" opacity={flash} />
      {Array.from({length: 5}).map((_, i) => (
        <MiniPerson key={i} x={-120 + adv * 420 + i * 80} y={1700 + (i % 2) * 40 - Math.abs(Math.sin(adv * Math.PI * 4 + i)) * 14} s={1.7} pose="reach" hat rim={0.9} />
      ))}
      <Chip g={g} at={Wd('l18', 'Six') - 2} x={540} y={720} text="JANUARY 2016" size={36} solid />
      <Chip g={g} at={Wd('l18', 'months') + 4} x={540} y={830} text="LOS MOCHIS, SINALOA" size={26} />
    </Stage>
  );
};

/** l19 — Under the street: a figure crawls through a storm drain; up top, a car is stopped on the highway. */
export const Drain: React.FC<ShotProps> = ({from, dur}) => {
  const hw = Wd('l19', 'highway');
  const H: Hit[] = [{at: hw + 4, x: 760, y: 1260, s: 0.7, col: RED}];
  const g = useG(from, H);
  // crawl cycle: surge forward, pause, surge (never linear)
  const cr = prog(g, from + 2, hw - 4, easeInOut);
  const crawl = cr + 0.02 * Math.sin(cr * Math.PI * 10);
  const stop = prog(g, hw - 6, hw + 4, easeOut);
  const brake = wobble(g, hw + 4, 0.08, 0.8, 0.25);
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.15, y: -380}, {f: hw - from - 14, s: 1.15, y: -380}, {f: hw - from + 4, s: 1.0, y: 0}, {f: dur, s: 1.04, y: 0}]} origin="50% 60%">
      <rect x={-300} y={-300} width={1680} height={1700} fill="url(#sky)" opacity={0.35} />
      {/* highway */}
      <rect x={-300} y={1300} width={1680} height={90} fill={tone(0.16)} />
      {Array.from({length: 10}).map((_, i) => (
        <rect key={i} x={-200 + i * 170} y={1340} width={90} height={10} fill={tone(0.4)} />
      ))}
      <g transform={`translate(${420 + 300 * (1 - stop)},1310) rotate(${-6 * brake * 10}) translate(${-(420 + 300 * (1 - stop))},-1310)`}>
        <Car x={420 + 300 * (1 - stop)} y={1310} s={0.7} g={g * (1 - stop)} />
      </g>
      <g opacity={stop}>
        <Car x={820} y={1310} s={0.6} g={0} />
        <circle cx={760} cy={1210} r={16} fill={ACCENT} opacity={Math.sin(g / 2) > 0 ? 1 : 0.2} />
        <circle cx={760} cy={1210} r={80} fill="url(#glow)" opacity={Math.sin(g / 2) > 0 ? 0.8 : 0.1} />
      </g>
      <Earth y0={1390} />
      {/* drain pipe */}
      <rect x={-300} y={1660} width={1680} height={150} rx={75} fill={BG} />
      <rect x={-300} y={1660} width={1680} height={150} rx={75} fill="none" stroke={tone(0.3)} strokeWidth={8} />
      <g transform={`translate(${-100 + 900 * crawl},${1790 - Math.abs(Math.sin(g / 4)) * 6})`}>
        <ellipse cx={0} cy={-36} rx={70} ry={30} fill={tone(0.3)} />
        <circle cx={70} cy={-56} r={24} fill={tone(0.3)} />
        <path d="M-70,-36 Q-20,-80 70,-56" fill="none" stroke={ACCENT} strokeWidth={4} />
      </g>
      <Chip g={g} at={Wd('l19', 'drain') - 4} x={540} y={1960} text="STORM DRAIN" size={30} />
    </Stage>
  );
};

// ── THE END ───────────────────────────────────────────────────

/** l20 — A jet flies him from Mexico to New York. */
export const USA: React.FC<ShotProps> = ({from, dur}) => {
  const se = Wd('l20', 'sent');
  const sts = Wd('l20', 'States');
  const H: Hit[] = [{at: sts + 14, x: AM.newyork[0], y: AM.newyork[1], s: 0.5}];
  const g = useG(from, H);
  // the jet taxis back a touch, then flies its parabola and lands on "States"
  const p = Math.max(0, windUp(g, sts + 14, {wind: 6, act: sts + 14 - (se - 6), amt: 0.03, over: 0}));
  const pos = arcAt(AM.altiplano, AM.newyork, p, 120, -300);
  const prev = arcAt(AM.altiplano, AM.newyork, Math.max(0, p - 0.04), 120, -300);
  const ang = (Math.atan2(pos[1] - prev[1], pos[0] - prev[0]) * 180) / Math.PI;
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.1, y: 0}, {f: dur, s: 1.0, y: 40}]} origin="50% 50%">
      <AmMap g={g} />
      <City x={AM.altiplano[0]} y={AM.altiplano[1]} label="MEXICO" on={1} g={g} side={-1} size={26} />
      <City x={AM.newyork[0]} y={AM.newyork[1]} label="NEW YORK" on={prog(g, Wd('l20', 'United') - 4, Wd('l20', 'United') + 6)} g={g} side={-1} size={26} dy={-20} />
      <Route a={AM.altiplano} b={AM.newyork} p={p} lift={120} side={-300} />
      {p > 0 && <Jet x={pos[0]} y={pos[1]} s={0.22} r={ang} />}
      <Chip g={g} at={from + 6} x={540} y={1560} text="JANUARY 2017 · EXTRADITED" size={28} solid />
    </Stage>
  );
};

/** l21 — Courtroom: the gavel falls; LIFE. */
export const Life: React.FC<ShotProps> = ({from, dur}) => {
  const se = Wd('l21', 'sentenced');
  const lf = Wd('l21', 'life');
  const H: Hit[] = [
    {at: se + 6, x: 700, y: 990, s: 0.7},
    {at: lf + 4, x: 540, y: 1650, s: 0.8, col: RED},
  ];
  const g = useG(from, H);
  // gavel: lifts high (anticipation), strikes down on an arc, rebounds a little
  const lift = prog(g, se - 10, se - 2, easeInOut);
  const strike = prog(g, se - 2, se + 6, burst);
  const gav = g < se + 6 ? lift * (1 - strike) * 1.4 - (lift > 0 ? 0 : 0) : Math.max(0, wobble(g, se + 6, 0.25, 0.7, 0.25));
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.12, y: 20}]} origin="50% 58%">
      <Room horizon={1500} />
      <rect x={160} y={1000} width={760} height={500} fill={tone(0.14)} />
      <rect x={160} y={1000} width={760} height={10} fill={ACCENT} opacity={0.6} />
      <rect x={120} y={960} width={840} height={50} fill={tone(0.2)} />
      <Person x={540} y={1150} s={0.7} coat="coat" pose={{bob: breath(g), ra: [80 + 40 * gav, 95 + 45 * gav]}} rim={1} />
      <g transform={`translate(${700 - 30 * gav},${960 - 110 * gav}) rotate(${-50 * gav})`}>
        <rect x={-50} y={-30} width={100} height={50} rx={10} fill={tone(0.35)} />
        <rect x={-6} y={-130} width={12} height={110} fill={tone(0.35)} />
      </g>
      <text x={540} y={1300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.2em" fill={INK} opacity={0.7}>
        NEW YORK · 2019
      </text>
      <Stamp g={g} at={lf} x={540} y={1650} text="LIFE + 30 YEARS" r={-6} s={0.62} />
    </Stage>
  );
};

/** l22 — The supermax in the Colorado mountains. */
export const ADX: React.FC<ShotProps> = ({from, dur}) => {
  const sc = Wd('l22', 'secure');
  const H: Hit[] = [{at: sc, x: 540, y: 1300, s: 0.9}];
  const g = useG(from, H);
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.2, y: 60}, {f: dur, s: 1.0, y: 0}]} origin="50% 66%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.6} />
      <path d="M-300,1400 L100,900 L320,1100 L560,820 L820,1080 L1000,940 L1400,1400 Z" fill={tone(0.1)} />
      <path d="M100,900 L320,1100 L560,820 L820,1080 L1000,940" fill="none" stroke={ACCENT} strokeWidth={3} opacity={0.4} />
      <rect x={-300} y={1400} width={1680} height={800} fill={tone(0.07)} />
      <PrisonBlock x={540} y={1560} s={0.9} g={g} label="ADX FLORENCE" />
      <Chip g={g} at={Wd('l22', 'secure') - 2} x={540} y={1720} text="COLORADO · SUPERMAX" size={30} solid />
    </Stage>
  );
};

/** l23 — Under his cell: layers of concrete and steel; a dashed tunnel stops dead. */
export const End: React.FC<ShotProps> = ({from, dur}) => {
  const no = Wd('l23', 'no');
  const H: Hit[] = [{at: no, x: 680, y: 1620, s: 0.8, col: RED}];
  const g = useG(from, H);
  // the dashed tunnel accelerates toward the cell and stops dead on "no"
  const tp = prog(g, from + 4, no, burst);
  return (
    <Stage from={from} hits={H} cam={[{f: 0, s: 1.05, y: 0}, {f: dur, s: 1.0, y: 0}]} origin="50% 60%">
      <Room horizon={1100} />
      <rect x={300} y={700} width={480} height={400} fill={tone(0.12)} />
      <rect x={520} y={760} width={40} height={140} fill={acc(0.4)} />
      <Person x={430} y={1100} s={0.5} coat="jacket" pose={{bob: breath(g), head: -6}} rim={1} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={-300} y={1100 + i * 150} width={1680} height={140} fill={tone(0.16 - i * 0.02)} />
          <rect x={-300} y={1100 + i * 150} width={1680} height={6} fill={ACCENT} opacity={0.5} />
          {Array.from({length: 14}).map((_, k) => (
            <rect key={k} x={-200 + k * 110} y={1150 + i * 150} width={60} height={10} fill={tone(0.3)} />
          ))}
        </g>
      ))}
      <line x1={1200} y1={1620} x2={1200 - 520 * tp} y2={1620} stroke={ACCENT} strokeWidth={10} strokeDasharray="24 14" />
      {g >= no && (
        <g transform={`translate(${1200 - 520},1620) scale(${popIn(g, no + 1, 1)})`}>
          <path d="M-40,-40 L40,40 M40,-40 L-40,40" stroke={ACCENT} strokeWidth={14} strokeLinecap="round" />
        </g>
      )}
    </Stage>
  );
};

export const Outro: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  return (
    <Stage cam={[{f: 0, s: 1.0}, {f: dur, s: 1.06}]} origin="50% 60%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.3} />
      <g opacity={0.4}>
        <PrisonBlock x={540} y={1560} s={0.9} g={g} />
      </g>
    </Stage>
  );
};

/** Final card. */
export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const bgIn = interpolate(f, [0, 14], [0, 0.84], {extrapolateRight: 'clamp'});
  // title winds up (grows), then slams into place on frame 16 with impact frames
  const k = windUp(f, 16, {wind: 6, act: 6, amt: 0.08, over: 0.04});
  const t1 = f >= 4 ? 1 : 0;
  const sc = 1.6 - 0.6 * k;
  const line = prog(f, 18, 34, easeOut);
  const t2 = popIn(f, 30, 6);
  return (
    <AbsoluteFill style={{background: `rgba(8,8,10,${bgIn})`, alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{textAlign: 'center', marginTop: -60, padding: '0 80px'}}>
        <div style={{fontSize: 34, fontWeight: 700, letterSpacing: '0.3em', color: ACCENT, opacity: t1, marginBottom: 28}}>EXPLAINED</div>
        <div style={{fontSize: 104, fontWeight: 800, lineHeight: 1.04, letterSpacing: '-0.03em', color: INK, opacity: t1, transform: `scale(${sc})`, textShadow: '0 8px 30px rgba(0,0,0,0.9)'}}>
          THE ESCAPE OF<br /><span style={{color: ACCENT}}>EL CHAPO</span>
        </div>
        <div style={{height: 6, width: 520 * line, background: ACCENT, margin: '44px auto 40px', borderRadius: 3, boxShadow: `0 0 24px ${acc(0.7)}`}} />
        <div style={{fontSize: 52, fontWeight: 800, letterSpacing: '0.08em', color: INK, opacity: Math.min(1, t2), transform: `scale(${t2})`}}>
          NO WAY <span style={{color: ACCENT}}>UNDER.</span>
        </div>
      </div>
      <ImpactFlash g={f} hits={[{at: 16, flash: 0.3}]} />
    </AbsoluteFill>
  );
};

