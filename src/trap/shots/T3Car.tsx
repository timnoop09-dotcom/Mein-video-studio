import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {CameraRig} from '../../components/CameraRig';
import {Expression, FaceLight, HoodedFace} from '../../components/Face';
import {Rain} from '../../components/Rain';
import {TimelineHeader} from '../../components/TimelineHeader';
import {Pistol} from '../../components/Weapons';
import {easeInOut, lerp, tween, wobble} from '../../lib/anim';
import {TRAP} from '../scenes';

const S = TRAP.car;
const B = S.beats;

const BRAKE_LIGHT: FaceLight = {
  skin: ['#b0706a', '#6a3333', '#241011', '#090304'],
  rim: '#ff3048',
  hoodRim: '#ff4a5e',
};

const WINDSHIELD = 'M 120 262 L 960 262 L 1062 1176 L 18 1176 Z';

const Fist: React.FC<{x: number; y: number; rot: number; grip: number; red: number}> = ({x, y, rot, grip, red}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 - grip * 0.04} ${1 + grip * 0.02})`}>
    <path d="M -58 -24 Q -62 -52 -30 -56 L 40 -54 Q 66 -48 64 -20 L 60 24 Q 56 46 30 48 L -34 46 Q -60 40 -60 12 Z" fill="#3e2223" />
    {[-36, -12, 12, 36].map((fx, i) => (
      <g key={i}>
        <ellipse cx={fx} cy={-46} rx={13} ry={9} fill="#4c2829" />
        <ellipse cx={fx - 2} cy={-49} rx={6} ry={3} fill="#ffb8bf" opacity={0.25 + grip * 0.45} />
        <path d={`M ${fx + 11} -44 L ${fx + 11} 36`} stroke="#160909" strokeWidth={3} />
      </g>
    ))}
    <path d="M -58 -24 Q -62 -52 -30 -56 L 40 -54" stroke="#ff4a5e" strokeWidth={3} fill="none" opacity={0.5 * red} />
  </g>
);

export const T3Car: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  // brake lights of the car ahead: held, released, pressed again
  const brake = interpolate(frame, [0, 40, 52, 118, 126, 210], [1, 1, 0.55, 0.55, 1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }) * (0.94 + 0.06 * Math.sin(t * 7));

  // eyes in the mirror
  const g = (frames: number[], vals: number[]) =>
    interpolate(frame, frames, vals, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const blink = interpolate(frame, [96, 99, 103], [1, 0.08, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const e: Expression = {
    browIn: g([0, 100, 150, 200], [18, 26, 32, 30]),
    browOut: g([0, 100, 150], [2, 6, -8]),
    eye: g([0, 100, 150], [30, 36, 26]) * blink,
    irisY: g([0, 140, 160], [0, 0, 6]),
    gazeX: g([B.dart[0], B.dart[0] + 4, 118, 122, 130, 134, 142, 148], [0, -17, -17, 16, 16, 0, -9, 0]),
    mouthOpen: 0.04,
    cornerDown: g([0, 150], [6, 14]),
    tremble: 0.4,
    tear: g([130, 190], [0, 0.45]),
  };

  // camera: wide -> mirror -> hands + gun
  const k1 = tween(frame, B.toMirror as unknown as number[], [0, 1], easeInOut);
  const k2 = tween(frame, B.toHands as unknown as number[], [0, 1], easeInOut);
  const fx = lerp(lerp(540, 540, k1), 600, k2);
  const fy = lerp(lerp(940, 368, k1), 1500, k2);
  const sc = lerp(lerp(1, 2.35, k1), 1.42, k2);
  const camX = 540 - fx * sc + wobble(t, 3) * 3;
  const camY = 960 - fy * sc + wobble(t * 1.2, 7) * 3;

  const grip = tween(frame, B.grip as unknown as number[], [0, 1], easeInOut);
  const shake = grip * Math.sin(frame * 2.6) * 1.4;
  const sweep = tween(frame, B.sweep as unknown as number[], [0, 1], (x) => x);
  const sweepX = 1500 - sweep * 2000;
  const sweepOn = frame >= B.sweep[0] && frame <= B.sweep[1] ? Math.sin(sweep * Math.PI) : 0;

  const drops = Array.from({length: 150}).map((_, i) => {
    const x = 30 + random(`dx${i}`) * 1020;
    const y = 270 + random(`dy${i}`) * 900;
    const r = 2.5 + random(`dr${i}`) ** 2 * 9;
    return (
      <g key={i}>
        <circle cx={x} cy={y} r={r} fill="#0d0607" opacity={0.6} />
        <circle cx={x} cy={y} r={r} fill="none" stroke="#ff5a6a" strokeWidth={0.9} opacity={0.35 * brake} />
        <circle cx={x - r * 0.3} cy={y + r * 0.35} r={r * 0.35} fill="#ff8a96" opacity={0.6 * brake} />
      </g>
    );
  });
  const runners = Array.from({length: 12}).map((_, i) => {
    const x = 60 + random(`rx${i}`) * 960;
    const speed = 3 + random(`rs${i}`) * 5;
    const y0 = 270 + ((random(`ry${i}`) * 900 + frame * speed) % 900);
    const len = 60 + random(`rl${i}`) * 140;
    return (
      <g key={i}>
        <path d={`M ${x} ${y0 - len} Q ${x + 6} ${y0 - len / 2} ${x + Math.sin(y0 / 40) * 4} ${y0}`} stroke="#ff7080" strokeWidth={2} fill="none" opacity={0.22 * brake} />
        <ellipse cx={x + Math.sin(y0 / 40) * 4} cy={y0} rx={6} ry={8} fill="#140809" stroke="#ff8090" strokeWidth={1} strokeOpacity={0.5} />
        <circle cx={x + Math.sin(y0 / 40) * 4 - 2} cy={y0 + 3} r={2.4} fill="#ffc0c8" opacity={0.7 * brake} />
      </g>
    );
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <CameraRig scale={sc} x={camX} y={camY} originX={0} originY={0} filter="saturate(0.85)">
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" overflow="visible">
          <defs>
            <clipPath id="t3-glass"><path d={WINDSHIELD} /></clipPath>
            <clipPath id="t3-mirror"><rect x={344} y={292} width={392} height={146} rx={30} /></clipPath>
            <filter id="t3-b60" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60" /></filter>
            <filter id="t3-b20" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20" /></filter>
            <filter id="t3-b6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
            <linearGradient id="t3-fog" x1="0" y1="262" x2="0" y2="1176" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#0a0607" />
              <stop offset="0.6" stopColor="#2a0c12" />
              <stop offset="1" stopColor="#12070a" />
            </linearGradient>
            <linearGradient id="t3-sweep" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#dfe9ff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#dfe9ff" stopOpacity="0.55" />
              <stop offset="1" stopColor="#dfe9ff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* ---------- outside: alley, fog, brake lights ---------- */}
          <g clipPath="url(#t3-glass)">
            <rect x={0} y={250} width={1080} height={940} fill="url(#t3-fog)" />
            <polygon points="0,250 400,250 470,820 0,1180" fill="#070304" />
            <polygon points="1080,250 680,250 610,820 1080,1180" fill="#060304" />
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={60 + i * 90} y1={330 + i * 40} x2={60 + i * 90} y2={1100 - i * 60} stroke="#120709" strokeWidth={6} />
            ))}
            <ellipse cx={540} cy={860} rx={460} ry={220} fill="#ff1a33" opacity={0.28 * brake} filter="url(#t3-b60)" />
            {/* car ahead */}
            <path d="M 330 960 L 330 820 Q 336 790 380 784 L 430 700 Q 440 684 470 684 L 610 684 Q 640 684 650 700 L 700 784 Q 744 790 750 820 L 750 960 Z" fill="#050203" />
            <rect x={350} y={960} width={70} height={30} rx={6} fill="#050203" />
            <rect x={660} y={960} width={70} height={30} rx={6} fill="#050203" />
            {[
              [372, 860],
              [708, 860],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={70} fill="#ff1a30" opacity={0.5 * brake} filter="url(#t3-b20)" />
                <rect x={x - 28} y={y - 12} width={56} height={24} rx={6} fill="#ff3347" opacity={0.6 + 0.4 * brake} />
                <rect x={x - 18} y={y - 5} width={36} height={8} rx={4} fill="#ffd0d6" opacity={brake} />
              </g>
            ))}
            <rect x={505} y={700} width={70} height={10} rx={4} fill="#ff4558" opacity={brake} />
            <g filter="url(#t3-b60)">
              {Array.from({length: 5}).map((_, i) => (
                <ellipse key={i} cx={((i * 300 + frame * 1.2) % 1500) - 200} cy={760 + i * 60} rx={340} ry={70} fill="#6a3a44" opacity={0.25} />
              ))}
            </g>
            <Rain frame={frame} seed="t3out" count={160} speed={30} length={50} width={1.3} opacity={0.35} angle={4} color="#ff9aa6" area={{x: 0, y: 200, w: 1080, h: 1000}} />
            {/* water on the glass */}
            {drops}
            {runners}
            <rect x={0} y={250} width={1080} height={940} fill="#ffffff" opacity={0.025} />
          </g>

          {/* ---------- interior ---------- */}
          <rect x={-200} y={-200} width={1480} height={464} fill="#060304" />
          <path d="M -200 200 L 120 262 L 18 1176 L -200 1190 Z" fill="#050203" />
          <path d="M 1280 200 L 960 262 L 1062 1176 L 1280 1190 Z" fill="#050203" />
          <path d="M 120 262 L 18 1176" stroke="#ff3a50" strokeWidth={3} opacity={0.35 * brake} />
          <path d="M 960 262 L 1062 1176" stroke="#ff3a50" strokeWidth={3} opacity={0.35 * brake} />

          {/* rearview mirror with his eyes */}
          <rect x={534} y={170} width={14} height={130} fill="#0b0809" />
          <rect x={332} y={280} width={416} height={170} rx={38} fill="#0b0809" />
          <rect x={332} y={280} width={416} height={170} rx={38} fill="none" stroke="#ff4a5e" strokeWidth={2.5} opacity={0.45 * brake} />
          <g clipPath="url(#t3-mirror)">
            <rect x={340} y={290} width={400} height={150} fill="#120607" />
            <rect x={340} y={290} width={400} height={150} fill="#ff2038" opacity={0.08 * brake} />
            <g transform={`translate(540 ${396 + Math.sin(t * 2) * 1.5}) scale(-0.95 0.95)`}>
              <HoodedFace frame={frame} e={e} orbit={0.25} light={BRAKE_LIGHT} wet={0} />
            </g>
            <path d="M 360 300 L 460 300 L 380 440 L 340 440 Z" fill="#ffffff" opacity={0.05} />
          </g>

          {/* dashboard */}
          <path d="M -200 1190 Q 540 1110 1280 1190 L 1280 1460 L -200 1460 Z" fill="#070405" />
          <path d="M -200 1190 Q 540 1110 1280 1190" stroke="#ff3a50" strokeWidth={4} fill="none" opacity={0.45 * brake} />
          <ellipse cx={330} cy={1250} rx={170} ry={46} fill="#2b1608" opacity={0.7} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${250 + i * 60} 1270 a 26 26 0 1 1 40 0`} stroke="#ff9a4a" strokeWidth={2} fill="none" opacity={0.35} />
          ))}

          {/* passenger seat + the gun */}
          <path d="M 860 1140 Q 1000 1120 1120 1150 L 1120 1520 L 880 1520 Z" fill="#0b0607" />
          <path d="M 640 1520 Q 860 1470 1120 1480 L 1120 1990 L 600 1990 Z" fill="#0d0708" />
          <path d="M 660 1560 Q 870 1515 1100 1525 M 640 1700 Q 870 1660 1100 1670" stroke="#1f1012" strokeWidth={3} fill="none" strokeDasharray="10 8" />
          <path d="M 640 1520 Q 860 1470 1120 1480" stroke="#ff3a50" strokeWidth={3} fill="none" opacity={0.3 * brake + sweepOn * 0.5} />
          <ellipse cx={850} cy={1640} rx={140} ry={18} fill="#000" opacity={0.7} filter="url(#t3-b6)" />
          <g transform="translate(850 1622) scale(1 0.55) rotate(-8) scale(0.56)">
            <Pistol id="t3gun" rim={0.35 + sweepOn * 0.65} rimColor={sweepOn > 0.2 ? '#e6efff' : '#ff5a6c'} glint={sweepOn > 0.05 ? (sweep - 0.3) * 3 - 1 : NaN} />
          </g>

          {/* steering wheel + hands */}
          <g transform={`translate(${shake} 0)`}>
            <ellipse cx={330} cy={1580} rx={330} ry={250} fill="none" stroke="#0d0a0b" strokeWidth={58} />
            <path d="M 30 1500 Q 330 1290 630 1500" stroke="#ff4258" strokeWidth={4} fill="none" opacity={0.55 * brake} />
            <path d="M 70 1680 L 260 1600 M 590 1680 L 400 1600" stroke="#0a0708" strokeWidth={46} />
            <circle cx={330} cy={1600} r={96} fill="#0a0708" />
            <circle cx={330} cy={1600} r={96} fill="none" stroke="#2a1214" strokeWidth={3} />
            {/* sleeves */}
            <path d="M -60 1980 Q 60 1640 170 1370" stroke="#0e1015" strokeWidth={120} fill="none" strokeLinecap="round" />
            <path d="M 720 1990 Q 600 1640 500 1370" stroke="#0e1015" strokeWidth={120} fill="none" strokeLinecap="round" />
            <path d="M 760 1940 Q 660 1640 560 1380" stroke="#ff3a50" strokeWidth={3} fill="none" opacity={0.35 * brake} />
            <Fist x={170} y={1356} rot={-28} grip={grip} red={brake} />
            <Fist x={492} y={1356} rot={28} grip={grip} red={brake} />
          </g>

          {/* headlights of a passing car sweep the interior */}
          <polygon
            points={`${sweepX},200 ${sweepX + 420},200 ${sweepX + 120},2000 ${sweepX - 300},2000`}
            fill="url(#t3-sweep)"
            opacity={sweepOn}
            style={{mixBlendMode: 'screen'}}
            filter="url(#t3-b20)"
          />
        </svg>
      </CameraRig>
      <TimelineHeader frame={frame} place={S.caption.place} time={S.caption.time} start={8} end={B.toMirror[0] + 18} />
    </AbsoluteFill>
  );
};
