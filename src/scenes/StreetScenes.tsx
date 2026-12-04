import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {HoodedBust} from '../art/HoodedBust';
import {Street} from '../art/Street';
import {Walker} from '../art/Walker';
import {AnimatedCounter} from '../components/AnimatedCounter';
import {CalloutLabel} from '../components/CalloutLabel';
import {MapPin} from '../components/MapPin';
import {Rain} from '../components/Rain';
import {easeInOut, easeOut, prog} from '../anim';
import {SceneDef} from '../scenes';
import {ACCENT, BG, FONT, INK, acc, bg, ink} from '../theme';
import {Stage} from './Stage';

type P = {sc: SceneDef};

type Crowd = {x0: number; y: number; s: number; v: number; kind: 'umbrella' | 'hood'; dir: 1 | -1; ph: number; blur?: boolean};
const CROWD: Crowd[] = [
  {x0: 80, y: 1250, s: 0.42, v: 1.1, kind: 'umbrella', dir: 1, ph: 0},
  {x0: 700, y: 1265, s: 0.45, v: -1.3, kind: 'umbrella', dir: -1, ph: 1},
  {x0: 420, y: 1240, s: 0.4, v: 0.9, kind: 'hood', dir: 1, ph: 2},
  {x0: 980, y: 1258, s: 0.43, v: -1.0, kind: 'hood', dir: -1, ph: 3},
  {x0: 160, y: 1420, s: 0.68, v: 2.1, kind: 'umbrella', dir: 1, ph: 0.5},
  {x0: 900, y: 1440, s: 0.72, v: -2.4, kind: 'umbrella', dir: -1, ph: 1.7},
  {x0: 1200, y: 1880, s: 1.25, v: -4.2, kind: 'umbrella', dir: -1, ph: 0.2, blur: true},
  {x0: -260, y: 1900, s: 1.3, v: 3.8, kind: 'hood', dir: 1, ph: 2.4, blur: true},
];

const CrowdLayer: React.FC<{f: number; p: string; front: boolean; offset?: number; skipMid?: boolean}> = ({f, p, front, offset = 0, skipMid}) => (
  <g filter={front ? `url(#${p}-blur12)` : undefined}>
    {CROWD.filter((c) => !!c.blur === front && !(skipMid && c.s > 0.5 && c.s < 1)).map((c, i) => {
      const x = c.x0 + c.v * (f + offset);
      return <Walker key={i} x={x} y={c.y} s={c.s} phase={c.ph + (f + offset) * 0.22 * Math.sign(c.v)} kind={c.kind} dir={c.dir} rim={0.22} />;
    })}
  </g>
);

/** 2 — …but somewhere, a stranger dies. */
export const StrangerScene: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  const k = sc.keyF;
  const sx = 520 + (f - k) * 1.4;
  const sy = 1560;
  const spot = prog(f, k - 2, k + 12, easeOut);
  return (
    <Stage p="stranger" cam={sc.cam} origin="50% 70%">
      <Street p="stranger" />
      <CrowdLayer f={f} p="stranger" front={false} />
      <Walker x={sx} y={sy} s={0.9} phase={f * 0.16} kind="hood" rim={0.3 + 0.4 * spot} />
      <Rain count={110} seed="r2" speed={55} opacity={0.22} />
      {/* everything but the stranger sinks into the dark */}
      <defs>
        <radialGradient id="spot2" cx={sx} cy={sy - 200} r={360} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={BG} stopOpacity={0} />
          <stop offset="60%" stopColor={BG} stopOpacity={0.25} />
          <stop offset="100%" stopColor={BG} stopOpacity={0.78} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#spot2)" opacity={spot} />
      <CrowdLayer f={f} p="stranger" front />
      <ellipse cx={sx} cy={sy - 200} rx={170} ry={250} fill="none" stroke={acc(0.9)} strokeWidth={4} strokeDasharray="14 12" opacity={spot} transform={`rotate(${f * 0.6}, ${sx}, ${sy - 200})`} />
      <CalloutLabel x={sx - 110} y={sy - 330} lx={sx - 150} ly={sy - 560} text="STRANGER" sub="SOMEWHERE · RIGHT NOW" at={k + 2} accent size={32} />
    </Stage>
  );
};

/** 3 — You don't know him. */
export const UnknownScene: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  return (
    <Stage p="unknown" cam={sc.cam} origin="50% 50%">
      <g filter="url(#unknown-blur12)">
        <Street p="unknown" horizon={1250} />
        <CrowdLayer f={f} p="unknown" front={false} offset={40} />
      </g>
      <rect width={1080} height={1920} fill={bg(0.35)} />
      <ellipse cx={540} cy={1000} rx={520} ry={520} fill="url(#unknown-warm)" opacity={0.35} />
      <HoodedBust p="unknown" x={560} y={1080} s={1.55} reveal={prog(f, 0, sc.dur)} />
      {/* question mark where the face should be */}
      <text x={560} y={1060} textAnchor="middle" fill={ink(0.1 + 0.28 * prog(f, sc.keyF, sc.keyF + 10))} fontFamily={FONT} fontWeight={800} fontSize={150}>?</text>
      <Rain count={70} seed="r3" speed={70} len={110} opacity={0.3} width={3} />
      <CalloutLabel x={420} y={1150} lx={370} ly={1420} text="UNKNOWN" sub="NAME · AGE · STORY" at={sc.keyF} accent size={30} />
    </Stage>
  );
};

/** 4 — You will never meet him. */
export const NeverScene: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  const k = sc.keyF;
  const cx = 540, cy = 1520, r = 720;
  const a = {x: 270, y: 1160};
  const b = {x: 820, y: 1500};
  const path = `M ${a.x} ${a.y - 60} Q ${(a.x + b.x) / 2} ${a.y - 360} ${b.x} ${b.y - 60}`;
  const draw = prog(f, 4, k + 14, easeInOut);
  const L = 900;
  return (
    <Stage p="never" cam={sc.cam} origin="50% 65%">
      <rect width={1080} height={1920} fill={BG} />
      <circle cx={cx} cy={cy} r={r + 40} fill={ink(0.04)} filter="url(#never-blur60)" />
      <circle cx={cx} cy={cy} r={r} fill="#0C0F15" stroke={ink(0.25)} strokeWidth={3} />
      {/* meridians / parallels, slowly rotating */}
      {new Array(9).fill(0).map((_, i) => {
        const ph = ((i / 9) * Math.PI + f * 0.006) % Math.PI;
        return <ellipse key={`m${i}`} cx={cx} cy={cy} rx={Math.abs(Math.cos(ph)) * r} ry={r} fill="none" stroke={ink(0.07)} strokeWidth={2} />;
      })}
      {new Array(7).fill(0).map((_, i) => {
        const yy = cy - r + ((i + 1) * 2 * r) / 8;
        const w = Math.sqrt(Math.max(0, r * r - (yy - cy) ** 2));
        return <ellipse key={`p${i}`} cx={cx} cy={yy} rx={w} ry={w * 0.12} fill="none" stroke={ink(0.07)} strokeWidth={2} />;
      })}
      {/* city lights */}
      {new Array(170).fill(0).map((_, i) => {
        const c = Math.floor(random(`cl${i}`) * 9); // 9 "continents" of light clusters
        const ang = random(`ca${c}`) * Math.PI * 2;
        const rr = r * (0.15 + random(`cr${c}`) * 0.7);
        const x = cx + Math.cos(ang) * rr + (random(`lx${i}`) - 0.5) * 220;
        const y = cy + Math.sin(ang) * rr + (random(`ly${i}`) - 0.5) * 160;
        if (Math.hypot(x - cx, y - cy) > r - 10) return null;
        return <circle key={i} cx={x} cy={y} r={1.5 + random(`lr${i}`) * 3} fill={ink(0.1 + random(`lo${i}`) * 0.25)} />;
      })}
      <path d={path} fill="none" stroke={ink(0.25)} strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" />
      <path d={path} fill="none" stroke={ACCENT} strokeWidth={5} strokeDasharray={`${L}`} strokeDashoffset={L * (1 - draw)} strokeLinecap="round" />
      <MapPin x={a.x} y={a.y} at={2} label="YOU" />
      <MapPin x={b.x} y={b.y} at={10} label="HIM" accent labelSide="left" />
      <g opacity={prog(f, 12, 22)} transform="translate(560, 1300)">
        <rect x={-180} y={-58} width={360} height={96} rx={14} fill={BG} fillOpacity={0.85} stroke={ink(0.4)} strokeWidth={2} />
        <AnimatedCounter from={0} to={8412} start={12} end={k + 16} suffix=" KM" textAnchor="middle" y={12} fill={INK} fontFamily={FONT} fontWeight={800} fontSize={56} letterSpacing="0.02em" />
      </g>
    </Stage>
  );
};

/** 9 — But somewhere in the world, in this very second, another life ends. */
export const EndsScene: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  const k = sc.keyF;
  const gone = prog(f, k, k + 24, easeInOut);
  const drop = prog(f, k + 2, k + 18, easeOut);
  const lampOn = (i: number, fr: number) => {
    if (i !== 1 || fr < k - 8) return 1;
    const t = fr - (k - 8);
    if (t < 10) return t % 3 === 0 ? 0.2 : 1;
    return interpolate(t, [10, 22], [0.7, 0.12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  };
  // ECG trace, scrolling left; flat after the key word
  const ecgY = 1600;
  const pts: string[] = [];
  for (let x = 0; x <= 1080; x += 6) {
    const tt = x + f * 9;
    const fx = f - (1080 - x) / 9; // frame at which this sample was "recorded"
    const alive = fx < k + 4;
    const m = tt % 240;
    let y = 0;
    if (alive) {
      if (m > 100 && m < 112) y = -18 * Math.sin(((m - 100) / 12) * Math.PI);
      else if (m >= 124 && m < 130) y = 26;
      else if (m >= 130 && m < 142) y = -130 * Math.sin(((m - 130) / 12) * Math.PI);
      else if (m >= 142 && m < 150) y = 30;
      else if (m > 170 && m < 196) y = -24 * Math.sin(((m - 170) / 26) * Math.PI);
    }
    pts.push(`${x},${ecgY + y}`);
  }
  return (
    <Stage
      p="ends"
      cam={sc.cam}
      origin="50% 72%"
      after={
        <AbsoluteFill>
          <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
            <rect x={0} y={ecgY - 170} width={1080} height={250} fill={bg(0.4)} />
            <polyline points={pts.join(' ')} fill="none" stroke={ACCENT} strokeWidth={5} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 10px ${acc(0.8)})`}} />
            <g transform={`translate(80, ${ecgY - 120})`}>
              <text fill={ACCENT} fontFamily={FONT} fontWeight={800} fontSize={40}>♥</text>
              <AnimatedCounter from={74} to={0} start={k + 2} end={k + 22} x={56} fill={INK} fontFamily={FONT} fontWeight={800} fontSize={40} />
              <text x={130} fill={ink(0.6)} fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing="0.14em">BPM</text>
            </g>
          </svg>
        </AbsoluteFill>
      }
    >
      <Street p="ends" lampOn={lampOn} />
      <CrowdLayer f={f} p="ends" front={false} offset={90} skipMid />
      {/* the person fades away; only the fallen umbrella stays */}
      <Walker x={540} y={1440} s={0.95} phase={0} still kind="umbrella" rim={0.35} umbrellaDrop={drop} bodyOpacity={1 - gone} />
      <Rain count={110} seed="r9" speed={58} opacity={0.22} />
      <rect width={1080} height={1920} fill={bg(0.35 * gone)} />
    </Stage>
  );
};
