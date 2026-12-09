import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame} from 'remotion';
import {easeInOut, easeOut, noise1, prog} from '../../anim';
import {BarsPanel, Bullet, Bundle, Candle, Envelope, Portrait, PrisonBlock, Rooftops, Waves} from '../../art/Narco';
import {CashStack, Lamp, Room, Table} from '../../art/Props';
import {Person, breath, walkPose} from '../../art/Person';
import {MiniPerson, Skyline} from '../../art/Ponzi';
import {Beam, DayCal, Stamp} from '../../art/Wirecard';
import {AnimatedCounter, Chip} from '../../components/Infographics';
import {ShotProps, Stage, useG} from '../../components/Stage';
import {ACCENT, BG, FONT, INK, acc, tone} from '../../theme';
import {Wd} from './timeline';

// ── PLATA O PLOMO ─────────────────────────────────────────────

const Card: React.FC<{x: number; y: number; k: number; title: string; sub: string; children: React.ReactNode}> = ({x, y, k, title, sub, children}) => (
  <g transform={`translate(${x},${y}) scale(${k})`} opacity={Math.min(1, k * 1.5)}>
    <rect x={-210} y={-300} width={420} height={600} rx={24} fill={BG} opacity={0.92} />
    <rect x={-210} y={-300} width={420} height={600} rx={24} fill="none" stroke={ACCENT} strokeWidth={5} />
    {children}
    <text y={190} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={70} letterSpacing="0.06em" fill={INK}>
      {title}
    </text>
    <text y={246} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing="0.24em" fill={ACCENT}>
      {sub}
    </text>
  </g>
);

/** l13 — Two cards: PLATA (cash) or PLOMO (a bullet). */
export const Choice: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const sv = Wd('l13', 'silver');
  const ld = Wd('l13', 'lead');
  const k1 = spring({frame: g - sv + 3, fps: 30, config: {damping: 12, stiffness: 150}});
  const k2 = spring({frame: g - ld + 3, fps: 30, config: {damping: 12, stiffness: 150}});
  return (
    <Stage cam={[{f: 0, s: 1.06, y: 0}, {f: dur, s: 1.0, y: 0}]} origin="50% 60%">
      <Room horizon={1700} />
      <g opacity={0.55}>
        <Portrait x={540} y={1920} s={1.4} hair="curly" mustache rim={0.7} />
      </g>
      {[290, 790].map((x, i) => {
        const at = Wd('l13', 'choice') - 4;
        const o = prog(g, at + i * 3, at + 8 + i * 3) * (1 - prog(g, [sv, Wd('l13', 'lead')][i] - 3, [sv, Wd('l13', 'lead')][i] + 2));
        return o > 0 ? (
          <g key={i} opacity={o}>
            <rect x={x - 210} y={820} width={420} height={600} rx={24} fill="none" stroke={ACCENT} strokeWidth={4} strokeDasharray="18 14" />
            <text x={x} y={1170} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={160} fill={ACCENT}>
              ?
            </text>
          </g>
        ) : null;
      })}
      {g >= sv - 3 && (
        <Card x={290} y={1120} k={k1} title="PLATA" sub="SILVER">
          <Bundle x={0} y={-90} s={1.25} r={-6} />
          <Bundle x={10} y={-20} s={1.25} r={4} />
        </Card>
      )}
      {g >= ld - 3 && (
        <Card x={790} y={1120} k={k2} title="PLOMO" sub="LEAD">
          <Bullet x={0} y={60} s={0.95} r={8} />
        </Card>
      )}
    </Stage>
  );
};

/** l14 — An envelope slides across the desk to an official; a bullet stands beside it. */
export const Bribe: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const br = Wd('l14', 'bribe');
  const bu = Wd('l14', 'bullet');
  const env = prog(g, br - 8, br + 6, easeOut);
  const bk = spring({frame: g - bu + 2, fps: 30, config: {damping: 10, stiffness: 200}});
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: bu - from - 4, s: 1.06, y: 10}, {f: dur, s: 1.2, y: 60}]} origin="50% 66%">
      <Room horizon={1300} />
      <Lamp x={540} y={560} g={g} spread={480} power={g > bu ? 0.7 + 0.3 * Math.abs(Math.sin(g)) : 1} />
      <Person x={540} y={1420} s={0.95} coat="suit" pose={{bob: breath(g), la: [30, 60], ra: [30, 60], head: g > bu ? -8 : 4, lean: g > bu ? -4 : 0}} rim={1} />
      <Table x={540} y={1520} w={960} depth={300} />
      <Envelope x={380 + 120 * env - (1 - env) * 700} y={1380} s={0.8} r={-6} open={env} />
      {g >= bu - 2 && <Bullet x={760} y={1420} s={0.75 * bk} />}
    </Stage>
  );
};

/** l15 — A judge, a police officer, a politician in the light; candles; the lights go out. */
export const Killed: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const kd = Wd('l15', 'killed');
  const words = [Wd('l15', 'Judges'), Wd('l15', 'police'), Wd('l15', 'politicians')];
  const labels = ['JUDGES', 'POLICE', 'POLITICIANS'];
  const xs = [220, 540, 860];
  return (
    <Stage cam={[{f: 0, s: 1.04, y: 0}, {f: dur, s: 1.14, y: 20}]} origin="50% 62%">
      <Room horizon={1560} />
      {xs.map((x, i) => {
        const on = prog(g, words[i] - 6, words[i] + 4);
        const off = prog(g, kd - 2 + i * 6, kd + 10 + i * 6);
        const light = on * (1 - off);
        return (
          <g key={i}>
            <Beam x0={x} y0={520} x1={x} y1={1560} r={170} o={light} />
            <g opacity={0.25 + 0.75 * on - 0.5 * off}>
              <Person x={x} y={1560} s={0.66} coat={i === 0 ? 'coat' : i === 1 ? 'coat' : 'suit'} hat={i === 1} pose={{bob: breath(g, i), head: i === 2 ? 4 : -4}} rim={light} />
            </g>
            <text x={x} y={1650} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} letterSpacing="0.12em" fill={INK} opacity={on * (1 - 0.6 * off)}>
              {labels[i]}
            </text>
          </g>
        );
      })}
      {Array.from({length: 7}).map((_, i) => (
        <Candle key={i} x={150 + i * 130} y={1860 + (i % 2) * 20} s={0.62} g={g} seed={i} lit={prog(g, kd + i * 2, kd + 8 + i * 2)} />
      ))}
    </Stage>
  );
};

// ── THE CATHEDRAL ─────────────────────────────────────────────

/** l16 — US bars slam, "NO EXTRADITION"; then his own prison rises on a mountain above Medellín. */
export const Deal: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const am = Wd('l16', 'American');
  const dl = Wd('l16', 'deal');
  const co = Wd('l16', 'Colombia');
  const bars = prog(g, am - 4, am + 8, easeOut);
  const away = prog(g, co - 10, co + 4, easeInOut);
  const build = prog(g, Wd('l16', 'built') - 10, Wd('l16', 'himself') + 10, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.0, x: 0, y: 0}, {f: co - from - 6, s: 1.0, x: 0, y: 0}, {f: co - from + 10, s: 1.05, x: 0, y: -20}, {f: dur, s: 1.14, x: 0, y: 40}]} origin="50% 55%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.55 * away} />
      {/* mountain + city lights */}
      <g opacity={away}>
        <path d="M-200,1600 L260,1020 L420,1110 L560,880 L760,1080 L1300,1600 Z" fill={tone(0.1)} />
        <path d="M260,1020 L420,1110 L560,880 L760,1080" fill="none" stroke={ACCENT} strokeWidth={4} opacity={0.5} />
        <rect x={-300} y={1600} width={1680} height={600} fill={tone(0.05)} />
        {Array.from({length: 70}).map((_, i) => (
          <circle key={i} cx={(i * 157) % 1100} cy={1640 + ((i * 89) % 240)} r={3 + (i % 3)} fill={ACCENT} opacity={0.3 + 0.4 * Math.abs(Math.sin(g / 20 + i))} />
        ))}
        <g transform={`translate(560,${900 + (1 - build) * 40}) scale(${0.42 * build},${0.42 * build})`} opacity={build}>
          <PrisonBlock x={0} y={0} g={g} search={0} />
        </g>
        <text x={560} y={760} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} letterSpacing="0.2em" fill={INK} opacity={build}>
          LA CATEDRAL
        </text>
      </g>
      {/* American cell */}
      <g transform={`translate(0,${-away * 1500})`}>
        <rect x={-300} y={-300} width={1680} height={2520} fill={BG} opacity={0.96 * (1 - away)} />
        <g opacity={bars} transform={`translate(540,1210) scale(${1.15 - 0.15 * bars}) translate(-540,-1210)`}>
          <BarsPanel x={170} y={620} w={740} h={1180} n={6} />
        </g>
        <Chip g={g} at={am - 2} x={540} y={1450} text="U.S. PRISON" size={36} />
      </g>
      <g opacity={1 - prog(g, co + 6, co + 16)}>
        <Stamp g={g} at={dl} x={540} y={1180} text="NO EXTRADITION" r={-8} s={0.7} />
      </g>
    </Stage>
  );
};

/** l17 — Inside: a bar, a bubbling jacuzzi, a window over the city lights. */
export const Jacuzzi: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const bar = Wd('l17', 'bar');
  const jc = Wd('l17', 'jacuzzi');
  const vw = Wd('l17', 'view');
  return (
    <Stage cam={[{f: 0, s: 1.15, x: 120}, {f: jc - from - 4, s: 1.12, x: 60}, {f: vw - from - 2, s: 1.1, x: -60}, {f: dur, s: 1.0, x: -10}]} origin="50% 60%">
      <Room horizon={1500} />
      {/* window */}
      <g>
        <rect x={180} y={620} width={720} height={560} fill={tone(0.04)} />
        <svg x={180} y={620} width={720} height={560} viewBox="0 0 720 560">
          <rect width={720} height={560} fill="url(#sky)" opacity={0.6} />
          <Skyline g={g} base={560} seed="med" n={9} x0={-30} dx={90} lit={0.5 + 0.5 * prog(g, vw - 4, vw + 10)} />
        </svg>
        <rect x={180} y={620} width={720} height={560} fill="none" stroke={tone(0.25)} strokeWidth={18} />
        <line x1={540} y1={620} x2={540} y2={1180} stroke={tone(0.25)} strokeWidth={12} />
      </g>
      {/* bar */}
      <g transform="translate(0,0)" opacity={0.4 + 0.6 * prog(g, bar - 6, bar + 4)}>
        <rect x={-40} y={1260} width={330} height={440} fill={tone(0.14)} />
        <rect x={-40} y={1260} width={330} height={10} fill={ACCENT} opacity={0.6} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${10 + i * 66},1260)`}>
            <rect x={-12} y={-110} width={24} height={110} rx={6} fill={tone(0.3)} />
            <rect x={-6} y={-140} width={12} height={34} fill={tone(0.3)} />
            <rect x={-12} y={-70} width={24} height={30} fill={ACCENT} opacity={0.5} />
          </g>
        ))}
      </g>
      {/* jacuzzi */}
      <g opacity={0.4 + 0.6 * prog(g, jc - 6, jc + 4)}>
        <ellipse cx={720} cy={1560} rx={330} ry={110} fill={tone(0.18)} />
        <ellipse cx={720} cy={1540} rx={290} ry={86} fill={acc(0.35)} />
        <g transform="translate(720,1580)">
          <Portrait x={0} y={0} s={0.5} hair="curly" mustache rim={0.8} />
        </g>
        <ellipse cx={720} cy={1580} rx={300} ry={60} fill={tone(0.18)} />
        {Array.from({length: 16}).map((_, i) => {
          const t = ((g + i * 7) % 40) / 40;
          return <circle key={i} cx={460 + ((i * 37) % 520)} cy={1530 - t * 70} r={6 + (i % 3) * 3} fill="none" stroke={INK} strokeWidth={2} opacity={(1 - t) * 0.6} />;
        })}
      </g>
    </Stage>
  );
};

/** l18 — Soldiers arrive at La Catedral; he walks out through the fence into the night. */
export const Walked: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const gv = Wd('l18', 'government');
  const wk = Wd('l18', 'walked');
  const go = prog(g, wk - 4, wk + 40, (x) => x);
  return (
    <Stage cam={[{f: 0, s: 1.0, x: 0}, {f: dur, s: 1.08, x: -60}]} origin="50% 62%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.3} />
      <rect x={-300} y={1500} width={1680} height={700} fill={tone(0.06)} />
      <PrisonBlock x={420} y={1500} s={0.7} g={g} label="LA CATEDRAL" />
      {Array.from({length: 6}).map((_, i) => {
        const x = -140 + (prog(g, gv - 6, gv + 40, easeOut) * 360) + i * 70;
        return <MiniPerson key={i} x={x} y={1700 + (i % 2) * 40} s={1.5} pose="stand" hat rim={0.8} />;
      })}
      <Person x={720 + 360 * go} y={1760} s={0.62} coat="jacket" pose={g > wk - 4 ? walkPose(g, 3.4, 1) : {bob: breath(g)}} rim={1} rimSide={1} opacity={1 - prog(g, wk + 24, wk + 40)} />
      <Chip g={g} at={from + 6} x={800} y={700} text="JULY 1992" size={34} solid />
    </Stage>
  );
};

// ── THE HUNT ──────────────────────────────────────────────────

/** l19 — Street grid of Medellín; search rings; the months tick up to 16. */
export const Hunt: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const ht = Wd('l19', 'hunted');
  return (
    <Stage cam={[{f: 0, s: 1.2, r: -4}, {f: dur, s: 1.0, r: 0}]} origin="50% 55%">
      <rect x={-300} y={-300} width={1680} height={2520} fill={tone(0.04)} />
      {Array.from({length: 18}).map((_, i) => (
        <line key={`h${i}`} x1={-200} y1={560 + i * 80} x2={1280} y2={560 + i * 80 + (i % 3) * 20} stroke={tone(0.16)} strokeWidth={i % 4 === 0 ? 10 : 4} />
      ))}
      {Array.from({length: 16}).map((_, i) => (
        <line key={`v${i}`} x1={-60 + i * 80} y1={500} x2={-60 + i * 80 + (i % 2) * 40} y2={2000} stroke={tone(0.16)} strokeWidth={i % 5 === 0 ? 10 : 4} />
      ))}
      {Array.from({length: 7}).map((_, i) => {
        const at = from + 4 + i * 12;
        const t = prog(g, at, at + 30);
        const x = 160 + ((i * 271) % 760);
        const y = 760 + ((i * 193) % 760);
        return t > 0 ? <circle key={i} cx={x} cy={y} r={40 + 160 * t} fill="none" stroke={ACCENT} strokeWidth={5} opacity={1 - t} /> : null;
      })}
      {Array.from({length: 4}).map((_, i) => (
        <g key={i}>
          <Beam x0={200 + i * 230} y0={1900} x1={240 + i * 230 + Math.sin(g / 15 + i) * 120} y1={1400} r={90} o={0.6} />
          <MiniPerson x={200 + i * 230} y={1900} s={1.6} pose="reach" hat rim={0.9} />
        </g>
      ))}
      <AnimatedCounter g={g} a={ht} b={Wd('l19', 'months') + 4} to={16} prefix="" suffix=" MONTHS" x={540} y={680} w={520} s={0.85} />
    </Stage>
  );
};

/** l20 — A phone call from a house; antenna vans triangulate the signal. */
export const Call: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const tr = Wd('l20', 'traced');
  const tri = prog(g, tr - 4, tr + 20, easeInOut);
  const hx = 560;
  const hy = 1180;
  const vans: [number, number][] = [
    [170, 1760],
    [930, 1700],
  ];
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.16, y: 30}]} origin="50% 52%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.35} />
      <Rooftops g={g} base={1500} seed="call" />
      <Waves x={hx} y={hy} g={g} r={160} o={prog(g, from + 4, from + 14)} />
      <circle cx={hx} cy={hy} r={16} fill={ACCENT} />
      {vans.map(([vx, vy], i) => (
        <g key={i}>
          <line x1={vx} y1={vy - 100} x2={vx + (hx - vx) * tri} y2={vy - 100 + (hy - vy + 100) * tri} stroke={ACCENT} strokeWidth={4} strokeDasharray="14 10" />
          <rect x={vx - 120} y={vy - 90} width={240} height={110} rx={16} fill={tone(0.18)} />
          <rect x={vx - 120} y={vy - 90} width={240} height={6} fill={ACCENT} opacity={0.6} />
          <line x1={vx} y1={vy - 90} x2={vx} y2={vy - 150} stroke={tone(0.4)} strokeWidth={6} />
          <circle cx={vx} cy={vy - 154} r={10} fill={ACCENT} opacity={Math.sin(g / 4) > 0 ? 1 : 0.3} />
          <circle cx={vx - 70} cy={vy + 24} r={26} fill={tone(0.08)} />
          <circle cx={vx + 70} cy={vy + 24} r={26} fill={tone(0.08)} />
        </g>
      ))}
      {tri > 0.98 && <circle cx={hx} cy={hy} r={70 + 10 * Math.sin(g / 3)} fill="none" stroke={ACCENT} strokeWidth={6} />}
      <Chip g={g} at={Wd('l20', 'December') - 2} x={540} y={700} text="DECEMBER 1993" size={34} solid />
    </Stage>
  );
};

/** l21 — Medellín rooftops: police on the roofs; the lone figure is gone; calendar: 2 December. */
export const Rooftop: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const dd = Wd('l21', 'died');
  const bd = Wd('l21', 'forty');
  const fade = prog(g, dd + 10, dd + 30);
  return (
    <Stage cam={[{f: 0, s: 1.1, x: 40}, {f: dur, s: 1.0, x: -20}]} origin="50% 60%">
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sky)" opacity={0.75} />
      <Rooftops g={g} base={1400} seed="roof" />
      {[150, 330, 860].map((x, i) => (
        <MiniPerson key={i} x={x} y={1100 + (i % 2) * 60} s={1.5} pose="reach" hat rim={0.9} opacity={prog(g, from + i * 6, from + 10 + i * 6)} />
      ))}
      <Person x={620} y={1150} s={0.5} coat="jacket" pose={{bob: breath(g), lean: 6}} rim={1} opacity={1 - fade} />
      <rect x={-300} y={-300} width={1680} height={2520} fill={BG} opacity={0.35 * fade} />
      <g opacity={prog(g, bd - 8, bd + 4)}>
        <DayCal x={540} y={1620} s={0.9} month="DEC" day={2} />
      </g>
      <Chip g={g} at={Wd('l21', 'birthday') - 2} x={540} y={1820} text="AGE 44" size={30} solid />
    </Stage>
  );
};

// ── THE END ───────────────────────────────────────────────────

/** l22 — A glowing mountain of cash; on "But" the light dies and bars slide down in front of it. */
export const End: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const but = Wd('l22', 'But');
  const bars = prog(g, but, but + 14, easeOut);
  const dim = prog(g, but - 4, but + 20);
  return (
    <Stage cam={[{f: 0, s: 1.1, y: 30}, {f: dur, s: 1.0, y: 0}]} origin="50% 62%">
      <Room horizon={1600} />
      <ellipse cx={540} cy={1300} rx={560} ry={420} fill="url(#glow)" opacity={0.9 * (1 - dim * 0.8)} />
      <CashStack x={430} y={1600} s={1.0} levels={[5, 4, 3, 2, 1]} lit={1 - dim * 0.6} />
      <g opacity={1 - 0.6 * dim}>
        <Chip g={g} at={Wd('l22', 'billions') - 4} x={540} y={760} text="$ BILLIONS" size={52} solid />
      </g>
      <BarsPanel x={130} y={600 - (1 - bars) * 1300} w={820} h={1300} n={7} />
    </Stage>
  );
};

export const Outro: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  return (
    <Stage cam={[{f: 0, s: 1.0}, {f: dur, s: 1.06}]} origin="50% 60%">
      <Room horizon={1720} />
      <g opacity={0.35}>
        <Portrait x={540} y={1720} s={1.4} hair="curly" mustache rim={0.4 + 0.1 * Math.sin(g / 10)} />
      </g>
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
        <div style={{fontSize: 112, fontWeight: 800, lineHeight: 1.04, letterSpacing: '-0.03em', color: INK, opacity: t1, transform: `translateY(${(1 - t1) * 30}px)`, filter: `blur(${(1 - t1) * 8}px)`, textShadow: '0 8px 30px rgba(0,0,0,0.9)'}}>
          PABLO <span style={{color: ACCENT}}>ESCOBAR</span>
        </div>
        <div style={{height: 6, width: 520 * line, background: ACCENT, margin: '44px auto 40px', borderRadius: 3, boxShadow: `0 0 24px ${acc(0.7)}`}} />
        <div style={{fontSize: 52, fontWeight: 800, letterSpacing: '0.08em', color: INK, opacity: t2, transform: `translateY(${(1 - t2) * 20}px)`}}>
          NO WAY <span style={{color: ACCENT}}>OUT.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

