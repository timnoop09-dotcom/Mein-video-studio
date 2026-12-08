import React from 'react';
import {interpolate, spring} from 'remotion';
import {easeInOut, easeOut, prog, walk} from '../../anim';
import {Boy, Face} from '../../art/Boy';
import {Kitchen} from '../../art/Kitchen';
import {
  AlarmClock, BedFront, BedTop, Blanket, BreakfastIcon, Courtroom, Gavel, HouseFront, LockScreen, MinChip, Neighbour,
  PillowFront, PillowIcon, ReachArm, RingTimer, Scale, ShowerIcon, Street, Strike, ToastSlice, Wig, Zzz,
} from '../../art/Morning';
import {Bedroom} from '../../art/Rooms';
import {CalloutLabel, GodRays, Sparkles} from '../../components/Infographics';
import {Flash, Over, ShotProps, Stage, breathe, useG} from '../../components/Stage';
import {CamKey} from '../../components/CameraRig';
import {ACCENT, BG, INK} from '../../theme';
import {E} from './timeline';

// Episode 3: the snooze button. Dawn blue light at 7:00, bright sun by 8:47.

/** Camera key that puts world point (px,py) at screen point (sx,sy) at zoom s. */
const fc = (f: number, px: number, py: number, s: number, sx = 540, sy = 1100): CamKey => ({f, s, x: sx - 540 - (px - 540) * s, y: sy - 1056 - (py - 1056) * s});
const hit = (g: number, at: number, amp = 10, tau = 4) => (g >= at ? amp * Math.exp(-(g - at) / tau) : 0);
const sp = (g: number, at: number, damping = 12, stiffness = 180) => spring({frame: g - at, fps: 30, config: {damping, stiffness}});

// Top-down bed layout: the kid lies on his back, head on the pillow.
const BX = 540;
const BY = 1330;
const BS = 0.9;
const HEAD = {x: BX, y: BY - 700 * BS};
const DAWN = 0.28;
const SUN = 0.85;
const CLOCK = {x: 80, y: 800, s: 0.44};

const asleep: Face = {lid: 1, mouth: 'o', open: 0.35, browY: -2};

/** The kid in bed seen from above, with blanket and optional reaching arm. */
const InBed: React.FC<{g: number; face: Face; k: number; lift?: number; jolt?: number; reach?: number; reachA?: number; tilt?: number}> = ({g, face, k, lift = 0, jolt = 0, reach = 0, reachA = 186, tilt = 0}) => (
  <g>
    <Boy id="bed" x={BX} y={BY - jolt + breathe(g) * 0.4} s={BS} face={face} light={{key: Math.max(k, 0.55), dir: -1, amb: 0.08}} pose={{armL: [8, 0], armR: [8, 0], tilt}} />
    {reach > 0.01 && <ReachArm x={BX - 120} y={BY - 470} a={reachA} len={40 + reach * 250} k={k} s={0.9} />}
    <Blanket top={BY - 420} k={k} lift={lift} />
  </g>
);

/** Little pink brain whispering into his ear. */
const TinyBrain: React.FC<{x: number; y: number; p: number; g: number}> = ({x, y, p, g}) => (
  <g transform={`translate(${x},${y + Math.sin(g / 6) * 6}) scale(${p})`} opacity={p > 0.02 ? 1 : 0}>
    <path d="M-90,10 C-120,-30 -90,-90 -40,-84 C-30,-120 30,-124 46,-90 C96,-100 124,-40 96,0 C120,40 80,90 30,74 C10,100 -50,96 -60,66 C-110,70 -120,30 -90,10 Z" fill="#F29BB0" />
    <path d="M-50,-50 C-30,-30 -50,-10 -30,10 M20,-70 C0,-40 30,-30 10,0 M60,-30 C40,-10 70,10 50,40" stroke="#D96F8C" strokeWidth={7} fill="none" strokeLinecap="round" />
    <ellipse cx={-26} cy={20} rx={9} ry={12} fill="#2A1020" />
    <ellipse cx={20} cy={20} rx={9} ry={12} fill="#2A1020" />
    <path d="M-16,48 C-6,56 8,56 16,48" stroke="#2A1020" strokeWidth={6} fill="none" strokeLinecap="round" />
    {/* hand cupped at the mouth */}
    <ellipse cx={-70} cy={46} rx={20} ry={16} fill="#F29BB0" stroke="#D96F8C" strokeWidth={5} />
    {/* whisper swirls toward the ear */}
    {[0, 1, 2].map((i) => {
      const ph = (g / 14 + i / 3) % 1;
      return <path key={i} d={`M${-110 - ph * 90},${40 + Math.sin(ph * 8) * 10} q-20,-16 -40,0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={1 - ph} />;
    })}
  </g>
);

/** Starburst on impact. */
const Bang: React.FC<{x: number; y: number; p: number; s?: number}> = ({x, y, p, s = 1}) => {
  if (p <= 0 || p >= 1) return null;
  const q = easeOut(p);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={1 - p}>
      {Array.from({length: 10}).map((_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.3;
        return <line key={i} x1={Math.cos(a) * (60 + q * 80)} y1={Math.sin(a) * (40 + q * 60)} x2={Math.cos(a) * (120 + q * 160)} y2={Math.sin(a) * (80 + q * 110)} stroke={ACCENT} strokeWidth={14} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Speed lines across the frame (screen space). */
const SpeedLines: React.FC<{g: number; amt: number; dir?: 1 | -1}> = ({g, amt, dir = 1}) => (
  <g opacity={amt}>
    {Array.from({length: 12}).map((_, i) => {
      const y = 520 + ((i * 397) % 1300);
      const ph = ((g * 0.09 + i * 0.37) % 1);
      const x = dir > 0 ? 1200 - ph * 1500 : -120 + ph * 1500;
      return <rect key={i} x={x} y={y} width={180 + (i % 3) * 90} height={8} rx={4} fill={INK} opacity={0.35} />;
    })}
  </g>
);

// 1 ─ 7:00, the alarm screams. Then: his eyes snap open.
export const Alarm: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const cut = E('seven') - 6;
  if (g < cut) {
    return (
      <Stage cam={[{f: 0, s: 1.3, r: -4}, {f: cut - from, s: 1.12, r: 2}]} shake={() => 7}>
        <Bedroom />
        <rect x={-400} y={-200} width={1880} height={2400} fill="rgba(8,10,22,0.6)" />
        <rect x={-400} y={1500} width={1880} height={700} fill={'#2A2238'} />
        <rect x={-400} y={1500} width={1880} height={20} fill="rgba(255,255,255,0.06)" />
        <circle cx={540} cy={1200} r={520} fill="url(#pizzaGlow)" opacity={0.45} />
        <AlarmClock x={540} y={1500} s={1.7} g={g} time="7:00" ring={1} k={0.35} />
      </Stage>
    );
  }
  const open = prog(g, cut + 1, cut + 4, easeOut);
  const j = hit(g, cut + 1, 26, 5);
  return (
    <Stage cam={[fc(0, HEAD.x - 120, HEAD.y + 140, 1.34), fc(dur, HEAD.x - 140, HEAD.y + 150, 1.28)]} shake={(f) => 2 + hit(f + from, cut + 1, 12, 5)}>
      <BedTop k={DAWN} />
      <AlarmClock x={CLOCK.x} y={CLOCK.y} s={CLOCK.s} g={g} time="7:00" ring={1} k={DAWN} />
      <InBed g={g} k={DAWN} jolt={j} face={{lid: 1 - open, pupil: 1 - open * 0.45, browY: open * 26, browA: 10, mouth: open > 0.5 ? 'o' : 'flat', open: 0.8, px: -0.5, py: -0.2}} />
    </Stage>
  );
};

// 2 ─ "Just five more minutes": eyes shut, a tiny brain whispers, his hand creeps out.
export const Whisper: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const wh = E('whisper');
  const fv = E('five');
  const brain = sp(g, wh - 4, 11, 160);
  const reach = prog(g, fv - 4, fv + 30, easeInOut);
  const chip = sp(g, fv, 10, 200);
  const snug = prog(g, from, from + 10, easeOut);
  return (
    <Stage cam={[fc(0, HEAD.x - 60, HEAD.y + 160, 1.3), fc(wh - from, HEAD.x - 40, HEAD.y + 120, 1.42), fc(fv - from, HEAD.x - 170, HEAD.y + 150, 1.32), fc(dur, HEAD.x - 240, HEAD.y + 170, 1.28)]}>
      <BedTop k={DAWN} />
      <AlarmClock x={CLOCK.x} y={CLOCK.y} s={CLOCK.s} g={g} time="7:00" ring={1} k={DAWN} />
      <InBed g={g} k={DAWN} lift={snug * 60} reach={reach} reachA={192} tilt={6 * snug}
        face={{lid: 1, low: 0.2, mouth: brain > 0.5 ? 'smile' : 'flat', browY: -4, browA: 6, blush: 0.4 * brain}} />
      <g transform={`translate(${HEAD.x - 285},${HEAD.y - 120}) scale(-1,1)`}><TinyBrain x={0} y={0} p={brain} g={g} /></g>
      <MinChip text="+5 MIN" x={CLOCK.x + 150} y={CLOCK.y - 250} s={chip * 0.85} o={Math.min(1, chip * 2)} r={-6} />
    </Stage>
  );
};

// 3 ─ SNOOZE. The hand slams down on the button.
export const Slam: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const sn = E('snooze1');
  const down = interpolate(g, [from, sn], [0, 1], {extrapolateRight: 'clamp', easing: (t) => t * t});
  const after = prog(g, sn + 4, sn + 20, easeOut);
  const press = g >= sn ? 1 - prog(g, sn + 10, sn + 22) * 0.6 : 0;
  // arm swings in from the top left; the hand lands on the button at (540, 1050)
  const PX = 250;
  const PY = 200;
  const ang = (Math.atan2(1050 - PY, 540 - PX) * 180) / Math.PI;
  const full = (Math.hypot(540 - PX, 1050 - PY) / 1.2) - 58;
  const len = full - (1 - down) * 300 - after * 70;
  return (
    <>
      <Stage cam={[{f: 0, s: 1.08, y: 20}, {f: sn - from, s: 1.14, y: 30}, {f: dur, s: 1.2, y: 40}]} shake={(f) => hit(f + from, sn, 22, 4)}>
        <Bedroom />
        <rect x={-400} y={-200} width={1880} height={2400} fill="rgba(8,10,22,0.55)" />
        <rect x={-400} y={1500} width={1880} height={700} fill={'#2A2238'} />
        <circle cx={540} cy={1250} r={520} fill="url(#pizzaGlow)" opacity={g < sn ? 0.4 : 0.15} />
        <AlarmClock x={540} y={1500} s={1.4} g={g} time="7:00" ring={g < sn ? 1 : 0} press={press} k={0.35} dim={g >= sn ? 0.3 : 0} />
        <ReachArm x={PX} y={PY} a={ang} len={len} k={0.35} s={1.2} />
        <Bang x={540} y={1060} p={prog(g, sn, sn + 12)} s={1.4} />
        <Zzz x={720} y={900} g={g} amt={prog(g, sn + 10, sn + 22)} s={1.2} />
      </Stage>
      <Flash g={g} at={sn} amt={0.35} />
    </>
  );
};

// 4 ─ Five minutes later… rings again. Snooze.
export const Later: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const lt = E('later');
  const sn = E('snooze2');
  const ring = g >= lt - 3 && g < sn ? 1 : 0;
  const reach = prog(g, sn - 5, sn, easeOut) * (1 - prog(g, sn + 14, sn + 28, easeInOut) * 0.7);
  const wake = prog(g, lt - 2, lt + 4) * (1 - prog(g, sn + 6, sn + 14));
  const time = g >= lt - 3 ? '7:05' : '7:00';
  const flip = prog(g, lt - 3, lt + 3);
  return (
    <>
      <Stage cam={[fc(0, HEAD.x - 60, HEAD.y + 200, 1.08), fc(lt - from, HEAD.x - 140, HEAD.y + 160, 1.22), fc(sn - from, HEAD.x - 260, HEAD.y + 150, 1.3), fc(dur, HEAD.x - 280, HEAD.y + 160, 1.34)]}
        shake={(f) => (ring ? 4 : 0) + hit(f + from, sn, 18, 4)}>
        <BedTop k={DAWN + 0.06} sun={0.2} />
        <AlarmClock x={CLOCK.x} y={CLOCK.y} s={CLOCK.s * (1 + 0.15 * Math.sin(flip * Math.PI))} g={g} time={time} ring={ring} press={g >= sn ? 1 - prog(g, sn + 8, sn + 18) : 0} k={DAWN + 0.06} />
        <InBed g={g} k={DAWN + 0.06} lift={50} reach={reach} reachA={194} tilt={6}
          face={wake > 0.3 ? {lid: 0.55, low: 0.3, mouth: 'frown', browA: -14, browY: -4} : asleep} />
        <Zzz x={HEAD.x + 120} y={HEAD.y - 80} g={g} amt={1 - wake} />
        <Bang x={CLOCK.x + 20} y={CLOCK.y - 150} p={prog(g, sn, sn + 12)} s={0.8} />
      </Stage>
      <Flash g={g} at={sn} amt={0.3} />
    </>
  );
};

// 5 ─ Negotiating like a lawyer: wig on, finger up, the alarm clock presides.
export const Lawyer: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const ng = E('nego');
  const lw = E('lawyerW');
  const wig = sp(g, ng - 6, 11, 150);
  const point = prog(g, ng + 2, ng + 10, easeOut);
  const gavel = g < lw - 6 ? 0 : g < lw ? prog(g, lw - 6, lw) : 1 - prog(g, lw + 4, lw + 14) * 0.6;
  const bx = 420;
  const by = 1820;
  const s = 1.0;
  return (
    <Stage cam={[fc(0, 560, 1180, 1.04), fc(lw - from, 520, 1160, 1.12), fc(dur, 500, 1150, 1.16)]} shake={(f) => hit(f + from, lw, 14, 4)}>
      <Courtroom k={0.6} />
      <AlarmClock x={860} y={960} s={0.5} g={g} time="7:10" ring={0} k={0.6} r={-4} />
      <Gavel x={700} y={950} a={gavel} s={0.8} />
      <Bang x={760} y={760} p={prog(g, lw, lw + 10)} s={0.6} />
      <BedFront top={1460} k={0.55} part="head" />
      <PillowFront x={bx + 20} y={1180} k={0.6} />
      <Boy id="lw" x={bx} y={by + breathe(g)} s={s} light={{key: 0.62, dir: 1, amb: 0.05}}
        pose={{lean: -4, tilt: -6 + point * 4, armL: [12, 10], armR: [40 + point * 112, -10 - point * 30], handR: point > 0.4 ? 'point' : 'fist'}}
        face={{lid: 0.38, low: 0.2, browAL: 4, browAR: -18, browY: 6, mouth: 'smile', px: 0.4, py: -0.2, blush: 0.2}} />
      <BedFront top={1460} k={0.55} />
      <g transform={`translate(${bx + 16},${by - 920 * s - (1 - wig) * 260}) rotate(${(1 - wig) * -20})`} opacity={Math.min(1, wig * 2.5)}>
        <Wig s={1.0} />
      </g>
    </Stage>
  );
};

/** Shared negotiation scale; state comes from the two deal shots. */
const Deal: React.FC<{g: number; tilt: number; bOff: number; sOff: number; strikeB: number; strikeS: number; c10: number; c20: number; grin: number; cam: CamKey[]; shakeAt?: number}> = ({g, tilt, bOff, sOff, strikeB, strikeS, c10, c20, grin, cam, shakeAt = -999}) => (
  <Stage cam={cam} shake={(f) => hit(f, shakeAt, 12, 4)}>
    <rect x={-400} y={-200} width={1880} height={2400} fill={BG} />
    <circle cx={540} cy={1000} r={700} fill="#16203E" opacity={0.8} />
    <Scale x={540} y={640} tilt={tilt} lLabel="SLEEP" rLabel="MORNING"
      left={
        <g>
          <PillowIcon s={0.8} />
          {c10 > 0.01 && <MinChip text="+10" x={-60} y={-150 - (1 - c10) * 500} s={0.62} o={Math.min(1, c10 * 3)} r={-8} />}
          {c20 > 0.01 && <MinChip text="+20" x={50} y={-230 - (1 - c20) * 500} s={0.62} o={Math.min(1, c20 * 3)} r={6} />}
        </g>
      }
      right={
        <g>
          <g transform={`translate(${-70 + bOff * 420},${-10 - bOff * 260 + bOff * bOff * 900}) rotate(${bOff * 140})`} opacity={1 - bOff}>
            <BreakfastIcon s={0.8} />
            <g transform="translate(0,-40)"><Strike p={strikeB} r={80} /></g>
          </g>
          <g transform={`translate(${80 + sOff * 420},${-20 - sOff * 260 + sOff * sOff * 900}) rotate(${sOff * 140})`} opacity={1 - sOff}>
            <ShowerIcon s={0.7} g={g} />
            <g transform="translate(-50,-120)"><Strike p={strikeS} r={80} /></g>
          </g>
        </g>
      }
    />
    {/* the kid peeking over the blanket, scheming */}
    <Boy id="deal" x={540} y={2330} s={1.0} light={{key: 0.5, dir: 0, amb: 0.05}} pose={{armL: [8, 0], armR: [8, 0], tilt: -4}}
      face={{lid: 0.35 - grin * 0.1, low: 0.25, browAL: -14, browAR: 6, browY: 2, mouth: grin > 0.5 ? 'grin' : 'smile', px: 0.2, py: -0.8, sparkle: grin * 0.8}} />
    <Blanket top={1830} k={0.5} x0={-40} x1={1120} />
  </Stage>
);

// 6 ─ Skip breakfast? +10 minutes.
export const Deal1: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const bf = E('breakfast');
  const tn = E('ten');
  const c10 = sp(g, tn - 4, 12, 160);
  const tilt = interpolate(sp(g, tn + 2, 9, 140), [0, 1], [-12, 4]);
  return (
    <Deal g={g} tilt={tilt} bOff={prog(g, bf + 8, bf + 22, easeInOut)} sOff={0} strikeB={prog(g, bf, bf + 8)} strikeS={0} c10={c10} c20={0} grin={0}
      cam={[{f: 0, s: 1.02, y: 30}, {f: dur, s: 1.08, y: 20, x: -10}]} shakeAt={tn + 4 - from} />
  );
};

// 7 ─ Skip the shower? Twenty. Sleep wins.
export const Deal2: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const sh = E('shower');
  const tw = E('twenty');
  const c20 = sp(g, tw - 4, 12, 160);
  const tilt = interpolate(sp(g, tw + 2, 7, 160), [0, 1], [4, 24]);
  return (
    <Deal g={g} tilt={tilt} bOff={1} sOff={prog(g, sh + 6, sh + 20, easeInOut)} strikeB={1} strikeS={prog(g, sh, sh + 8)} c10={1} c20={c20} grin={prog(g, tw, tw + 6)}
      cam={[{f: 0, s: 1.08, y: 20}, {f: tw - from, s: 1.12, y: 10, x: 10}, {f: dur, s: 1.16, y: 0, x: 10}]} shakeAt={tw + 4 - from} />
  );
};

// 8 ─ Bright sun. One eye opens.
export const Eye: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const ey = E('eye');
  const open = prog(g, ey - 3, ey + 4, easeOut);
  return (
    <Stage cam={[fc(0, HEAD.x + 10, HEAD.y + 10, 2.0, 540, 1150), fc(dur, HEAD.x + 30, HEAD.y - 10, 2.35, 540, 1150)]}>
      <BedTop k={SUN} sun={1} />
      <InBed g={g} k={SUN} lift={40} tilt={8}
        face={{lidL: 1, lidR: 1 - open * 0.75, low: 0.15, mouth: open > 0.5 ? 'flat' : 'o', open: 0.3, px: 0.2, py: -0.1, pupil: 0.9, browAR: -6 + open * 16, browY: open * 6}} />
      <GodRays g={g} cx={60} cy={260} amt={0.5} />
      <Sparkles g={g} n={10} seed={3} cx={540} cy={800} rx={420} ry={420} amt={0.6} />
      <Zzz x={HEAD.x + 120} y={HEAD.y - 80} g={g} amt={1 - open} s={0.8} />
    </Stage>
  );
};

// 9 ─ 8:47.
export const Clock847: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const tm = E('time');
  const blink = Math.floor((g - tm) / 4) % 2 === 0 ? 0 : 0.6;
  return (
    <>
      <Stage cam={[{f: 0, s: 1.0}, {f: tm - from + 2, s: 1.0}, {f: tm - from + 8, s: 1.38, y: 60}, {f: dur, s: 1.46, y: 70}]} shake={(f) => 2 + hit(f + from, tm + 6, 16, 5)}>
        <Bedroom day={1} />
        <rect x={-400} y={1500} width={1880} height={700} fill={'#5A4250'} />
        <rect x={-400} y={1500} width={1880} height={20} fill="rgba(255,255,255,0.12)" />
        <circle cx={540} cy={1250} r={560} fill="url(#pizzaGlow)" opacity={0.5} />
        <AlarmClock x={540} y={1500} s={1.5} g={g} time="8:47" k={0.85} dim={g > tm + 8 ? blink : 0} />
      </Stage>
      <Flash g={g} at={tm + 6} amt={0.4} />
    </>
  );
};

// 10 ─ PANIC. He launches out of bed, blanket flying.
export const Panic: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const t = prog(g, from, from + dur, (x) => x);
  const x = interpolate(t, [0, 1], [880, 520]);
  const y = interpolate(t, [0, 0.4, 1], [1420, 1300, 1760], {easing: easeInOut});
  const fly = prog(g, from, from + 22, easeOut);
  return (
    <>
      <Stage cam={[{f: 0, s: 1.04, x: -60}, {f: dur, s: 1.14, x: 20, y: -40}]} shake={() => 7}>
        <Bedroom day={1} />
        {/* blanket thrown into the air */}
        <path transform={`translate(${880 - fly * 520},${1250 - fly * 760}) rotate(${-30 - fly * 50})`} d="M-260,-60 C-120,-120 100,-100 260,-70 C300,40 260,140 220,180 C60,150 -120,170 -260,150 C-300,60 -290,0 -260,-60 Z" fill="#7A5E9A" />
        <path transform={`translate(${1010 + fly * 160},${1180 - fly * 620}) rotate(${fly * 160})`} d="M-110,-50 C-60,-62 60,-62 110,-50 C122,-18 122,18 110,50 C60,62 -60,62 -110,50 C-122,18 -122,-18 -110,-50 Z" fill="#E8E4EE" />
        <Boy id="pn" x={x} y={y} s={0.78} light={{key: 0.8, dir: 1, amb: 0.06}}
          pose={{lean: -8, armL: [160, 26], armR: [160, 26], step: Math.sin(g / 1.6), handL: 'open', handR: 'open', tilt: Math.sin(g / 2) * 6}}
          face={{lid: 0, pupil: 0.45, browY: 34, browA: 18, mouth: 'open', open: 1, px: 0, py: 0}} />
      </Stage>
      <Over><SpeedLines g={g} amt={0.8} dir={-1} /></Over>
    </>
  );
};

// 11 ─ Hoodie on backwards: he looks down at the hood on his chest.
export const Hoodie: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const bk = E('back');
  const pop = prog(g, from + 2, from + 10, easeOut); // head pops through the hoodie
  const look = prog(g, bk - 2, bk + 6, easeOut);
  const s = 1.0;
  const x = 500;
  const y = 1980;
  return (
    <Stage cam={[{f: 0, s: 1.06, y: 40}, {f: dur, s: 1.16, y: 10}]} shake={(f) => hit(f + from, from + 8, 8, 4)}>
      <Bedroom day={1} />
      <Boy id="hd" x={x} y={y + (1 - pop) * 60} s={s} light={{key: 0.8, dir: 1, amb: 0.06}}
        pose={{backwards: true, armL: [30 - pop * 10 + look * 30, 30 + look * 70], armR: [30 - pop * 10 + look * 30, 30 + look * 70], tilt: look * 8, handL: 'open', handR: 'open'}}
        face={{lid: 0.05, pupil: 0.8, py: 0.2 + look * 0.8, px: look * -0.1, browA: 14 * look, browY: 10 + look * 8, mouth: look > 0.5 ? 'wavy' : 'o', open: 0.6}} />
      <CalloutLabel g={g} at={bk + 4} text="HOOD?!" x={800} y={860} tx={x + 40} ty={y - 470 * s} />
    </Stage>
  );
};

// 12 ─ Toast in the mouth, sprinting through the kitchen.
export const Toast: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const t = prog(g, from, from + dur, (v) => v);
  const x = interpolate(t, [0, 1], [-60, 1120]);
  const w = walk(g, 1.6, 1);
  return (
    <>
      <Stage cam={[{f: 0, s: 1.1, x: 60}, {f: dur, s: 1.1, x: -60}]} shake={() => 3}>
        <Kitchen clock="8:48" />
        {/* morning sun in the window */}
        <rect x={40} y={560} width={420} height={360} rx={14} fill="#FFD9A0" />
        <circle cx={330} cy={680} r={60} fill="#FFF3D0" />
        <rect x={40} y={560} width={420} height={360} rx={14} fill="none" stroke="#5A5A7E" strokeWidth={18} />
        <rect x={244} y={560} width={12} height={360} fill="#5A5A7E" />
        <path d="M60,930 L460,930 L780,1920 L-120,1920 Z" fill="#FFD98A" opacity={0.14} />
        <rect x={-400} y={-200} width={1880} height={2400} fill="#FFD98A" opacity={0.16} style={{mixBlendMode: 'screen'}} />
        <Boy id="ts" x={x} y={1640 + w.bob * 1.5} s={0.82} light={{key: 0.75, dir: -1, amb: 0.06}}
          pose={{backwards: true, lean: 12, turn: 0.4, step: w.step * 1.3, armL: [28 + w.step * 40, 50], armR: [28 - w.step * 40, 50], handL: 'fist', handR: 'fist'}}
          face={{toast: true, lid: 0.1, browA: -10, browY: 6, px: 0.7, pupil: 0.8, mouth: 'flat'}} />
      </Stage>
      <Over><SpeedLines g={g} amt={0.9} /></Over>
    </>
  );
};

// 13 ─ Out the door in 90 seconds.
export const Door: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const dr = E('doorW');
  const nn = E('ninety');
  const open = prog(g, dr - 4, dr, easeOut);
  const run = prog(g, dr - 2, from + dur, (v) => v);
  const sc = interpolate(run, [0, 1], [0.38, 1.0]);
  const y = interpolate(run, [0, 1], [1400, 2020]);
  const w = walk(g, 1.7, run > 0 ? 1 : 0);
  const tIn = sp(g, nn - 3, 12, 200);
  const left = interpolate(g, [nn + 4, from + dur], [90, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  return (
    <>
      <Stage cam={[{f: 0, s: 1.16, y: -60}, {f: dr - from, s: 1.2, y: -60}, {f: dur, s: 1.06, y: -10}]} shake={(f) => hit(f + from, dr, 10, 4)}>
        <HouseFront open={open} k={0.6} />
        {run > 0 && (
          <Boy id="dr" x={540 + Math.sin(run * 5) * 30} y={y + w.bob} s={sc} light={{key: 0.7, dir: 0, amb: 0.08}}
            pose={{backwards: true, step: w.step * 1.2, armL: [30 + w.step * 30, 50], armR: [30 - w.step * 30, 50], handL: 'fist', handR: 'fist', lean: 6}}
            face={{toast: true, lid: 0.05, pupil: 0.7, browA: 12, browY: 12, mouth: 'flat'}} />
        )}
        <Bang x={540} y={1180} p={prog(g, dr, dr + 10)} s={1.1} />
      </Stage>
      <Over>
        <RingTimer x={860} y={600} s={tIn} left={left} p={left / 90} o={Math.min(1, tIn * 2)} />
      </Over>
    </>
  );
};

// 14 ─ Skid to a stop on the empty street. The neighbour, in a bathrobe, stares.
export const Remember: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const rm = E('remember');
  const skid = prog(g, from, from + 14, easeOut);
  const x = interpolate(skid, [0, 1], [-160, 470]);
  const phone = prog(g, rm - 8, rm, easeOut);
  return (
    <Stage cam={[fc(0, 560, 1250, 1.04), fc(dur, 520, 1200, 1.18)]} shake={(f) => (f < 14 ? 3 : 0)}>
      <Street k={0.65} />
      <Neighbour x={860} y={1480} s={0.62} k={0.6} sip={prog(g, rm + 6, rm + 16, easeInOut)} g={g} />
      {/* dust from the skid */}
      {[0, 1, 2, 3].map((i) => {
        const d = prog(g, from + 4 + i * 2, from + 30 + i * 2, easeOut);
        return <circle key={i} cx={x - 120 - i * 60 - d * 60} cy={1800 - d * 40 - i * 10} r={30 + d * 50} fill={INK} opacity={0.35 * (1 - d) * (d > 0 ? 1 : 0)} />;
      })}
      <Boy id="rm" x={x} y={1820} s={1.0} light={{key: 0.72, dir: 1, amb: 0.08}}
        pose={{backwards: true, lean: -14 * skid * (1 - phone * 0.8), armL: [40 - phone * 20, 30], armR: [40 + phone * 70, 30 + phone * 60], hold: phone > 0.3 ? 'phone' : null, handR: 'open', step: 0.4 * (1 - skid)}}
        face={{toast: true, lid: 0.1 + phone * 0.15, px: phone > 0.3 ? 0.5 : 0, py: phone > 0.3 ? 0.4 : 0, browA: 8, browY: 6, mouth: 'flat'}} />
    </Stage>
  );
};

// 15 ─ The lock screen: SATURDAY. Deadpan. The toast falls.
export const Saturday: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const st = E('sat');
  const cut = st + 20;
  const dp = sp(g, st - 2, 12, 170);
  if (g < cut) {
    return (
      <Stage cam={[{f: 0, s: 1.04}, {f: cut - from, s: 1.12}]}>
        <Street k={0.65} />
        <rect x={-400} y={-200} width={1880} height={2400} fill="rgba(8,10,22,0.55)" />
        <LockScreen x={540} y={1200} s={1.2} time="8:49" day="SATURDAY" dayP={dp} r={-3} />
        {/* fingers */}
        {[0, 1, 2].map((i) => <ellipse key={i} cx={248} cy={1080 + i * 90} rx={40} ry={34} fill="#E8B48E" />)}
        <ellipse cx={826} cy={1180} rx={46} ry={70} fill="#E8B48E" />
      </Stage>
    );
  }
  const drop = E('drop');
  const fall = prog(g, drop, drop + 14, (v) => v * v);
  const s = 1.7;
  const hy = 1150;
  return (
    <Stage cam={[{f: cut - from, s: 1.0}, {f: dur, s: 1.1, y: 30}]}>
      <Street k={0.65} />
      <rect x={-400} y={-200} width={1880} height={2400} fill="rgba(10,12,26,0.35)" />
      <Boy id="sat" x={540} y={hy + 700 * s} s={s} light={{key: 0.72, dir: 1, amb: 0.08}} pose={{backwards: true, armL: [10, 0], armR: [10, 0]}}
        face={{toast: g < drop, lid: 0.52, low: 0.1, mouth: g < drop ? 'flat' : 'o', open: 0.3, px: 0, py: 0, browY: -6, browA: -2}} />
      {g >= drop && (
        <g transform={`translate(${540 + fall * 30},${hy + 152 * s + fall * 900}) rotate(${fall * 120})`} opacity={1 - prog(g, drop + 10, drop + 16)}>
          <ToastSlice s={0.82 * s} k={0.8} />
        </g>
      )}
    </Stage>
  );
};
