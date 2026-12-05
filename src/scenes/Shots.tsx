import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeInOut, easeOut, flicker, noise1, prog, steps, walk} from '../anim';
import {Boy, Pizza} from '../art/Boy';
import {tone} from '../art/color';
import {Fridge} from '../art/Fridge';
import {FridgeFrame} from '../art/FridgeCam';
import {Defs, Kitchen} from '../art/Kitchen';
import {CamKey, CameraRig} from '../components/CameraRig';
import {AnimatedCounter, CalloutLabel, EvidenceTag, GodRays, HistoryTimeline, Sparkles} from '../components/Infographics';
import {E, Wd} from '../timeline';
import {BG} from '../theme';

type ShotProps = {from: number; dur: number};
const useG = (from: number) => useCurrentFrame() + from;

/** Full-frame SVG stage inside the virtual camera. */
const Stage: React.FC<{cam: CamKey[]; origin?: string; shake?: (f: number) => number; children: React.ReactNode; over?: React.ReactNode}> = ({cam, origin, shake, children, over}) => (
  <AbsoluteFill style={{background: BG}}>
    <CameraRig keys={cam} origin={origin} shake={shake}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{overflow: 'visible'}}>
        <Defs />
        {children}
      </svg>
    </CameraRig>
    {over}
  </AbsoluteFill>
);

/** Warm flash when the fridge light hits the lens. */
const Flash: React.FC<{g: number; at: number; amt?: number}> = ({g, at, amt = 0.55}) => {
  const o = g < at ? 0 : amt * Math.exp(-(g - at) / 5);
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 60% 50%, #FFF3D0 0%, rgba(255,214,140,0.6) 45%, rgba(255,200,120,0) 80%)', opacity: o, mixBlendMode: 'screen'}} />;
};

/** The kid's big foreground arm reaching into the fridge (fridge-cam shots). */
const ForegroundArm: React.FC<{hx: number; hy: number; from?: [number, number]}> = ({hx, hy, from = [1300, 2200]}) => (
  <g filter="url(#blur4)">
    <path d={`M${from[0]},${from[1]} L${hx + 40},${hy + 120}`} stroke={tone('#E2553A', 1)} strokeWidth={220} strokeLinecap="round" />
    <path d={`M${from[0]},${from[1]} L${hx + 40},${hy + 120}`} stroke="rgba(120,20,20,0.25)" strokeWidth={60} strokeLinecap="round" transform="translate(40,30)" />
    <path d={`M${hx + 60},${hy + 150} L${hx + 20},${hy + 80}`} stroke={tone('#C64632', 1)} strokeWidth={190} strokeLinecap="round" />
    <ellipse cx={hx} cy={hy} rx={98} ry={112} fill={tone('#F4C39C', 1)} />
    <ellipse cx={hx - 70} cy={hy + 20} rx={34} ry={60} fill={tone('#F4C39C', 1)} transform={`rotate(-25 ${hx - 70} ${hy + 20})`} />
    <path d={`M${hx - 40},${hy - 90} L${hx - 40},${hy - 120} M${hx},${hy - 100} L${hx},${hy - 132} M${hx + 40},${hy - 90} L${hx + 40},${hy - 118}`} stroke="rgba(150,80,60,0.35)" strokeWidth={10} strokeLinecap="round" />
  </g>
);

const Over: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>{children}</svg>
  </AbsoluteFill>
);

const breathe = (g: number) => Math.sin(g / 15) * 5;

// 1 ─ Late night. He shuffles in, yanks the door, light blasts his face.
export const WalkIn: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const {fps} = useVideoConfig();
  const d = E('door1');
  const arrive = d - 7;
  const x = interpolate(g, [0, arrive], [40, 392], {extrapolateRight: 'clamp', easing: easeOut});
  const w = walk(g, 3.0, 1 - prog(g, arrive - 6, arrive));
  const open = g < d ? 0 : spring({frame: g - d, fps, config: {damping: 13, stiffness: 120}}) * 0.62;
  const key = prog(g, d, d + 6) * flicker('f1', g, 0.06);
  const reach = prog(g, arrive - 10, arrive, easeInOut);
  const squint = prog(g, d, d + 3) * (1 - prog(g, d + 10, d + 22));
  return (
    <>
      <Stage cam={[{f: 0, s: 1.22, x: 60, y: -30}, {f: d - from - 2, s: 1.06, x: 0, y: -40}, {f: d - from + 5, s: 1.13, x: -10, y: -50}, {f: dur, s: 1.17, x: -20, y: -60}]}>
        <Kitchen glow={key} />
        <Fridge uid="f1" x={600} y={1440} open={open} amb={0.05} />
        <Boy
          id="b1"
          x={x}
          y={1650 + w.bob + breathe(g)}
          s={0.96}
          light={{key: 0.08 + key * 0.9, dir: 1}}
          pose={{turn: 0.55, step: w.step, armR: [8 + reach * 48 - open * 20, 6 + reach * 14], armL: [8 - w.step * 10, 6], tilt: 3}}
          face={{lid: 0.5 + squint * 0.3, low: squint * 0.35, px: 0.8, mouth: 'flat', browA: -2 + squint * 6}}
        />
      </Stage>
      <Flash g={g} at={d} />
    </>
  );
};

// 2 ─ Fridge-cam: bored stare into the same old stuff.
export const Stare: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const know = Wd('l2', 'know');
  const blink = g >= know - 1 && g <= know + 5 ? Math.sin(((g - know + 1) / 6) * Math.PI) : 0;
  return (
    <Stage cam={[{f: 0, s: 1.0, y: 0}, {f: dur, s: 1.14, y: 50}]} origin="50% 52%">
      <FridgeFrame open={1}>
        <Boy id="b2" x={540} y={2200 + breathe(g)} s={1.72} light={{key: 1 * flicker('f2', g, 0.04), dir: 0}}
          pose={{tilt: 3 + noise1('t2', g / 30) * 2, armL: [6, 4], armR: [6, 4]}}
          face={{lid: Math.max(0.44, blink), px: 0.1, py: 0.45, mouth: 'flat', browA: -3, browY: steps(g, 0, [[know - 2, 10], [know + 8, 0]], 4)}} />
      </FridgeFrame>
    </Stage>
  );
};

// 3 ─ Eyes dart: top shelf, middle, bottom.
export const Shelves: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const a = E('shelf1'), b = E('shelf2'), c = E('shelf3');
  const py = steps(g, 0.3, [[a - 3, -0.95], [b - 3, 0.05], [c - 3, 0.95]], 4);
  const px = steps(g, 0, [[a - 3, 0.4], [b - 3, -0.9], [c - 3, 0.5]], 4);
  const camY = steps(0, 0, []) + py * -70;
  return (
    <Stage cam={[{f: 0, s: 1.16, y: camY}, {f: dur, s: 1.2, y: camY}]} origin="50% 50%">
      <FridgeFrame open={1}>
        <Boy id="b3" x={540} y={2200 + breathe(g)} s={1.72} light={{key: 1, dir: 0}}
          pose={{tilt: -px * 4, turn: px * 0.25}}
          face={{lid: 0.28, px, py, mouth: 'neutral', browA: 4, browY: 6 - py * 6}} />
      </FridgeFrame>
    </Stage>
  );
};

// 4 ─ The hand shoves the same food around.
export const Shuffle: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const m1 = E('move1'), m2 = E('move2');
  const hx = steps(g, 1150, [[from, 300], [m1, 150], [m2 - 9, 560], [m2, 700], [m2 + 14, 1250]], 7);
  const hy = steps(g, 1900, [[from, 1330], [m1, 1340], [m2 - 9, 1420], [m2, 1420], [m2 + 14, 1950]], 7);
  const milkX = steps(g, 0, [[m1, -150]], 7);
  const contX = steps(g, 0, [[m2, 150]], 7);
  return (
    <Stage cam={[{f: 0, s: 1.04, y: 30}, {f: dur, s: 1.1, y: 10}]}>
      <FridgeFrame open={1} items={{milkX, contX, eggX: contX * 0.4}}>
        <Boy id="b4" x={540} y={2200 + breathe(g)} s={1.72} light={{key: 1, dir: 0}}
          pose={{tilt: -4 + (hx - 600) / 120, turn: 0.15}}
          face={{lid: 0.36, px: Math.max(-1, Math.min(1, (hx - 540) / 500)), py: 0.85, mouth: 'wavy', browA: 6, browY: 2}} />
      </FridgeFrame>
      <ForegroundArm hx={hx} hy={hy} />
    </Stage>
  );
};

// 5 ─ A hopeful peek for something magical … nope. Door swings shut from inside.
export const Magic: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const peek = E('peek');
  const last = Wd('l5', 'last');
  const close = E('door1Close');
  const hope = prog(g, peek - 4, peek + 4) * (1 - prog(g, last, last + 6));
  const fall = prog(g, last, last + 6);
  const open = 1 - prog(g, close, close + 6, easeInOut);
  const lean = prog(g, from, from + 14, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.02, x: 0}, {f: peek - from, s: 1.12, x: 50}, {f: dur, s: 1.2, x: 30}]}>
      <FridgeFrame open={open}>
        <Boy id="b5" x={540 - lean * 60} y={2190 + breathe(g)} s={1.72} light={{key: open, dir: 0}}
          pose={{tilt: -12 * lean * (1 - fall) - 2 * fall, turn: -0.3 * lean * (1 - fall)}}
          face={{
            lidL: 0.12 * (1 - hope) + fall * 0.35,
            lidR: 0.55 * lean * (1 - hope) + fall * 0.35,
            px: -0.6 * (1 - fall), py: 0.5 - hope * 0.5,
            mouth: fall > 0.5 ? 'frown' : hope > 0.5 ? 'o' : 'neutral', open: 0.5,
            browY: hope * 20 - fall * 4, browA: hope * 6 + fall * 16,
            sparkle: hope * 0.9, pupil: 1 + hope * 0.25,
          }} />
        <Sparkles g={g} n={18} seed={3} cx={540} cy={980} rx={420} ry={460} amt={hope} />
      </FridgeFrame>
    </Stage>
  );
};

// 6 ─ Dark kitchen. Sigh. Then a stopwatch ticks and his eyes slide back to the fridge.
export const Slump: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const sigh = E('sigh');
  const some = Wd('l6', 'somehow');
  const sus = prog(g, some - 2, some + 10, easeInOut);
  const drop = prog(g, sigh, sigh + 10) * 10;
  return (
    <Stage cam={[{f: 0, s: 1.3, x: 120, y: -60}, {f: dur, s: 1.42, x: 140, y: -80}]} over={<Over><AnimatedCounter g={g} at={E('tick1')} perSec={Math.round((E('door2') - E('tick1')) / 3)} to={3} x={810} y={1250} /></Over>}>
      <Kitchen glow={0} />
      <Fridge uid="f6" x={600} y={1440} open={0} amb={0.02} />
      <Boy id="b6" x={360} y={1650 + drop} s={0.96} light={{key: 0.12, dir: 0, amb: 0.04}}
        pose={{turn: sus * 0.45, lean: 3, armL: [3, 0], armR: [3, 0], tilt: -4 + sus * 6}}
        face={{lid: 0.55 - sus * 0.15, low: sus * 0.4, px: sus, py: 0.4 - sus * 0.4, mouth: sus > 0.5 ? 'flat' : 'wavy', browA: 14 - sus * 34, browY: -2}} />
    </Stage>
  );
};

// 7 ─ He slowly turns back. Dead serious. Slow-motion push in, door flies open on "back".
export const Reopen: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const {fps} = useVideoConfig();
  const d = E('door2');
  const open = g < d ? 0 : spring({frame: g - d, fps, config: {damping: 13, stiffness: 130}}) * 0.62;
  const key = prog(g, d, d + 5);
  const turn = interpolate(g, [from, d - 6], [0.45, 0.95], {extrapolateRight: 'clamp', easing: easeInOut});
  const reach = prog(g, d - 14, d - 2, easeInOut);
  return (
    <>
      <Stage cam={[{f: 0, s: 1.5, x: 110, y: 120}, {f: d - from, s: 1.85, x: 150, y: 170}, {f: dur, s: 1.9, x: 150, y: 170}]} origin="40% 50%"
        over={<Over><AnimatedCounter g={g} at={E('tick1')} perSec={Math.round((E('door2') - E('tick1')) / 3)} to={3} x={800} y={1720} /></Over>}>
        <Kitchen glow={key} />
        <Fridge uid="f7" x={600} y={1440} open={open} amb={0.03} />
        <Boy id="b7" x={400} y={1650 + breathe(g) * 0.5} s={0.96} light={{key: 0.1 + key * 0.9, dir: 1}}
          pose={{turn, armR: [8 + reach * 50 - open * 18, 6 + reach * 14], tilt: 2}}
          face={{lid: 0.36, low: 0.42, px: 1, mouth: 'flat', browA: -24, browY: -4}} />
      </Stage>
      <Flash g={g} at={d} amt={0.45} />
    </>
  );
};

// 8 ─ Crime-scene inspection from inside the fridge. Evidence markers pop up.
export const Inspect: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const px = Math.sin((g - from) / 11) * 0.85;
  return (
    <Stage cam={[{f: 0, s: 1.0, r: -4}, {f: dur, s: 1.3, r: -1.5, y: 40}]} origin="50% 50%">
      <FridgeFrame open={1}>
        <Boy id="b8" x={540} y={2200} s={1.72} light={{key: flicker('f8', g, 0.08), dir: 0}}
          pose={{tilt: px * -3, turn: px * 0.2}}
          face={{lid: 0.38, low: 0.44, px, py: 0.55, mouth: 'flat', browA: -26, browY: -6}} />
      </FridgeFrame>
      <EvidenceTag g={g} at={E('evidence')} n={1} x={320} y={1600} />
      <EvidenceTag g={g} at={Wd('l8', 'fridge')} n={2} x={560} y={1600} />
      <EvidenceTag g={g} at={Wd('l8', 'updated')} n={3} x={790} y={1600} />
    </Stage>
  );
};

// 9 ─ Third time. Suspense. Then his eyes lock onto something on the bottom shelf.
export const Third: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const {fps} = useVideoConfig();
  const d = E('door3');
  const spot = E('spot');
  const open = g < d ? 0 : spring({frame: g - d, fps, config: {damping: 16, stiffness: 90}}) * 0.62;
  const on = g < d ? 0 : (g - d < 8 ? (Math.floor((g - d) / 2) % 2 ? 0.25 : 1) : 1);
  const key = prog(g, d, d + 2) * on;
  const wow = prog(g, spot - 1, spot + 4, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.2, x: 60, y: -40}, {f: dur, s: 1.36, x: 80, y: -60}]} shake={(f) => 1.5 + wow * 4 * (1 - prog(f + from, spot + 4, spot + 14))}>
      <Kitchen glow={key} />
      <Fridge uid="f9" x={600} y={1440} open={open} pizza amb={0.04} />
      <Boy id="b9" x={400} y={1650} s={0.96} light={{key: 0.1 + key * 0.9, dir: 1}}
        pose={{turn: 0.6, armR: [44 - open * 20, 24], tilt: 2 - wow * 4}}
        face={{lid: 0.42 * (1 - wow), low: 0.15 * (1 - wow), px: 1, py: 0.2 + wow * 0.6, pupil: 1 - wow * 0.3, mouth: wow > 0.5 ? 'o' : 'flat', open: 0.6, browA: -8 + wow * 8, browY: wow * 22}} />
      <CalloutLabel g={g} at={d + 6} text="ATTEMPT #3" x={300} y={760} tx={330} ty={880} tally={3} />
    </Stage>
  );
};

// 10 ─ Insert: the leftover pizza slice, bathed in heavenly light.
export const PizzaReveal: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const r = prog(g, E('reveal') - 2, E('reveal') + 10, easeOut);
  return (
    <Stage cam={[{f: 0, s: 1.0, r: -2}, {f: dur, s: 1.22, r: 2}]} origin="50% 58%">
      <rect x={-200} y={-200} width={1480} height={2400} fill="#F3E7CC" />
      <rect x={-200} y={1380} width={1480} height={40} fill="#FFFFFF" />
      <rect x={-200} y={1420} width={1480} height={800} fill="#D7E6E2" />
      <GodRays g={g} cx={540} cy={1180} amt={0.4 + r * 0.6} r={1700} />
      <g transform="translate(540,1300)">
        <ellipse rx={380} ry={88} fill="#FFFFFF" />
        <ellipse rx={300} ry={62} fill="#EDEAE2" />
      </g>
      <g transform={`translate(540,${1180 - r * 30}) rotate(${-84 + Math.sin(g / 9) * 2}) scale(${3.0 + r * 0.2})`}>
        <Pizza glow={r} />
      </g>
      <Sparkles g={g} n={22} seed={7} cx={540} cy={1100} rx={520} ry={420} amt={r} />
    </Stage>
  );
};

// 11 ─ Pure awe: greatest discovery in human history.
export const Awe: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const up = prog(g, from, from + 6, easeOut);
  const bounce = Math.sin((g - from) / 4) * 6 * up;
  return (
    <Stage cam={[{f: 0, s: 1.12, y: 30}, {f: dur, s: 1.0, y: 0}]} origin="50% 50%" over={<Over><HistoryTimeline g={g} at={Wd('l10', 'discovery')} y={1690} /></Over>}>
      <FridgeFrame open={1} items={{pizza: 1, eggX: 900}}>
        <GodRays g={g} cx={540} cy={1000} amt={0.9} r={1500} />
        <Boy id="b11" x={540} y={2200 + bounce} s={1.72} light={{key: 1.08, dir: 0}}
          pose={{armL: [8 + up * 112, up * 62], armR: [8 + up * 112, up * 62], tilt: Math.sin(g / 7) * 2}}
          face={{lid: 0, px: 0, py: 0.75, sparkle: 1, pupil: 1.35, mouth: 'smileOpen', open: 0.8 + 0.1 * Math.sin(g / 3), browY: 24, browA: 10, blush: 0.8}} />
        <Sparkles g={g} n={26} seed={11} cx={540} cy={900} rx={560} ry={620} amt={1} />
      </FridgeFrame>
    </Stage>
  );
};

// 12 ─ Trophy grab, door shut, proud strut away.
export const Proud: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const c = E('door3Close');
  const open = 0.62 * (1 - prog(g, c - 4, c + 4, easeInOut));
  const key = open > 0.01 ? 1 : 0;
  const x = interpolate(g, [from + 4, from + dur], [430, 190], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const w = walk(g, 2.6, prog(g, from + 2, from + 6));
  return (
    <Stage cam={[{f: 0, s: 1.22, x: 60, y: -20}, {f: dur, s: 1.3, x: 260, y: -30}]}>
      <Kitchen glow={open * 1.6} />
      <Fridge uid="f12" x={600} y={1440} open={open} amb={0.04} />
      <Boy id="b12" x={x} y={1650 + w.bob} s={0.96} light={{key: 0.12 + key * 0.75 * (open / 0.62), dir: 1, amb: 0.05}}
        pose={{turn: -0.45, step: w.step, armR: [150, 12], hold: 'pizza', armL: [14 + w.step * 14, 10], tilt: -7}}
        face={{lid: 0.86, mouth: 'grin', browY: 12, browA: -4, blush: 0.5}} />
    </Stage>
  );
};

// 13 ─ He stops. Looks at the pizza. Not hungry. Eyes drift back to the fridge.
export const Stop: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const stop = E('stop');
  const hungry = Wd('l12', 'hungry');
  const halt = prog(g, from, stop, easeOut);
  const w = walk(g, 2.6, 1 - halt);
  const x = interpolate(g, [from, stop], [190, 150], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOut});
  const back = prog(g, hungry + 6, hungry + 18, easeInOut);
  return (
    <Stage cam={[{f: 0, s: 1.36, x: 440, y: 0}, {f: dur, s: 1.46, x: 500, y: 20}]}>
      <Kitchen glow={0} />
      <Fridge uid="f13" x={600} y={1440} open={0} amb={0.03} />
      <Boy id="b13" x={x} y={1650 + w.bob} s={0.96} light={{key: 0.16, dir: 1, amb: 0.06}}
        pose={{turn: -0.45 * (1 - back) + 0.5 * back, step: w.step, armR: [150 - halt * 70, 12 + halt * 50], hold: 'pizza', armL: [10, 8], tilt: -7 * (1 - halt) + 3 * back}}
        face={{
          lid: steps(g, 0.86, [[stop - 3, 0.08], [hungry, 0.3]], 4),
          px: 0.45 * (1 - back) + back, py: -0.6 * (1 - back),
          mouth: g < stop ? 'grin' : 'flat', browY: steps(g, 12, [[stop - 3, 18], [hungry, 0]], 4), browA: back * -16, low: back * 0.35,
        }} />
    </Stage>
  );
};

// 14 ─ Slowly turns around… and reaches for the handle again. Fridge "checks for updates".
export const Again: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const t = E('turn');
  const reach = E('reach');
  const p = prog(g, t - 6, t + 8, easeInOut);
  const back = p > 0.5;
  const squash = Math.max(0.08, Math.abs(Math.cos(p * Math.PI)));
  const x = interpolate(g, [t + 4, reach + 6], [150, 380], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const r = prog(g, reach, reach + 12, easeOut);
  const w = walk(g, 3.4, prog(g, t + 4, t + 8) * (1 - prog(g, reach + 2, reach + 8)));
  const upd = prog(g, reach + 6, reach + 60);
  return (
    <Stage cam={[{f: 0, s: 1.36, x: 440, y: 20}, {f: reach - from, s: 1.4, x: 60, y: 60}, {f: dur, s: 1.62, x: -330, y: 180}]}>
      <Kitchen glow={0} />
      <Fridge uid="f14" x={600} y={1440} open={0} amb={0.04} update={upd} />
      <g transform={`translate(${x},0) scale(${squash},1) translate(${-x},0)`}>
        <Boy id="b14" x={x} y={1650 + w.bob} s={0.96} flip={back} light={{key: 0.14, dir: 1, amb: 0.06}}
          pose={{back, turn: back ? 0 : 0.6, step: w.step, armR: [90, 60], hold: 'pizza', armL: back ? [10 + r * 62, 6 + r * 18] : [10, 8], tilt: back ? 0 : 4}}
          face={{lid: 0.3, low: 0.4, px: 1, mouth: 'smile', browA: -16}} />
      </g>
    </Stage>
  );
};

// 15 ─ Freeze on the hand at the handle + the question.
export const Final: React.FC<ShotProps> = ({from, dur}) => {
  const g = useG(from);
  const upd = 0.85 + 0.15 * prog(g, from, from + 30);
  return (
    <Stage cam={[{f: 0, s: 1.62, x: -330, y: 180}, {f: dur, s: 1.72, x: -380, y: 190}]}>
      <Kitchen glow={0} />
      <Fridge uid="f15" x={600} y={1440} open={0} amb={0.04} update={upd} />
      <Boy id="b15" x={380} y={1650} s={0.96} flip light={{key: 0.14, dir: 1, amb: 0.06}}
        pose={{back: true, armR: [90, 60], hold: 'pizza', armL: [72, 24]}} />
    </Stage>
  );
};
