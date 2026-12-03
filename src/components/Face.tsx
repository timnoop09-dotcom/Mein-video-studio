import React from 'react';
import {random} from 'remotion';

export type Expression = {
  browIn: number; // inner brow raise (px, + = up)
  browOut: number; // outer brow raise
  eye: number; // lid aperture
  irisY: number; // gaze up/down
  mouthOpen: number; // 0..1
  cornerDown: number; // px
  tremble: number; // 0..1
  tear: number; // 0..1
  gazeX?: number; // iris sideways (px)
};

/** Light setup for the face: skin ramp (lit -> dark), far-cheek rim and hood rim colours. */
export type FaceLight = {skin: [string, string, string, string]; rim: string; hoodRim: string; shoulderRim?: string};
export const COLD_LIGHT: FaceLight = {
  skin: ['#a1958e', '#6c615c', '#2a2425', '#0d0b0c'],
  rim: '#5f86c4',
  hoodRim: '#b4c8e2',
  shoulderRim: '#8fa6c4',
};

/**
 * Hooded young man, close-up, three-quarter front. Local origin between the eyes-ish.
 * `orbit` (-1..1) fakes a camera orbit: features slide over the head volume, light wraps.
 */
export const HoodedFace: React.FC<{
  frame: number;
  e: Expression;
  orbit: number;
  flash?: number;
  light?: FaceLight;
  lookUp?: number; // 0..1 – head tipped back: features slide up
  wet?: number; // rain on skin & hood, 0 = dry
}> = ({frame, e, orbit, flash = 0, light = COLD_LIGHT, lookUp = 0, wet = 1}) => {
  const gx = e.gazeX ?? 0;
  const fx = orbit * 30; // features
  const hx = orbit * 12; // head outline
  const lightX = -140 - orbit * 40; // key light (cold, from the left)
  const tr = e.tremble * Math.sin(frame * 2.4) * 2.2;
  const eyeW = (side: number) => 1 - orbit * side * 0.1; // far eye foreshortens

  const brow = (side: number) => {
    const s = side;
    const x0 = s * 34 + fx;
    const x1 = s * 84 + fx * 1.05;
    const x2 = s * 140 + fx * 1.1;
    const y0 = -90 - e.browIn;
    const y1 = -104 - (e.browIn + e.browOut) / 2;
    const y2 = -92 - e.browOut;
    return `M ${x0} ${y0} Q ${x1} ${y1 - 4} ${x2} ${y2}`;
  };

  const eye = (side: number, id: string) => {
    const cx = side * 88 + fx * (1 + side * 0.05);
    const cy = -30;
    const a = Math.max(2, e.eye);
    const w = 50 * eyeW(side);
    const shape = `M ${-w} 4 C ${-w * 0.5} ${-a}, ${w * 0.5} ${-a}, ${w} 4 C ${w * 0.5} ${a * 0.42 + 8}, ${-w * 0.5} ${a * 0.42 + 8}, ${-w} 4 Z`;
    return (
      <g transform={`translate(${cx} ${cy})`}>
        <ellipse cx={0} cy={-6} rx={w + 26} ry={a * 0.5 + 34} fill="#0b0909" opacity={0.55} filter="url(#face-b10)" />
        <clipPath id={id}>
          <path d={shape} />
        </clipPath>
        <path d={shape} fill="#80858b" />
        <g clipPath={`url(#${id})`}>
          <circle cx={orbit * 6 + gx} cy={e.irisY} r={20} fill="#3b4149" />
          <circle cx={orbit * 6 + gx} cy={e.irisY} r={20} fill="none" stroke="#14171b" strokeWidth={3} />
          <circle cx={orbit * 6 + gx} cy={e.irisY} r={8 + (e.eye > 36 ? 0 : 1.5)} fill="#040405" />
          <circle cx={orbit * 6 + gx - 7} cy={e.irisY - 8} r={4} fill="#ffffff" opacity={0.9} />
          {/* upper lid shadow on the eyeball */}
          <path d={`M ${-w} -40 L ${w} -40 L ${w} ${-a + 10} C ${w * 0.5} ${-a + 12}, ${-w * 0.5} ${-a + 12}, ${-w} -2 Z`} fill="#1b1819" opacity={0.6} />
          {/* wet red rim when he breaks */}
          <path d={`M ${-w} 4 C ${-w * 0.5} ${a * 0.42 + 8}, ${w * 0.5} ${a * 0.42 + 8}, ${w} 4`} stroke="#8a4a4e" strokeWidth={5} fill="none" opacity={e.tear * 0.8} />
        </g>
        <path d={`M ${-w - 2} 4 C ${-w * 0.5} ${-a}, ${w * 0.5} ${-a}, ${w + 2} 4`} stroke="#0c0a0a" strokeWidth={5.5} fill="none" strokeLinecap="round" />
        <path d={`M ${-w + 4} ${-a - 12} C ${-w * 0.4} ${-a - 26}, ${w * 0.4} ${-a - 26}, ${w - 2} ${-a - 10}`} stroke="#1b1616" strokeWidth={3} fill="none" opacity={0.7} />
        <path d={`M ${-w + 8} ${a * 0.42 + 12} C ${-w * 0.3} ${a * 0.42 + 22}, ${w * 0.3} ${a * 0.42 + 22}, ${w - 6} ${a * 0.42 + 10}`} stroke="#241e1e" strokeWidth={2} fill="none" opacity={0.6} />
        {/* lower lid water line catching light */}
        <path d={`M ${-w * 0.7} ${a * 0.3 + 7} C ${-w * 0.3} ${a * 0.42 + 10}, ${w * 0.3} ${a * 0.42 + 10}, ${w * 0.7} ${a * 0.3 + 7}`} stroke="#e8eef6" strokeWidth={1.6} fill="none" opacity={0.25 + e.tear * 0.6} />
      </g>
    );
  };

  const mx = orbit * 34 + tr;
  const my = 172;
  const cd = e.cornerDown;
  const o = e.mouthOpen;
  const upperLip = `M ${mx - 64} ${my + cd} C ${mx - 36} ${my - 22}, ${mx - 12} ${my - 16}, ${mx} ${my - 12} C ${mx + 12} ${my - 16}, ${mx + 36} ${my - 22}, ${mx + 64} ${my + cd}`;
  const lipLineTop = `C ${mx + 30} ${my - o * 14 + 2}, ${mx - 30} ${my - o * 14 + 2}, ${mx - 64} ${my + cd}`;
  const lowerInner = `M ${mx - 64} ${my + cd} C ${mx - 30} ${my + o * 52 + 4}, ${mx + 30} ${my + o * 52 + 4}, ${mx + 64} ${my + cd}`;
  const lowerOuter = `M ${mx - 56} ${my + cd + 4} C ${mx - 30} ${my + o * 52 + 34}, ${mx + 30} ${my + o * 52 + 34}, ${mx + 56} ${my + cd + 4}`;

  const rivulets = [-150, -112, -40, 54, 120, 160];
  const beads = Array.from({length: 34}).map((_, i) => {
    const x = (random(`bx${i}`) - 0.5) * 340;
    const y = -150 + random(`by${i}`) * 420;
    const r = 2 + random(`br${i}`) * 4;
    return (
      <g key={i} transform={`translate(${x + orbit * 22} ${y})`}>
        <circle r={r} fill="#2a2627" opacity={0.6} />
        <circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.45} fill="#f1f5fa" opacity={0.75} />
      </g>
    );
  });

  return (
    <g>
      <defs>
        <filter id="face-b10" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="face-b4" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id="face-b24" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
        <radialGradient id="face-skin" cx={lightX} cy={-40} r={430} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={light.skin[0]} />
          <stop offset="0.38" stopColor={light.skin[1]} />
          <stop offset="0.7" stopColor={light.skin[2]} />
          <stop offset="1" stopColor={light.skin[3]} />
        </radialGradient>
        <linearGradient id="face-hood" x1="0" y1="-420" x2="0" y2="600" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#262d38" />
          <stop offset="0.45" stopColor="#10141a" />
          <stop offset="1" stopColor="#06070a" />
        </linearGradient>
        <linearGradient id="face-hoodshade" x1="0" y1="-280" x2="0" y2="-40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#030304" stopOpacity="0.95" />
          <stop offset="1" stopColor="#030304" stopOpacity="0" />
        </linearGradient>
        <clipPath id="face-clip">
          <path
            transform={`translate(${hx} 0)`}
            d="M -192 -120 C -200 -10, -192 100, -168 178 C -140 248, -72 286, 0 290 C 72 286, 140 248, 168 178 C 192 100, 200 -10, 192 -120 C 180 -240, 100 -300, 0 -300 C -100 -300, -180 -240, -192 -120 Z"
          />
        </clipPath>
      </defs>

      {/* shoulders / hoodie */}
      <path d="M -600 960 C -590 640, -470 450, -250 380 L 250 380 C 470 450, 590 640, 600 960 Z" fill="url(#face-hood)" />
      <path d="M 540 760 C 500 600, 400 490, 240 420" stroke="#4f74ad" strokeWidth={4} fill="none" opacity={0.35} />
      <path d="M -540 760 C -500 600, -400 490, -240 420" stroke={light.shoulderRim ?? light.hoodRim} strokeWidth={4} fill="none" opacity={0.35 + flash * 0.4} />
      {/* chain */}
      {Array.from({length: 16}).map((_, i) => {
        const u = i / 15;
        const x = -150 + 300 * u + orbit * 10;
        const y = 470 + 120 * (1 - (2 * u - 1) ** 2);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <ellipse rx={12} ry={7} fill="#3c444e" stroke="#0a0c0f" strokeWidth={2} />
            <path d="M -8 -3 Q 0 -8 8 -3" stroke="#e0e8f1" strokeWidth={2} fill="none" opacity={0.6} />
          </g>
        );
      })}
      {/* neck */}
      <path d={`M ${-112 + hx} 190 L ${-122 + hx} 460 L ${122 + hx} 460 L ${112 + hx} 190 Z`} fill="#141112" />
      <path d={`M ${-92 + hx} 230 L ${-100 + hx} 420`} stroke="#5d544f" strokeWidth={8} opacity={0.4} filter="url(#face-b4)" />

      {/* hood back interior */}
      <path d="M -230 430 C -250 200, -250 -80, -205 -190 C -165 -280, -80 -300, 0 -300 C 80 -300, 165 -280, 205 -190 C 250 -80, 250 200, 230 430 Z" fill="#030304" transform={`translate(${hx * 0.6} 0)`} />

      {/* face */}
      <g>
        <path
          transform={`translate(${hx} 0)`}
          d="M -192 -120 C -200 -10, -192 100, -168 178 C -140 248, -72 286, 0 290 C 72 286, 140 248, 168 178 C 192 100, 200 -10, 192 -120 C 180 -240, 100 -300, 0 -300 C -100 -300, -180 -240, -192 -120 Z"
          fill="url(#face-skin)"
        />
        <g clipPath="url(#face-clip)">
          <g transform={`translate(0 ${-lookUp * 52})`}>
          {/* shadow side (chiaroscuro) */}
          <path d={`M ${40 + fx} -320 C ${70 + fx} -100, ${60 + fx} 120, ${30 + fx} 320 L 300 320 L 300 -320 Z`} fill="#0a0809" opacity={0.55 - orbit * 0.15} filter="url(#face-b24)" />
          {/* cheekbones + jaw */}
          <ellipse cx={-110 + fx} cy={60} rx={60} ry={34} fill="#b3a79f" opacity={0.18} filter="url(#face-b24)" />
          <path d={`M ${-150 + hx} 170 C ${-110 + hx} 250, ${-55 + hx} 290, ${0 + hx} 296`} stroke="#c6d4e6" strokeWidth={5} fill="none" opacity={0.25 + flash * 0.4} filter="url(#face-b4)" />
          {/* city rim light on the far cheek */}
          <path d={`M ${190 + hx} -120 C ${200 + hx} -20, ${185 + hx} 90, ${150 + hx} 170`} stroke={light.rim} strokeWidth={10} fill="none" opacity={0.45 + orbit * 0.2} filter="url(#face-b4)" />
          {/* nasolabial folds */}
          <path d={`M ${-46 + fx} 104 C ${-70 + fx} 130, ${-76 + fx} 150, ${-74 + fx + tr} ${170 + cd}`} stroke="#1c1717" strokeWidth={4} fill="none" opacity={0.3 + o * 0.4 + cd / 60} filter="url(#face-b4)" />
          <path d={`M ${46 + fx} 104 C ${70 + fx} 130, ${76 + fx} 150, ${74 + fx + tr} ${170 + cd}`} stroke="#0f0c0c" strokeWidth={4} fill="none" opacity={0.3 + o * 0.4 + cd / 60} filter="url(#face-b4)" />
          {/* stubble shadow on jaw + upper lip */}
          <path d={`M ${-168 + hx} 150 C ${-140 + hx} 250, ${-70 + hx} 290, ${hx} 292 C ${70 + hx} 290, ${140 + hx} 250, ${168 + hx} 150 C ${120 + fx} 200, ${70 + fx} 240, ${fx} 240 C ${-70 + fx} 240, ${-120 + fx} 200, ${-168 + hx} 150 Z`} fill="#141113" opacity={0.42} filter="url(#face-b4)" />
          <ellipse cx={fx * 1.2} cy={142} rx={66} ry={14} fill="#141113" opacity={0.32} filter="url(#face-b4)" />
          {Array.from({length: 90}).map((_, i) => {
            const a = random(`st${i}`) * Math.PI;
            const r = 0.75 + random(`sr${i}`) * 0.25;
            return <circle key={`st${i}`} cx={Math.cos(a) * 160 * r + fx * 0.8} cy={130 + Math.sin(a) * 150 * r} r={1.4} fill="#0d0b0c" opacity={0.5} />;
          })}
          {/* forehead tension */}
          {[-170, -196].map((y, i) => (
            <path key={y} d={`M ${-70 + fx} ${y} Q ${fx} ${y - 10 - e.browIn * 0.2} ${70 + fx} ${y}`} stroke="#1e1919" strokeWidth={2.5} fill="none" opacity={Math.max(0, (e.browIn - 12) / 30) * (0.6 - i * 0.2)} />
          ))}
          {/* furrow when cold */}
          <path d={`M ${-12 + fx} -100 L ${-8 + fx} -70 M ${12 + fx} -100 L ${8 + fx} -70`} stroke="#1a1515" strokeWidth={3} opacity={Math.max(0, -e.browIn / 8) * 0.8} />

          {eye(-1, 'eyeL')}
          {eye(1, 'eyeR')}
          <path d={brow(-1)} stroke="#110e0f" strokeWidth={21} fill="none" strokeLinecap="round" />
          <path d={brow(1)} stroke="#0d0b0c" strokeWidth={21} fill="none" strokeLinecap="round" />

          {/* nose */}
          <path d={`M ${fx * 0.9 - 6} -60 C ${fx - 10} 0, ${fx * 1.25 - 16} 50, ${fx * 1.3 - 20} 78`} stroke="#c8bcb3" strokeWidth={9} fill="none" opacity={0.35} filter="url(#face-b4)" />
          <path d={`M ${fx * 0.9 + 22} -50 C ${fx + 30} 10, ${fx * 1.25 + 38} 60, ${fx * 1.3 + 30} 92`} stroke="#0d0a0a" strokeWidth={16} fill="none" opacity={0.55} filter="url(#face-b10)" />
          <ellipse cx={fx * 1.3 - 4} cy={80} rx={30} ry={22} fill="#7c706a" opacity={0.7} />
          <ellipse cx={fx * 1.3 - 12} cy={74} rx={11} ry={7} fill="#d6cbc2" opacity={0.55} />
          <path d={`M ${fx * 1.3 - 44} 88 C ${fx * 1.3 - 40} 108, ${fx * 1.3 - 20} 108, ${fx * 1.3 - 8} 104 M ${fx * 1.3 + 36} 88 C ${fx * 1.3 + 32} 108, ${fx * 1.3 + 14} 108, ${fx * 1.3 + 2} 104`} stroke="#120e0e" strokeWidth={4} fill="none" />
          <ellipse cx={fx * 1.3 - 22} cy={100} rx={9} ry={5} fill="#0b0909" />
          <ellipse cx={fx * 1.3 + 18} cy={100} rx={9} ry={5} fill="#0b0909" />
          <ellipse cx={fx * 1.3} cy={128} rx={46} ry={18} fill="#0c0a0a" opacity={0.35} filter="url(#face-b10)" />

          {/* mouth */}
          <path d={`${upperLip} ${lipLineTop} Z`} fill="#4d3f3d" />
          <path d={`${lowerInner} ${'L'} ${mx - 64} ${my + cd} Z`} fill="#080606" />
          <path d={`M ${mx - 64} ${my + cd} C ${mx - 30} ${my - o * 14 + 2}, ${mx + 30} ${my - o * 14 + 2}, ${mx + 64} ${my + cd}`} fill="#080606" />
          <path d={`M ${mx - 50} ${my - o * 10 + 2} C ${mx - 20} ${my - o * 12 + 4}, ${mx + 20} ${my - o * 12 + 4}, ${mx + 50} ${my - o * 10 + 2}`} stroke="#9f978f" strokeWidth={o > 0.25 ? 6 : 0} fill="none" opacity={0.35} />
          <path d={`${lowerOuter}`} stroke="#5e4c49" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={`M ${mx - 30} ${my + o * 52 + 24} Q ${mx} ${my + o * 52 + 30} ${mx + 26} ${my + o * 52 + 24}`} stroke="#c4b4aa" strokeWidth={4} fill="none" opacity={0.5} />
          <path d={`M ${mx - 64} ${my + cd} C ${mx - 30} ${my - o * 14 + 2}, ${mx + 30} ${my - o * 14 + 2}, ${mx + 64} ${my + cd}`} stroke="#0a0707" strokeWidth={4} fill="none" />
          <ellipse cx={mx} cy={my + o * 52 + 64} rx={44} ry={14} fill="#0b0909" opacity={0.4} filter="url(#face-b10)" />

          {/* rain running down the skin */}
          {wet > 0 && rivulets.map((x0, i) => {
            const x = x0 + orbit * 22;
            const d = `M ${x} -200 C ${x + 8} -80, ${x - 10} 40, ${x + 4} 300`;
            const p = ((frame * (2.2 + i * 0.3) + i * 70) % 520) - 200;
            return (
              <g key={i}>
                <path d={d} stroke="#dfe8f2" strokeWidth={2} fill="none" opacity={0.22} />
                <ellipse cx={x + Math.sin(p / 60) * 6} cy={p} rx={4} ry={7} fill="#e9f0f8" opacity={0.75} />
              </g>
            );
          })}
          {wet > 0 ? beads : null}
          {/* tear from the inner corner of the left eye */}
          <path
            d={`M ${-58 + fx} -8 C ${-62 + fx} 40, ${-70 + fx} 90, ${-76 + fx} ${-8 + e.tear * 190}`}
            stroke="#eef4fb"
            strokeWidth={4}
            fill="none"
            opacity={e.tear * 0.85}
          />
          <circle cx={-76 + fx} cy={-8 + e.tear * 190} r={6} fill="#f4f8fd" opacity={e.tear} />
          </g>
        </g>
      </g>

      {/* hood with opening */}
      <path
        fillRule="evenodd"
        transform={`translate(${hx * 0.4} 0)`}
        d="M -340 470 C -380 260, -350 -110, -265 -270 C -200 -385, -100 -425, 0 -425 C 100 -425, 200 -385, 265 -270 C 350 -110, 380 260, 340 470 C 250 520, 120 540, 0 540 C -120 540, -250 520, -340 470 Z M -206 250 C -224 80, -228 -40, -200 -150 C -165 -235, -85 -262, 0 -262 C 85 -262, 165 -235, 200 -150 C 228 -40, 224 80, 206 250 C 170 350, 70 410, 0 450 C -70 410, -170 350, -206 250 Z"
        fill="url(#face-hood)"
      />
      {/* shadow the hood throws over the forehead */}
      <g clipPath="url(#face-clip)">
        <rect x={-260} y={-300} width={520} height={260} fill="url(#face-hoodshade)" transform={`translate(0 ${-lookUp * 90})`} />
      </g>
      {/* wet rim light on the hood */}
      <path
        transform={`translate(${hx * 0.4} 0)`}
        d="M -340 470 C -380 260, -350 -110, -265 -270 C -200 -385, -100 -425, 0 -425"
        stroke={light.hoodRim}
        strokeWidth={5}
        fill="none"
        opacity={0.45 + flash * 0.4}
      />
      <path
        transform={`translate(${hx * 0.4} 0)`}
        d="M -206 250 C -224 80, -228 -40, -200 -150 C -165 -235, -85 -262, 0 -262 C 85 -262, 165 -235, 200 -150 C 228 -40, 224 80, 206 250 C 170 350, 70 410, 0 450 C -70 410, -170 350, -206 250"
        stroke="#1e2530"
        strokeWidth={16}
        fill="none"
      />
      <path
        transform={`translate(${hx * 0.4} 0)`}
        d="M -214 250 C -232 80, -236 -40, -208 -152 C -172 -242, -88 -270, 0 -270 C 88 -270, 172 -242, 208 -152"
        stroke="#8ea4c2"
        strokeWidth={3}
        fill="none"
        opacity={0.45}
      />
      {/* drawstrings */}
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${hx * 0.4} 0)`}>
          <path d={`M ${sd * 70} 400 Q ${sd * 80 + orbit * 6} 540 ${sd * 76} 660`} stroke="#2a323d" strokeWidth={9} fill="none" />
          <rect x={sd * 76 - 6} y={656} width={12} height={34} rx={4} fill="#7d8997" opacity={0.7} />
        </g>
      ))}
      {/* hoodie front seam + pouch */}
      <path d="M -260 820 Q 0 780 260 820" stroke="#05060a" strokeWidth={6} fill="none" opacity={0.8} />
      {wet > 0 && Array.from({length: 22}).map((_, i) => {
        const a = -2.6 + random(`hb${i}`) * 2.2;
        const r = 300 + random(`hr${i}`) * 90;
        const x = Math.cos(a) * r * 0.85 + hx * 0.4;
        const y = Math.sin(a) * r * 0.95 + 20;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r={4} fill="#0a0c10" />
            <circle cx={-1.4} cy={-1.4} r={1.8} fill="#e8f0fa" opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
};
