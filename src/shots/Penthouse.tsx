import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Glint, IcedChain, Pistol, Rain, flash, ramp} from '../components/fx';
import {HEIGHT, PALETTE, WIDTH} from '../scenes';

const WINDOW_BOTTOM = 1300;

const Skyline: React.FC<{seed: string; count: number; minH: number; maxH: number; fill: string; lit: number; blur: number; light: number}> = ({
  seed,
  count,
  minH,
  maxH,
  fill,
  lit,
  blur,
  light,
}) => {
  const els = [];
  let x = -40;
  for (let i = 0; i < count && x < WIDTH + 40; i++) {
    const w = 70 + random(`${seed}w${i}`) * 120;
    const h = minH + random(`${seed}h${i}`) * (maxH - minH);
    const top = WINDOW_BOTTOM - h;
    els.push(<rect key={`b${i}`} x={x} y={top} width={w} height={h} fill={fill} />);
    if (random(`${seed}ant${i}`) > 0.7) {
      els.push(<rect key={`a${i}`} x={x + w / 2 - 2} y={top - 50} width={4} height={50} fill={fill} />);
      els.push(<circle key={`al${i}`} cx={x + w / 2} cy={top - 52} r={4} fill="#9fb8e0" opacity={0.8} />);
    }
    // windows
    for (let wy = top + 16; wy < WINDOW_BOTTOM - 10; wy += 22) {
      for (let wx = x + 10; wx < x + w - 14; wx += 18) {
        const r = random(`${seed}${i}-${wx}-${wy}`);
        if (r < lit) {
          const warm = r < lit * 0.08;
          els.push(
            <rect
              key={`w${i}-${wx}-${wy}`}
              x={wx}
              y={wy}
              width={9}
              height={12}
              fill={warm ? '#a89a80' : r < lit * 0.5 ? '#8fb0de' : '#c9d5e6'}
              opacity={0.25 + r * 1.2}
            />,
          );
        }
      }
    }
    x += w + 6 + random(`${seed}g${i}`) * 20;
  }
  return <g style={{filter: `blur(${blur}px) brightness(${1 + light * 1.6})`}}>{els}</g>;
};

const GlassDrops: React.FC<{frame: number}> = ({frame}) => {
  const drops = [];
  for (let i = 0; i < 70; i++) {
    const x = random(`gd${i}`) * WIDTH;
    const slide = random(`gs${i}`) > 0.8 ? ((frame * (0.8 + random(`gv${i}`) * 2)) % 500) : 0;
    const y = random(`gy${i}`) * (WINDOW_BOTTOM - 40) + slide;
    const r = 2 + random(`gr${i}`) * 5;
    if (y > WINDOW_BOTTOM - 10) continue;
    drops.push(
      <g key={i}>
        {slide > 0 && <line x1={x} y1={y - Math.min(slide, 120)} x2={x} y2={y} stroke={PALETTE.silver} strokeOpacity={0.12} strokeWidth={r * 0.8} />}
        <ellipse cx={x} cy={y} rx={r} ry={r * 1.25} fill={PALETTE.navy} stroke={PALETTE.silver} strokeOpacity={0.35} strokeWidth={1.2} />
        <circle cx={x - r * 0.3} cy={y - r * 0.4} r={r * 0.3} fill={PALETTE.white} opacity={0.6} />
      </g>,
    );
  }
  return <g>{drops}</g>;
};

export const Penthouse: React.FC = () => {
  const f = useCurrentFrame();
  const lightning = Math.max(flash(f, 75, 3, 22), 0.8 * flash(f, 215, 3, 20));
  const push = ramp(f, [0, 252], [1.0, 1.2]);
  const fadeUp = ramp(f, [0, 30], [0, 1]);
  const breathe = Math.sin(f / 22) * 0.006;
  const focus = ramp(f, [95, 125], [0, 1]); // 0 = foreground sharp, 1 = face sharp
  const turn = ramp(f, [145, 200], [0, 1]);
  const sweep = ramp(f, [38, 70], [-80, 140], (t) => t);
  const watchGlint = flash(f, 192, 4, 14);
  const moon = 0.55 + lightning * 0.45;

  return (
    <AbsoluteFill style={{opacity: fadeUp}}>
      <CameraRig scale={push} originX={560} originY={980} y={ramp(f, [0, 252], [0, -30])}>
        <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          <defs>
            <linearGradient id="p-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#03060f" />
              <stop offset="0.6" stopColor="#0b1833" />
              <stop offset="1" stopColor="#1a2c52" />
            </linearGradient>
            <radialGradient id="p-moon" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#dfe9fb" stopOpacity="0.55" />
              <stop offset="0.25" stopColor="#7fa6d6" stopOpacity="0.2" />
              <stop offset="1" stopColor="#7fa6d6" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="p-shaft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#b9cff0" stopOpacity="0.28" />
              <stop offset="1" stopColor="#b9cff0" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="p-hoodie" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#1a2740" />
              <stop offset="0.35" stopColor="#0b1222" />
              <stop offset="1" stopColor="#04070e" />
            </linearGradient>
            <linearGradient id="p-skin" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#4a5a78" />
              <stop offset="0.3" stopColor="#262f45" />
              <stop offset="1" stopColor="#0d121f" />
            </linearGradient>
            <linearGradient id="p-faceShade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0.95" />
              <stop offset="0.22" stopColor="#000" stopOpacity="0.55" />
              <stop offset="0.45" stopColor="#000" stopOpacity="0.1" />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="p-table" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#25395e" stopOpacity="0.55" />
              <stop offset="1" stopColor="#0a1426" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="p-liquid" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#1b2133" />
              <stop offset="0.5" stopColor="#05070c" />
              <stop offset="1" stopColor="#10141f" />
            </linearGradient>
            <clipPath id="p-window">
              <rect x="0" y="0" width={WIDTH} height={WINDOW_BOTTOM} />
            </clipPath>
            <clipPath id="p-hoodOpening">
              <path d="M455 1010 C440 880 470 762 560 742 C652 748 672 880 656 1010 Z" />
            </clipPath>
          </defs>

          {/* room */}
          <rect width={WIDTH} height={HEIGHT} fill={PALETTE.black} />

          {/* window view */}
          <g clipPath="url(#p-window)">
            <rect width={WIDTH} height={WINDOW_BOTTOM} fill="url(#p-sky)" />
            <rect width={WIDTH} height={WINDOW_BOTTOM} fill="#9db7e3" opacity={lightning * 0.35} />
            <circle cx={230} cy={250} r={360} fill="url(#p-moon)" opacity={moon} />
            <circle cx={230} cy={250} r={46} fill="#dfe8f8" opacity={0.85} />
            {/* clouds drifting over the moon */}
            <g opacity={0.85} style={{filter: 'blur(14px)'}}>
              <ellipse cx={120 + f * 0.25} cy={290} rx={260} ry={34} fill="#0b1833" />
              <ellipse cx={420 + f * 0.18} cy={200} rx={220} ry={26} fill="#0d1c3a" />
              <ellipse cx={760 + f * 0.12} cy={360} rx={300} ry={40} fill="#0a1630" />
            </g>
            <Skyline seed="far" count={20} minH={250} maxH={620} fill="#13213f" lit={0.22} blur={3.5} light={lightning} />
            <Skyline seed="near" count={14} minH={140} maxH={420} fill="#0a1328" lit={0.3} blur={1.6} light={lightning * 0.6} />
            {/* mist at the base */}
            <rect x={0} y={WINDOW_BOTTOM - 260} width={WIDTH} height={260} fill="#4a6491" opacity={0.18} style={{filter: 'blur(30px)'}} />
            <GlassDrops frame={f} />
          </g>
          <g clipPath="url(#p-window)">
            <Rain seed="pw" count={90} speed={26} length={70} angle={10} width={1.5} opacity={0.25} frame={f} />
          </g>

          {/* mullions */}
          {[350, 730].map((x) => (
            <g key={x}>
              <rect x={x} y={0} width={16} height={WINDOW_BOTTOM} fill="#03050b" />
              <rect x={x} y={0} width={2} height={WINDOW_BOTTOM} fill={PALETTE.silver} opacity={0.15 + lightning * 0.4} />
            </g>
          ))}
          <rect x={0} y={WINDOW_BOTTOM} width={WIDTH} height={18} fill="#03050b" />

          {/* moonlight shaft */}
          <polygon points="80,120 420,120 1080,1650 560,1700" fill="url(#p-shaft)" style={{mixBlendMode: 'screen'}} opacity={0.6 + lightning * 0.6} />

          {/* ---------- the man ---------- */}
          <g
            transform={`translate(0 ${breathe * 600}) scale(1 ${1 + breathe})`}
            style={{transformOrigin: '560px 1400px', filter: `blur(${(1 - focus) * 4}px)`}}
          >
            {/* torso / hoodie */}
            <path d="M250 1420 C258 1200 320 1088 446 1046 L676 1046 C800 1090 858 1200 868 1420 Z" fill="url(#p-hoodie)" />
            <path d="M250 1420 C258 1200 320 1088 446 1046" fill="none" stroke={PALETTE.silver} strokeWidth={4} strokeOpacity={0.35 + lightning * 0.4} />
            {/* hoodie strings */}
            <path d="M520 1050 C516 1120 512 1170 518 1220" stroke="#1b2740" strokeWidth={6} fill="none" />
            <path d="M600 1050 C606 1110 610 1160 604 1210" stroke="#141d31" strokeWidth={6} fill="none" />
            {/* fabric folds */}
            <path d="M330 1250 C380 1240 420 1280 430 1340" stroke="#000" strokeOpacity={0.4} strokeWidth={8} fill="none" />
            <path d="M780 1230 C740 1250 720 1300 726 1360" stroke="#000" strokeOpacity={0.5} strokeWidth={8} fill="none" />
            {/* hood */}
            <path d="M418 1066 C372 900 400 700 560 660 C724 662 752 880 702 1066 Z" fill="#0d1628" />
            <path d="M418 1066 C372 900 400 700 560 660" fill="none" stroke={PALETTE.silver} strokeWidth={5} strokeOpacity={0.45 + lightning * 0.4} />
            <path d="M455 1010 C440 880 470 762 560 742 C652 748 672 880 656 1010 Z" fill="#010205" />
            {/* face inside the hood opening */}
            <g clipPath="url(#p-hoodOpening)">
              <g transform={`translate(${-turn * 14} ${turn * 4}) rotate(${-turn * 4} 560 900)`}>
                <path
                  d="M512 752 C540 738 592 742 620 766 C642 810 644 890 632 944 C620 990 582 1014 548 1010 C522 1006 504 984 498 960 C494 940 496 916 490 900 C484 884 492 862 498 846 C500 812 502 780 512 752 Z"
                  fill="url(#p-skin)"
                />
                {/* shadow side of the face */}
                <ellipse cx={622} cy={890} rx={42} ry={120} fill="#000" opacity={0.55} style={{filter: 'blur(10px)'}} />
                {/* eye sockets */}
                <ellipse cx={530} cy={872} rx={24} ry={14} fill="#000" opacity={0.45} style={{filter: 'blur(5px)'}} />
                <ellipse cx={596} cy={872} rx={24} ry={14} fill="#000" opacity={0.55} style={{filter: 'blur(5px)'}} />
                {/* cheekbone + nose bridge highlights */}
                <ellipse cx={516} cy={918} rx={12} ry={30} fill="#a9bfe2" opacity={0.28 + lightning * 0.3} style={{filter: 'blur(5px)'}} />
                <path d="M550 862 C548 884 542 906 538 924" stroke="#b9cdee" strokeOpacity={0.45 + lightning * 0.3} strokeWidth={4} fill="none" strokeLinecap="round" style={{filter: 'blur(1.5px)'}} />
                {/* rim light on the edge facing the window */}
                <path d="M512 754 C502 786 500 816 498 846 C492 862 484 884 490 900 C496 916 494 940 498 960 C504 984 522 1006 548 1010" fill="none" stroke="#d3e1f7" strokeWidth={4} strokeOpacity={0.6 + lightning * 0.35} />
                {/* brows */}
                <path d="M506 850 Q526 838 552 846 L550 852 Q528 846 508 856 Z" fill="#05070d" />
                <path d="M576 846 Q600 838 622 848 L620 854 Q600 846 578 852 Z" fill="#05070d" />
                {/* heavy, downcast lids */}
                <path d="M512 874 Q530 886 548 876" stroke="#04060b" strokeWidth={4.5} fill="none" strokeLinecap="round" />
                <path d="M580 876 Q598 886 616 876" stroke="#04060b" strokeWidth={4.5} fill="none" strokeLinecap="round" />
                <path d="M516 878 Q530 884 544 878" stroke="#a9bfe2" strokeOpacity={0.3} strokeWidth={1.5} fill="none" />
                {/* nose */}
                <path d="M538 924 C532 932 534 942 546 944 C556 948 566 946 574 940" stroke="#04060b" strokeWidth={3.5} fill="none" strokeLinecap="round" />
                <path d="M566 880 C570 904 576 924 574 938" stroke="#000" strokeOpacity={0.4} strokeWidth={8} fill="none" style={{filter: 'blur(3px)'}} />
                {/* lips */}
                <path d="M530 968 Q544 960 556 964 Q568 960 590 968 Q560 974 530 968 Z" fill="#0a0e18" />
                <path d="M534 970 Q560 990 588 970 Q560 980 534 970 Z" fill="#2a3550" />
                <path d="M542 976 Q560 984 578 976" stroke="#8aa2c8" strokeOpacity={0.35} strokeWidth={2} fill="none" />
                {/* jaw line */}
                <path d="M520 996 Q550 1014 600 1000" stroke="#000" strokeOpacity={0.6} strokeWidth={4} fill="none" />
              </g>
              {/* hood shadow over the eyes */}
              <rect x={440} y={740} width={240} height={280} fill="url(#p-faceShade)" />
            </g>
            {/* neck shadow */}
            <path d="M470 1012 Q560 1050 650 1012 L650 1060 L470 1060 Z" fill="#010205" />

            {/* iced-out chains */}
            <IcedChain p0={[476, 1050]} c={[560, 1170]} p1={[644, 1050]} links={20} r={7} light={0.6 + lightning * 0.4} sparkleSeed="c1" frame={f} />
            <IcedChain p0={[462, 1056]} c={[560, 1300]} p1={[658, 1056]} links={28} r={9} light={0.7 + lightning * 0.3} sparkleSeed="c2" frame={f} />
            <IcedChain p0={[448, 1062]} c={[560, 1420]} p1={[672, 1062]} links={34} r={10} light={0.75 + lightning * 0.25} sparkleSeed="c3" frame={f} />
            {/* pendant */}
            <g transform="translate(560 1252)">
              <path d="M0 -10 L38 30 L0 92 L-38 30 Z" fill="#9fb1cc" stroke="#0b1222" strokeWidth={3} />
              <path d="M0 -10 L14 30 L0 92 L-14 30 Z" fill="#dfe8f8" opacity={0.6} />
              <path d="M-38 30 L38 30" stroke="#0b1222" strokeWidth={2} />
              <Glint x={-6} y={18} size={34} intensity={0.5 + 0.5 * Math.sin(f / 9) ** 8 + lightning} />
            </g>
            {/* glint sweep across chains */}
            <Glint x={560 + sweep} y={1180 + Math.abs(sweep) * 0.6} size={48} intensity={sweep > -70 && sweep < 130 ? 1 : 0} />

          </g>

          {/* ---------- glass table + props (foreground) ---------- */}
          <g style={{filter: `blur(${focus * 3.5}px)`}}>
            <path d="M0 1460 L1080 1460 L1080 1600 L0 1600 Z" fill="url(#p-table)" />
            <rect x={0} y={1460} width={WIDTH} height={3} fill={PALETTE.silver} opacity={0.3} />
            <rect x={0} y={1597} width={WIDTH} height={5} fill={PALETTE.white} opacity={0.55 + lightning * 0.4} />
            {/* reflections of the city in the glass */}
            <g opacity={0.25} style={{filter: 'blur(3px)'}}>
              {[...Array(26)].map((_, i) => (
                <rect key={i} x={random(`tr${i}`) * WIDTH} y={1470 + random(`tt${i}`) * 110} width={3 + random(`tw${i}`) * 6} height={8 + random(`th${i}`) * 40} fill="#9fb8e0" />
              ))}
            </g>
            {/* moon streak on the glass */}
            <path d="M120 1600 L300 1460 L360 1460 L190 1600 Z" fill={PALETTE.white} opacity={0.08 + lightning * 0.15} />

          </g>
          {/* ---------- arms resting on the table (in the man's focus plane) ---------- */}
          <g style={{filter: `blur(${(1 - focus) * 4}px)`}}>
            {/* his right arm (screen left) */}
            <path d="M300 1150 C246 1240 230 1370 244 1468 L252 1528 L430 1526 C446 1508 440 1484 418 1474 L336 1462 C342 1380 352 1280 372 1200 Z" fill="url(#p-hoodie)" />
            <path d="M300 1150 C246 1240 230 1370 244 1468 L252 1528" fill="none" stroke={PALETTE.silver} strokeWidth={4} strokeOpacity={0.4 + lightning * 0.4} />
            <path d="M262 1470 Q330 1452 420 1474" fill="none" stroke="#000" strokeOpacity={0.5} strokeWidth={6} />
            <path d="M418 1476 C450 1468 482 1474 494 1490 C502 1504 492 1520 472 1524 L424 1526 Z" fill="url(#p-skin)" />
            <path d="M446 1474 L450 1488 M466 1476 L468 1490 M482 1482 L482 1494" stroke="#04060b" strokeWidth={2} strokeOpacity={0.7} />
            <path d="M418 1476 C450 1468 482 1474 494 1490" fill="none" stroke="#c9d9f2" strokeOpacity={0.45 + lightning * 0.3} strokeWidth={2.5} />
            {/* his left arm (screen right) with the diamond watch */}
            <path d="M812 1150 C866 1240 884 1370 872 1468 L866 1528 L700 1528 C682 1510 688 1486 712 1476 L790 1464 C788 1380 780 1290 760 1220 Z" fill="url(#p-hoodie)" />
            <path d="M712 1476 Q780 1458 866 1474" fill="none" stroke="#000" strokeOpacity={0.5} strokeWidth={6} />
            <path d="M712 1478 C690 1470 664 1474 654 1490 C646 1506 656 1522 676 1526 L712 1528 Z" fill="url(#p-skin)" />
            <path d="M672 1476 L670 1490 M688 1474 L688 1488" stroke="#04060b" strokeWidth={2} strokeOpacity={0.7} />
            <path d="M654 1490 C646 1506 656 1522 676 1526" fill="none" stroke="#c9d9f2" strokeOpacity={0.4 + lightning * 0.3} strokeWidth={2.5} />
            <g transform="translate(728 1500)">
              <rect x={-18} y={-30} width={36} height={58} rx={9} fill="#6d7d96" />
              <rect x={-12} y={-22} width={24} height={42} rx={6} fill="#0a1020" />
              <circle cx={0} cy={-1} r={9} fill="none" stroke={PALETTE.silver} strokeWidth={2} strokeOpacity={0.6} />
              {[...Array(14)].map((_, i) => (
                <circle key={i} cx={Math.cos((i / 14) * Math.PI * 2) * 15} cy={Math.sin((i / 14) * Math.PI * 2) * 24 - 1} r={2.3} fill={PALETTE.white} opacity={0.75} />
              ))}
              <Glint x={-6} y={-14} size={52} intensity={watchGlint + lightning * 0.6} rotate={20} />
            </g>
          </g>
          <g style={{filter: `blur(${focus * 3.5}px)`}}>
            {/* matte handgun lying on the table */}
            <g transform="translate(150 1478) rotate(-3) scale(1.12 0.66)">
              <Pistol finish="matte" light={0.5 + lightning * 0.5} />
            </g>
            <ellipse cx={320} cy={1596} rx={180} ry={8} fill="#000" opacity={0.6} />

            {/* glass of dark liquid */}
            <g transform="translate(548 1384) scale(0.95)">
              <path d="M0 0 L120 0 L112 196 Q110 206 98 206 L22 206 Q10 206 8 196 Z" fill="#aac0e2" opacity={0.12} />
              <path d="M5 70 L115 70 L111 190 Q110 200 98 200 L22 200 Q10 200 9 190 Z" fill="url(#p-liquid)" />
              <ellipse cx={60} cy={70} rx={55} ry={6} fill="#2a3550" />
              <path d="M0 0 L120 0" stroke={PALETTE.silver} strokeWidth={3} strokeOpacity={0.6} />
              <path d="M14 10 L22 190" stroke={PALETTE.white} strokeWidth={5} strokeOpacity={0.35 + lightning * 0.4} strokeLinecap="round" />
              <path d="M104 14 L100 120" stroke={PALETTE.white} strokeWidth={2} strokeOpacity={0.25} />
              <rect x={30} y={90} width={36} height={30} rx={6} fill="#c9d5e6" opacity={0.12} transform="rotate(12 48 105)" />
            </g>
            <ellipse cx={605} cy={1584} rx={70} ry={7} fill="#000" opacity={0.6} />
          </g>

          {/* under-table darkness */}
          <rect x={0} y={1602} width={WIDTH} height={HEIGHT - 1602} fill="#010205" />
          <rect x={0} y={1602} width={WIDTH} height={200} fill="#16294f" opacity={0.15} style={{filter: 'blur(40px)'}} />
          {/* moonlight pooling on the floor + soft reflection of the window */}
          <polygon points="420,1920 700,1640 900,1640 760,1920" fill="#b9cff0" opacity={0.06 + lightning * 0.1} style={{filter: 'blur(18px)'}} />
          <g opacity={0.1 + lightning * 0.12} style={{filter: 'blur(6px)'}}>
            {[...Array(18)].map((_, i) => (
              <rect key={i} x={random(`fl${i}`) * WIDTH} y={1660 + random(`fy${i}`) * 220} width={4} height={20 + random(`fh${i}`) * 50} fill="#8fb0de" />
            ))}
          </g>
        </svg>
      </CameraRig>
      {/* lightning lifts the whole frame */}
      <AbsoluteFill style={{background: '#a8c0ea', mixBlendMode: 'screen', opacity: lightning * 0.12}} />
    </AbsoluteFill>
  );
};
