import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {FACE_PATH} from '../components/ProfileHead';
import {E} from './scenes';

/* ---------------- props ---------------- */

/** Chrome snub-nose revolver, side view, muzzle right. Local ~ 0..256 x 0..172. */
export const Revolver: React.FC<{id: string; light: number}> = ({id, light}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-chr`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fffaf0" />
        <stop offset="0.35" stopColor={E.chrome} />
        <stop offset="0.6" stopColor="#6e6658" />
        <stop offset="1" stopColor="#2a241c" />
      </linearGradient>
      <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={E.woodLight} />
        <stop offset="1" stopColor="#3a200e" />
      </linearGradient>
    </defs>
    <path d="M52 70 L92 80 C86 110 76 140 64 162 Q56 172 40 168 L18 160 Q8 154 14 140 C28 118 40 92 52 70 Z" fill={`url(#${id}-wood)`} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${46 - i * 6} ${96 + i * 16} L${78 - i * 6} ${102 + i * 16}`} stroke="#2a1608" strokeWidth={2} opacity={0.6} />
    ))}
    <path d="M52 30 L40 10 Q44 4 52 8 L68 26 Z" fill="#4a4338" />
    <path d="M48 26 L162 26 L162 90 L96 92 L52 84 Z" fill={`url(#${id}-chr)`} />
    <path d="M158 30 L250 30 L252 52 L158 54 Z" fill={`url(#${id}-chr)`} />
    <rect x={158} y={54} width={70} height={10} rx={4} fill="#5d564a" />
    <rect x={238} y={22} width={10} height={9} fill="#5d564a" />
    <rect x={94} y={22} width={66} height={66} rx={10} fill={`url(#${id}-chr)`} />
    {[0, 1, 2].map((i) => (
      <line key={i} x1={104 + i * 20} y1={30} x2={104 + i * 20} y2={80} stroke="#3a342a" strokeWidth={3} opacity={0.7} />
    ))}
    <path d="M96 90 Q96 126 124 124 Q140 120 140 90" fill="none" stroke="#6e6658" strokeWidth={6} />
    <path d="M112 90 Q110 106 118 112" fill="none" stroke="#3a342a" strokeWidth={4} />
    {/* specular streak */}
    <path d="M60 34 L246 36" stroke="#fffaf0" strokeWidth={4} strokeOpacity={0.3 + light * 0.6} strokeLinecap="round" />
  </g>
);

/** A single $100 bill, flat, local 0..150 x 0..64. */
export const Bill: React.FC<{shade?: number}> = ({shade = 1}) => (
  <g>
    <rect width={150} height={64} rx={2} fill={E.money} style={{filter: `brightness(${shade})`}} />
    <rect x={6} y={6} width={138} height={52} fill="none" stroke={E.moneyDark} strokeWidth={2} />
    <ellipse cx={75} cy={32} rx={18} ry={22} fill={E.moneyDark} opacity={0.55} />
    <rect x={12} y={12} width={18} height={10} fill={E.moneyDark} opacity={0.6} />
    <rect x={120} y={42} width={18} height={10} fill={E.moneyDark} opacity={0.6} />
    <path d="M100 18 L130 18 M100 26 L124 26" stroke={E.moneyDark} strokeWidth={2} opacity={0.5} />
  </g>
);

/** Banded bundle of bills seen slightly from above. */
export const Bundle: React.FC<{x: number; y: number; w?: number; light?: number}> = ({x, y, w = 190, light = 1}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M0 22 L${w} 22 L${w} 50 L0 50 Z`} fill="#7c8166" />
    {[...Array(6)].map((_, i) => (
      <line key={i} x1={0} y1={26 + i * 4} x2={w} y2={26 + i * 4} stroke="#c9cba8" strokeWidth={1} opacity={0.5} />
    ))}
    <path d={`M8 0 L${w + 8} 0 L${w} 22 L0 22 Z`} fill={E.money} style={{filter: `brightness(${0.8 + light * 0.4})`}} />
    <ellipse cx={w / 2 + 4} cy={11} rx={14} ry={8} fill={E.moneyDark} opacity={0.5} />
    <path d={`M${w * 0.42} 0 L${w * 0.58} 0 L${w * 0.56} 50 L${w * 0.4} 50 Z`} fill="#d9b25a" />
  </g>
);

/* ---------------- people ---------------- */

/** Front-facing head (shot 1). Centered around x=540, y≈560..935. `eyesUp` 0 = looking down at the money, 1 = straight into the lens. */
export const FrontHead: React.FC<{eyesUp: number; light: number}> = ({eyesUp, light}) => {
  const irisY = 752 + (1 - eyesUp) * 8;
  const lid = 738 + (1 - eyesUp) * 9;
  return (
    <g>
      <defs>
        <linearGradient id="fh-skin" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={E.skinLight} />
          <stop offset="0.45" stopColor={E.skin} />
          <stop offset="1" stopColor={E.skinDark} />
        </linearGradient>
        <clipPath id="fh-clip">
          <path d="M430 700 C430 610 480 560 540 558 C600 560 650 610 650 700 C652 760 644 810 628 850 C610 900 575 932 540 934 C505 932 470 900 452 850 C436 810 428 760 430 700 Z" />
        </clipPath>
      </defs>
      {/* neck */}
      <path d="M482 870 L598 870 L612 980 L468 980 Z" fill={E.skinDark} />
      <path d="M484 900 L474 980" stroke={E.skinLight} strokeOpacity={0.5} strokeWidth={4} />
      {/* ears */}
      <ellipse cx={428} cy={760} rx={17} ry={32} fill={E.skin} />
      <ellipse cx={652} cy={760} rx={17} ry={32} fill={E.skinDark} />
      {/* face */}
      <path
        d="M430 700 C430 610 480 560 540 558 C600 560 650 610 650 700 C652 760 644 810 628 850 C610 900 575 932 540 934 C505 932 470 900 452 850 C436 810 428 760 430 700 Z"
        fill="url(#fh-skin)"
      />
      <g clipPath="url(#fh-clip)">
        {/* shadow side + cheekbone light */}
        <ellipse cx={640} cy={780} rx={60} ry={170} fill="#000" opacity={0.35} style={{filter: 'blur(14px)'}} />
        <ellipse cx={470} cy={790} rx={22} ry={46} fill="#e2a873" opacity={0.18 + light * 0.25} style={{filter: 'blur(8px)'}} />
        {/* jaw / beard shadow */}
        <path d="M452 850 C470 900 505 932 540 934 C575 932 610 900 628 850 C600 880 570 892 540 892 C510 892 480 880 452 850 Z" fill="#1a0f08" opacity={0.45} />
        {/* eye sockets */}
        <ellipse cx={500} cy={748} rx={30} ry={18} fill="#1a0f08" opacity={0.4} style={{filter: 'blur(5px)'}} />
        <ellipse cx={580} cy={748} rx={30} ry={18} fill="#1a0f08" opacity={0.5} style={{filter: 'blur(5px)'}} />
      </g>
      {/* short cropped hair */}
      <path d="M426 702 C422 600 478 544 540 542 C602 544 658 600 654 702 C646 664 626 632 600 624 C560 612 520 612 480 624 C454 632 434 664 426 702 Z" fill="#120b07" />
      <path d="M440 640 C470 590 510 570 540 568" stroke="#3a2618" strokeOpacity={0.6} strokeWidth={3} fill="none" />
      {/* brows (low, focused) */}
      <path d="M474 718 Q498 708 524 716 L522 724 Q498 718 476 726 Z" fill="#0d0805" />
      <path d="M556 716 Q582 708 606 718 L604 726 Q582 718 558 724 Z" fill="#0d0805" />
      {/* eyes */}
      {[500, 580].map((cx) => (
        <g key={cx}>
          <path d={`M${cx - 22} 750 Q${cx} 738 ${cx + 22} 750 Q${cx} 762 ${cx - 22} 750 Z`} fill="#d9c7aa" opacity={0.85} />
          <circle cx={cx + (cx < 540 ? 2 : -2)} cy={irisY} r={8.5} fill="#2a170b" />
          <circle cx={cx + (cx < 540 ? 2 : -2)} cy={irisY} r={4} fill="#050302" />
          <circle cx={cx + (cx < 540 ? 4 : 0)} cy={irisY - 3} r={2} fill="#fff4dd" opacity={0.5 + eyesUp * 0.5} />
          {/* upper lid covers the eye when looking down */}
          <path d={`M${cx - 24} 748 Q${cx} ${lid - 6} ${cx + 24} 748 L${cx + 24} 736 L${cx - 24} 736 Z`} fill={cx < 540 ? E.skin : '#4a2e1c'} />
          <path d={`M${cx - 23} 749 Q${cx} ${lid - 4} ${cx + 23} 749`} stroke="#0d0805" strokeWidth={3.5} fill="none" />
        </g>
      ))}
      {/* nose */}
      <path d="M532 760 C528 790 520 806 516 818" stroke="#1a0f08" strokeOpacity={0.35} strokeWidth={6} fill="none" style={{filter: 'blur(2px)'}} />
      <path d="M528 764 C526 788 522 800 520 810" stroke="#e2a873" strokeOpacity={0.3 + light * 0.2} strokeWidth={3} fill="none" />
      <path d="M512 816 C506 826 516 836 530 832 C536 838 546 838 552 832 C566 836 576 826 568 816" stroke="#1a0f08" strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* mustache + lips */}
      <path d="M506 846 Q540 834 574 846 Q560 852 540 848 Q520 852 506 846 Z" fill="#120b07" />
      <path d="M512 858 Q540 852 568 858 Q540 862 512 858 Z" fill="#3b2015" />
      <path d="M514 860 Q540 882 566 860 Q540 870 514 860 Z" fill="#5a3322" />
      <path d="M526 868 Q540 874 554 868" stroke="#c08a62" strokeOpacity={0.35} strokeWidth={2} fill="none" />
    </g>
  );
};

/** 1980s profile head (facing right) built on the shared profile outline. Short fade + mustache. */
export const ProfileHead80: React.FC<{id: string; rim: string; rimStrength: number; skinLight?: string; eyeGlint?: number}> = ({
  id,
  rim,
  rimStrength,
  skinLight = E.skin,
  eyeGlint = 0.5,
}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-skin`} x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor={skinLight} />
        <stop offset="0.4" stopColor={E.skinDark} />
        <stop offset="1" stopColor="#120a05" />
      </linearGradient>
      <clipPath id={`${id}-front`}>
        <rect x={300} y={0} width={200} height={720} />
      </clipPath>
    </defs>
    <path d={FACE_PATH} fill={`url(#${id}-skin)`} />
    {/* short fade: tight to the skull, fading out above the ear */}
    <path d="M368 128 C358 70 318 26 258 20 C176 14 84 74 56 170 C48 200 46 230 50 256 C64 236 80 214 96 196 C140 140 210 106 280 98 C320 96 350 106 368 128 Z" fill="#0f0905" />
    <path d="M50 256 C64 236 80 214 96 196 C130 160 170 136 214 120" stroke="#0f0905" strokeWidth={18} strokeOpacity={0.45} fill="none" />
    <path d="M96 196 C140 140 210 106 280 98" stroke="#3a2618" strokeOpacity={0.5} strokeWidth={3} fill="none" />
    {/* ear */}
    <path d="M196 270 C228 260 242 296 236 326 C232 346 214 354 198 346 C186 320 186 290 196 270 Z" fill={E.skinDark} />
    <path d="M206 286 C222 292 224 314 214 328" fill="none" stroke="#120a05" strokeWidth={3} />
    {/* furrowed brow + narrowed eye */}
    <path d="M314 212 Q348 200 382 214 L380 222 Q348 212 316 222 Z" fill="#0d0805" />
    <path d="M332 252 Q352 244 372 250 Q352 258 332 252 Z" fill="#d9c7aa" opacity={0.85} />
    <ellipse cx={360} cy={251} rx={6} ry={4.5} fill="#0d0805" />
    <circle cx={362} cy={249.5} r={1.8} fill="#fff4dd" opacity={eyeGlint} />
    <path d="M330 250 Q352 238 374 248" stroke="#0d0805" strokeWidth={4} fill="none" />
    {/* mustache + lips */}
    <path d="M384 370 Q402 366 414 374 Q404 384 386 380 Z" fill="#0d0805" />
    <path d="M388 404 L402 403" stroke="#0d0805" strokeWidth={3} strokeLinecap="round" />
    {/* rim light along the profile */}
    <g clipPath={`url(#${id}-front)`}>
      <path d={FACE_PATH} fill="none" stroke={rim} strokeWidth={5} strokeOpacity={rimStrength} />
    </g>
  </g>
);

/** Backlit walking man, front view, feet at (0,0), head top ≈ -1000. Drawn as silhouette + offset rim copies. */
export const Walker80: React.FC<{
  f: number;
  phase?: number;
  rim: string;
  rimStrength: number;
  variant: 'boss' | 'cap' | 'afro' | 'hood';
  gun?: boolean;
  gunGlint?: number;
  tone?: 'warm' | 'cold';
}> = ({f, phase = 0, rim, rimStrength, variant, gun = false, gunGlint = 0, tone = 'warm'}) => {
  const body = tone === 'warm' ? '#140c07' : '#0a0c0e';
  const bounceId = `w80-bounce-${tone}`;
  const ph = (f / 30) * Math.PI + phase;
  const s = Math.sin(ph);
  const bob = -Math.abs(Math.cos(ph)) * 12;
  const legs = [
    {hip: -46, k: s},
    {hip: 46, k: -s},
  ];
  const armK = (i: number) => (i === 0 ? -s : s) * (gun && i === 0 ? 0.35 : 1);
  const gunHand: [number, number] = [-128 - 16 + armK(0) * 14, -450 + armK(0) * 18];
  const shape = (fill: string) => (
    <g fill={fill} stroke={fill}>
      {legs.map((l, i) => {
        const fwd = Math.max(0, l.k);
        const back = Math.max(0, -l.k);
        const footY = fwd * 20 - back * 50;
        const kneeY = -240 - back * 30;
        const kx = l.hip + (i ? 6 : -6);
        return (
          <g key={i}>
            <polyline points={`${l.hip},-470 ${kx},${kneeY} ${l.hip + (i ? 8 : -8)},${footY - 30}`} fill="none" strokeWidth={84 - back * 8} strokeLinejoin="round" strokeLinecap="round" />
            <path d={`M${l.hip - 40} ${footY} Q${l.hip - 40} ${footY - 44} ${l.hip} ${footY - 46} Q${l.hip + 40} ${footY - 44} ${l.hip + 40} ${footY} Z`} stroke="none" />
          </g>
        );
      })}
      {gun && (
        <g transform={`translate(${gunHand[0] - 34} ${gunHand[1] - 26}) rotate(90) scale(0.55 -0.55)`}>
          <path d="M0 0 L250 0 L250 42 L0 42 Z M20 42 L90 42 L70 150 L10 150 Z" stroke="none" />
        </g>
      )}
      <rect x={-98} y={-500} width={196} height={90} rx={20} stroke="none" />
      {/* torso */}
      <path d="M-138 -786 C-118 -812 -60 -826 0 -826 C60 -826 118 -812 138 -786 L126 -650 C116 -580 106 -520 98 -470 L-98 -470 C-106 -520 -116 -580 -126 -650 Z" stroke="none" />
      {/* arms */}
      {[
        {sx: -128, dir: -1, k: armK(0)},
        {sx: 128, dir: 1, k: armK(1)},
      ].map((a, i) => {
        const hx = a.sx + a.dir * 16 + a.k * 14;
        const hy = -450 + a.k * 18;
        return (
          <g key={i}>
            <path d={`M${a.sx} -758 Q${a.sx + a.dir * 40} -620 ${hx} ${hy - 20}`} fill="none" strokeWidth={60} strokeLinecap="round" />
            <ellipse cx={hx} cy={hy} rx={22} ry={28} stroke="none" />
          </g>
        );
      })}
      {/* neck + head */}
      <path d="M-30 -880 L30 -880 L40 -818 L-40 -818 Z" stroke="none" />
      <path d="M0 -1012 C40 -1012 62 -980 62 -935 C62 -895 44 -862 20 -854 L-20 -854 C-44 -862 -62 -895 -62 -935 C-62 -980 -40 -1012 0 -1012 Z" stroke="none" />
      <ellipse cx={-64} cy={-930} rx={9} ry={18} stroke="none" />
      <ellipse cx={64} cy={-930} rx={9} ry={18} stroke="none" />
      {variant === 'afro' && <ellipse cx={0} cy={-975} rx={80} ry={58} stroke="none" />}
      {variant === 'hood' && <path d="M-80 -890 C-88 -990 -52 -1046 0 -1046 C52 -1046 88 -990 80 -890 L74 -826 L-74 -826 Z" stroke="none" />}
      {variant === 'cap' && <path d="M-66 -960 C-64 -1030 64 -1030 66 -960 L104 -952 L62 -944 Z" stroke="none" />}
    </g>
  );
  return (
    <g transform={`translate(0 ${bob})`}>
      <defs>
        <linearGradient id={bounceId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={body} />
          <stop offset="1" stopColor={tone === 'warm' ? '#4a2e18' : '#2c3438'} />
        </linearGradient>
      </defs>
      {/* halation glow + rim offsets */}
      <g style={{filter: 'blur(16px)'}} opacity={rimStrength * 0.7}>{shape(rim)}</g>
      <g transform="translate(-5 -4)" opacity={rimStrength}>{shape(rim)}</g>
      <g transform="translate(5 -4)" opacity={rimStrength}>{shape(rim)}</g>
      {shape(body)}
      <g opacity={0.35}>{shape(`url(#${bounceId})`)}</g>
      {variant === 'hood' && (
        <g fill="none" strokeLinecap="round">
          {/* tracksuit side stripes, drawstrings, kangaroo pocket */}
          {legs.map((l, i) => {
            const back = Math.max(0, -l.k);
            const fwd = Math.max(0, l.k);
            const footY = fwd * 20 - back * 50;
            const kneeY = -240 - back * 30;
            const side = i ? 1 : -1;
            const kx = l.hip + side * 6 + side * 36;
            return <polyline key={i} points={`${l.hip + side * 40},-462 ${kx},${kneeY} ${l.hip + side * 8 + side * 34},${footY - 60}`} stroke={rim} strokeOpacity={0.18 + rimStrength * 0.3} strokeWidth={6} />;
          })}
          <path d="M-18 -826 L-22 -720 M18 -826 L22 -720" stroke={rim} strokeOpacity={0.25} strokeWidth={4} />
          <path d="M-70 -560 L-56 -620 L56 -620 L70 -560" stroke="#000" strokeOpacity={0.6} strokeWidth={5} />
          <path d="M-60 -890 C-58 -960 58 -960 60 -890" stroke="#000" strokeOpacity={0.5} strokeWidth={8} />
        </g>
      )}
      {/* front details catching a little bounce light */}
      {variant === 'boss' && (
        <g>
          <path d="M-40 -820 L0 -730 L40 -820" fill="none" stroke="#3a2618" strokeWidth={6} />
          <path d="M-30 -812 Q0 -740 30 -812" fill="none" stroke={E.gold} strokeWidth={3} strokeOpacity={0.4 + rimStrength * 0.4} />
          <path d="M0 -730 L0 -480" stroke="#2a1a10" strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={0} cy={-700 + i * 60} r={4} fill="#3a2618" />
          ))}
        </g>
      )}
      {gun && (
        <g transform={`translate(${gunHand[0] - 34} ${gunHand[1] - 26}) rotate(90) scale(0.55 -0.55)`}>
          <path d="M60 6 L244 6" stroke="#fff1d6" strokeWidth={6} strokeOpacity={0.15 + gunGlint * 0.75} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** Palm tree silhouette. Base at (0,0), crown at (bend, -height). */
export const Palm: React.FC<{height: number; bend: number; sway: number; color?: string; seed: string}> = ({height, bend, sway, color = '#120a06', seed}) => {
  const cx = bend + sway;
  const cy = -height;
  const tw = Math.max(2, height * 0.014);
  const fw = Math.max(1.5, height * 0.0065);
  const fronds = [];
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI + (i / 12) * Math.PI + (random(`${seed}a${i}`) - 0.5) * 0.3;
    const len = height * (0.16 + random(`${seed}l${i}`) * 0.06);
    const ex = cx + Math.cos(a) * len;
    const ey = cy + Math.sin(a) * len * 0.35 + len * 0.8;
    const mx = cx + Math.cos(a) * len * 0.55;
    const my = cy + Math.sin(a) * len * 0.55 - len * 0.05;
    const leaflets = [];
    for (let k = 1; k < 9; k++) {
      const t = k / 9;
      const px = (1 - t) * (1 - t) * cx + 2 * (1 - t) * t * mx + t * t * ex;
      const py = (1 - t) * (1 - t) * cy + 2 * (1 - t) * t * my + t * t * ey;
      leaflets.push(<line key={k} x1={px} y1={py} x2={px + Math.cos(a) * 6} y2={py + len * 0.16 * (1 - t * 0.5)} stroke={color} strokeWidth={fw * 0.6} />);
    }
    fronds.push(
      <g key={i}>
        <path d={`M${cx} ${cy} Q${mx} ${my} ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={fw} strokeLinecap="round" />
        {leaflets}
      </g>,
    );
  }
  return (
    <g>
      <path d={`M${-tw} 0 Q${bend * 0.3} ${-height * 0.5} ${cx - tw * 0.45} ${cy} L${cx + tw * 0.45} ${cy} Q${bend * 0.3 + tw * 1.4} ${-height * 0.5} ${tw} 0 Z`} fill={color} />
      {fronds}
      <circle cx={cx} cy={cy + tw * 0.4} r={tw} fill={color} />
    </g>
  );
};

/** Warm film light-leak that blooms across the frame (used on cuts). */
export const LightLeak: React.FC<{amount: number; x?: number}> = ({amount, x = 80}) =>
  amount <= 0.01 ? null : (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 70% 55% at ${x}% 40%, rgba(255,150,60,0.95) 0%, rgba(255,90,30,0.55) 35%, rgba(0,0,0,0) 75%)`,
        mixBlendMode: 'screen',
        opacity: amount,
      }}
    />
  );
