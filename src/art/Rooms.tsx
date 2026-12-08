import React from 'react';
import {tone} from './color';
import {Charger, DoorLeaf} from './Props';

// Sets for the doorway episode. Floor line at y=1430 (same as the kitchen).

const Floor: React.FC<{c1: string; c2: string; plank?: string}> = ({c1, c2, plank = '#2A2440'}) => (
  <g>
    <defs>
      <linearGradient id={`floor-${c1.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c1} />
        <stop offset="1" stopColor={c2} />
      </linearGradient>
    </defs>
    <rect x={-400} y={1430} width={1880} height={700} fill={`url(#floor-${c1.slice(1)})`} />
    {Array.from({length: 13}).map((_, i) => {
      const bx = -400 + i * 160;
      return <line key={i} x1={bx} y1={1430} x2={540 + (bx - 540) * 2.4} y2={2000} stroke={plank} strokeWidth={4} opacity={0.6} />;
    })}
    <rect x={-400} y={1424} width={1880} height={12} fill="#0B1020" />
  </g>
);

/** Living room at night: warm floor lamp, couch, window. `lamp` = lamp glow amount. */
export const LivingRoom: React.FC<{lamp?: number}> = ({lamp = 1}) => {
  const k = 0.18 * lamp;
  return (
    <g>
      <defs>
        <radialGradient id="lampPool" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFC27A" stopOpacity={0.55} />
          <stop offset="0.5" stopColor="#FF9F4A" stopOpacity={0.16} />
          <stop offset="1" stopColor="#FF9F4A" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="lrWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B1F3A" />
          <stop offset="1" stopColor="#272B4C" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-200} width={1880} height={1640} fill="url(#lrWall)" />
      {/* window with city lights */}
      <rect x={600} y={540} width={360} height={430} rx={12} fill="#0A1230" />
      {Array.from({length: 18}).map((_, i) => (
        <rect key={i} x={620 + ((i * 53) % 320)} y={760 + ((i * 37) % 180)} width={14} height={20} fill="#FFC23D" opacity={0.25 + (i % 3) * 0.2} />
      ))}
      <circle cx={860} cy={630} r={38} fill="#F3F0DC" opacity={0.9} />
      <rect x={600} y={540} width={360} height={430} rx={12} fill="none" stroke="#353F6A" strokeWidth={18} />
      <rect x={772} y={540} width={14} height={430} fill="#353F6A" />
      <path d="M570,520 C600,700 590,900 560,1010 L640,1010 C650,880 640,700 620,520 Z" fill={tone('#5E4A7A', k)} />
      <path d="M990,520 C960,700 970,900 1000,1010 L920,1010 C910,880 920,700 940,520 Z" fill={tone('#5E4A7A', k)} />
      {/* picture frames */}
      <rect x={140} y={620} width={170} height={210} rx={8} fill={tone('#3A3358', k)} stroke={tone('#8A7A5A', k)} strokeWidth={10} />
      <path d="M160,800 L210,720 L250,770 L280,740 L295,800 Z" fill={tone('#5A6E9E', k)} />
      <rect x={340} y={680} width={130} height={130} rx={8} fill={tone('#3A3358', k)} stroke={tone('#8A7A5A', k)} strokeWidth={10} />
      <circle cx={405} cy={745} r={30} fill={tone('#C98A5A', k)} />
      {/* hallway doorway on the right */}
      <rect x={1060} y={560} width={300} height={870} fill="#0E1022" />
      <rect x={1040} y={540} width={340} height={22} fill={tone('#4A4A6A', k)} />
      <rect x={1040} y={540} width={22} height={890} fill={tone('#4A4A6A', k)} />
      {/* lamp glow on the wall */}
      <circle cx={10} cy={760} r={620} fill="url(#lampPool)" opacity={lamp} style={{mixBlendMode: 'screen'}} />
      <Floor c1="#24203A" c2="#100E1E" plank="#3A3456" />
      {/* rug */}
      <ellipse cx={460} cy={1640} rx={560} ry={130} fill={tone('#4A3C6A', k)} />
      <ellipse cx={460} cy={1640} rx={480} ry={100} fill="none" stroke={tone('#6A5A8A', k)} strokeWidth={8} />
      {/* floor lamp */}
      <rect x={4} y={720} width={12} height={720} fill={tone('#2A2A3A', k)} />
      <ellipse cx={10} cy={1436} rx={70} ry={14} fill={tone('#2A2A3A', k)} />
      <path d="M-70,560 L90,560 L120,720 L-100,720 Z" fill="#FFD9A0" opacity={0.55 + 0.45 * lamp} />
      <path d="M-70,560 L90,560 L120,720 L-100,720 Z" fill="none" stroke="#E8B070" strokeWidth={6} opacity={lamp} />
      {/* couch */}
      <g>
        <rect x={80} y={1100} width={720} height={220} rx={60} fill={tone('#3B5C8C', k * 1.3)} />
        <rect x={60} y={1230} width={760} height={200} rx={40} fill={tone('#34527E', k * 1.3)} />
        <rect x={150} y={1220} width={290} height={90} rx={30} fill={tone('#4669A0', k * 1.3)} />
        <rect x={450} y={1220} width={290} height={90} rx={30} fill={tone('#4669A0', k * 1.3)} />
        <rect x={30} y={1160} width={110} height={270} rx={50} fill={tone('#2F4A74', k * 1.3)} />
        <rect x={740} y={1160} width={110} height={270} rx={50} fill={tone('#2F4A74', k * 1.3)} />
        <rect x={120} y={1420} width={30} height={30} fill="#141626" />
        <rect x={730} y={1420} width={30} height={30} fill="#141626" />
        <rect x={180} y={1140} width={120} height={90} rx={30} fill={tone('#C98A3A', k * 1.2)} transform="rotate(-10 240 1185)" />
      </g>
      {/* side table + mug */}
      <rect x={880} y={1260} width={150} height={20} rx={6} fill={tone('#5A4A3A', k)} />
      <rect x={900} y={1280} width={14} height={150} fill={tone('#4A3C2E', k)} />
      <rect x={996} y={1280} width={14} height={150} fill={tone('#4A3C2E', k)} />
      <rect x={930} y={1200} width={56} height={62} rx={8} fill={tone('#E2553A', k)} />
    </g>
  );
};

/** Bedroom at night: moonlight, bed, desk with the charger in plain sight. */
export const Bedroom: React.FC<{chargerGlow?: number; day?: number}> = ({chargerGlow = 0, day = 0}) => (
  <g>
    <defs>
      <linearGradient id="brWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#121A33" />
        <stop offset="1" stopColor="#1C2646" />
      </linearGradient>
    </defs>
    <rect x={-400} y={-200} width={1880} height={1640} fill="url(#brWall)" />
    {/* window + moonbeam */}
    <rect x={640} y={520} width={330} height={400} rx={12} fill={day ? '#FFD9A0' : '#0A1330'} />
    {day ? <circle cx={880} cy={640} r={56} fill="#FFF3D0" /> : <circle cx={880} cy={620} r={44} fill="#F3F0DC" />}
    <rect x={640} y={520} width={330} height={400} rx={12} fill="none" stroke="#33446E" strokeWidth={16} />
    <rect x={798} y={520} width={14} height={400} fill="#33446E" />
    <path d="M650,930 L960,930 L1220,1920 L380,1920 Z" fill={day ? '#FFD98A' : 'url(#moonBeam)'} opacity={day ? 0.18 : 1} />
    {/* posters */}
    <rect x={60} y={560} width={200} height={280} rx={6} fill="#2A3560" />
    <circle cx={160} cy={660} r={56} fill="#E2553A" opacity={0.75} />
    <rect x={90} y={760} width={140} height={20} rx={6} fill="#F7F3EA" opacity={0.6} />
    <rect x={300} y={600} width={160} height={200} rx={6} fill="#24305A" />
    <path d="M320,780 L380,660 L440,780 Z" fill="#6FA0D8" opacity={0.6} />
    <Floor c1="#1A2038" c2="#0B0F1E" plank="#2A3252" />
    {/* desk with lamp + charger (left) */}
    <rect x={-120} y={1150} width={520} height={30} rx={8} fill="#3A3150" />
    <rect x={-100} y={1180} width={24} height={250} fill="#2C253E" />
    <rect x={350} y={1180} width={24} height={250} fill="#2C253E" />
    <rect x={180} y={1180} width={190} height={130} rx={8} fill="#332B48" />
    <rect x={250} y={1240} width={50} height={10} rx={5} fill="#5A5078" />
    <path d="M40,1150 L40,1010 L120,950" stroke="#4A4266" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M100,930 L170,930 L150,990 L90,970 Z" fill="#4A4266" />
    <rect x={-60} y={1080} width={110} height={70} rx={6} fill="#26304E" />
    <Charger x={260} y={1150} s={1.1} glow={chargerGlow} />
    {/* bed (right) */}
    <rect x={720} y={1180} width={640} height={250} rx={30} fill="#3A3A66" />
    <rect x={700} y={1100} width={40} height={340} rx={14} fill="#4A3C5A" />
    <rect x={760} y={1140} width={200} height={80} rx={34} fill="#E8E4EE" opacity={0.85} />
    <path d="M820,1210 C900,1180 1100,1190 1360,1200 L1360,1330 C1100,1350 900,1340 820,1320 Z" fill="#6A4E8A" />
    {/* clothes pile */}
    <path d="M440,1460 C480,1410 560,1410 600,1460 Z" fill="#E2553A" opacity={0.6} />
    <path d="M500,1460 C530,1430 600,1426 640,1460 Z" fill="#8A90A2" opacity={0.6} />
  </g>
);

/**
 * View from inside the bedroom toward the doorway: warm hallway light beyond, the door leaf
 * swung open into the room on the right. `leaf` = 1 hanging, 0 removed (carried by the kid).
 */
export const DoorView: React.FC<{leaf?: number; warm?: number}> = ({leaf = 1, warm = 1}) => (
  <g>
    <defs>
      <linearGradient id="hallLight" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFC98A" />
        <stop offset="1" stopColor="#C77A44" />
      </linearGradient>
      <linearGradient id="spillWarm" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFC27A" stopOpacity={0.45} />
        <stop offset="1" stopColor="#FFC27A" stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect x={-400} y={-200} width={1880} height={1640} fill="url(#brWall)" />
    {/* warm hallway through the opening */}
    <rect x={360} y={560} width={360} height={880} fill="url(#hallLight)" opacity={0.55 + 0.45 * warm} />
    <rect x={400} y={700} width={110} height={140} rx={6} fill="#A8683C" opacity={0.6} />
    <path d="M360,1300 L720,1300 L720,1440 L360,1440 Z" fill="#9A5C34" opacity={0.7} />
    <rect x={600} y={760} width={70} height={540} rx={20} fill="#B9774A" opacity={0.5} />
    {/* frame trim */}
    <rect x={330} y={530} width={420} height={34} rx={4} fill="#3A4470" />
    <rect x={330} y={530} width={34} height={910} fill="#3A4470" />
    <rect x={716} y={530} width={34} height={910} fill="#3A4470" />
    {/* wall decor */}
    <rect x={60} y={620} width={180} height={240} rx={6} fill="#2A3560" />
    <circle cx={150} cy={710} r={48} fill="#E2553A" opacity={0.7} />
    <rect x={880} y={940} width={40} height={64} rx={8} fill="#2E3A62" />
    <rect x={892} y={956} width={16} height={26} rx={4} fill="#4A5888" />
    <path d="M940,1430 L940,1300 C900,1250 900,1180 960,1150 C1020,1180 1010,1260 980,1300 L980,1430 Z" fill="#2F5A4A" opacity={0.8} />
    <rect x={920} y={1360} width={80} height={70} rx={10} fill="#3A3150" />
    <Floor c1="#1A2038" c2="#0B0F1E" plank="#2A3252" />
    {/* warm light spilling onto the bedroom floor */}
    <path d="M364,1436 L716,1436 L980,1920 L100,1920 Z" fill="url(#spillWarm)" opacity={warm} style={{mixBlendMode: 'screen'}} />
    {/* door leaf, open into the room (hinged on the right jamb) */}
    {leaf > 0.01 && (
      <g opacity={leaf}>
        <path d="M750,560 L930,480 L930,1530 L750,1440 Z" fill="#B9B4A8" />
        <path d="M770,610 L910,550 L910,900 L770,940 Z" fill="none" stroke="#9A9588" strokeWidth={8} />
        <path d="M770,990 L910,960 L910,1400 L770,1390 Z" fill="none" stroke="#9A9588" strokeWidth={8} />
        <circle cx={905} cy={1010} r={14} fill="#C9A050" />
        <path d="M930,480 L944,486 L944,1536 L930,1530 Z" fill="#7E7A70" />
      </g>
    )}
  </g>
);

export {DoorLeaf};
