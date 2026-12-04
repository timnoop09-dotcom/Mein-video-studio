import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ACCENT, BG, FONT, INK, amber, ink, shade} from '../theme';
import type {SceneDef} from '../scenes';
import {sec} from '../scenes';
import {Fog, Headlight, Rain, Sky, Sparks, Tracks, Vignette} from '../components/World';
import {LeverHand, Person} from '../components/People';
import {MapPin} from '../components/MapPin';
import {AnimatedCounter} from '../components/AnimatedCounter';
import {CalloutLabel} from '../components/CalloutLabel';

type P = {d: number; s: SceneDef};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, ...style}}>{children}</svg>
);
const Blur: React.FC<{px: number; dim?: number; children: React.ReactNode}> = ({px, dim = 0, children}) => (
  <AbsoluteFill style={{filter: `blur(${px}px) brightness(${1 - dim})`}}>{children}</AbsoluteFill>
);
const Glow: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 0.35}) => (
  <Svg style={{mixBlendMode: 'screen'}}>
    <defs><radialGradient id={`g${x}${y}`}><stop offset="0" stopColor={amber(o)} /><stop offset="1" stopColor={amber(0)} /></radialGradient></defs>
    <circle cx={x} cy={y} r={r} fill={`url(#g${x}${y})`} />
  </Svg>
);

// 0 — Opening: a train comes out of the fog, light racing closer, rails trembling.
export const TrainScene: React.FC<P> = ({d}) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [0, d], [2, 15], {easing: Easing.in(Easing.cubic)});
  const beam = interpolate(f, [0, d], [0.05, 0.22], clamp);
  return (
    <AbsoluteFill>
      <Sky glow={0.1 + r / 45} />
      <Tracks jitter={interpolate(f, [0, d], [0.5, 3])} />
      <Headlight r={r} beam={beam} />
      <Fog y={905} o={0.16} />
      <Sparks x={719} y={1600} at={[Math.round(d * 0.55), Math.round(d * 0.8)]} />
      <Rain n={170} />
      <Vignette o={0.75} />
    </AbsoluteFill>
  );
};

// 1 — Hook: wide shot, train light in the distance, billionaire on the tracks.
export const HookScene: React.FC<P> = ({d}) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [0, d], [12, 16], {easing: Easing.in(Easing.quad)});
  return (
    <AbsoluteFill>
      <Sky glow={0.18 + r / 60} />
      <Tracks />
      <Headlight r={r} />
      <Fog y={920} />
      <Svg><Person x={540} y={1250} s={0.5} outfit="suit" rim={1} /></Svg>
      <MapPin x={540} y={1015} label="BILLIONAIRE" at={22} scale={0.9} />
      <Rain />
      <Vignette o={0.7} />
    </AbsoluteFill>
  );
};

// 2 — You, from behind, hand reaching for the switch lever.
export const SwitchScene: React.FC<P> = ({d}) => {
  const f = useCurrentFrame();
  const reach = interpolate(f, [0, d * 0.7], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Blur px={4} dim={0.25}>
        <Sky glow={0.3} /><Tracks /><Headlight r={13} />
        <Svg><Person x={540} y={1180} s={0.34} outfit="suit" /></Svg>
        <Fog />
      </Blur>
      <Svg>
        <LeverHand angle={-12} px={830} py={1830} s={0.65} hand={false} />
        <g transform={`translate(${-30 * (1 - reach)} 0)`}><Person x={380} y={2060} s={2.3} outfit="hoodie" pose="reach" flip rim={1} /></g>
      </Svg>
      <Glow x={380} y={1200} r={420} o={0.18} />
      <Rain n={120} />
      <Vignette o={0.6} />
    </AbsoluteFill>
  );
};

// 3 — The offer: billionaire medium shot, backlit; €10,000,000 counts up.
export const OfferScene: React.FC<P> = ({d}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const box = spring({frame: f - 18, fps, config: {damping: 14}});
  return (
    <AbsoluteFill>
      <Blur px={6} dim={0.3}><Sky glow={0.35} /><Tracks /></Blur>
      <Headlight r={11} x={540} y={980} beam={0} />
      <Svg><Person x={540} y={2380} s={3.2} outfit="suit" lit={0.5} rim={1} /></Svg>
      <Rain n={90} opacity={0.3} />
      <Vignette o={0.55} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 1430, textAlign: 'center', opacity: box, transform: `scale(${0.9 + 0.1 * box})`,
        background: shade(0.82), border: `3px solid ${ACCENT}`, borderRadius: 18, padding: '22px 0 26px'}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 32, letterSpacing: 5, color: INK, opacity: 0.85}}>IF HE SURVIVES, YOU GET</div>
        <AnimatedCounter to={10000000} at={20} dur={sec(1.8)} size={112} />
      </div>
    </AbsoluteFill>
  );
};

// 4 — Close-up: hand on the rusty lever; junction diagram flips from track A to track B.
export const LeverScene: React.FC<P> = ({d, s}) => {
  const f = useCurrentFrame();
  const flipAt = sec((s.speechEnd - s.start) * 0.55);
  const pull = interpolate(f, [0, flipAt, flipAt + 10], [-30, -26, -14], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const b = interpolate(f, [flipAt, flipAt + 8], [0, 1], clamp);
  const train = interpolate(f, [0, d], [0, 1]);
  const ty = 1210 - train * 220;
  return (
    <AbsoluteFill>
      <Blur px={8} dim={0.5}><Sky glow={0.3} /><Tracks /></Blur>
      <Glow x={300} y={1300} r={600} o={0.16} />
      <Svg>
        <LeverHand angle={pull} px={470} py={1800} s={1.2} />
        {/* junction diagram */}
        <g transform="translate(0 30)">
          <rect x={650} y={680} width={380} height={560} rx={16} fill={shade(0.8)} stroke={ink(0.25)} strokeWidth={2} />
          <line x1={840} y1={1210} x2={840} y2={990} stroke={ink(0.6)} strokeWidth={8} />
          <path d="M840 990 L740 790" stroke={b ? ink(0.25 + 0.35 * (1 - b)) : ACCENT} strokeWidth={8} />
          <path d="M840 990 L940 790" stroke={b ? ACCENT : ink(0.25)} strokeWidth={8} strokeOpacity={0.25 + 0.75 * b} />
          <circle cx={740} cy={770} r={20} fill={ink(0.9)} /><circle cx={940} cy={770} r={20} fill={b ? ACCENT : ink(0.5)} />
          <text x={740} y={735} fill={INK} fontFamily={FONT} fontWeight={800} fontSize={30} textAnchor="middle">A</text>
          <text x={940} y={735} fill={b ? ACCENT : INK} fontFamily={FONT} fontWeight={800} fontSize={30} textAnchor="middle">B</text>
          <rect x={826} y={ty - 18} width={28} height={36} rx={6} fill={ACCENT} />
          <circle cx={840} cy={990} r={14} fill={BG} stroke={ACCENT} strokeWidth={4} />
        </g>
      </Svg>
      <Sparks x={470} y={1790} at={[8, 26, flipAt, flipAt + 6, flipAt + 18]} />
      <Rain n={80} opacity={0.25} />
      <Vignette o={0.6} />
    </AbsoluteFill>
  );
};

// 5 — Track B: your best friend, unaware, waving with a coffee in reach.
export const FriendScene: React.FC<P> = () => {
  const f = useCurrentFrame();
  const ring = 1 + 0.04 * Math.sin(f / 6);
  return (
    <AbsoluteFill>
      <Blur px={3} dim={0.35}><Sky glow={0.3} /><Tracks /><Headlight r={9} /><Fog /></Blur>
      <Glow x={540} y={1230} r={430 * ring} o={0.32} />
      <Svg>
        <circle cx={540} cy={1260} r={300 * ring} fill="none" stroke={amber(0.55)} strokeWidth={3} strokeDasharray="14 12" />
        <Person x={540} y={1560} s={1.15} outfit="casual" pose="wave" lit={0.6} rim={1} />
      </Svg>
      <CalloutLabel x={660} y={900} tx={600} ty={1140} title="BEST FRIEND" sub="6 years · same team" at={14} />
      <Rain n={110} />
      <Vignette o={0.65} />
    </AbsoluteFill>
  );
};

// 6 — Warm flashback: office morning, his hand on your shoulder; days tick by.
export const MemoryScene: React.FC<P> = ({d}) => {
  const f = useCurrentFrame();
  const days = ['MON 08:02', 'TUE 07:58', 'WED 08:04', 'THU 08:01', 'FRI 07:57'];
  const di = Math.min(days.length - 1, Math.floor((f / d) * days.length));
  const tick = interpolate(f % Math.ceil(d / days.length), [0, 5], [0.4, 1], clamp);
  return (
    <AbsoluteFill style={{background: BG}}>
      <Svg>
        <rect x={600} y={700} width={380} height={520} fill={amber(0.07)} stroke={ink(0.15)} strokeWidth={4} />
        {Array.from({length: 12}, (_, i) => <line key={i} x1={600} y1={730 + i * 42} x2={980} y2={730 + i * 42} stroke={ink(0.1)} strokeWidth={10} />)}
        <rect x={110} y={980} width={200} height={240} rx={10} fill={ink(0.08)} />
        <rect x={140} y={1010} width={140} height={70} rx={6} fill={shade(1)} />
        <circle cx={210} cy={1140} r={22} fill={amber(0.4)} />
      </Svg>
      <Glow x={430} y={1250} r={620} o={0.3} />
      <Svg>
        <Person x={420} y={1720} s={1.45} outfit="hoodie" lit={0.45} rim={0.9} />
        <Person x={740} y={1680} s={1.5} outfit="casual" pose="reach" lit={0.6} rim={0.9} phase={20} />
        <rect x={0} y={1460} width={1080} height={460} fill={shade(1)} />
        <rect x={0} y={1456} width={1080} height={10} fill={amber(0.55)} />
        <rect x={160} y={1360} width={230} height={100} rx={8} fill={ink(0.1)} stroke={ink(0.25)} strokeWidth={3} />
        <rect x={500} y={1410} width={34} height={46} rx={4} fill={ink(0.75)} /><rect x={550} y={1410} width={34} height={46} rx={4} fill={ink(0.75)} />
        <path d="M512 1400 q 6 -16 0 -30 M562 1400 q 6 -16 0 -30" stroke={ink(0.35)} strokeWidth={3} fill="none" />
      </Svg>
      <div style={{position: 'absolute', left: 130, top: 700, fontFamily: FONT, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: ACCENT, opacity: tick}}>{days[di]}</div>
      <AbsoluteFill style={{background: amber(0.05), mixBlendMode: 'screen'}} />
      <Vignette o={0.9} />
    </AbsoluteFill>
  );
};

// 7 — Split screen: €10 million vs. a life you know. Focus shifts left -> right.
export const ChoiceScene: React.FC<P> = ({d, s}) => {
  const f = useCurrentFrame();
  const sw = sec((s.speechEnd - s.start) * 0.42);
  const k = interpolate(f, [sw - 4, sw + 6], [0, 1], clamp);
  const jit = Math.sin(f * 2.1) * 3;
  return (
    <AbsoluteFill>
      <Sky glow={0.2} />
      <AbsoluteFill style={{clipPath: 'inset(0 540px 0 0)', filter: `brightness(${1 - 0.6 * k}) blur(${3 * k}px)`}}>
        <Glow x={270} y={1350} r={420} o={0.25} />
        <Svg><Person x={270} y={2000} s={2.1} outfit="suit" lit={0.5} rim={1} /></Svg>
        <AnimatedCounter to={10000000} from={10000000} at={0} dur={1} size={62} style={{position: 'absolute', left: 40, top: 740}} />
      </AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'inset(0 0 0 540px)', filter: `brightness(${0.4 + 0.6 * k}) blur(${3 * (1 - k)}px)`}}>
        <Glow x={810} y={1350} r={420} o={0.3} />
        <Svg><Person x={810} y={2000} s={2.1} outfit="casual" lit={0.6} rim={1} phase={30} /></Svg>
        <div style={{position: 'absolute', left: 580, right: 40, top: 740, textAlign: 'right', fontFamily: FONT, fontWeight: 900, fontSize: 62, color: INK}}>1 LIFE</div>
      </AbsoluteFill>
      <Svg><line x1={540 + jit} y1={680} x2={540 - jit} y2={1920} stroke={ACCENT} strokeWidth={5} /></Svg>
      <Rain n={90} />
      <Vignette o={0.5} />
    </AbsoluteFill>
  );
};

// 8 — Countdown: light fills the frame, hand-held shake; then the total drop-out.
export const CountdownScene: React.FC<P> = ({d, s}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const drop = sec(s.speechEnd - s.start + 0.05);
  const step = Math.floor(drop / 2);
  const n = f < step ? 3 : f < drop ? 2 : 1;
  const nStart = n === 3 ? 0 : n === 2 ? step : drop;
  const pop = spring({frame: f - nStart, fps, config: {damping: 9, stiffness: 180}});
  const r = interpolate(f, [0, drop], [16, 70], {...clamp, easing: Easing.in(Easing.cubic)});
  const dark = f >= drop;
  const pulse = 0.55 + 0.45 * Math.sin((f - drop) / 7);
  return (
    <AbsoluteFill>
      {!dark && (
        <>
          <Sky glow={0.6} /><Tracks jitter={6} /><Headlight r={r} beam={0.35} />
          <Rain n={200} opacity={0.5} />
          <Vignette o={0.5} />
        </>
      )}
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 260}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 420, lineHeight: 1, color: dark ? ACCENT : INK,
          opacity: dark ? pulse : 1, transform: `scale(${dark ? 1 : 0.6 + 0.4 * pop})`,
          textShadow: dark ? `0 0 60px ${amber(0.6)}` : '0 0 40px rgba(0,0,0,0.8)'}}>{n}</div>
      </div>
    </AbsoluteFill>
  );
};

// 9 — Open ending: silent darkness, the lever, YES / NO.
export const QuestionScene: React.FC<P> = ({d, s}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sp = s.speechEnd - s.start;
  const yes = spring({frame: f - sec(sp * 0.58), fps, config: {damping: 12}});
  const no = spring({frame: f - sec(sp * 0.82), fps, config: {damping: 12}});
  const hit = sec(sp + 0.05);
  const flash = interpolate(f, [hit, hit + 2, hit + 14], [0, 0.45, 0], clamp);
  const glow = 0.4 + 0.15 * Math.sin(f / 10);
  const btn = (label: string, k: number, filled: boolean): React.ReactNode => (
    <div style={{width: 380, height: 150, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 84,
      background: filled ? ACCENT : 'transparent', color: filled ? BG : INK, border: `5px solid ${filled ? ACCENT : INK}`,
      opacity: k, transform: `scale(${0.7 + 0.3 * k})`}}>{label}</div>
  );
  return (
    <AbsoluteFill style={{background: BG}}>
      <Glow x={540} y={1900} r={700} o={glow * 0.5} />
      <Svg><LeverHand angle={-18} px={540} py={2000} s={0.95} /></Svg>
      <div style={{position: 'absolute', top: 900, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 60}}>
        {btn('YES', yes, true)}{btn('NO', no, false)}
      </div>
      <div style={{position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, letterSpacing: 3, color: INK, opacity: no * 0.8}}>
        COMMENT YOUR ANSWER ↓
      </div>
      <AbsoluteFill style={{background: amber(flash), mixBlendMode: 'screen'}} />
      <Vignette o={0.7} />
    </AbsoluteFill>
  );
};
