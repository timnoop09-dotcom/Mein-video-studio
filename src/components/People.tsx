import {useCurrentFrame} from 'remotion';
import {amber, ink, shade} from '../theme';

type Outfit = 'suit' | 'hoodie' | 'casual';
type Pose = 'stand' | 'wave' | 'back' | 'reach' | 'cup';

// Stylised 2D person (feet at 0,0; about 420 units tall) with rim light, breathing and head motion.
export const Person: React.FC<{x: number; y: number; s?: number; outfit: Outfit; pose?: Pose; rim?: number; lit?: number; flip?: boolean; phase?: number}> = ({x, y, s = 1, outfit, pose = 'stand', rim = 0.9, lit = 0, flip = false, phase = 0}) => {
  const f = useCurrentFrame() + phase;
  const breathe = 1 + 0.012 * Math.sin(f / 14);
  const head = Math.sin(f / 23) * 2.5;
  // opaque body tone: background lifted towards the text colour (keeps the 3-colour palette, hides the rim copy)
  const mix = (a: number, b: number) => Math.round(a + (b - a) * (0.05 + 0.14 * lit));
  const body = lit ? `rgb(${mix(10, 238)},${mix(14, 241)},${mix(22, 245)})` : shade(1);
  const wave = pose === 'wave' ? Math.sin(f / 4) * 18 : 0;

  const torso = 'M -60 -318 Q -62 -330 -40 -334 L 40 -334 Q 62 -330 60 -318 L 52 -186 L -52 -186 Z';
  const legs = 'M -50 -190 L -46 -6 L -14 -6 L -5 -150 L 5 -150 L 14 -6 L 46 -6 L 50 -190 Z';
  const armL = pose === 'reach' ? 'M -54 -308 Q -110 -260 -150 -250' : 'M -56 -306 Q -76 -250 -68 -186';
  const armR = pose === 'wave' ? `M 54 -306 Q 100 -330 ${100 + wave * 0.3} -410` : pose === 'cup' ? 'M 56 -306 Q 84 -250 60 -222' : 'M 56 -306 Q 76 -250 68 -186';
  const handR = pose === 'wave' ? [100 + wave * 0.3, -420] : pose === 'cup' ? [56, -222] : [68, -180];
  const handL = pose === 'reach' ? [-156, -250] : [-68, -180];

  const shape = (fill: string, stroke?: string) => (
    <g fill={fill} stroke={stroke} strokeWidth={stroke ? 6 : 0}>
      <path d={legs} />
      <ellipse cx={-30} cy={-4} rx={24} ry={9} /><ellipse cx={30} cy={-4} rx={24} ry={9} />
      <g transform={`translate(0 -186) scale(1 ${breathe}) translate(0 186)`}>
        <path d={torso} />
        {outfit === 'hoodie' && <path d="M -48 -330 Q -60 -410 0 -420 Q 60 -410 48 -330 Z" />}
      </g>
      <path d={armL} fill="none" stroke={stroke ?? fill} strokeWidth={stroke ? 34 : 26} strokeLinecap="round" />
      <path d={armR} fill="none" stroke={stroke ?? fill} strokeWidth={stroke ? 34 : 26} strokeLinecap="round" />
      <circle cx={handL[0]} cy={handL[1]} r={14} /><circle cx={handR[0]} cy={handR[1]} r={14} />
      <rect x={-12} y={-352} width={24} height={22} />
      <g transform={`rotate(${head} 0 -350)`}>
        <ellipse cx={0} cy={-378} rx={27} ry={33} />
        {outfit === 'suit' && <path d="M -27 -386 Q -24 -418 4 -414 Q 28 -412 27 -388 Q 14 -404 -27 -386 Z" />}
        {outfit === 'casual' && <path d="M -28 -380 Q -30 -418 0 -416 Q 32 -416 28 -380 Q 18 -400 -4 -398 Q -20 -398 -28 -380 Z" />}
      </g>
    </g>
  );

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={0} rx={90} ry={14} fill={shade(0.7)} />
      {/* rim light: lit copy offset to one side, then the dark body on top */}
      <g transform="translate(-5 -3)" opacity={rim}>{shape(amber(0.9))}</g>
      {shape(body)}
      {outfit === 'suit' && pose !== 'back' && (
        <g>
          <path d="M -16 -334 L 0 -270 L 16 -334 Z" fill={ink(0.85)} />
          <path d="M -5 -330 L 5 -330 L 8 -250 L 0 -236 L -8 -250 Z" fill={amber(1)} />
          <path d="M -40 -334 L -6 -250 M 40 -334 L 6 -250" stroke={ink(0.25)} strokeWidth={3} />
          <rect x={handL[0] - 12} y={handL[1] - 30} width={24} height={9} rx={3} fill={amber(1)} />
          <rect x={18} y={-300} width={16} height={4} fill={ink(0.4)} />
        </g>
      )}
      {outfit === 'casual' && pose !== 'back' && (
        <g>
          <path d="M -30 -334 L 0 -262 L 30 -334" stroke={amber(0.9)} strokeWidth={4} fill="none" />
          <rect x={-18} y={-266} width={36} height={46} rx={5} fill={ink(0.85)} />
          <rect x={-12} y={-258} width={24} height={8} fill={amber(1)} />
          <path d="M -30 -392 Q 0 -432 30 -392" stroke={ink(0.55)} strokeWidth={6} fill="none" />
          <rect x={-36} y={-396} width={12} height={22} rx={5} fill={ink(0.55)} /><rect x={24} y={-396} width={12} height={22} rx={5} fill={ink(0.55)} />
          {pose === 'cup' && <g><rect x={44} y={-262} width={30} height={40} rx={4} fill={ink(0.8)} /><path d="M 50 -270 q 6 -16 0 -30 M 62 -272 q 6 -14 0 -26" stroke={ink(0.3)} strokeWidth={3} fill="none" /></g>}
          {/* face hints: eyes + smile */}
          <g transform={`rotate(${head} 0 -350)`}>
            <circle cx={-10} cy={-382} r={3} fill={ink(0.6)} /><circle cx={10} cy={-382} r={3} fill={ink(0.6)} />
            <path d="M -10 -364 Q 0 -356 10 -364" stroke={ink(0.6)} strokeWidth={3} fill="none" />
          </g>
        </g>
      )}
      {outfit === 'suit' && pose !== 'back' && (
        <g transform={`rotate(${head} 0 -350)`}>
          <path d="M -13 -384 L -5 -382 M 5 -382 L 13 -384" stroke={ink(0.6)} strokeWidth={3} />
          <path d="M -8 -362 L 8 -362" stroke={ink(0.5)} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

// Close-up: gloved hand gripping a rusty switch lever on its base plate.
export const LeverHand: React.FC<{angle: number; px?: number; py?: number; s?: number; hand?: boolean}> = ({angle, px = 540, py = 1640, s = 1, hand = true}) => (
  <g transform={`translate(${px} ${py}) scale(${s})`}>
    <rect x={-230} y={-10} width={460} height={110} rx={10} fill={ink(0.08)} stroke={ink(0.2)} strokeWidth={3} />
    {[-190, -100, 100, 190].map((x) => <g key={x}><circle cx={x} cy={45} r={14} fill={ink(0.18)} /><path d={`M${x - 8} 45 L${x + 8} 45`} stroke={shade(1)} strokeWidth={3} /></g>)}
    {[[-150, 20], [60, 70], [160, 15], [-40, 80]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={30} ry={10} fill={amber(0.18)} />)}
    <path d="M -90 -10 A 90 90 0 0 1 90 -10 Z" fill={ink(0.12)} stroke={ink(0.25)} strokeWidth={3} />
    <g transform={`rotate(${angle})`}>
      <rect x={-16} y={-560} width={32} height={560} rx={8} fill={ink(0.22)} stroke={shade(1)} strokeWidth={3} />
      <rect x={-12} y={-540} width={7} height={520} fill={amber(0.45)} />
      {[-470, -380, -260, -150].map((y, i) => <ellipse key={i} cx={4} cy={y} rx={14} ry={22} fill={amber(0.22)} />)}
      <rect x={-34} y={-640} width={68} height={100} rx={18} fill={ink(0.28)} stroke={shade(1)} strokeWidth={3} />
      {hand && (
        <g>
          <path d="M -170 -470 L -40 -610 L 10 -560 L -110 -420 Z" fill={shade(1)} stroke={amber(0.8)} strokeWidth={4} />
          <rect x={-58} y={-650} width={110} height={120} rx={36} fill={shade(1)} stroke={amber(0.9)} strokeWidth={5} />
          {[-622, -592, -562].map((y) => <path key={y} d={`M 40 ${y} Q 56 ${y + 14} 40 ${y + 26}`} stroke={amber(0.7)} strokeWidth={4} fill="none" />)}
          <path d="M -50 -600 Q -80 -560 -40 -540" stroke={amber(0.7)} strokeWidth={4} fill="none" />
        </g>
      )}
    </g>
  </g>
);
