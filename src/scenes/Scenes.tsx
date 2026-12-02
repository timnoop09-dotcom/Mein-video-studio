import React from 'react';
import {AbsoluteFill, useCurrentFrame, random} from 'remotion';
import {
  Svg, Camera, Person, lerp, lin, walkPose, shadeC,
  FRANKLIN, FRANKLIN_LATER, FRANKLIN_END, AGENT, LEON, W, H,
} from '../lib';
import {House, Fence, Palm, Car, Silhouette, BagBottle, Briefcase, Bill} from './props';
import {FPS} from '../scenes';

const sec = (s: number) => s * FPS;

// ================= Heruntergekommene Straße (Szene 1 + 8) =================
const RunDownStreet: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="greySky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8c8f90" />
        <stop offset="1" stopColor="#b4b2aa" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#greySky)" />
    {/* Wolkenbänder */}
    {[200, 420, 610].map((y, i) => (
      <ellipse key={i} cx={300 + i * 280} cy={y} rx={600} ry={60} fill="#7d8083" opacity={0.35} />
    ))}
    {/* Strommasten */}
    <rect x={880} y={380} width={16} height={820} fill="#3a3530" />
    <rect x={820} y={430} width={140} height={10} fill="#3a3530" />
    <path d="M -20 470 Q 450 560 888 436 M -20 500 Q 450 600 888 466" stroke="#2a2724" strokeWidth={3} fill="none" />
    <House x={-120} y={1180} w={420} h={300} color="#9a8c76" roof="#4a403a" run seed="a" />
    <House x={360} y={1180} w={400} h={290} color="#7f8a80" roof="#3d3a37" run seed="b" />
    <House x={820} y={1180} w={400} h={300} color="#a28472" roof="#463c36" run seed="c" />
    {/* Vorgärten */}
    <rect x={0} y={1180} width={W} height={120} fill="#76705a" />
    {Array.from({length: 30}).map((_, i) => (
      <rect key={i} x={random('gr' + i) * W} y={1185 + random('gy' + i) * 100} width={6} height={10 + random('gh' + i) * 14} fill="#5e5a45" />
    ))}
    <Fence x1={-20} x2={W + 20} y={1290} h={130} />
    {/* Gehweg, Bordstein, Straße */}
    <rect x={0} y={1290} width={W} height={30} fill="#a7a49c" />
    <rect x={0} y={1318} width={W} height={26} fill="#8f8c84" />
    <rect x={0} y={1344} width={W} height={H - 1344} fill="#4a4a4a" />
    {Array.from({length: 14}).map((_, i) => (
      <path key={i} d={`M ${random('cr' + i) * W} ${1360 + random('cy' + i) * 500} l ${30 + random('cl' + i) * 60} ${random('cm' + i) * 20 - 10} l ${20} ${random('cn' + i) * 30}`} stroke="#333" strokeWidth={3} fill="none" />
    ))}
    {/* Müll */}
    <rect x={120} y={1300} width={36} height={14} fill="#c9c2b0" transform="rotate(-12 120 1300)" />
    <circle cx={980} cy={1330} r={12} fill="#7a1f1a" />
  </g>
);

// ================= Szene 1 =================
export const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const scale = lerp(f, [0, sec(6)], [1, 2.7]);
  const cx = lerp(f, [0, sec(6)], [540, 572]);
  const cy = lerp(f, [0, sec(6)], [1100, 1045]);
  const breath = Math.sin(f / 22) * 1.5;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Svg>
        <Camera scale={scale} cx={cx} cy={cy}>
          <RunDownStreet />
          <Person look={FRANKLIN_END} x={480} y={1322} pose={{lean: 22 + breath, head: 28, thighF: 82, shinF: 8, thighB: 86, shinB: 2, armF: 62, foreF: 30, armB: 40, foreB: 50, handItem: <BagBottle />}} />
        </Camera>
      </Svg>
    </AbsoluteFill>
  );
};

// ================= Szene 2 =================
const SunnyStreetTile: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} 0)`}>
    <House x={0} y={1420} w={360} h={270} color="#e2b77a" roof="#7a4a35" />
    <House x={420} y={1420} w={380} h={280} color="#8fc0b0" roof="#5b4636" />
    <House x={860} y={1420} w={360} h={260} color="#e6d6a6" roof="#8a4b33" />
    <Palm x={390} y={1420} h={1050} sway={Math.sin(x / 300) * 6} />
    <Palm x={1240} y={1420} h={900} />
    <rect x={0} y={1420} width={1400} height={120} fill="#7d9b4c" />
    <Car x={40} y={1660} w={460} color="#8b3a2c" />
    <Car x={760} y={1660} w={470} color="#2f5a7a" />
  </g>
);

export const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const off = -(f * 7) % 1400;
  const kid1 = 1300 - f * 9;
  const kid2 = -300 + f * 6;
  const nod = lin(f, [sec(5.2), sec(5.6), sec(6.2)], [0, 14, 0]);
  return (
    <AbsoluteFill>
      <Svg>
        <defs>
          <linearGradient id="sunSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5f9fc9" />
            <stop offset="0.6" stopColor="#f2c98a" />
            <stop offset="1" stopColor="#f6dfae" />
          </linearGradient>
          <radialGradient id="sunGlow" cx="0.85" cy="0.25" r="0.6">
            <stop offset="0" stopColor="#fff2c8" stopOpacity={0.9} />
            <stop offset="1" stopColor="#fff2c8" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#sunSky)" />
        <g>
          <SunnyStreetTile x={off} />
          <SunnyStreetTile x={off + 1400} />
        </g>
        {/* Kinder auf Rädern im Hintergrund */}
        {[kid1, kid2].map((kx, i) => (
          <g key={i} transform={`translate(${kx} 1540) scale(${i ? 1 : -1} 1)`}>
            <circle cx={-30} cy={0} r={26} stroke="#222" strokeWidth={5} fill="none" />
            <circle cx={40} cy={0} r={26} stroke="#222" strokeWidth={5} fill="none" />
            <path d="M -30 0 L 0 -30 L 40 0 M 0 -30 L 10 -60" stroke="#222" strokeWidth={5} fill="none" />
            <Silhouette x={4} y={-24} h={110} color={i ? '#a33' : '#245'} />
          </g>
        ))}
        {/* Nachbar am Zaun */}
        <g transform={`translate(${lin(f, [0, sec(10)], [1300, -500])} 0)`}>
          <Silhouette x={0} y={1640} h={420} color="#3b2a20" />
        </g>
        {/* Gehweg */}
        <rect x={0} y={1640} width={W} height={H - 1640} fill="#c9bfa8" />
        {Array.from({length: 6}).map((_, i) => (
          <rect key={i} x={((i * 260 + off * 1.2) % 1560 + 1560) % 1560 - 260} y={1640} width={6} height={H} fill="#b0a68e" />
        ))}
        <Person look={FRANKLIN} x={520} y={1330 + Math.abs(Math.sin(f / 5)) * -8} s={1.02} pose={{...walkPose(f / 5), head: -4 + nod}} />
        <rect width={W} height={H} fill="url(#sunGlow)" />
      </Svg>
    </AbsoluteFill>
  );
};

// ================= Szene 3 =================
export const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const flick = random(`tube${Math.floor(f / 2)}`) > 0.9 ? 0.55 : 1;
  const bagX = lerp(f, [sec(1.2), sec(2.6)], [620, 400]);
  const billsToF = f > sec(3.3);
  const fArm = lerp(f, [sec(0.8), sec(1.2), sec(2.6), sec(3.0), sec(3.4), sec(3.9)], [10, 70, 75, 20, 60, 15]);
  const cArm = lerp(f, [sec(2.6), sec(3.0), sec(3.4), sec(3.8)], [10, 70, 70, 10]);
  const glance = lerp(f, [sec(4.3), sec(4.8), sec(6.2), sec(6.8)], [0, -16, -16, -4]);
  return (
    <AbsoluteFill>
      <Svg>
        {/* Rückwand + Regale */}
        <rect width={W} height={H} fill="#5d5a44" />
        {Array.from({length: 7}).map((_, r) => (
          <g key={r}>
            <rect x={0} y={420 + r * 140} width={W} height={14} fill="#3a352a" />
            {Array.from({length: 18}).map((__, c) => {
              const col = ['#c43b2f', '#e3c04a', '#2f6fa3', '#e8e0cc', '#3f8a4a', '#d9822b', '#7a2f6a'][Math.floor(random(`p${r}${c}`) * 7)];
              const hh = 70 + random(`ph${r}${c}`) * 50;
              return <rect key={c} x={c * 62 + 6} y={420 + r * 140 - hh} width={52} height={hh} fill={col} opacity={0.85} />;
            })}
          </g>
        ))}
        {/* Zigarettenregal */}
        <rect x={640} y={300} width={420} height={120} fill="#2b2620" />
        {Array.from({length: 12}).map((_, i) => (
          <rect key={i} x={652 + i * 34} y={320} width={28} height={80} fill={i % 3 === 0 ? '#e9e5da' : i % 3 === 1 ? '#b9302a' : '#2a4f8a'} />
        ))}
        {/* Tür mit Glocke links */}
        <rect x={0} y={560} width={150} height={900} fill="#2b3a40" />
        <rect x={14} y={580} width={122} height={500} fill="#8ba7b0" opacity={0.6} />
        <circle cx={140} cy={570} r={14} fill="#c9a84e" />
        {/* Neonröhre */}
        <rect x={160} y={110} width={760} height={26} rx={13} fill="#f4fbff" opacity={flick} />
        <rect width={W} height={H} fill="#cfe8d8" opacity={0.08 * flick} />
        {/* Personen */}
        <Person look={FRANKLIN} x={730} y={1300} s={1.1} flip pose={{lean: 4, head: glance, armF: fArm, foreF: 20, armB: 8, foreB: 15, backItem: billsToF ? <Bill s={1.2} /> : undefined}} />
        <Person look={{skin: '#7a5340', hair: '#2a1d16', jacket: '#55443a', shirt: '#9c8b6d', pants: '#2a2a2e', shoes: '#1a1a1a', hairStyle: 'messy', build: 0.9}} x={250} y={1330} s={1.12} pose={{lean: 14, head: 14, armF: cArm, foreF: 25, armB: 10, foreB: 10, handItem: !billsToF && f > sec(2.6) ? <Bill s={1.2} /> : undefined}} />
        {/* Theke */}
        <rect x={0} y={1250} width={W} height={34} fill="#a9967a" />
        <rect x={0} y={1284} width={W} height={H - 1284} fill="#6b4c32" />
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={i * 140} y={1284} width={4} height={H} fill="#5a3f28" />
        ))}
        <rect x={60} y={1330} width={360} height={220} fill="#e6dccb" opacity={0.85} />
        <text x={240} y={1460} fontSize={64} textAnchor="middle" fontFamily="Inter" fontWeight={800} fill="#b5312a">LOTTO</text>
        {/* Papiertüte rutscht über die Theke */}
        {f > sec(1.1) && (
          <g transform={`translate(${bagX} 1222)`}>
            <path d="M -28 0 L 28 0 L 30 30 L -30 30 Z" fill="#b08455" />
            <path d="M -28 0 L 28 0 L 24 -6 L -24 -6 Z" fill="#8f6a42" />
          </g>
        )}
      </Svg>
    </AbsoluteFill>
  );
};

// ================= Szene 4 =================
export const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const th = lin(f, [0, sec(7)], [-1, 1]); // Orbit
  const flick = random(`g${Math.floor(f / 3)}`) > 0.88 ? 0.35 : 1;
  const handover = f > sec(3.0);
  const aArm = lerp(f, [sec(1.0), sec(2.2), sec(3.2), sec(3.8)], [10, 58, 58, 8]);
  const fArm = lerp(f, [sec(2.0), sec(2.8), sec(3.4), sec(4.2)], [8, 56, 56, 20]);
  const pillars = [-500, -150, 250, 640, 1020, 1400];
  return (
    <AbsoluteFill style={{background: '#050506'}}>
      <Svg>
        <defs>
          <radialGradient id="cone" cx="0.5" cy="0" r="1">
            <stop offset="0" stopColor="#f5e3b0" stopOpacity={0.55} />
            <stop offset="1" stopColor="#f5e3b0" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1c1d" />
            <stop offset="1" stopColor="#3a3936" />
          </linearGradient>
        </defs>
        <rect width={W} height={1200} fill="#1e1f20" />
        <rect y={1200} width={W} height={H - 1200} fill="url(#floorG)" />
        {/* Parkmarkierungen */}
        {Array.from({length: 7}).map((_, i) => (
          <line key={i} x1={i * 200 - 100 + th * 60} y1={1200} x2={i * 340 - 480 + th * 240} y2={H} stroke="#c9b24a" strokeWidth={6} opacity={0.35} />
        ))}
        {/* hintere Pfeiler */}
        {pillars.map((px, i) => (
          <rect key={i} x={px + th * -80} y={250} width={90} height={950} fill="#2a2b2c" />
        ))}
        <rect x={0} y={240} width={W} height={40} fill="#262728" />
        {/* Lampe + Lichtkegel */}
        <rect x={470} y={280} width={140} height={18} fill="#ddd" opacity={flick} />
        <path d={`M 470 298 L 610 298 L ${900} ${1750} L ${180} ${1750} Z`} fill="url(#cone)" opacity={flick} />
        {/* Figuren – leichte Positionsverschiebung durch Orbit */}
        <g transform={`translate(${th * -40} 0)`}>
          <Person look={FRANKLIN} x={330 + th * 30} y={1290} s={1.35} pose={{lean: 2, head: -2, armF: fArm, foreF: 10, armB: 4, foreB: 8, handItem: handover ? <g transform="translate(0 16)"><Briefcase s={1.1} /></g> : undefined}} />
          <Person look={AGENT} x={750 - th * 30} y={1290} s={1.35} flip pose={{lean: 0, head: -4, armF: aArm, foreF: 10, armB: 4, foreB: 8, handItem: !handover ? <g transform="translate(0 16)"><Briefcase s={1.1} /></g> : undefined}} />
        </g>
        {/* Boden-Spiegelung / Schatten */}
        <ellipse cx={540} cy={1700} rx={420} ry={40} fill="#000" opacity={0.45} />
        {/* Vordergrund-Pfeiler (Parallaxe) */}
        <rect x={-230 + th * -300} y={0} width={180} height={H} fill="#0d0d0e" />
        <rect x={1130 + th * -300} y={0} width={180} height={H} fill="#0d0d0e" />
        <rect width={W} height={H} fill="#000" opacity={1 - flick * 0.9 - 0.1} />
      </Svg>
    </AbsoluteFill>
  );
};

// ================= Szene 5 =================
export const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const scale = lerp(f, [0, sec(6.5)], [1, 2.6]);
  const cx = lerp(f, [0, sec(6.5)], [540, 730]);
  const cy = lerp(f, [0, sec(6.5)], [960, 1180]);
  const guilt = lerp(f, [sec(2), sec(5)], [-4, 16]);
  const walkers = [0, 1, 2];
  return (
    <AbsoluteFill style={{background: '#04060c'}}>
      <Svg>
        <defs>
          <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#05070f" />
            <stop offset="1" stopColor="#1c2338" />
          </linearGradient>
          <radialGradient id="sodium" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ff9a3c" stopOpacity={0.6} />
            <stop offset="1" stopColor="#ff9a3c" stopOpacity={0} />
          </radialGradient>
        </defs>
        <Camera scale={scale} cx={cx} cy={cy}>
          <rect width={W} height={H} fill="url(#nightSky)" />
          <House x={-140} y={1160} w={360} h={260} color="#3a3f4a" roof="#1d2027" boarded run seed="n1" />
          <House x={260} y={1160} w={340} h={250} color="#424654" roof="#1d2027" boarded run seed="n2" />
          <House x={660} y={1160} w={380} h={270} color="#353a45" roof="#1d2027" boarded seed="n3" />
          {/* Straßenlaternen – eine kaputt */}
          <rect x={200} y={600} width={12} height={560} fill="#14161c" />
          <rect x={200} y={600} width={80} height={10} fill="#14161c" />
          <circle cx={278} cy={620} r={150} fill="url(#sodium)" opacity={random(`sl${Math.floor(f / 4)}`) > 0.85 ? 0.2 : 1} />
          <rect x={880} y={620} width={12} height={540} fill="#14161c" />
          <rect x={820} y={620} width={70} height={10} fill="#14161c" />
          <rect y={1160} width={W} height={200} fill="#262a33" />
          {/* Müll */}
          {Array.from({length: 12}).map((_, i) => (
            <rect key={i} x={random('t' + i) * W} y={1170 + random('ty' + i) * 60} width={14 + random('tw' + i) * 20} height={8} fill="#5b5a52" transform={`rotate(${random('tr' + i) * 60 - 30} ${random('t' + i) * W} 1180)`} />
          ))}
          {/* einsame Gestalten */}
          {walkers.map((i) => (
            <Silhouette key={i} x={((i * 380 + f * (0.6 + i * 0.25)) % 1300) - 100} y={1230} h={260 - i * 30} hunch={10 + i * 4} color="#0b0d12" />
          ))}
          {/* Auto (Seitenansicht, Beifahrerseite) */}
          <path d="M 300 1950 L 300 1330 Q 320 1210 470 1180 L 600 1050 Q 640 1010 760 1010 L 1300 1010 L 1300 1950 Z" fill="#14161d" />
          <path d="M 470 1200 L 610 1070 Q 640 1040 720 1040 L 1300 1040 L 1300 1330 L 470 1330 Z" fill="#0a0c12" />
          <rect x={300} y={1450} width={1000} height={10} fill="#3b404c" />
          <rect width={W} height={H} fill="#2a4a8a" opacity={0.12} />
          {/* Franklin im offenen Fenster, blickt hinaus (nach links) */}
          <g>
            <Person look={FRANKLIN} x={770} y={1560} flip s={1.5} pose={{lean: -6, head: guilt, armF: 40, foreF: 70, armB: 10, foreB: 40}} />
          </g>
          {/* Fensterrahmen-Unterkante vor ihm */}
          <rect x={430} y={1330} width={900} height={40} fill="#1a1d26" />
          <rect x={300} y={1370} width={1000} height={600} fill="#14161d" />
          <circle cx={560} cy={1100} r={280} fill="url(#sodium)" opacity={0.45} />
        </Camera>
      </Svg>
    </AbsoluteFill>
  );
};

// ================= Szene 6 =================
export const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const walkX = lin(f, [0, sec(8)], [300, 520]);
  const jetScale = lin(f, [0, sec(8)], [1, 1.12]);
  return (
    <AbsoluteFill>
      <Svg>
        <defs>
          <linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a2340" />
            <stop offset="0.45" stopColor="#c8563a" />
            <stop offset="0.75" stopColor="#f39a4a" />
            <stop offset="1" stopColor="#f7c072" />
          </linearGradient>
          <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff1c4" />
            <stop offset="0.25" stopColor="#ffcf7a" stopOpacity={0.8} />
            <stop offset="1" stopColor="#ff8a3a" stopOpacity={0} />
          </radialGradient>
          <filter id="haze">
            <feTurbulence type="fractalNoise" baseFrequency="0.004 0.06" numOctaves={2} seed={Math.floor(f / 2)} />
            <feDisplacementMap in="SourceGraphic" scale={14} />
          </filter>
        </defs>
        <rect width={W} height={H} fill="url(#sunset)" />
        <circle cx={420} cy={1280} r={420} fill="url(#sun)" />
        <g filter="url(#haze)">
          {/* ferne Hügel */}
          <path d="M 0 1330 Q 200 1270 420 1310 T 820 1300 T 1080 1320 L 1080 1360 L 0 1360 Z" fill="#6a3a3a" opacity={0.6} />
          {/* Jet */}
          <g transform={`translate(780 1360) scale(${jetScale}) translate(-780 -1360)`}>
            <path d="M 480 1300 Q 470 1250 560 1240 L 1100 1240 L 1100 1320 L 560 1320 Q 490 1320 480 1300 Z" fill="#efe9e1" />
            <path d="M 1000 1240 L 1060 1120 L 1100 1120 L 1100 1240 Z" fill="#e6dfd6" />
            <path d="M 760 1300 L 980 1300 L 1060 1340 L 820 1340 Z" fill="#d8d1c8" />
            {Array.from({length: 6}).map((_, i) => (
              <ellipse key={i} cx={640 + i * 60} cy={1268} rx={14} ry={10} fill="#3c3f48" />
            ))}
            <path d="M 488 1288 Q 500 1262 528 1258 L 528 1290 Z" fill="#3c3f48" />
            <rect x={600} y={1250} width={44} height={70} fill="#c8c1b8" />
            {/* Treppe */}
            <path d="M 600 1320 L 644 1320 L 590 1400 L 546 1400 Z" fill="#cfc7bc" />
            {Array.from({length: 5}).map((_, i) => (
              <line key={i} x1={600 - i * 11} y1={1320 + i * 16} x2={644 - i * 11} y2={1320 + i * 16} stroke="#8d867c" strokeWidth={3} />
            ))}
            <rect x={540} y={1320} width={6} height={80} fill="#333" />
            <rect x={1000} y={1320} width={10} height={50} fill="#333" />
            <circle cx={1005} cy={1374} r={10} fill="#111" />
          </g>
          {/* Rollfeld */}
          <path d="M 0 1360 L 1080 1360 L 1080 1920 L 0 1920 Z" fill="#4a3a36" />
          <path d="M 380 1360 L 700 1360 L 1400 1920 L -320 1920 Z" fill="#3a2e2c" />
          {Array.from({length: 6}).map((_, i) => (
            <rect key={i} x={530 - 4 - i * 2} y={1380 + i * i * 22} width={8 + i * 4} height={14 + i * 10} fill="#e9d9b5" opacity={0.75} />
          ))}
        </g>
        {/* Franklin (Low Angle, Zeitlupe) */}
        <Person look={FRANKLIN_LATER} x={walkX} y={1430} s={1.45} pose={{...walkPose(f / 11, 0.9), head: -6, armB: 6, foreB: 6, backItem: undefined, handItem: <g transform="translate(0 10)"><Briefcase s={0.95} /></g>}} />
        <rect width={W} height={H} fill="#ff8a3a" opacity={0.08} />
      </Svg>
    </AbsoluteFill>
  );
};

// ================= Szene 7 =================
export const Scene7: React.FC = () => {
  const f = useCurrentFrame();
  const scale = lerp(f, [0, sec(8)], [1.9, 1]);
  const k = lerp(f, [sec(3), sec(5.5)], [0, 1]); // Auf die Knie sinken
  const phase = Math.floor(f / 6) % 2;
  const flash = 0.25 + 0.2 * Math.abs(Math.sin(f / 3));
  const ground = 1560;
  const hipY = ground - (315 - k * 140);
  return (
    <AbsoluteFill style={{background: '#04060c'}}>
      <Svg>
        <defs>
          <linearGradient id="marble" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a404c" />
            <stop offset="1" stopColor="#8a90a0" />
          </linearGradient>
        </defs>
        <Camera scale={scale} cx={540} cy={1130}>
          <rect width={W} height={1300} fill="#1b1f29" />
          {/* hohe Fenster */}
          {[90, 420, 750].map((x, i) => (
            <g key={i}>
              <rect x={x} y={220} width={240} height={1030} fill="#0a1020" />
              <rect x={x} y={220} width={240} height={1030} fill={(phase + i) % 2 ? '#e0242a' : '#2a4ee0'} opacity={flash} />
              <rect x={x + 116} y={220} width={8} height={1030} fill="#1b1f29" />
              <rect x={x} y={600} width={240} height={8} fill="#1b1f29" />
            </g>
          ))}
          {/* Marmorboden */}
          <rect y={1250} width={W} height={H - 1250} fill="url(#marble)" />
          {Array.from({length: 9}).map((_, i) => (
            <line key={i} x1={540 + (i - 4) * 140} y1={1250} x2={540 + (i - 4) * 520} y2={H} stroke="#b7bcc8" strokeWidth={2} opacity={0.35} />
          ))}
          {[1330, 1440, 1600, 1820].map((y, i) => (
            <line key={i} x1={0} x2={W} y1={y} y2={y} stroke="#b7bcc8" strokeWidth={2} opacity={0.3} />
          ))}
          {/* Spiegelungen der Fenster im Boden */}
          {[90, 420, 750].map((x, i) => (
            <rect key={i} x={x} y={1260} width={240} height={420} fill={(phase + i) % 2 ? '#e0242a' : '#2a4ee0'} opacity={flash * 0.35} />
          ))}
          <Person look={FRANKLIN_LATER} x={500} y={hipY} pose={{lean: 4 + k * 14, head: 4 + k * 30, thighF: k * 8, shinF: k * -82, thighB: k * -4, shinB: k * -86, armF: 6 + k * 4, foreF: 4, armB: 4, foreB: 6}} />
          <ellipse cx={520} cy={ground + 4} rx={160} ry={18} fill="#000" opacity={0.35} />
        </Camera>
        <rect width={W} height={H} fill={phase ? '#e0242a' : '#2a4ee0'} opacity={0.06} />
      </Svg>
    </AbsoluteFill>
  );
};

// ================= Szene 8 =================
const Eyes: React.FC<{t: number}> = ({t}) => {
  const f = useCurrentFrame();
  const s = 1 + t * 0.45;
  const tear = lin(t, [0.25, 1], [0, 1]);
  const blink = f % 90 > 84 ? 0.2 : 1;
  const eye = (cx: number, mirror: boolean) => (
    <g transform={`translate(${cx} 960) scale(${mirror ? -1 : 1} 1)`}>
      <path d="M -130 0 Q -40 -80 130 -10 Q 30 70 -130 0 Z" fill="#cdb5a6" transform={`scale(1 ${blink})`} />
      {/* rote Äderchen */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M ${-120 + i * 70} ${i % 2 ? 8 : -6} q 10 -6 24 2`} stroke="#b4473f" strokeWidth={2} fill="none" opacity={0.7 * blink} />
      ))}
      <circle cx={0} cy={-6} r={46 * blink} fill="#2a160c" />
      <circle cx={0} cy={-6} r={20 * blink} fill="#070403" />
      <circle cx={14} cy={-22} r={9 * blink} fill="#fff" opacity={0.9} />
      <path d="M -134 0 Q -40 -88 136 -10" stroke="#120a06" strokeWidth={10} fill="none" />
      {/* nasser Unterlidrand */}
      <path d="M -120 6 Q 30 66 124 -6" stroke="#f3e8e0" strokeWidth={3} fill="none" opacity={0.6} />
      <path d="M -150 -120 Q -20 -170 150 -110" stroke="#100906" strokeWidth={28} fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(540 960) scale(${s}) translate(-540 -960)`}>
      <defs>
        <radialGradient id="face" cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor="#5a3826" />
          <stop offset="1" stopColor="#1a0f09" />
        </radialGradient>
        <linearGradient id="band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0.9} />
          <stop offset="0.38" stopColor="#000" stopOpacity={0} />
          <stop offset="0.62" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.95} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#face)" />
      {/* Nasenrücken */}
      <path d="M 520 1020 Q 540 1250 500 1400 Q 560 1440 600 1400" stroke="#2c1a10" strokeWidth={14} fill="none" opacity={0.6} />
      {eye(300, false)}
      {eye(780, true)}
      {/* Träne */}
      <path d={`M 840 1010 Q ${846} ${1010 + tear * 200} ${838} ${1010 + tear * 360}`} stroke="#e8f0f4" strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round" />
      <ellipse cx={838} cy={1010 + tear * 360} rx={9} ry={13} fill="#eef6fa" opacity={0.8} />
      <rect width={W} height={H} fill="url(#band)" />
    </g>
  );
};

export const Scene8: React.FC = () => {
  const f = useCurrentFrame();
  const cut = sec(4.4);
  if (f >= cut) {
    const t = (f - cut) / (sec(7.5) - cut);
    return (
      <AbsoluteFill style={{background: '#000'}}>
        <Svg>
          <Eyes t={t} />
        </Svg>
      </AbsoluteFill>
    );
  }
  const leonIn = lerp(f, [0, sec(1.2)], [1250, 830]);
  const leaving = f > sec(2.6);
  const leonX = leaving ? lin(f, [sec(2.6), sec(4.4)], [830, 1300]) : leonIn;
  const lArm = lerp(f, [sec(1.0), sec(1.6), sec(2.2), sec(2.6)], [6, 55, 55, 6]);
  const fArm = lerp(f, [sec(1.4), sec(2.0), sec(2.6), sec(3.2)], [6, 52, 52, 32]);
  const hasBill = f > sec(2.0);
  const scale = lerp(f, [0, cut], [1.15, 1.5]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Svg>
        <Camera scale={scale} cx={lerp(f, [0, cut], [560, 470])} cy={1040}>
          <RunDownStreet />
          <Person look={FRANKLIN_END} x={420} y={1325 - 315 + 40} pose={{lean: 6, head: hasBill ? 22 : 10, armF: fArm, foreF: hasBill ? 40 : 10, armB: 4, foreB: 8, handItem: hasBill ? <Bill s={1.1} /> : undefined}} />
          <Person look={LEON} x={leonX} y={1325 - 315 + 40} flip={!leaving}
            pose={leaving ? {...walkPose((f - sec(2.6)) / 5), head: 6} : {...walkPose(f < sec(1.2) ? f / 5 : 0, f < sec(1.2) ? 1 : 0), armF: lArm, foreF: 10, head: 4, handItem: !hasBill ? <Bill s={1.1} /> : undefined}} />
        </Camera>
      </Svg>
    </AbsoluteFill>
  );
};

export {shadeC};
