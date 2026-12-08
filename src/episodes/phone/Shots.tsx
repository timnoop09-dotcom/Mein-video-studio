import React from 'react';
import {interpolate, spring} from 'remotion';
import {easeInOut, easeOut, noise1, prog, walk} from '../../anim';
import {Boy, PhoneBack} from '../../art/Boy';
import {tone} from '../../art/color';
import {FridgeFrame} from '../../art/FridgeCam';
import {Bedroom, LivingRoom} from '../../art/Rooms';
import {
  Book, Coin, Cushion, ECG, Flame, Heart, InfoCard, KeyIcon, LifeIcon, LifePhone, MissingPhone, Mom, Moth, MutedBell,
  PhotoStack, Remote, Tumbleweed, UnderBed, UnderJunk,
} from '../../art/Search';
import {CamKey} from '../../components/CameraRig';
import {CalloutLabel, Sparkles} from '../../components/Infographics';
import {Flash, Over, ShotProps, Stage, breathe, useG} from '../../components/Stage';
import {ACCENT, BG, FONT, INK} from '../../theme';
import {E} from './timeline';

// Episode 4: searching the whole house for the phone… with the phone's own flashlight.

const fc = (f: number, px: number, py: number, s: number, sx = 540, sy = 1100): CamKey => ({f, s, x: sx - 540 - (px - 540) * s, y: sy - 1056 - (py - 1056) * s});
const hit = (g: number, at: number, amp = 10, tau = 4) => (g >= at ? amp * Math.exp(-(g - at) / tau) : 0);
const sp = (g: number, at: number, damping = 12, stiffness = 180) => spring({frame: g - at, fps: 30, config: {damping, stiffness}});
const LR = {key: 0.5, dir: -1 as const, amb: 0.06};

/** Sweat drops sliding down from a point. */
const Sweat: React.FC<{x: number; y: number; g: number; s?: number}> = ({x, y, g, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[0, 1].map((i) => {
      const ph = (g / 18 + i * 0.5) % 1;
      return <path key={i} transform={`translate(${i * 40},${ph * 120})`} d="M0,-22 C10,-6 16,4 16,12 C16,22 8,28 0,28 C-8,28 -16,22 -16,12 C-16,4 -10,-6 0,-22 Z" fill="#9DC4FF" opacity={1 - ph} />;
    })}
  </g>
);

// 1 ─ About to leave. Pat, pat… the phone is gone.
export const Hook: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const pat = E('pat');
  const gone = E('gone');
  const stop = prog(g, pat - 6, pat, easeOut);
  const w = walk(g, 2.6, 1 - stop);
  const x = interpolate(g, [0, pat], [380, 520], {extrapolateRight: 'clamp', easing: easeOut});
  const patting = g >= pat - 2 && g < gone ? Math.sin((g - pat) * 0.9) : 0;
  const shock = prog(g, gone - 2, gone + 4, easeOut);
  const ph = sp(g, gone, 10, 190);
  return (
    <Stage cam={[fc(0, 470, 1260, 1.08, 540, 1180), fc(gone - from, 560, 1240, 1.14, 540, 1180), fc(gone - from + 6, 600, 1220, 1.22, 540, 1180), fc(dur, 620, 1220, 1.24, 540, 1180)]} shake={(f) => hit(f + from, gone, 12, 4)}>
      <LivingRoom lamp={1} />
      <Boy id="h" x={x} y={1700 + w.bob + breathe(g) * stop} s={1.0} light={LR}
        pose={{turn: 0.45 * (1 - stop), step: w.step, armL: stop > 0.5 ? [16 + patting * 8, 18] : [10 + w.step * 14, 8], armR: stop > 0.5 ? [16 - patting * 8, 18] : [10 - w.step * 14, 8], handL: 'open', handR: 'open', tilt: shock * -6}}
        face={shock > 0.3 ? {lid: 0, pupil: 0.5, browY: 30, browA: 16, mouth: 'o', open: 0.8, px: 0.2} : stop > 0.4 ? {lid: 0.15, px: 0, py: 0.7, browA: 10, browY: 6, mouth: 'flat'} : {lid: 0.2, mouth: 'smile', px: 0.6, browY: 2}} />
      <MissingPhone x={830} y={1040} s={ph * 0.8} o={Math.min(1, ph * 2)} r={8 - ph * 8} dash={-g * 2} />
    </Stage>
  );
};

// 2 ─ Not in your pocket: pockets inside out, a moth flutters out.
export const Pocket: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const pk = E('pocket');
  const moth = prog(g, pk - 4, pk + 30, (v) => v);
  return (
    <Stage cam={[fc(0, 540, 1720, 1.14, 540, 1300), fc(dur, 560, 1700, 1.2, 540, 1300)]}>
      <LivingRoom lamp={1} />
      <Boy id="pk" x={540} y={1950 + breathe(g)} s={1.05} light={LR}
        pose={{pockets: true, armL: [24, 12], armR: [24, 12], handL: 'open', handR: 'open', tilt: 6}}
        face={{lid: 0.3, low: 0.1, py: 0.9, px: 0.1, browA: 14, browY: 4, mouth: 'frown'}} />
      {g >= pk - 4 && <Moth x={540 + 140 * 1.05 + moth * 160 + Math.sin(moth * 14) * 40} y={1950 - 220 - moth * 520} g={g} s={1.3} o={1 - prog(g, pk + 26, pk + 34)} />}
      {[0, 1, 2, 3].map((i) => {
        const d = prog(g, from + i * 4, from + 26 + i * 4, (v) => v * v);
        return <circle key={i} cx={420 + i * 70} cy={1830 + d * 300} r={6} fill="#CFC8B8" opacity={1 - d} />;
      })}
    </Stage>
  );
};

// 3 ─ Not on the couch: cushions, coins and the remote fly.
export const Couch: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const c = E('couch');
  const fly = (t0: number, vx: number, vy: number) => {
    const t = Math.max(0, (g - t0) / 30);
    return {dx: vx * t, dy: vy * t + 2600 * t * t, r: vx * t * 0.25, on: g >= t0};
  };
  const c1 = fly(from + 2, -600, -1700);
  const c2 = fly(c - 6, -220, -1900);
  const items = [fly(c - 2, -300, -1400), fly(c, 200, -1600), fly(c + 3, 420, -1300)];
  const k = 0.18 * 1.3;
  return (
    <Stage cam={[{f: 0, s: 1.1, y: -20}, {f: dur, s: 1.16, y: -30}]} shake={(f) => hit(f + from, c, 7, 4)}>
      <LivingRoom lamp={1} />
      {/* the couch seat with its cushions gone */}
      {c1.on && <rect x={150} y={1220} width={290} height={90} rx={30} fill={tone('#253C62', k)} />}
      {c2.on && <rect x={450} y={1220} width={290} height={90} rx={30} fill={tone('#253C62', k)} />}
      <Boy id="cc" x={800} y={1700 + breathe(g)} s={0.86} light={LR}
        pose={{turn: -0.5, lean: -6, armL: [150 + Math.sin(g / 2) * 14, 30], armR: [150 - Math.sin(g / 2) * 14, 30], handL: 'open', handR: 'open'}}
        face={{lid: 0, pupil: 0.7, px: -0.8, py: 0.5, browA: 12, browY: 12, mouth: 'open', open: 0.5}} />
      {c1.on && <Cushion x={295 + c1.dx} y={1265 + c1.dy} r={c1.r} k={k} />}
      {c2.on && <Cushion x={595 + c2.dx} y={1265 + c2.dy} r={c2.r} k={k} />}
      {items[0].on && <Remote x={300 + items[0].dx} y={1290 + items[0].dy} r={items[0].r * 3} s={0.7} />}
      {items[1].on && <Coin x={500 + items[1].dx} y={1290 + items[1].dy} r={items[1].r} />}
      {items[2].on && <Coin x={560 + items[2].dx} y={1290 + items[2].dy} r={items[2].r} s={0.8} />}
    </Stage>
  );
};

// 4 ─ Not in the fridge… for some reason. (Episode 1 callback, seen from inside the fridge.)
export const Fridge: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const fr = E('fridge');
  const rs = E('reason');
  const px = g < fr ? 0 : Math.sin((g - fr) / 5) * 0.8 * (1 - prog(g, rs - 4, rs));
  const pizza = prog(g, rs - 2, rs + 8, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.05}, {f: dur, s: 1.12, y: 20}]}>
      <FridgeFrame open={1}>
        <Boy id="fr" x={540} y={2200 + breathe(g)} s={1.72} light={{key: 1, dir: 0}}
          pose={{tilt: px * 5, turn: px * 0.25, armL: [6, 4], armR: pizza > 0.05 ? [20 + pizza * 120, 40 + pizza * 40] : [6, 4], hold: pizza > 0.3 ? 'pizza' : null}}
          face={pizza > 0.3 ? {lid: 0.3, px: 0.6, py: -0.3, mouth: 'wavy', browA: 16, browY: 10, sparkle: 0.6} : {lid: 0.1, px, py: 0.3, mouth: 'flat', browA: 8, browY: 10}} />
      </FridgeFrame>
    </Stage>
  );
};

// 5 ─ The whole house, literally upside down.
export const Chaos: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const up = E('upside');
  const rotA = up - from - 8;
  const rotB = up - from + 14;
  const items = [
    {k: 'cushion', a: 0, r: 420}, {k: 'book', a: 1.1, r: 380}, {k: 'remote', a: 2.2, r: 440}, {k: 'cushion2', a: 3.3, r: 400},
    {k: 'book2', a: 4.3, r: 420}, {k: 'coin', a: 5.3, r: 360},
  ];
  return (
    <Stage cam={[{f: 0, s: 1.08, r: 0}, {f: rotA, s: 1.1, r: 0}, {f: rotB, s: 1.12, r: 180}, {f: dur, s: 1.12, r: 180}]} origin="50% 60%" shake={() => 4}>
      <LivingRoom lamp={1} />
      {items.map((it, i) => {
        const a = it.a + g * 0.09;
        const x = 520 + Math.cos(a) * it.r;
        const y = 1250 + Math.sin(a) * it.r * 0.7;
        const r = g * 6 + i * 40;
        if (it.k.startsWith('cushion')) return <Cushion key={i} x={x} y={y} r={r} k={0.25} c={i ? '#C98A3A' : '#4669A0'} s={0.8} />;
        if (it.k.startsWith('book')) return <Book key={i} x={x} y={y} r={r} c={i % 2 ? '#3A8A6E' : '#C9573A'} s={0.8} />;
        if (it.k === 'remote') return <Remote key={i} x={x} y={y} r={r} s={0.7} />;
        return <Coin key={i} x={x} y={y} r={r} s={1.2} />;
      })}
      <Boy id="ch" x={520} y={1700 + Math.abs(Math.sin(g / 3)) * -30} s={0.9} light={LR}
        pose={{armL: [150 + Math.sin(g / 1.5) * 20, 20], armR: [150 + Math.cos(g / 1.5) * 20, 20], step: Math.sin(g / 2), handL: 'open', handR: 'open', tilt: Math.sin(g / 4) * 8}}
        face={{lid: 0, pupil: 0.6, browY: 24, browA: 16, mouth: 'open', open: 0.8, px: Math.sin(g / 5) * 0.6}} />
    </Stage>
  );
};

// 6 ─ Heart racing: sweat, pounding heart, ECG climbing.
export const HeartShot: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const rc = E('racing');
  const fast = prog(g, rc - 6, rc + 6, easeInOut);
  const rate = 1.3 + fast * 1.9;
  const beat = Math.pow(Math.max(0, Math.sin(g * rate * 0.21)), 8);
  const bpm = Math.round(interpolate(g, [from, rc, from + dur], [78, 110, 184], {extrapolateRight: 'clamp'}));
  return (
    <Stage cam={[fc(0, 540, 1300, 1.1), fc(dur, 540, 1260, 1.22)]} shake={() => 1 + fast * 5}
      over={
        <Over>
          <ECG y={1700} g={g} rate={rate} />
          <text x={80} y={1610} fontFamily={FONT} fontWeight={900} fontSize={58} fill={INK}>
            <tspan fill={ACCENT}>{bpm}</tspan> BPM
          </text>
        </Over>
      }>
      <LivingRoom lamp={1} />
      <rect x={-400} y={-200} width={1880} height={2400} fill={BG} opacity={0.35} />
      <Boy id="hr" x={540} y={2230 + breathe(g) * 2} s={1.5} light={LR}
        pose={{armL: [10, 0], armR: [10, 0], tilt: Math.sin(g * 0.8) * 2 * fast}}
        face={{lid: 0, pupil: 0.55, px: Math.sin(g / (4 - fast * 2.5)) * 0.8, py: 0.1, browA: 18, browY: 16, mouth: 'wavy'}} />
      <Sweat x={540 + 118 * 1.5} y={2230 - 780 * 1.5} g={g} s={1.4} />
      <Sweat x={540 - 150 * 1.5} y={2230 - 760 * 1.5} g={g + 9} s={1.2} />
      <Heart x={620} y={1600} s={0.5 + beat * 0.18} />
    </Stage>
  );
};

// 7 ─ Your entire life is on that thing.
export const Life: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const lf = E('life');
  const th = E('thing');
  const kinds = ['photo', 'chat', 'card', 'music', 'pin', 'game'] as const;
  const PS = 0.75;
  const PX = 540;
  const PY = 1000;
  const lost = prog(g, th - 2, th + 10, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.02}, {f: lf - from, s: 1.06}, {f: dur, s: 1.1, y: 20}]} shake={(f) => hit(f + from, th, 6, 5)}>
      <rect x={-400} y={-200} width={1880} height={2400} fill={BG} />
      <circle cx={540} cy={1000} r={720} fill="#16203E" opacity={0.8} />
      <LifePhone x={PX} y={PY} s={PS} glow={prog(g, lf - 4, lf + 6) * (1 - lost)} lost={lost} />
      {kinds.map((kd, i) => {
        const t = prog(g, from + i * 3, from + 14 + i * 3, easeOut);
        const sx = [-300, 1380, -300, 1380, -300, 1380][i];
        const sy = [600, 700, 1100, 1200, 1500, 1500][i];
        const tx = PX + (i % 2 ? 100 : -100) * PS;
        const ty = PY + (-230 + Math.floor(i / 2) * 200) * PS;
        return <LifeIcon key={i} kind={kd} x={sx + (tx - sx) * t} y={sy + (ty - sy) * t} s={0.9 * PS} r={(1 - t) * (i % 2 ? 40 : -40)} o={1 - lost} />;
      })}
      <Sparkles g={g} n={10} seed={5} cx={540} cy={1000} rx={360} ry={420} amt={prog(g, lf - 4, lf + 6) * (1 - lost)} />
      <Boy id="lf" x={540} y={2140} s={0.78} light={{key: 0.45, dir: 0, amb: 0.06}}
        pose={{armL: [10, 0], armR: [10, 0]}}
        face={lost > 0.4 ? {lid: 0, pupil: 0.5, py: -0.8, browA: 18, browY: 18, mouth: 'o', open: 0.7} : {lid: 0.1, py: -0.8, mouth: 'smile', sparkle: 0.7, browY: 6}} />
    </Stage>
  );
};

// 8 ─ Photos. Passwords. Your streak.
export const Items: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const at = [E('photos'), E('passwords'), E('streak')];
  const inP = at.map((a) => sp(g, a - 4, 13, 170));
  const photos = Math.round(interpolate(g, [at[0], at[0] + 18], [0, 12408], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const scream = prog(g, at[2], at[2] + 6, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.0}, {f: dur, s: 1.06, y: 10}]} shake={(f) => hit(f + from, at[2], 10, 4)}>
      <rect x={-400} y={-200} width={1880} height={2400} fill={BG} />
      <circle cx={540} cy={1000} r={720} fill="#16203E" opacity={0.8} />
      <InfoCard x={540 + (1 - inP[0]) * 1100} y={640} label="PHOTOS" value={photos.toLocaleString('en-US')}><PhotoStack /></InfoCard>
      <InfoCard x={540 + (1 - inP[1]) * 1100} y={900} label="PASSWORDS" value="••••••••"><KeyIcon /></InfoCard>
      <InfoCard x={540 + (1 - inP[2]) * 1100} y={1160} s={1 + 0.08 * Math.sin(prog(g, at[2], at[2] + 10) * Math.PI)} label="STREAK" value="847 DAYS" hot><Flame g={g} /></InfoCard>
      <Boy id="it" x={540} y={2200} s={0.84} light={{key: 0.45, dir: 0, amb: 0.06}}
        pose={{armL: [120 + scream * 40, 100 - scream * 30], armR: [120 + scream * 40, 100 - scream * 30], handL: 'open', handR: 'open'}}
        face={{lid: 0, pupil: 0.5 - scream * 0.1, py: -0.6, browA: 18, browY: 16 + scream * 8, mouth: scream > 0.4 ? 'open' : 'o', open: 0.6 + scream * 0.4}} />
    </Stage>
  );
};

// 9 ─ Mom calls it…
export const MomShot: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const cl = E('call');
  const ring = g >= cl ? 1 : 0;
  return (
    <Stage cam={[fc(0, 540, 1240, 1.14), fc(dur, 560, 1220, 1.2)]}>
      <LivingRoom lamp={1} />
      <Mom x={330} y={1720} s={0.86} k={0.5} g={g} />
      {ring > 0 && [0, 1, 2].map((i) => {
        const ph = ((g - cl) / 18 + i / 3) % 1;
        return <path key={i} d={`M${330 + 86 * 0.86 + 40 + ph * 50},${1720 - 750 * 0.86 - 40 - ph * 30} a${40 + ph * 40},${40 + ph * 40} 0 0 1 0,${80 + ph * 80}`} stroke={ACCENT} strokeWidth={8} fill="none" opacity={1 - ph} strokeLinecap="round" />;
      })}
      <Boy id="mm" x={770} y={1730 + breathe(g)} s={0.86} light={LR}
        pose={{lean: -8, turn: -0.3, armL: [150, 70], armR: [10, 4], handL: 'open', tilt: -10}}
        face={{lid: 0, pupil: 0.8, px: -0.6, py: 0, browY: 14, browA: 6, mouth: 'flat'}} />
    </Stage>
  );
};

// 10 ─ It's on silent. Tumbleweed.
export const Silent: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const sl = E('silent');
  const bell = sp(g, sl - 4, 11, 180);
  const tw = prog(g, from, from + dur, (v) => v);
  return (
    <Stage cam={[fc(0, 560, 1220, 1.2), fc(dur, 700, 1200, 1.32)]}>
      <LivingRoom lamp={1} />
      <Mom x={330} y={1720} s={0.86} k={0.5} g={g} />
      <Boy id="sl" x={770} y={1730 + breathe(g)} s={0.86} light={LR}
        pose={{lean: -2, turn: -0.1, armL: [10, 4], armR: [10, 4]}}
        face={{lid: 0.5, low: 0.1, px: 0, py: 0, browY: -4, mouth: 'flat'}} />
      <Tumbleweed x={-100 + tw * 1300} y={1770 - Math.abs(Math.sin(tw * 9)) * 70} r={tw * 720} s={0.9} />
      <MutedBell x={620} y={760} s={bell * 0.8} o={Math.min(1, bell * 2)} slash={prog(g, sl + 2, sl + 10, easeOut)} />
    </Stage>
  );
};

/** His head peeking under the bed (clipped at the floor line), plus the phone-flashlight in his hand. */
const PeekFace: React.FC<{g: number; x: number; k: number; face: Parameters<typeof Boy>[0]['face']; light?: number; beamA?: number}> = ({g, x, k, face, light = 0, beamA = 0}) => {
  const s = 1.25;
  const y = 1330 + 700 * s;
  return (
    <g>
      <defs>
        <clipPath id="peekClip"><rect x={-400} y={-200} width={1880} height={1700} /></clipPath>
        <radialGradient id="beamGrad" cx="0" cy="0" r="1" gradientUnits="objectBoundingBox">
          <stop offset="0" stopColor="#FFF6D8" stopOpacity={0.75} />
          <stop offset="1" stopColor="#FFF6D8" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="coneGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF3C8" stopOpacity={0.7} />
          <stop offset="1" stopColor="#FFF3C8" stopOpacity={0} />
        </linearGradient>
      </defs>
      <g clipPath="url(#peekClip)">
        <Boy id="pf" x={x} y={y + breathe(g) * 0.5} s={s} light={{key: k, dir: 1, amb: 0.04}} pose={{armL: [8, 0], armR: [8, 0], tilt: -6}} face={face} />
      </g>
      {light > 0.01 && (
        <g>
          {/* cone toward the camera, sweeping across the floor */}
          <path transform={`rotate(${beamA} ${x + 260} 1420)`} d={`M${x + 250},1420 L${x + 270},1420 L${x + 900},2400 L${x - 700},2400 Z`} fill="url(#coneGrad)" opacity={light} />
        </g>
      )}
      {/* hand + phone (back) lying on the floor next to his face */}
      <g transform={`translate(${x + 260},1450) rotate(180) scale(1.25)`}>
        <ellipse cx={0} cy={-40} rx={38} ry={44} fill={tone('#F4C39C', k)} />
        <g opacity={1}>
          <PhoneBack k={k} on={light > 0.01} />
        </g>
        {light > 0.01 && <circle cx={22} cy={4} r={150} fill="url(#pizzaGlow)" opacity={light} />}
      </g>
    </g>
  );
};

// 11 ─ Under the bed (the camera is under the bed).
export const Bed: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const slide = prog(g, from, from + 16, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.04}, {f: dur, s: 1.1}]}>
      <UnderBed lit={0} />
      <UnderJunk lit={0} g={g} />
      <PeekFace g={g} x={interpolate(slide, [0, 1], [1300, 520])} k={0.32} face={{lid: 0.45, low: 0.35, px: -0.3, py: 0.2, browA: -10, mouth: 'flat'}} />
      <rect x={-400} y={-200} width={1880} height={2400} fill="#04060C" opacity={0.08} />
    </Stage>
  );
};

// 12 ─ …with your flashlight on.
export const Beam: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const fl = E('flash');
  const on = prog(g, fl - 2, fl + 2);
  const sweep = interpolate(g, [fl, from + dur], [24, -24], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  return (
    <>
      <Stage cam={[{f: 0, s: 1.1}, {f: dur, s: 1.06, x: -20}]}>
        <UnderBed lit={on * 0.8} />
        <UnderJunk lit={on} g={g} />
        <PeekFace g={g} x={520} k={0.32 + on * 0.48} light={on} beamA={sweep} face={{lid: 0.3, low: 0.25, px: 0.4 - sweep / 40, py: 0.5, browA: -10, browY: 2, mouth: 'flat'}} />
      </Stage>
      <Flash g={g} at={fl} amt={0.3} color="#FFF8E0" />
    </>
  );
};

// 13 ─ And then it hits you… freeze; his eyes slide to the light in his hand.
export const Hits: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const ht = E('hits');
  const look = prog(g, ht - 2, ht + 18, easeInOut);
  return (
    <Stage cam={[fc(0, 640, 1250, 1.1), fc(ht - from, 680, 1260, 1.3), fc(dur, 700, 1280, 1.62)]}>
      <UnderBed lit={0.8} />
      <UnderJunk lit={1} g={from} />
      <PeekFace g={from} x={520} k={0.8} light={1} beamA={-24} face={{lid: 0.05, low: 0, px: 0.4 + look * 0.6, py: 0.5 + look * 0.4, pupil: 1 - look * 0.4, browA: look * 16, browY: look * 18, mouth: look > 0.6 ? 'o' : 'flat', open: 0.4}} />
      <rect x={-400} y={-200} width={1880} height={2400} fill="#04060C" opacity={0.15 * look} />
    </Stage>
  );
};

// 14 ─ The flashlight… is your phone.
export const Reveal: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const ph = E('phone');
  const tp = E('turnPhone');
  const twitch = g > tp + 4 && g < tp + 12 ? 0.2 * Math.sin(g * 3) : 0;
  const x = 440;
  const y = 1820;
  const turned = g >= tp;
  const squash = Math.abs(Math.cos(prog(g, tp - 3, tp + 3) * Math.PI));
  return (
    <>
      <Stage cam={[fc(0, 560, 1200, 1.04), fc(ph - from, 600, 1160, 1.16), fc(dur, 620, 1150, 1.2)]} shake={(f) => hit(f + from, ph, 6, 5)}>
        <Bedroom />
        <rect x={-400} y={-200} width={1880} height={2400} fill="#04060C" opacity={0.25} />
        {!turned && <circle cx={x + 225} cy={y - 870} r={260} fill="url(#pizzaGlow)" opacity={0.7 + 0.3 * noise1('fl', g / 6)} style={{mixBlendMode: 'screen'}} />}
        <g transform={`translate(${x + 225},0) scale(${0.25 + 0.75 * squash},1) translate(${-(x + 225)},0)`}>
          <Boy id="rv" x={x} y={y + breathe(g)} s={1.0} light={{key: 0.65, dir: 1, amb: 0.05}}
            pose={{armL: [10, 4], armR: [150, 30], hold: turned ? 'phone' : 'phoneBack', handR: 'open', tilt: 4}}
            face={{lid: 0.42 + twitch, lidR: 0.42 - twitch, low: 0.1, px: 0.8, py: -0.7, browY: -4, browA: -4, mouth: 'flat'}} />
        </g>
        <CalloutLabel g={g} at={ph} text="YOUR PHONE" x={760} y={640} tx={x + 225} ty={y - 880} />
      </Stage>
      <Flash g={g} at={ph} amt={0.25} />
    </>
  );
};
