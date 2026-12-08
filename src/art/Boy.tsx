import React from 'react';
import {tone} from './color';

// The teenager: oversized red hoodie, grey sweatpants, messy hair with a cowlick, huge eyes.
// Local coordinates: feet at y=0, top of hair about y=-900, centred on x=0.

export type Mouth = 'neutral' | 'flat' | 'frown' | 'wavy' | 'smile' | 'grin' | 'open' | 'o' | 'smileOpen';
export type Face = {
  lid?: number; // upper lid 0 open .. 1 closed
  lidL?: number;
  lidR?: number;
  low?: number; // lower lid squint 0..0.6
  browY?: number; // raise in px
  browA?: number; // + inner ends up (worried), - inner ends down (serious)
  browAL?: number;
  browAR?: number;
  px?: number; // look direction -1..1
  py?: number;
  pupil?: number; // pupil scale
  mouth?: Mouth;
  open?: number; // 0..1 for open mouths
  sparkle?: number; // star highlights in the eyes 0..1
  blush?: number;
  toast?: boolean; // slice of toast clenched in the mouth
};
export type Pose = {
  turn?: number; // head turn -1 (screen left) .. 1 (screen right)
  tilt?: number; // head tilt deg
  lean?: number; // upper body lean deg
  armL?: [number, number]; // [shoulder deg out from down, elbow deg]
  armR?: [number, number];
  step?: number; // walk: -1..1 which foot is lifted
  back?: boolean; // seen from behind
  hold?: 'pizza' | 'phone' | 'phoneBack' | null; // item in right hand
  pockets?: boolean; // trouser pockets pulled inside out
  handL?: Hand;
  handR?: Hand;
  backwards?: boolean; // hoodie worn back to front
};
export type Hand = 'open' | 'fist' | 'point';
export type Light = {key: number; dir?: number; amb?: number}; // key: fridge light 0..1, dir: -1 light from left, 1 from right, 0 front

const SKIN = '#F4C39C';
const HAIR = '#6A3F2A';
const HOOD = '#E2553A';
const PANTS = '#8A90A2';
const SLIP = '#2F3C61';
const STRING = '#F3EEE4';

type G = {id: string; c: string};
/** Horizontal gradient from the lit side to the far side. */
const Grad: React.FC<{id: string; c: string; light: Light; boost?: number}> = ({id, c, light, boost = 1}) => {
  const k = light.key * boost;
  const dir = light.dir ?? 0;
  const near = tone(c, k + (light.amb ?? 0));
  const far = tone(c, k * (dir === 0 ? 0.78 : 0.3) + (light.amb ?? 0));
  const mid = tone(c, k * (dir === 0 ? 0.92 : 0.62) + (light.amb ?? 0));
  const [x1, x2] = dir < 0 ? ['0', '1'] : dir > 0 ? ['1', '0'] : ['0.5', '0.5'];
  const [y1, y2] = dir === 0 ? ['0', '1'] : ['0', '0'];
  return (
    <linearGradient id={id} x1={x1} x2={x2} y1={y1} y2={y2}>
      <stop offset="0" stopColor={near} />
      <stop offset="0.55" stopColor={mid} />
      <stop offset="1" stopColor={far} />
    </linearGradient>
  );
};

const rad = (d: number) => (d * Math.PI) / 180;

const Arm: React.FC<{side: -1 | 1; a: [number, number]; sleeve: string; cuff: string; skin: string; hand?: Hand; children?: React.ReactNode}> = ({side, a, sleeve, cuff, skin, hand = 'open', children}) => {
  const sx = 146 * side;
  const sy = -528;
  const L1 = 158;
  const L2 = 146;
  const a1 = rad(a[0]);
  const a2 = rad(a[0] + a[1]);
  const ex = sx + Math.sin(a1) * L1 * side;
  const ey = sy + Math.cos(a1) * L1;
  const hx = ex + Math.sin(a2) * L2 * side;
  const hy = ey + Math.cos(a2) * L2;
  const cx = ex + Math.sin(a2) * (L2 - 18) * side;
  const cy = ey + Math.cos(a2) * (L2 - 18);
  const handX = ex + Math.sin(a2) * (L2 + 26) * side;
  const handY = ey + Math.cos(a2) * (L2 + 26);
  const rot = (-(a[0] + a[1]) * side);
  return (
    <g>
      <path d={`M${sx},${sy} L${ex},${ey} L${cx},${cy}`} stroke={sleeve} strokeWidth={84} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* sleeve fold shading */}
      <path d={`M${sx + 10 * side},${sy + 30} Q${(sx + ex) / 2 + 22 * side},${(sy + ey) / 2} ${ex + 6 * side},${ey}`} stroke="rgba(60,10,20,0.22)" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d={`M${cx},${cy} L${hx},${hy}`} stroke={cuff} strokeWidth={70} strokeLinecap="round" />
      <g transform={`translate(${handX},${handY}) rotate(${rot})`}>
        {hand === 'point' ? (
          <>
            <rect x={-10} y={10} width={20} height={70} rx={10} fill={skin} />
            <ellipse cx={0} cy={2} rx={33} ry={31} fill={skin} />
            <path d="M-20,-4 C-10,6 10,6 20,-4" stroke="rgba(90,40,30,0.25)" strokeWidth={4} fill="none" strokeLinecap="round" />
          </>
        ) : hand === 'fist' ? (
          <ellipse cx={0} cy={4} rx={33} ry={32} fill={skin} />
        ) : (
          <>
            <ellipse cx={0} cy={8} rx={31} ry={38} fill={skin} />
            <ellipse cx={-26 * side} cy={-6} rx={12} ry={22} transform={`rotate(${30 * side} ${-26 * side} -6)`} fill={skin} />
            <path d="M-14,30 L-14,42 M0,32 L0,46 M14,30 L14,42" stroke="rgba(90,40,30,0.25)" strokeWidth={4} strokeLinecap="round" />
          </>
        )}
        <ellipse cx={6 * side} cy={-4} rx={12} ry={16} fill="rgba(255,255,255,0.18)" />
        {children}
      </g>
    </g>
  );
};

export const Pizza: React.FC<{s?: number; glow?: number}> = ({s = 1, glow = 0}) => (
  <g transform={`scale(${s})`}>
    {glow > 0 && <circle r={150} fill="url(#pizzaGlow)" opacity={glow} />}
    {/* slice pointing down */}
    <path d="M-78,-58 C-40,-74 40,-74 78,-58 L8,92 C4,100 -4,100 -8,92 Z" fill="#F6B73C" />
    <path d="M-70,-50 C-30,-62 30,-62 70,-50 L6,82 C3,88 -3,88 -6,82 Z" fill="#FFD866" />
    <path d="M-30,10 C-24,26 -10,30 -6,46 M24,-6 C28,10 22,20 30,30" stroke="#F5B83A" strokeWidth={6} fill="none" strokeLinecap="round" />
    <circle cx={-26} cy={-26} r={15} fill="#D6452F" />
    <circle cx={22} cy={-30} r={13} fill="#D6452F" />
    <circle cx={2} cy={16} r={12} fill="#D6452F" />
    <circle cx={-26} cy={-30} r={5} fill="rgba(255,255,255,0.35)" />
    <circle cx={20} cy={-34} r={4} fill="rgba(255,255,255,0.35)" />
    {/* crust */}
    <path d="M-86,-60 C-44,-84 44,-84 86,-60 C90,-56 88,-48 82,-46 C40,-64 -40,-64 -82,-46 C-88,-48 -90,-56 -86,-60 Z" fill="#C9792E" />
    <path d="M-70,-66 C-30,-78 30,-78 70,-66" stroke="#E8A050" strokeWidth={5} fill="none" strokeLinecap="round" />
    {/* cheese drip */}
    <path d="M-40,-50 C-40,-30 -32,-28 -32,-40 Z M38,-52 C40,-24 48,-26 48,-44 Z" fill="#FFE07F" />
  </g>
);

/** Phone held in the hand (hand-local coords, screen faces the viewer). */
export const PhoneSmall: React.FC<{k?: number; screen?: string}> = ({k = 1, screen = '#2B3556'}) => (
  <g>
    <rect x={-44} y={-20} width={88} height={160} rx={16} fill={tone('#1E2233', k)} />
    <rect x={-38} y={-14} width={76} height={148} rx={11} fill={screen} />
  </g>
);

/** Phone from behind: camera bump and a blazing flashlight LED (hand-local coords). */
export const PhoneBack: React.FC<{k?: number; on?: boolean}> = ({k = 1, on = true}) => (
  <g>
    <rect x={-44} y={-20} width={88} height={160} rx={16} fill={tone('#3A4266', k)} />
    <rect x={-34} y={-10} width={44} height={50} rx={12} fill={tone('#232842', k)} />
    <circle cx={-22} cy={4} r={8} fill="#0A0D18" />
    <circle cx={-2} cy={26} r={8} fill="#0A0D18" />
    <circle cx={22} cy={4} r={9} fill={on ? '#FFF8E0' : '#5A5E70'} />
    {on && <circle cx={22} cy={4} r={40} fill="url(#pizzaGlow)" />}
  </g>
);

export const Boy: React.FC<{id: string; face?: Face; pose?: Pose; light?: Light; x?: number; y?: number; s?: number; flip?: boolean}> = ({
  id,
  face = {},
  pose = {},
  light = {key: 0},
  x = 0,
  y = 0,
  s = 1,
  flip = false,
}) => {
  const g = (n: string) => `${id}-${n}`;
  const u = (n: string) => `url(#${g(n)})`;
  const turn = pose.turn ?? 0;
  const dx = turn * 40;
  const step = pose.step ?? 0;
  const liftL = Math.max(0, -step) * 34;
  const liftR = Math.max(0, step) * 34;
  const back = !!pose.back;
  const armL = pose.armL ?? [8, 6];
  const armR = pose.armR ?? [8, 6];
  const k = light.key;
  const skinC = tone(SKIN, k * 0.92 + (light.amb ?? 0));
  const cuffC = tone('#C64632', k * 0.8 + (light.amb ?? 0));

  const lidL = face.lidL ?? face.lid ?? 0.12;
  const lidR = face.lidR ?? face.lid ?? 0.12;
  const browAL = face.browAL ?? face.browA ?? 0;
  const browAR = face.browAR ?? face.browA ?? 0;
  const browY = face.browY ?? 0;
  const px = face.px ?? 0;
  const py = face.py ?? 0;
  const pupil = face.pupil ?? 1;
  const sparkle = face.sparkle ?? 0;
  const open = face.open ?? 0.5;

  const Eye = (side: -1 | 1) => {
    const ex = side * 60 + dx;
    const ey = -700;
    const far = (side === 1 && turn > 0) || (side === -1 && turn < 0);
    const sxScale = 1 - (far ? 0.18 : 0.04) * Math.abs(turn);
    const lid = side === -1 ? lidL : lidR;
    const rx = 46;
    const ry = 56;
    const ix = px * 18;
    const iy = py * 20;
    const lidY = -ry + lid * 2 * ry + 2;
    const lowY = ry - (face.low ?? 0) * ry;
    const cid = g(`eye${side}`);
    if (lid > 0.9) {
      // fully shut: a soft curved lash line instead of a skin-coloured disc
      return (
        <g transform={`translate(${ex},${ey}) scale(${sxScale},1)`} key={side}>
          <path d={`M${-rx},4 Q0,34 ${rx},4`} stroke="#2A1712" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M${-rx + 4},8 l-14,8 M${rx - 4},8 l14,8`} stroke="#2A1712" strokeWidth={6} strokeLinecap="round" />
          <path d={`M${-rx + 6},-14 Q0,-30 ${rx - 6},-14`} stroke="rgba(90,40,30,0.18)" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      );
    }
    return (
      <g transform={`translate(${ex},${ey}) scale(${sxScale},1)`} key={side}>
        <clipPath id={cid}>
          <ellipse rx={rx} ry={ry} />
        </clipPath>
        <ellipse rx={rx + 5} ry={ry + 5} fill="rgba(70,30,30,0.18)" />
        <g clipPath={`url(#${cid})`}>
          <ellipse rx={rx} ry={ry} fill={tone('#FCF9F3', k + 0.12)} />
          <ellipse cy={-ry * 0.7} rx={rx} ry={ry * 0.5} fill="rgba(80,90,130,0.12)" />
          <circle cx={ix} cy={iy} r={33} fill={tone('#7A4E26', k + 0.15)} />
          <circle cx={ix} cy={iy + 6} r={26} fill={tone('#A9773D', k + 0.15)} opacity={0.7} />
          <circle cx={ix} cy={iy} r={16 * pupil} fill="#160E0A" />
          {sparkle > 0 ? (
            <g transform={`translate(${ix - 10},${iy - 12}) scale(${0.6 + sparkle * 0.7})`}>
              <path d="M0,-16 L4,-4 L16,0 L4,4 L0,16 L-4,4 L-16,0 L-4,-4 Z" fill="#FFF6D0" />
            </g>
          ) : (
            <circle cx={ix - 11} cy={iy - 13} r={10} fill="#FFFFFF" />
          )}
          <circle cx={ix + 12} cy={iy + 12} r={4.5} fill="rgba(255,255,255,0.85)" />
          {sparkle > 0 && <circle cx={ix + 12} cy={iy + 12} r={7 * sparkle} fill="#FFE9A6" />}
          {/* upper lid */}
          <path d={`M${-rx - 4},${-ry - 4} L${rx + 4},${-ry - 4} L${rx + 4},${lidY - 6} Q0,${lidY + 12} ${-rx - 4},${lidY - 6} Z`} fill={skinC} />
          <path d={`M${-rx - 4},${lidY - 6} Q0,${lidY + 12} ${rx + 4},${lidY - 6}`} stroke="#2A1712" strokeWidth={6} fill="none" />
          {/* lower lid */}
          <path d={`M${-rx - 4},${ry + 4} L${rx + 4},${ry + 4} L${rx + 4},${lowY + 6} Q0,${lowY - 10} ${-rx - 4},${lowY + 6} Z`} fill={skinC} />
        </g>
      </g>
    );
  };

  const Brow = (side: -1 | 1) => {
    const a = side === -1 ? browAL : browAR;
    return (
      <g transform={`translate(${side * 60 + dx * 1.05},${-806 - browY}) scale(${side === -1 ? 1 : -1},1) rotate(${-a})`} key={`b${side}`}>
        <path d="M-44,8 C-36,-10 14,-18 44,-6 C50,-2 48,8 40,9 C12,2 -18,6 -38,18 C-48,22 -50,14 -44,8 Z" fill={tone('#4A2A1C', k * 0.7)} />
      </g>
    );
  };

  const MouthEl = () => {
    const mx = dx * 1.05;
    const my = -612;
    const st = {stroke: '#3A1A16', strokeWidth: 7, fill: 'none', strokeLinecap: 'round' as const};
    switch (face.mouth ?? 'neutral') {
      case 'flat':
        return <path d={`M${mx - 26},${my} L${mx + 26},${my}`} {...st} />;
      case 'frown':
        return <path d={`M${mx - 32},${my + 10} Q${mx},${my - 14} ${mx + 32},${my + 10}`} {...st} />;
      case 'wavy':
        return <path d={`M${mx - 34},${my + 4} Q${mx - 17},${my - 8} ${mx},${my + 3} T${mx + 34},${my + 2}`} {...st} />;
      case 'smile':
        return <path d={`M${mx - 38},${my - 8} Q${mx},${my + 28} ${mx + 38},${my - 8}`} {...st} />;
      case 'grin':
        return (
          <g>
            <path d={`M${mx - 42},${my - 2} Q${mx - 4},${my + 26} ${mx + 46},${my - 16}`} {...st} />
            <path d={`M${mx + 40},${my - 22} q10,4 10,14`} {...st} strokeWidth={5} />
          </g>
        );
      case 'o':
        return <ellipse cx={mx} cy={my + 4} rx={11 + open * 6} ry={14 + open * 10} fill="#4A1A1A" />;
      case 'open': {
        const ry = 10 + open * 40;
        const rx = 20 + open * 12;
        return (
          <g>
            <ellipse cx={mx} cy={my + ry * 0.5} rx={rx} ry={ry} fill="#4A1A1A" />
            <ellipse cx={mx} cy={my + ry * 1.05} rx={rx * 0.6} ry={ry * 0.35} fill="#D9666B" />
            <path d={`M${mx - rx * 0.7},${my - ry * 0.4} Q${mx},${my - ry * 0.55} ${mx + rx * 0.7},${my - ry * 0.4} L${mx + rx * 0.6},${my - ry * 0.2} Q${mx},${my - ry * 0.3} ${mx - rx * 0.6},${my - ry * 0.2} Z`} fill="#FFFFFF" opacity={open > 0.3 ? 1 : 0} />
          </g>
        );
      }
      case 'smileOpen': {
        const h = 22 + open * 40;
        return (
          <g>
            <path d={`M${mx - 46},${my - 8} Q${mx},${my - 2} ${mx + 46},${my - 8} Q${mx + 40},${my + h} ${mx},${my + h} Q${mx - 40},${my + h} ${mx - 46},${my - 8} Z`} fill="#4A1A1A" />
            <path d={`M${mx - 26},${my + h - 10} Q${mx},${my + h * 0.45} ${mx + 26},${my + h - 10} Q${mx},${my + h + 2} ${mx - 26},${my + h - 10} Z`} fill="#D9666B" />
            <path d={`M${mx - 40},${my - 6} Q${mx},${my} ${mx + 40},${my - 6} L${mx + 36},${my + 8} Q${mx},${my + 12} ${mx - 36},${my + 8} Z`} fill="#FFFFFF" />
          </g>
        );
      }
      default:
        return <path d={`M${mx - 26},${my} Q${mx},${my + 7} ${mx + 26},${my - 1}`} {...st} />;
    }
  };

  const leg = (side: -1 | 1, lift: number) => {
    const o = side;
    const ax = 62 * o;
    const ay = -58 - lift;
    return (
      <g key={`leg${side}`}>
        <path
          d={`M${158 * o},-270 L${-6 * o},-270 C${-4 * o},-190 ${14 * o},${ay - 70} ${ax - 42 * o},${ay} L${ax + 44 * o},${ay} C${ax + 70 * o},${ay - 80} ${170 * o},-170 ${158 * o},-270 Z`}
          fill={u('pants')}
        />
        <path d={`M${40 * o},-230 C${50 * o},-170 ${48 * o},-120 ${ax + 6 * o},${ay - 18}`} stroke="rgba(30,30,60,0.22)" strokeWidth={8} fill="none" strokeLinecap="round" />
        <rect x={ax - 46} y={ay - 10} width={92} height={28} rx={12} fill={tone('#757B8F', k * 0.7 + (light.amb ?? 0))} />
        <ellipse cx={ax + 6 * o} cy={ay + 34} rx={66} ry={28} fill={u('slip')} />
        <ellipse cx={ax + 6 * o} cy={ay + 24} rx={48} ry={10} fill="rgba(255,255,255,0.12)" />
      </g>
    );
  };

  const lean = pose.lean ?? 0;
  const pizzaHand =
    pose.hold === 'pizza' ? (
      <g transform="translate(0,-30) rotate(-160)"><Pizza s={0.62} /></g>
    ) : pose.hold === 'phone' ? (
      <g transform="translate(0,10)"><PhoneSmall k={k + 0.3} /></g>
    ) : pose.hold === 'phoneBack' ? (
      <g transform="translate(0,10)"><PhoneBack k={k + 0.3} /></g>
    ) : null;
  const bw = !!pose.backwards && !back;

  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <defs>
        <Grad id={g('skin')} c={SKIN} light={light} />
        <Grad id={g('hair')} c={HAIR} light={light} />
        <Grad id={g('hood')} c={HOOD} light={light} />
        <Grad id={g('pants')} c={PANTS} light={light} boost={0.85} />
        <Grad id={g('slip')} c={SLIP} light={light} boost={0.8} />
      </defs>
      {/* contact shadow */}
      <ellipse cx={0} cy={4} rx={190} ry={30} fill="rgba(0,0,0,0.45)" />
      {leg(-1, liftL)}
      {leg(1, liftR)}
      {pose.pockets && !back &&
        [-1, 1].map((o) => (
          <g key={o} transform={`translate(${o * 128},-262)`}>
            <path d={`M${-44 * o},0 C${-50 * o},50 ${-30 * o},96 ${4 * o},104 C${36 * o},110 ${52 * o},70 ${48 * o},0 Z`} fill={tone('#EDE9DF', k + 0.1)} />
            <path d={`M${-30 * o},20 C${-30 * o},60 ${-14 * o},84 ${8 * o},88`} stroke="rgba(120,110,90,0.35)" strokeWidth={5} fill="none" strokeLinecap="round" />
            <circle cx={0} cy={70} r={5} fill="rgba(140,130,110,0.6)" />
          </g>
        ))}
      <g transform={`rotate(${lean} 0 -270)`}>
        {/* hood behind the head (front view) */}
        {!back && !bw && <path d="M-128,-548 C-150,-616 -90,-650 0,-650 C90,-650 150,-616 128,-548 C80,-570 -80,-570 -128,-548 Z" fill={tone('#A93A28', k * 0.7 + (light.amb ?? 0))} />}
        {/* torso */}
        <path
          d="M-150,-548 C-196,-532 -212,-470 -206,-400 L-190,-282 C-190,-266 -180,-256 -162,-256 L162,-256 C180,-256 190,-266 190,-282 L206,-400 C212,-470 196,-532 150,-548 C100,-578 -100,-578 -150,-548 Z"
          fill={u('hood')}
        />
        <rect x={-190} y={-292} width={380} height={40} rx={18} fill={cuffC} />
        {bw ? (
          <>
            {/* hoodie on backwards: high back neckline, hood hanging over the chest */}
            <path d="M-38,-612 L38,-612 L40,-576 L-40,-576 Z" fill={tone('#D99A75', k * 0.85)} />
            <path d="M-60,-578 C-30,-566 30,-566 60,-578" stroke={tone('#A93A28', k * 0.7)} strokeWidth={14} fill="none" strokeLinecap="round" />
            <path d="M-118,-574 C-150,-520 -130,-430 -64,-400 C-30,-386 30,-386 64,-400 C130,-430 150,-520 118,-574 C66,-598 -66,-598 -118,-574 Z" fill={tone('#B23A28', k * 0.8 + (light.amb ?? 0))} />
            <path d="M-96,-566 C-120,-520 -104,-452 -54,-428 C-26,-416 26,-416 54,-428 C104,-452 120,-520 96,-566" fill={tone('#F0805E', k * 0.85 + (light.amb ?? 0))} />
            <path d="M-118,-574 C-150,-520 -130,-430 -64,-400 C-30,-386 30,-386 64,-400 C130,-430 150,-520 118,-574" stroke="rgba(70,10,10,0.5)" strokeWidth={8} fill="none" />
            <path d="M-70,-540 C-80,-500 -60,-460 -20,-446" stroke="rgba(90,15,15,0.3)" strokeWidth={8} fill="none" strokeLinecap="round" />
            {/* tag sticking out */}
            <rect x={-22} y={-600} width={44} height={36} rx={4} fill={tone('#F7F3EA', k + 0.2)} transform="rotate(-10 0 -582)" />
          </>
        ) : !back ? (
          <>
            <path d="M-112,-398 L112,-398 C124,-398 132,-390 136,-378 L156,-300 L-156,-300 L-136,-378 C-132,-390 -124,-398 -112,-398 Z" fill="rgba(110,20,20,0.22)" />
            <path d="M-108,-392 L108,-392" stroke="rgba(255,190,160,0.25)" strokeWidth={5} strokeLinecap="round" />
            <path d="M-120,-470 C-90,-440 -60,-450 -40,-430 M100,-480 C80,-450 60,-455 42,-436" stroke="rgba(110,20,20,0.25)" strokeWidth={8} fill="none" strokeLinecap="round" />
            {/* neck */}
            <path d="M-38,-612 L38,-612 L40,-560 C20,-548 -20,-548 -40,-560 Z" fill={tone('#D99A75', k * 0.85)} />
            <path d="M-70,-566 C-36,-540 36,-540 70,-566" stroke={tone('#A93A28', k * 0.7)} strokeWidth={16} fill="none" strokeLinecap="round" />
            {/* drawstrings */}
            <path d="M-26,-552 C-30,-510 -34,-480 -36,-450" stroke={tone(STRING, k)} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d="M26,-552 C30,-516 30,-490 30,-462" stroke={tone(STRING, k)} strokeWidth={8} fill="none" strokeLinecap="round" />
            <rect x={-42} y={-452} width={12} height={22} rx={4} fill={tone('#BDB6A8', k)} />
            <rect x={24} y={-464} width={12} height={22} rx={4} fill={tone('#BDB6A8', k)} />
          </>
        ) : (
          <>
            {/* hood draped on the back */}
            <path d="M-108,-574 C-136,-530 -118,-450 -60,-424 C-28,-410 28,-410 60,-424 C118,-450 136,-530 108,-574 C60,-596 -60,-596 -108,-574 Z" fill={tone('#C44A33', k * 0.8 + (light.amb ?? 0))} />
            <path d="M-80,-560 C-90,-510 -70,-470 -30,-452 C0,-444 30,-450 50,-462" stroke="rgba(90,15,15,0.35)" strokeWidth={10} fill="none" strokeLinecap="round" />
            <path d="M-38,-612 L38,-612 L40,-576 L-40,-576 Z" fill={tone('#D99A75', k * 0.7)} />
          </>
        )}
        {/* head */}
        <g transform={`rotate(${pose.tilt ?? 0} 0 -600)`}>
          {!back ? (
            <>
              <circle cx={-136 + Math.max(0, turn) * 22} cy={-700} r={32} fill={u('skin')} opacity={turn < -0.6 ? 0 : 1} />
              <circle cx={136 + Math.min(0, turn) * 22} cy={-700} r={32} fill={u('skin')} opacity={turn > 0.6 ? 0 : 1} />
              <path d="M-138,-720 C-140,-822 -80,-866 0,-866 C80,-866 140,-822 138,-720 C136,-616 100,-544 0,-540 C-100,-544 -136,-616 -138,-720 Z" fill={u('skin')} />
              {/* soft shading: under hair, cheeks, chin */}
              <path d="M-130,-760 C-60,-730 60,-730 130,-760 L130,-790 L-130,-790 Z" fill="rgba(120,50,40,0.16)" />
              <ellipse cx={-80 + dx} cy={-640} rx={30} ry={18} fill="#FF7E73" opacity={0.25 + (face.blush ?? 0) * 0.4} />
              <ellipse cx={80 + dx} cy={-640} rx={30} ry={18} fill="#FF7E73" opacity={0.25 + (face.blush ?? 0) * 0.4} />
              <circle cx={-96 + dx} cy={-664} r={3} fill="rgba(140,70,40,0.4)" />
              <circle cx={-84 + dx} cy={-672} r={2.5} fill="rgba(140,70,40,0.4)" />
              <circle cx={92 + dx} cy={-668} r={3} fill="rgba(140,70,40,0.4)" />
              {Eye(-1)}
              {Eye(1)}
              {/* nose */}
              <path d={`M${dx * 1.1 - 14},-648 C${dx * 1.1 - 16},-630 ${dx * 1.1 + 16},-628 ${dx * 1.1 + 16},-646 C${dx * 1.1 + 12},-664 ${dx * 1.1 - 10},-668 ${dx * 1.1 - 14},-648 Z`} fill="rgba(170,80,55,0.35)" />
              <ellipse cx={dx * 1.1 - 3} cy={-652} rx={6} ry={4} fill="rgba(255,255,255,0.35)" />
              {MouthEl()}
              {face.toast && (
                <g transform={`translate(${dx * 1.05},-548) rotate(-6) scale(0.82)`}>
                  <path d="M-96,-6 C-104,-60 -60,-82 -40,-60 C-30,-90 30,-90 40,-60 C60,-82 104,-60 96,-6 L90,92 C90,102 82,108 72,108 L-72,108 C-82,108 -90,102 -90,92 Z" fill="#C9792E" />
                  <path d="M-80,0 C-86,-44 -54,-60 -36,-44 C-26,-70 26,-70 36,-44 C54,-60 86,-44 80,0 L76,86 C76,92 72,94 66,94 L-66,94 C-72,94 -76,92 -76,86 Z" fill="#F2C878" />
                  <circle cx={-30} cy={20} r={5} fill="#D9A55A" /><circle cx={24} cy={46} r={4} fill="#D9A55A" /><circle cx={40} cy={4} r={4} fill="#D9A55A" />
                  <path d="M-40,-16 C-10,-26 20,-24 40,-14" stroke="rgba(255,255,255,0.35)" strokeWidth={6} fill="none" strokeLinecap="round" />
                </g>
              )}
              {Brow(-1)}
              {Brow(1)}
              {/* hair */}
              <g transform={`translate(${dx * 0.35},0)`}>
                <path
                  d="M-156,-700 C-172,-796 -134,-886 -40,-898 C12,-916 96,-906 134,-864 C166,-832 168,-762 156,-700 C146,-736 128,-768 104,-774 L92,-750 C76,-782 46,-794 22,-790 L8,-760 C-10,-794 -42,-796 -62,-790 L-80,-754 C-94,-784 -118,-782 -132,-764 C-142,-744 -150,-724 -156,-700 Z"
                  fill={u('hair')}
                />
                <path d="M-6,-898 C-20,-958 34,-986 58,-946 C34,-956 16,-936 22,-904 Z" fill={u('hair')} />
                <path d="M-100,-850 C-70,-880 -20,-888 20,-880 M40,-874 C80,-870 110,-848 124,-820" stroke="rgba(255,220,180,0.28)" strokeWidth={9} fill="none" strokeLinecap="round" />
              </g>
            </>
          ) : (
            <>
              <circle cx={-138} cy={-700} r={32} fill={u('skin')} />
              <circle cx={138} cy={-700} r={32} fill={u('skin')} />
              <path d="M-138,-720 C-140,-822 -80,-866 0,-866 C80,-866 140,-822 138,-720 C136,-616 100,-552 0,-548 C-100,-552 -136,-616 -138,-720 Z" fill={u('skin')} />
              <path d="M-150,-690 C-166,-800 -130,-888 -40,-900 C12,-918 96,-908 134,-866 C166,-832 168,-762 150,-690 C140,-640 110,-610 60,-600 C30,-620 -30,-620 -60,-600 C-110,-610 -140,-640 -150,-690 Z" fill={u('hair')} />
              <path d="M-6,-900 C-20,-960 34,-988 58,-948 C34,-958 16,-938 22,-906 Z" fill={u('hair')} />
              <path d="M-90,-840 C-50,-870 30,-872 80,-846 M-110,-760 C-90,-700 -70,-660 -40,-640" stroke="rgba(255,220,180,0.22)" strokeWidth={9} fill="none" strokeLinecap="round" />
            </>
          )}
        </g>
        <Arm side={-1} a={armL} sleeve={u('hood')} cuff={cuffC} skin={skinC} hand={pose.handL} />
        <Arm side={1} a={armR} sleeve={u('hood')} cuff={cuffC} skin={skinC} hand={pose.handR}>
          {pizzaHand}
        </Arm>
      </g>
    </g>
  );
};
