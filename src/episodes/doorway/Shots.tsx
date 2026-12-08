import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';
import {easeInOut, easeOut, noise1, prog, steps, walk} from '../../anim';
import {Boy, Face, Pose} from '../../art/Boy';
import {Clapper, DoorLeaf, Phone, ThoughtBubble} from '../../art/Props';
import {Bedroom, DoorView, LivingRoom} from '../../art/Rooms';
import {BrainDelete, BrainFile, FloorPlan} from '../../components/BrainOS';
import {Sparkles} from '../../components/Infographics';
import {Flash, Over, ShotProps, Stage, breathe, useG} from '../../components/Stage';
import {ACCENT} from '../../theme';
import {E, Wd} from './timeline';

/** Head-top anchor of the kid for thought bubbles. */
const head = (x: number, y: number, s: number) => ({hx: x + 40 * s, hy: y - 900 * s});

/** Kid walking toward the camera through the doorway (DoorView): far in the hallway -> into the bedroom. */
const approach = (p: number) => ({
  s: interpolate(p, [0, 1], [0.34, 0.86]),
  y: interpolate(p, [0, 1], [1300, 1650]),
});
// threshold (door plane) reached at this approach progress
const THRESH = 0.42;

/** Starburst behind the "BOOM". */
const Burst: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) => (
  <g transform={`translate(${x},${y}) scale(${p}) rotate(${p * 20})`} opacity={Math.min(1, p * 2)}>
    <path d={Array.from({length: 24}).map((_, i) => {
      const a = (i / 24) * Math.PI * 2;
      const r = i % 2 ? 150 : 250;
      return `${i ? 'L' : 'M'}${Math.cos(a) * r},${Math.sin(a) * r}`;
    }).join(' ') + 'Z'} fill={ACCENT} />
  </g>
);

const Bulb: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) => (
  <g transform={`translate(${x},${y}) scale(${p})`} opacity={p > 0.01 ? 1 : 0}>
    <circle r={110} fill="url(#pizzaGlow)" />
    <circle cy={-10} r={48} fill="#FFE38A" />
    <rect x={-22} y={30} width={44} height={30} rx={6} fill="#C9CDD2" />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={0} y1={-90} x2={0} y2={-120} stroke={ACCENT} strokeWidth={10} strokeLinecap="round" transform={`rotate(${-60 + i * 30} 0 -10)`} />
    ))}
  </g>
);

const determined: Face = {lid: 0.18, browA: -16, browY: -2, mouth: 'smile', px: 0, py: 0.1};
const blank: Face = {lid: 0.3, pupil: 0.62, mouth: 'flat', px: 0, py: 0, browY: 4};

// 1 ─ Phone at 1%. Alarm on his face. A mission is born.
export const Hook: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const cut = 15; // phone insert, then the room
  const blink = Math.floor(g / 5) % 2 ? 0.25 : 1;
  const b1 = E('bubble1');
  const shock = prog(g, cut + 2, cut + 8, easeOut);
  const go = prog(g, b1 - 6, b1 + 2, easeOut);
  const x = interpolate(g, [b1 + 2, dur + from], [470, 600], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const w = walk(g, 2.6, prog(g, b1 + 1, b1 + 4));
  if (g < cut) {
    return (
      <Stage cam={[{f: 0, s: 1.25, r: -6}, {f: cut, s: 1.12, r: -3}]} shake={() => 6}>
        <LivingRoom lamp={1} />
        <rect x={-400} y={-200} width={1880} height={2400} fill="rgba(8,10,22,0.55)" />
        <Phone x={540} y={1060} s={1.9} blink={blink} />
      </Stage>
    );
  }
  const s = 0.96;
  const {hx, hy} = head(x, 1660, s);
  return (
    <Stage cam={[{f: cut, s: 1.32, x: -20, y: -60}, {f: b1 - from, s: 1.18, x: -10, y: -40}, {f: dur, s: 1.16, x: -60, y: -40}]}>
      <LivingRoom lamp={1} />
      <Phone x={800} y={1140} s={0.22} r={-70} blink={blink} />
      <Boy id="d1" x={x} y={1660 + w.bob + breathe(g) * (1 - go)} s={s} light={{key: 0.55, dir: -1, amb: 0.05}}
        pose={{turn: 0.5 * (1 - go) + 0.35 * go, step: w.step, armL: [10 + w.step * 16 * go, 8], armR: [10 - w.step * 16 * go, 8], tilt: 4 * (1 - go)}}
        face={go > 0.5 ? {...determined, px: 0.6} : {lid: 0.3 - shock * 0.3, pupil: 1 - shock * 0.35, px: 0.8, py: 0.6, mouth: shock > 0.5 ? 'o' : 'flat', open: 0.7, browY: shock * 22}} />
      <ThoughtBubble x={hx + 200} y={hy + 30} hx={hx} hy={hy} appear={spring({frame: g - b1 + 2, fps: 30, config: {damping: 11, stiffness: 170}})} content="charger" s={1.15} />
    </Stage>
  );
};

/** Shared: the kid crossing the threshold toward the camera, bubble popping at the door. */
const Crossing: React.FC<{g: number; t0: number; t1: number; popAt: number; mood: 'calm' | 'march'; dur: number; from: number; cam: {f: number; s: number; x?: number; y?: number}[]; extra?: React.ReactNode; leaf?: number}> = ({g, t0, t1, popAt, mood, cam, extra, leaf = 1}) => {
  const {fps} = useVideoConfig();
  // reach the threshold exactly on popAt
  const p = g < popAt ? interpolate(g, [t0, popAt], [0, THRESH], {extrapolateLeft: 'clamp'}) : interpolate(g, [popAt, t1], [THRESH, 0.8], {extrapolateRight: 'clamp', easing: easeOut});
  const {s, y} = approach(p);
  const moving = g < popAt + 8 ? 1 : 1 - prog(g, popAt + 8, popAt + 16);
  const w = walk(g, mood === 'march' ? 2.2 : 2.8, moving);
  const popped = g >= popAt;
  const pop = prog(g, popAt, popAt + 8);
  const q = spring({frame: g - popAt - 8, fps, config: {damping: 10, stiffness: 160}});
  const swing = mood === 'march' ? 30 : 14;
  const {hx, hy} = head(540, y, s);
  const face: Face = popped ? blank : mood === 'march' ? {...determined, browA: -24, mouth: 'grin'} : determined;
  const pose: Pose = {step: w.step, armL: [10 + w.step * swing, 10 + Math.max(0, w.step) * swing], armR: [10 - w.step * swing, 10 + Math.max(0, -w.step) * swing], turn: noise1('cx', g / 20) * 0.1};
  // inside the hallway he is lit warm from behind; in the bedroom only moonlight
  const key = interpolate(p, [0, THRESH, 0.6], [0.5, 0.35, 0.18], {extrapolateRight: 'clamp'});
  return (
    <Stage cam={cam}>
      <DoorView leaf={leaf} />
      <Boy id={`dx${t0}`} x={540} y={y + w.bob} s={s} light={{key, dir: 0, amb: 0.04}} pose={pose} face={face} />
      {!popped || pop < 1 ? (
        <ThoughtBubble x={hx + 200 * s} y={hy - 80 * s} hx={hx} hy={hy} appear={1} pop={popped ? Math.max(0.001, pop) : 0} content="charger" s={s * 1.15} />
      ) : null}
      {popped && <ThoughtBubble x={hx + 150 * s} y={hy - 60 * s} hx={hx} hy={hy} appear={q} content="?" s={s * 0.8} />}
      {extra}
    </Stage>
  );
};

// 2 ─ Through the door … poof.
export const Cross1: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  return <Crossing g={g} from={from} dur={dur} t0={from} t1={from + dur} popAt={E('pop1')} mood="calm" cam={[{f: 0, s: 1.24, y: 80}, {f: dur, s: 1.1, y: 30}]} />;
};

// 3 ─ Bedroom. He just stands there. The charger is RIGHT THERE.
export const Stand: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const sway = Math.sin(g / 18) * 2;
  const {hx, hy} = head(560, 1660, 0.95);
  return (
    <Stage cam={[{f: 0, s: 1.12, y: -20}, {f: dur, s: 1.22, y: -30}]}>
      <Bedroom chargerGlow={0.35 + 0.25 * Math.sin(g / 4)} />
      <Boy id="d3" x={560} y={1660} s={0.95} light={{key: 0.16, dir: 0, amb: 0.05}}
        pose={{tilt: sway, armL: [4, 0], armR: [4, 0]}} face={{...blank, px: noise1('p3', g / 25) * 0.3}} />
      <ThoughtBubble x={hx + 150} y={hy - 50} hx={hx} hy={hy} appear={1} content="?" s={0.8} />
    </Stage>
  );
};

// 4 ─ Extreme close-up: staring into nothing.
export const Stare: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const b = E('blink');
  const lid = g >= b + 4 && g <= b + 14 ? Math.sin(((g - b - 4) / 10) * Math.PI) : 0;
  return (
    <Stage cam={[{f: 0, s: 2.55}, {f: dur, s: 2.8}]} origin="51.85% 51.8%">
      <Bedroom />
      <Boy id="d4" x={560} y={1660} s={0.95} light={{key: 0.2, dir: 0, amb: 0.06}}
        face={{...blank, lid: Math.max(0.32, lid), px: noise1('p4', g / 12) * 0.25, py: -0.1}} />
    </Stage>
  );
};

// 5 ─ BRAIN.EXE drags WHY_IM_HERE into the trash.
export const BrainDeleteShot: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  return (
    <Stage cam={[{f: 0, s: 1.0}, {f: dur, s: 1.08}]}>
      <BrainDelete g={g} from={from} drag={E('drag')} trash={E('trash')} />
    </Stage>
  );
};

// 6 ─ He walks back out, into the warm hallway.
export const WalkBack: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const p = interpolate(g, [from, from + dur], [0.68, 0.06], {extrapolateRight: 'clamp'});
  const {s, y} = approach(p);
  const w = walk(g, 2.8);
  const {hx, hy} = head(540, y, s);
  return (
    <Stage cam={[{f: 0, s: 1.08, y: 40}, {f: dur, s: 1.2, y: 90}]}>
      <DoorView />
      <Boy id="d6" x={540} y={y + w.bob} s={s} flip light={{key: 0.2 + (1 - p) * 0.25, dir: 0, amb: 0.04}}
        pose={{back: true, step: w.step, armL: [10 + w.step * 14, 8], armR: [10 - w.step * 14, 8]}} />
      <ThoughtBubble x={hx + 150 * s} y={hy - 60 * s} hx={hx} hy={hy} appear={1} content="?" s={s * 0.8} />
    </Stage>
  );
};

// 7 ─ Back in the living room: the 1% phone … BOOM, the charger is back in his head.
export const Boom: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const {fps} = useVideoConfig();
  const bm = E('boom');
  const rem = E('remember');
  const hit = prog(g, bm - 1, bm + 4, easeOut);
  const burst = spring({frame: g - bm, fps, config: {damping: 9, stiffness: 180}});
  const blink = Math.floor(g / 5) % 2 ? 0.25 : 1;
  const point = prog(g, rem - 4, rem + 4, easeOut);
  const {hx, hy} = head(600, 1660, 0.96);
  return (
    <>
      <Stage cam={[{f: 0, s: 1.3, x: -60, y: -40}, {f: bm - from, s: 1.42, x: -90, y: -40}, {f: bm - from + 6, s: 1.5, x: -100, y: -50}, {f: dur, s: 1.52, x: -100, y: -50}]} shake={(f) => 7 * Math.exp(-Math.max(0, f + from - bm) / 4) * (f + from >= bm ? 1 : 0)}>
        <LivingRoom lamp={1} />
        <Phone x={800} y={1140} s={0.22} r={-70} blink={blink} />
        <Burst x={hx - 250} y={hy - 10} p={burst * 0.8} />
        <Boy id="d7" x={600} y={1660 + breathe(g)} s={0.96} light={{key: 0.55, dir: -1, amb: 0.05}}
          pose={{turn: 0.55 - point * 0.1, armR: hit > 0.5 ? [150 - point * 70, -10 + point * 10] : [10, 8], armL: [10, 8], tilt: hit * -4}}
          face={hit < 0.5 ? {lid: 0.3, px: 1, py: 0.8, mouth: 'flat'} : {lid: 0, pupil: 1.25, sparkle: 0.8 * (1 - point), px: point > 0.5 ? 0.9 : 0.4, py: -0.2, mouth: point > 0.5 ? 'grin' : 'smileOpen', open: 0.7, browY: 24 - point * 10, browA: point * -10}} />
        <ThoughtBubble x={hx - 250} y={hy - 10} hx={hx - 80} hy={hy + 20} appear={burst} content="charger" s={0.9} />
      </Stage>
      <Flash g={g} at={bm} amt={0.5} />
    </>
  );
};

// 8 ─ March back in, determined … and poof again.
export const March: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  return <Crossing g={g} from={from} dur={dur} t0={from} t1={from + dur + 12} popAt={E('pop2')} mood="march" cam={[{f: 0, s: 1.3, y: 140}, {f: dur, s: 1.16, y: 90}]} />;
};

// 9 ─ "Again." Deadpan close-up, eye twitch.
export const Again: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const t = E('twitch');
  const tw = g >= t && g < t + 10 ? (Math.floor((g - t) / 2) % 2 ? 0.55 : 0.3) : 0.32;
  return (
    <Stage cam={[{f: 0, s: 2.3}, {f: 4, s: 2.7}, {f: dur, s: 2.8}]} origin="50% 52.5%">
      <DoorView />
      <Boy id="d9" x={540} y={1650} s={0.8} light={{key: 0.2, dir: 0, amb: 0.05}}
        face={{lid: 0.32, lidR: tw, pupil: 0.62, mouth: 'flat', browY: 0, browAR: g >= t ? -10 : 0}} />
    </Stage>
  );
};

// 10 ─ Science: the doorway effect, top-down.
export const Science: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const p = prog(g, from + 8, E('title') + 14, easeInOut);
  return (
    <Stage cam={[{f: 0, s: 1.04}, {f: dur, s: 1.0}]}>
      <FloorPlan g={g} from={from} walk={p} tag={E('title')} />
    </Stage>
  );
};

// 11 ─ Scene change: the clapperboard snaps as he crosses the threshold.
export const Scene: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const {fps} = useVideoConfig();
  const c = E('clap');
  const inP = spring({frame: g - c + 8, fps, config: {damping: 12, stiffness: 170}});
  const snap = prog(g, c - 2, c, easeInOut);
  const out = prog(g, c + 14, c + 22, easeInOut);
  return (
    <>
      <Crossing g={g} from={from} dur={dur} t0={from} t1={from + dur} popAt={c} mood="calm" cam={[{f: 0, s: 1.18, y: 60}, {f: dur, s: 1.08, y: 20}]} />
      <Over>
        <Clapper x={540 + out * 700} y={1180} s={1.35 * (g >= c - 8 ? inP : 0)} snap={snap} r={-6 + out * 20} />
      </Over>
      <Flash g={g} at={c} amt={0.35} color="#FFFFFF" />
    </>
  );
};

// 12 ─ The old room gets filed away.
export const FileAway: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  return (
    <Stage cam={[{f: 0, s: 1.06}, {f: dur, s: 1.0}]}>
      <BrainFile g={g} from={from} file={E('file')} drawer={E('drawer')} />
    </Stage>
  );
};

// 13 ─ He eyes the door. Scheming. Light bulb.
export const Scheme: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const {fps} = useVideoConfig();
  const idea = E('idea');
  const bulb = spring({frame: g - idea, fps, config: {damping: 10, stiffness: 170}});
  const lit = prog(g, idea, idea + 4);
  const {hx, hy} = head(560, 1640, 0.92);
  return (
    <Stage cam={[{f: 0, s: 1.3, x: -60, y: 60}, {f: dur, s: 1.5, x: -150, y: 90}]}>
      <DoorView />
      <Boy id="d13" x={560} y={1640 + breathe(g)} s={0.92} light={{key: 0.2, dir: 1, amb: 0.06}}
        pose={{turn: 0.75, armR: [20, -158], handR: 'fist', armL: [8, 6], tilt: 4 - lit * 6}}
        face={{lid: 0.3 - lit * 0.3, low: 0.42 * (1 - lit), px: 1, py: -0.1, mouth: 'grin', browAL: -18, browAR: 12, browY: lit * 16, sparkle: lit * 0.6}} />
      <Bulb x={hx + 170} y={hy - 30} p={bulb} />
    </Stage>
  );
};

// 14 ─ Rips the door off its hinges and struts off with it.
export const NoDoors: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const r = E('rip');
  const lift = prog(g, r, r + 9, easeOut);
  const x = interpolate(g, [r + 8, from + dur + 4], [620, 470], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = 0.92;
  const w = walk(g, 2.4, prog(g, r + 8, r + 12));
  const doorX = interpolate(lift, [0, 1], [840, x + 10]);
  const doorY = interpolate(lift, [0, 1], [1000, 1640 - 1010 * s]) + w.bob;
  const doorR = interpolate(lift, [0, 1], [0, 90]);
  return (
    <Stage cam={[{f: 0, s: 1.22, x: -40, y: 40}, {f: dur, s: 1.18, x: 40, y: 20}]} shake={(f) => (f + from >= r && f + from < r + 6 ? 9 : 0.5)}>
      <DoorView leaf={g < r ? 1 : 0} />
      {g >= r && (
        <g transform={`translate(${doorX},${doorY}) rotate(${doorR}) scale(${0.9})`}>
          <DoorLeaf w={300} h={640} k={0.25} />
        </g>
      )}
      <Boy id="d14" x={x} y={1640 + w.bob} s={s} light={{key: 0.2, dir: 0, amb: 0.06}}
        pose={{turn: -0.35 * lift, step: w.step, armL: [10 + lift * 155, 4], armR: [10 + lift * 155, 4], tilt: -6 * lift}}
        face={lift > 0.4 ? {lid: 0.86, mouth: 'grin', browY: 14, blush: 0.5} : {lid: 0.1, browA: -22, mouth: 'grin', px: 1}} />
      <Sparkles g={g} n={14} seed={5} cx={x} cy={900} rx={420} ry={420} amt={prog(g, r + 6, r + 12)} />
    </Stage>
  );
};

// 15 ─ He stops … looks up at the door … why is he holding a door?
export const Twist: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const {fps} = useVideoConfig();
  const st = E('strutEnd');
  const huh = E('huh');
  const look = prog(g, st, st + 8, easeInOut);
  const w = walk(g, 2.4, 1 - prog(g, from, st));
  const q = spring({frame: g - huh, fps, config: {damping: 10, stiffness: 160}});
  const x = interpolate(g, [from, st], [470, 455], {extrapolateRight: 'clamp'});
  const s = 0.92;
  const {hx, hy} = head(x, 1640, s);
  return (
    <Stage cam={[{f: 0, s: 1.4, x: 40, y: 140}, {f: dur, s: 1.55, x: 60, y: 200}]}>
      <DoorView leaf={0} />
      <g transform={`translate(${x + 10},${1640 - 1010 * s + w.bob}) rotate(90) scale(0.9)`}>
        <DoorLeaf w={300} h={640} k={0.25} />
      </g>
      <Boy id="d15" x={x} y={1640 + w.bob} s={s} light={{key: 0.2, dir: 0, amb: 0.06}}
        pose={{turn: -0.35 * (1 - look), step: w.step, armL: [165, 4], armR: [165, 4], tilt: -6 * (1 - look) + look * 5}}
        face={look < 0.5 ? {lid: 0.86, mouth: 'grin', browY: 14} : {lid: 0.05, pupil: 0.65, px: 0.1, py: -1, mouth: 'flat', browY: 18}} />
      <ThoughtBubble x={hx - 230} y={hy + 40} hx={hx - 60} hy={hy + 60} appear={q} content="?" s={0.85} />
    </Stage>
  );
};
