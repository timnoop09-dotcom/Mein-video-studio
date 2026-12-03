import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {CameraRig} from '../../components/CameraRig';
import {TimelineHeader} from '../../components/TimelineHeader';
import {Pistol} from '../../components/Weapons';
import {easeIn, easeInOut, easeOut, gentle, tween, wobble} from '../../lib/anim';
import {C} from '../../lib/palette';
import {SHOTS} from '../scenes';

const S = SHOTS.apartment;
const B = S.beats;

/** Bulb intensity: gentle hum + scripted flicker events. */
const bulbLevel = (f: number) => {
  const hum = 1 + wobble(f / 4, 3) * 0.04;
  const blip = interpolate(f, [28, 30, 31, 33, 36], [1, 0.55, 0.95, 0.6, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const [a, b] = B.flickerOut;
  const out = interpolate(
    f,
    [a, a + 2, a + 4, a + 6, b - 8, b - 6, b - 5, b - 3, b],
    [1, 0.12, 0.85, 0.04, 0.04, 0.7, 0.08, 0.9, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  return hum * blip * out;
};

const Chain: React.FC<{frame: number; L: number}> = ({frame, L}) => {
  const links = 26;
  const sparkle = Math.floor(frame / 9) % links;
  return (
    <g>
      {Array.from({length: links}).map((_, i) => {
        const u = i / (links - 1);
        const x = 418 + 244 * u;
        const y = 906 + 172 * (1 - (2 * u - 1) ** 2);
        const dydx = (172 * -2 * (2 * u - 1) * 2) / 244;
        const ang = (Math.atan(dydx) * 180) / Math.PI;
        const odd = i % 2 === 0;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${ang})`}>
            <ellipse rx={odd ? 13 : 12} ry={odd ? 8 : 5} fill="#3e4650" stroke="#0b0d10" strokeWidth={2.2} />
            <ellipse rx={odd ? 7 : 6} ry={odd ? 3 : 2} fill="#11151a" />
            <path d="M -10 -4 Q 0 -9 10 -4" stroke="#e8eef5" strokeWidth={2.2} fill="none" opacity={0.35 + 0.55 * L} />
            {i === sparkle ? (
              <g opacity={0.9 * L}>
                <path d="M 0 -22 L 2 -3 L 0 16 L -2 -3 Z" fill="#fff" />
                <path d="M -18 -5 L 0 -7 L 18 -5 L 0 -3 Z" fill="#fff" />
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/** Sleeve + fist. root -> wrist, hoodie fabric with bulb rim light. */
const Arm: React.FC<{
  root: [number, number];
  elbow: [number, number];
  wrist: [number, number];
  width: number;
  L: number;
}> = ({root, elbow, wrist, width, L}) => {
  const d = `M ${root[0]} ${root[1]} Q ${elbow[0]} ${elbow[1]} ${wrist[0]} ${wrist[1]}`;
  return (
    <g>
      <path d={d} stroke="#07090c" strokeWidth={width + 8} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#151a21" strokeWidth={width} fill="none" strokeLinecap="round" />
      <path
        d={d}
        stroke={C.bulb}
        strokeWidth={4}
        fill="none"
        opacity={0.28 * L}
        transform={`translate(0 ${-width / 2 + 6})`}
      />
    </g>
  );
};

const Fist: React.FC<{x: number; y: number; rot?: number; L: number; fingersUp?: boolean}> = ({
  x,
  y,
  rot = 0,
  L,
  fingersUp = false,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M -46 -30 Q -50 -58 -14 -60 L 40 -54 Q 62 -48 60 -18 L 56 30 Q 52 54 24 56 L -30 52 Q -56 46 -54 14 Z" fill={C.skinMid} />
    <path d="M -46 -30 Q -50 -58 -14 -60 L 40 -54 Q 62 -48 60 -18" stroke={C.skinLit} strokeWidth={4} fill="none" opacity={0.75 * L} />
    {[-30, -8, 14, 36].map((fx) => (
      <path
        key={fx}
        d={fingersUp ? `M ${fx} -54 Q ${fx + 6} -18 ${fx} 10` : `M ${fx} 52 Q ${fx + 6} 20 ${fx} -12`}
        stroke="#1d1a1b"
        strokeWidth={3}
        fill="none"
      />
    ))}
    <path d="M -40 40 Q 0 62 50 40" stroke="#0e0c0d" strokeWidth={6} fill="none" opacity={0.6} />
  </g>
);

export const Shot1Apartment: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const L = bulbLevel(frame);

  // camera: slow push-in + snaps on magazine seat / slide release
  const push = tween(frame, [0, S.duration], [1, 1.26], gentle);
  const shakeA = tween(frame, [B.magIn[1] - 2, B.magIn[1] + 8], [1, 0], easeOut) * (frame >= B.magIn[1] - 2 ? 1 : 0);
  const shakeB = tween(frame, [B.rackRelease[0], B.rackRelease[1] + 10], [1, 0], easeOut) * (frame >= B.rackRelease[0] ? 1 : 0);
  const shake = Math.max(shakeA, shakeB);
  const camX = wobble(t * 1.2, 2) * 4 + Math.sin(frame * 2.1) * 6 * shake;
  const camY = wobble(t, 5) * 3 + Math.cos(frame * 2.7) * 5 * shake;

  // magazine & slide
  const magOut = tween(frame, [B.magIn[0], B.magIn[1] - 6, B.magIn[1]], [170, 24, 0], easeInOut);
  const slideBack =
    frame < B.rackPull[0]
      ? 0
      : frame < B.rackRelease[0]
        ? tween(frame, B.rackPull as unknown as number[], [0, 46], easeInOut)
        : tween(frame, B.rackRelease as unknown as number[], [46, 0], easeIn);
  const glint = frame >= B.glint[0] && frame <= B.glint[1] ? tween(frame, B.glint as unknown as number[], [-1, 1], easeInOut) : NaN;

  // gun placement (world)
  const GX = 500;
  const GY = 1400;
  const GS = 1.05;
  const toWorld = (lx: number, ly: number): [number, number] => [GX + lx * GS, GY + ly * GS];

  // support hand path: under the magazine -> rest -> slide rear -> pull -> lower
  const baseY = toWorld(0, 262 + magOut * 0.984)[1];
  const baseX = toWorld(-128 - magOut * 0.179, 0)[0];
  let hand: [number, number];
  let handRoot: [number, number];
  let handRot = 0;
  let fingersUp = true;
  if (frame < B.magIn[1] + 4) {
    hand = [baseX, baseY + 52];
    handRoot = [1120, 1960];
  } else if (frame < B.rackReach[0]) {
    const k = tween(frame, [B.magIn[1] + 4, B.rackReach[0]], [0, 1], easeInOut);
    hand = [baseX + k * 380, baseY + 52 - k * 60];
    handRoot = [1120 - k * 40, 1960 - k * 300];
  } else {
    const reach = tween(frame, B.rackReach as unknown as number[], [0, 1], easeInOut);
    const rest: [number, number] = [baseX + 380, baseY - 8];
    const grab = toWorld(-150 - slideBack, -58);
    hand = [rest[0] + (grab[0] - rest[0]) * reach, rest[1] + (grab[1] - rest[1]) * reach];
    handRoot = [1080 - reach * 160, 1660 - reach * 520];
    handRot = -10 * reach;
    fingersUp = reach < 0.5;
    // after release the hand lifts away
    const away = tween(frame, [B.rackRelease[1] + 4, B.rackRelease[1] + 26], [0, 1], easeInOut);
    hand = [hand[0] + away * 260, hand[1] + away * 140];
    handRoot = [handRoot[0] + away * 60, handRoot[1] + away * 360];
  }
  const handElbow: [number, number] = [(hand[0] + handRoot[0]) / 2 + 60, (hand[1] + handRoot[1]) / 2 + 40];

  // head lift / look up
  const look = tween(frame, B.lookUp as unknown as number[], [0, 1], easeInOut);
  const breathe = Math.sin(t * 2.2) * 4;
  const bulbSwing = wobble(t * 0.7, 9) * 3.2;

  // smoke
  const smoke = Array.from({length: 7}).map((_, i) => {
    const life = ((frame + i * 13) % 90) / 90;
    const x = 880 + Math.sin(life * 6 + i) * (20 + life * 50);
    const y = 1540 - life * 420;
    return <circle key={i} cx={x} cy={y} r={14 + life * 60} fill="#9fb0c2" opacity={(1 - life) * life * 0.5} />;
  });

  const motes = Array.from({length: 40}).map((_, i) => {
    const x = 300 + random(`m${i}`) * 480 + Math.sin(t * 0.5 + i) * 18;
    const y = ((random(`my${i}`) * 1100 + frame * (0.4 + random(`ms${i}`) * 0.5)) % 1100) + 260;
    return <circle key={i} cx={x} cy={y} r={1 + random(`mr${i}`) * 2} fill={C.bulb} opacity={0.5 * L} />;
  });

  return (
    <AbsoluteFill style={{backgroundColor: C.black}}>
      <CameraRig scale={push} x={camX} y={camY} originX={540} originY={1060} filter="saturate(0.6)">
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <filter id="s1-blur8"><feGaussianBlur stdDeviation="8" /></filter>
            <filter id="s1-blur20"><feGaussianBlur stdDeviation="20" /></filter>
            <filter id="s1-blur40"><feGaussianBlur stdDeviation="40" /></filter>
            <filter id="s1-blur3"><feGaussianBlur stdDeviation="3" /></filter>
            <pattern id="s1-paper" width="46" height="46" patternUnits="userSpaceOnUse">
              <rect width="46" height="46" fill="#080b11" />
              <line x1="0" y1="0" x2="0" y2="46" stroke="#0d121a" strokeWidth="6" />
              <circle cx="23" cy="23" r="3" fill="#0c111a" />
            </pattern>
            <radialGradient id="s1-pool" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor={C.bulb} stopOpacity="0.55" />
              <stop offset="1" stopColor={C.bulb} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="s1-halo" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fff6dc" stopOpacity="0.9" />
              <stop offset="0.25" stopColor={C.bulb} stopOpacity="0.35" />
              <stop offset="1" stopColor={C.bulb} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="s1-cone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C.bulb} stopOpacity="0.35" />
              <stop offset="1" stopColor={C.bulb} stopOpacity="0" />
            </linearGradient>
            <linearGradient id="s1-hood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3d454f" />
              <stop offset="0.3" stopColor="#1a1f26" />
              <stop offset="1" stopColor="#090b0e" />
            </linearGradient>
            <linearGradient id="s1-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#252c36" />
              <stop offset="0.35" stopColor="#12161c" />
              <stop offset="1" stopColor="#07090b" />
            </linearGradient>
            <radialGradient id="s1-face" cx="0.5" cy="0.75" r="0.6">
              <stop offset="0" stopColor="#4f4540" />
              <stop offset="0.6" stopColor="#221d1c" />
              <stop offset="1" stopColor="#0b0a0b" />
            </radialGradient>
            <linearGradient id="s1-hoodshadow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#020203" stopOpacity="1" />
              <stop offset="0.55" stopColor="#020203" stopOpacity="0.92" />
              <stop offset="1" stopColor="#020203" stopOpacity="0" />
            </linearGradient>
            <clipPath id="s1-opening">
              <path d="M 400 890 C 390 760, 405 620, 450 560 C 480 520, 510 510, 540 510 C 570 510, 600 520, 630 560 C 675 620, 690 760, 680 890 Z" />
            </clipPath>
            <linearGradient id="s1-skin" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#6e625b" />
              <stop offset="0.5" stopColor="#3a3331" />
              <stop offset="1" stopColor="#151314" />
            </linearGradient>
            <linearGradient id="s1-table" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2b251f" />
              <stop offset="1" stopColor="#120f0d" />
            </linearGradient>
          </defs>

          {/* ---------- wall ---------- */}
          <rect width="1080" height="1920" fill="url(#s1-paper)" />
          <path d="M 70 560 q 40 -30 90 -10 q 30 50 -10 90 q -60 10 -80 -80 Z" fill="#1a2230" opacity={0.7} />
          <path d="M 90 300 Q 120 420 80 520 Q 60 440 90 300 Z" fill="#06080c" opacity={0.6} />
          {/* window with venetian blinds behind his shoulder */}
          <g>
            <rect x={770} y={360} width={250} height={520} fill="#1b2a40" />
            {Array.from({length: 17}).map((_, i) => (
              <rect key={i} x={770} y={366 + i * 30} width={250} height={14} fill="#7f9fc8" opacity={0.55 + 0.1 * Math.sin(i + t)} />
            ))}
            <rect x={760} y={350} width={270} height={540} fill="none" stroke="#06080b" strokeWidth={18} />
          </g>

          {/* bulb halo on the wall */}
          <ellipse cx={540} cy={200} rx={520} ry={420} fill="url(#s1-halo)" opacity={0.55 * L} />

          {/* ---------- the young man ---------- */}
          <g transform={`translate(0 ${breathe * 0.5})`}>
            {/* torso */}
            <path
              d="M 340 880 C 250 900, 120 930, 70 1010 C 30 1080, 18 1200, 14 1300 L 1066 1300 C 1062 1200 1050 1080 1010 1010 C 960 930 830 900 740 880 Z"
              fill="url(#s1-body)"
            />
            <path d="M 70 1010 C 120 930, 250 900, 340 880" stroke={C.bulb} strokeWidth={5} fill="none" opacity={0.3 * L} />
            <path d="M 1010 1010 C 960 930, 830 900, 740 880" stroke={C.bulb} strokeWidth={5} fill="none" opacity={0.3 * L} />
            <path d="M 300 1000 Q 330 1120 300 1260" stroke="#05070a" strokeWidth={6} fill="none" opacity={0.7} />
            <path d="M 780 1000 Q 750 1120 790 1260" stroke="#05070a" strokeWidth={6} fill="none" opacity={0.7} />
            {/* drawstrings */}
            <path d="M 468 870 Q 462 950 458 1010" stroke="#2b333d" strokeWidth={6} fill="none" />
            <path d="M 612 870 Q 618 950 624 1010" stroke="#2b333d" strokeWidth={6} fill="none" />
            <rect x={452} y={1006} width={12} height={26} rx={3} fill="#8d98a5" opacity={0.6} />
            <rect x={618} y={1006} width={12} height={26} rx={3} fill="#8d98a5" opacity={0.6} />
            <Chain frame={frame} L={L} />

            {/* head + hood */}
            <g transform={`translate(0 ${-look * 16 + breathe * 0.3})`}>
              <path
                d="M 330 900 C 300 760, 310 560, 380 470 C 430 405, 490 385, 540 385 C 590 385, 650 405, 700 470 C 770 560, 780 760, 750 900 Z"
                fill="url(#s1-hood)"
              />
              <path
                d="M 380 470 C 430 405, 490 385, 540 385 C 590 385, 650 405, 700 470"
                stroke={C.bulb}
                strokeWidth={7}
                fill="none"
                opacity={0.55 * L}
                filter="url(#s1-blur3)"
              />
              <path d="M 360 520 Q 390 640 372 800" stroke="#07090c" strokeWidth={5} fill="none" opacity={0.7} />
              <path d="M 720 520 Q 690 640 708 800" stroke="#07090c" strokeWidth={5} fill="none" opacity={0.7} />
              {/* opening */}
              <path
                d="M 400 890 C 390 760, 405 620, 450 560 C 480 520, 510 510, 540 510 C 570 510, 600 520, 630 560 C 675 620, 690 760, 680 890 Z"
                fill="#040405"
              />
              {/* face */}
              <g transform={`translate(0 ${-look * 10})`}>
                <path d="M 448 620 C 446 760 488 846 540 856 C 592 846 634 760 632 620 C 600 586 480 586 448 620 Z" fill="url(#s1-face)" />
                {/* cheekbones, nose, lips, chin – top light */}
                <ellipse cx={482} cy={724} rx={26} ry={10} fill={C.skinLit} opacity={0.22 * L} filter="url(#s1-blur8)" />
                <ellipse cx={598} cy={724} rx={26} ry={10} fill={C.skinLit} opacity={0.22 * L} filter="url(#s1-blur8)" />
                <path d="M 538 650 Q 542 700 546 742" stroke={C.skinLit} strokeWidth={8} opacity={0.38 * L} fill="none" filter="url(#s1-blur3)" />
                <ellipse cx={545} cy={748} rx={16} ry={9} fill="#a39280" opacity={0.6 * L} />
                <path d="M 518 760 Q 530 770 540 766 Q 552 770 566 760" stroke="#0c0a0a" strokeWidth={4} fill="none" />
                <path d="M 506 796 Q 540 790 576 796" stroke="#0b0909" strokeWidth={5} fill="none" />
                <path d="M 512 802 Q 540 818 570 802" stroke="#8a7a6c" strokeWidth={5} fill="none" opacity={0.45 * L} />
                <ellipse cx={540} cy={840} rx={34} ry={9} fill={C.skinLit} opacity={0.3 * L} filter="url(#s1-blur3)" />
                {/* eyes – only when he looks up */}
                <g opacity={look}>
                  <path d="M 478 690 Q 500 680 522 690 Q 500 698 478 690 Z" fill="#5d636b" />
                  <path d="M 558 690 Q 580 680 602 690 Q 580 698 558 690 Z" fill="#5d636b" />
                  <circle cx={503} cy={689} r={6} fill="#0a0b0d" />
                  <circle cx={583} cy={689} r={6} fill="#0a0b0d" />
                  <circle cx={505} cy={687} r={2.2} fill="#fff" opacity={0.3 + 0.7 * L} />
                  <circle cx={585} cy={687} r={2.2} fill="#fff" opacity={0.3 + 0.7 * L} />
                </g>
              </g>
              {/* hood shadow falling over the eyes */}
              <g clipPath="url(#s1-opening)">
                <rect x={380} y={500} width={320} height={250 - look * 50} fill="url(#s1-hoodshadow)" />
              </g>
            </g>
          </g>

          {/* grip arm (his right hand, screen left) */}
          <Arm root={[90, 1060]} elbow={[70, 1540]} wrist={[268, 1482]} width={150} L={L} />

          {/* ---------- table ---------- */}
          <rect x={0} y={1290} width={1080} height={630} fill="url(#s1-table)" />
          {Array.from({length: 9}).map((_, i) => {
            const xt = -40 + i * 145;
            const xb = 540 + (xt - 540) * 2.1;
            return <line key={i} x1={xt} y1={1290} x2={xb} y2={1920} stroke="#0b0908" strokeWidth={4} />;
          })}
          {Array.from({length: 26}).map((_, i) => {
            const y = 1310 + i * 24 + random(`g${i}`) * 10;
            const x = random(`gx${i}`) * 900;
            return (
              <path
                key={i}
                d={`M ${x} ${y} q 60 ${-8} 120 0 t 120 0 t 120 4`}
                stroke="#3a3129"
                strokeWidth={1.5}
                fill="none"
                opacity={0.5}
              />
            );
          })}
          <ellipse cx={860} cy={1690} rx={70} ry={26} fill="none" stroke="#3b3128" strokeWidth={3} opacity={0.5} />
          <line x1={150} y1={1600} x2={330} y2={1570} stroke="#4a3f35" strokeWidth={2} opacity={0.5} />
          <rect x={0} y={1286} width={1080} height={8} fill="#4a4036" opacity={0.6 * L + 0.1} />
          <ellipse cx={540} cy={1470} rx={560} ry={300} fill="url(#s1-pool)" opacity={0.7 * L} />

          {/* loose rounds */}
          {[
            [150, 1760, -20],
            [212, 1792, 15],
            [262, 1740, 70],
            [120, 1830, 40],
            [310, 1830, -60],
          ].map(([x, y, r], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <rect x={-12} y={-30} width={24} height={44} rx={4} fill="#7f6c42" />
              <path d="M -12 -30 Q 0 -54 12 -30 Z" fill="#8c7350" />
              <rect x={-8} y={-26} width={4} height={36} fill="#e3d6b0" opacity={0.55 * L} />
            </g>
          ))}
          {/* ashtray + cigarette */}
          <ellipse cx={880} cy={1580} rx={92} ry={34} fill="#22272e" />
          <ellipse cx={880} cy={1572} rx={74} ry={24} fill="#0c0e11" />
          <path d="M 810 1560 Q 860 1540 900 1552" stroke="#c9c2b0" strokeWidth={9} strokeLinecap="round" fill="none" />
          <circle cx={902} cy={1552} r={6} fill={C.accent} opacity={0.7 + 0.3 * Math.sin(t * 3)} />
          <g filter="url(#s1-blur20)">{smoke}</g>

          {/* gun shadow on the table */}
          <ellipse cx={GX} cy={GY + 290} rx={260} ry={36} fill="#000" opacity={0.55} filter="url(#s1-blur20)" />

          {/* the pistol */}
          <g transform={`translate(${GX} ${GY}) scale(${GS})`}>
            <Pistol id="s1gun" slideBack={slideBack} magOut={magOut} glint={glint} rim={0.35 + 0.6 * L} rimColor={C.bulb} />
          </g>

          {/* grip hand */}
          <g transform={`translate(${GX} ${GY}) scale(${GS})`}>
            <path
              d="M -200 20 C -150 14, -80 18, -40 26 C -20 30, -4 44, -9 60 C -14 76, -20 84, -15 96 C -10 110, -24 120, -23 130 C -21 144, -32 154, -31 164 C -29 178, -42 190, -62 192 C -110 198, -170 194, -205 182 C -232 150, -240 80, -220 40 Z"
              fill="url(#s1-skin)"
            />
            <path d="M -16 96 Q -60 99 -104 92" stroke="#151213" strokeWidth={3.5} fill="none" />
            <path d="M -24 130 Q -70 134 -112 127" stroke="#151213" strokeWidth={3.5} fill="none" />
            <path d="M -32 164 Q -72 168 -112 160" stroke="#151213" strokeWidth={3.5} fill="none" />
            <path d="M -40 26 C -20 30, -4 44, -9 60 C -14 76, -20 84, -15 96" stroke={C.skinLit} strokeWidth={3} fill="none" opacity={0.6 * L} />
            {/* thumb along the frame */}
            <path d="M -214 12 Q -120 -2 -46 16 Q -32 24 -46 34 Q -120 34 -206 44 Z" fill="#4f4542" stroke="#141112" strokeWidth={3} />
            <path d="M -210 12 Q -120 -2 -46 16" stroke={C.bulb} strokeWidth={3} fill="none" opacity={0.6 * L} />
          </g>

          {/* support hand: magazine -> slide */}
          <Arm root={handRoot} elbow={handElbow} wrist={hand} width={140} L={L} />
          <Fist x={hand[0]} y={hand[1]} rot={handRot} L={L} fingersUp={fingersUp} />

          {/* ---------- light ---------- */}
          <rect width="1080" height="1920" fill="#000" opacity={(1 - Math.min(1, L)) * 0.82} />
          <polygon
            points="500,190 580,190 980,1300 100,1300"
            fill="url(#s1-cone)"
            opacity={0.55 * L}
            filter="url(#s1-blur20)"
            style={{mixBlendMode: 'screen'}}
          />
          <g>{motes}</g>
          {/* blind stripes falling across the room (survive the blackout) */}
          <g filter="url(#s1-blur8)" style={{mixBlendMode: 'screen'}} opacity={0.75}>
            {Array.from({length: 9}).map((_, i) => (
              <polygon
                key={i}
                points={`${700 - i * 10},${520 + i * 56} ${1080},${400 + i * 58} ${1080},${420 + i * 58} ${700 - i * 10},${548 + i * 56}`}
                fill="#6f8fbd"
                opacity={0.22}
              />
            ))}
          </g>
          {/* the bulb */}
          <g transform={`rotate(${bulbSwing} 540 0)`}>
            <line x1={540} y1={0} x2={540} y2={140} stroke="#05070a" strokeWidth={5} />
            <rect x={524} y={132} width={32} height={30} rx={4} fill="#20262e" />
            <ellipse cx={540} cy={186} rx={30} ry={36} fill={L > 0.5 ? '#fff8e6' : '#5a5a55'} opacity={0.4 + 0.6 * L} />
            <circle cx={540} cy={186} r={120} fill="url(#s1-halo)" opacity={L} />
          </g>
        </svg>
      </CameraRig>
      <TimelineHeader frame={frame} place={S.caption.place} time={S.caption.time} start={12} end={S.duration - 8} />
    </AbsoluteFill>
  );
};
