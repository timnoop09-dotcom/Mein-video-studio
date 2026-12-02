import React from 'react';
import {C} from '../theme';

/**
 * Stylised 2D blocky avatar (vector, glossy plastic shading, rim light).
 * Local units: feet centre at (0,0), body ~290 units tall at s=1.
 */
export type Outfit = 'outcast' | 'rich' | 'king';
export type Expr = 'neutral' | 'sad' | 'laugh' | 'shock' | 'angry' | 'smirk';

export type AvatarProps = {
  x: number;
  y: number;
  s?: number;
  outfit: Outfit;
  facing?: 'front' | 'back';
  /** horizontal squash for turnarounds, 1 = normal, -1 = mirrored */
  turn?: number;
  headTilt?: number;
  headDrop?: number;
  lean?: number;
  /** arm angles in degrees, positive = away from the body */
  armL?: number;
  armR?: number;
  legL?: number;
  legR?: number;
  expr?: Expr;
  eyeGlow?: number;
  rim?: string;
  rimSide?: 1 | -1;
  bob?: number;
  coatWind?: number;
  dim?: number;
  fistR?: boolean;
  fistL?: boolean;
  shadow?: boolean;
  /** shifts facial features down (looking at the ground) */
  faceY?: number;
};

const SKIN = C.light2;
const SKIN_DARK = '#B9B0A1';

const Block: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  r?: number;
  rim?: string;
  rimSide?: 1 | -1;
  gloss?: boolean;
}> = ({x, y, w, h, fill, r = 5, rim, rimSide = 1, gloss = true}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
    {gloss && <rect x={x} y={y} width={w} height={h} rx={r} fill="url(#gloss)" />}
    {rim && (
      <rect
        x={rimSide > 0 ? x + w - 4 : x}
        y={y + 3}
        width={4}
        height={h - 6}
        rx={2}
        fill={rim}
        opacity={0.95}
        filter="url(#glowSoft)"
      />
    )}
  </g>
);

const Limb: React.FC<{
  px: number;
  py: number;
  angle: number;
  fill: string;
  top?: string;
  rim?: string;
  rimSide?: 1 | -1;
  fist?: boolean;
  cuff?: string;
}> = ({px, py, angle, fill, top, rim, rimSide, fist, cuff}) => (
  <g transform={`translate(${px} ${py}) rotate(${angle})`}>
    <Block x={-25} y={-8} w={50} h={104} fill={fill} rim={rim} rimSide={rimSide} />
    {top && <Block x={-25} y={-8} w={50} h={34} fill={top} rim={rim} rimSide={rimSide} />}
    {cuff && <rect x={-25} y={74} width={50} height={4} fill={cuff} filter="url(#glowSoft)" />}
    {fist && (
      <g>
        <rect x={-27} y={78} width={54} height={24} rx={6} fill={SKIN_DARK} />
        <path d="M -14 80 V 100 M 0 80 V 100 M 14 80 V 100" stroke="#00000055" strokeWidth={2.5} />
      </g>
    )}
  </g>
);

const Face: React.FC<{expr: Expr}> = ({expr}) => {
  const eye = C.dark;
  switch (expr) {
    case 'laugh':
      return (
        <g>
          <path d="M -21 -246 Q -15 -254 -9 -246 M 9 -246 Q 15 -254 21 -246" stroke={eye} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <path d="M -15 -234 Q 0 -212 15 -234 Z" fill={eye} />
        </g>
      );
    case 'shock':
      return (
        <g>
          <ellipse cx={-14} cy={-248} rx={5.5} ry={7.5} fill={eye} />
          <ellipse cx={14} cy={-248} rx={5.5} ry={7.5} fill={eye} />
          <ellipse cx={0} cy={-226} rx={6} ry={7} fill={eye} />
        </g>
      );
    case 'sad':
      return (
        <g>
          <path d="M -22 -254 L -9 -260 M 22 -254 L 9 -260" stroke={eye} strokeWidth={3} strokeLinecap="round" />
          <rect x={-18} y={-251} width={6} height={9} rx={3} fill={eye} />
          <rect x={12} y={-251} width={6} height={9} rx={3} fill={eye} />
          <path d="M -9 -226 Q 0 -232 9 -226" stroke={eye} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'angry':
      return (
        <g>
          <path d="M -23 -260 L -8 -253 M 23 -260 L 8 -253" stroke={eye} strokeWidth={3.5} strokeLinecap="round" />
          <rect x={-18} y={-251} width={7} height={9} rx={3} fill={eye} />
          <rect x={11} y={-251} width={7} height={9} rx={3} fill={eye} />
          <path d="M -10 -228 H 10" stroke={eye} strokeWidth={3.5} strokeLinecap="round" />
        </g>
      );
    case 'smirk':
      return <path d="M -10 -224 Q 4 -221 13 -230" stroke={eye} strokeWidth={3.5} fill="none" strokeLinecap="round" />;
    default:
      return (
        <g>
          <rect x={-18} y={-253} width={7} height={11} rx={3.5} fill={eye} />
          <rect x={11} y={-253} width={7} height={11} rx={3.5} fill={eye} />
          <path d="M -10 -229 Q 0 -222 10 -229" stroke={eye} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      );
  }
};

const BaconHair: React.FC<{back: boolean}> = ({back}) =>
  back ? (
    <g>
      <path d="M -37 -224 L -37 -268 Q -36 -286 -18 -287 L 18 -287 Q 37 -286 37 -268 L 37 -224 Q 26 -232 18 -224 Q 8 -234 0 -224 Q -10 -234 -18 -224 Q -28 -232 -37 -224 Z" fill={C.dark3} />
      <path d="M -26 -280 Q -20 -250 -24 -232 M -6 -284 Q -2 -256 -6 -232 M 14 -284 Q 20 -256 16 -232" stroke={C.dark5} strokeWidth={3} fill="none" opacity={0.7} />
    </g>
  ) : (
    <g>
      <path d="M -37 -246 L -38 -268 Q -36 -287 -18 -288 L 18 -288 Q 38 -287 38 -268 L 38 -248 Q 31 -259 24 -252 Q 16 -264 6 -254 Q -4 -266 -14 -254 Q -24 -263 -30 -252 Q -34 -257 -37 -246 Z" fill={C.dark3} />
      <path d="M -24 -282 Q -18 -270 -20 -258 M -4 -285 Q 2 -272 -2 -260 M 16 -283 Q 22 -270 20 -258" stroke={C.dark5} strokeWidth={3} fill="none" opacity={0.75} />
      <path d="M -30 -280 Q -10 -290 20 -284" stroke={C.light} strokeWidth={2} fill="none" opacity={0.25} />
    </g>
  );

const Hood: React.FC<{back: boolean; expr: Expr}> = ({back, expr}) => (
  <g>
    <path d="M -48 -202 L -46 -262 Q -44 -300 -22 -316 L -14 -334 L -4 -314 L 4 -314 L 14 -334 L 22 -316 Q 44 -300 46 -262 L 48 -202 Z" fill={C.dark2} />
    <path d="M -48 -202 L -46 -262 Q -44 -300 -22 -316 L -14 -334 L -4 -314 L 4 -314 L 14 -334 L 22 -316 Q 44 -300 46 -262 L 48 -202 Z" fill="url(#gloss)" />
    <path d="M -22 -316 L -14 -334 L -4 -314 L 4 -314 L 14 -334 L 22 -316" stroke={C.light} strokeWidth={2.5} fill="none" filter="url(#glowSoft)" />
    <path d="M 0 -314 V -276" stroke={C.light} strokeWidth={2} opacity={0.6} filter="url(#glowSoft)" />
    {!back && (
      <g>
        <rect x={-27} y={-272} width={54} height={56} rx={14} fill="#020308" />
        <rect x={-27} y={-272} width={54} height={56} rx={14} fill="none" stroke={C.light} strokeWidth={2.5} filter="url(#glowSoft)" opacity={0.9} />
        {expr === 'laugh' ? (
          <path d="M -17 -246 Q -11 -253 -5 -246 M 5 -246 Q 11 -253 17 -246" stroke={C.light} strokeWidth={3.5} fill="none" strokeLinecap="round" filter="url(#glowSoft)" />
        ) : expr === 'shock' ? (
          <g filter="url(#glowSoft)">
            <circle cx={-11} cy={-247} r={5} fill={C.light} />
            <circle cx={11} cy={-247} r={5} fill={C.light} />
          </g>
        ) : (
          <g filter="url(#glowSoft)">
            <rect x={-17} y={-250} width={12} height={4} rx={2} fill={C.light} />
            <rect x={5} y={-250} width={12} height={4} rx={2} fill={C.light} />
          </g>
        )}
        {expr === 'laugh' && <path d="M -10 -232 Q 0 -222 10 -232" stroke={C.light} strokeWidth={3} fill="none" opacity={0.8} />}
      </g>
    )}
  </g>
);

const feather = (deg: number, len: number, w: number) => {
  const a = (deg * Math.PI) / 180;
  const tx = len * Math.cos(a);
  const ty = -len * Math.sin(a);
  const px = Math.sin(a);
  const py = Math.cos(a);
  const mx = tx * 0.5;
  const my = ty * 0.5;
  return `M 0 0 Q ${mx + px * w} ${my + py * w} ${tx} ${ty} Q ${mx - px * w * 0.35} ${my - py * w * 0.35} 0 0 Z`;
};

const FEATHERS: [number, number, number][] = [
  [22, 92, 26],
  [38, 118, 28],
  [54, 132, 26],
  [70, 122, 22],
];

const Wing: React.FC<{side: 1 | -1}> = ({side}) => (
  <g transform={`translate(${side * 34} -262) scale(${side} 1)`}>
    {FEATHERS.map(([deg, len, w], i) => {
      const d = feather(deg, len, w);
      return (
        <g key={i}>
          <path d={d} fill={i % 2 ? C.dark4 : C.dark3} />
          <path d={d} fill="url(#gloss)" />
          <path d={d} fill="none" stroke={C.light2} strokeWidth={1.8} opacity={0.5} />
        </g>
      );
    })}
    <path d={feather(22, 92, 26)} fill="none" stroke={C.accent} strokeWidth={2.5} opacity={0.9} filter="url(#glowSoft)" />
    <ellipse cx={4} cy={-4} rx={12} ry={16} fill={C.dark4} stroke={C.light2} strokeWidth={1.5} opacity={0.95} />
  </g>
);

const Helm: React.FC<{back: boolean; eyeGlow: number; expr: Expr}> = ({back, eyeGlow, expr}) => (
  <g>
    <Wing side={-1} />
    <Wing side={1} />
    <path d={back ? 'M -39 -212 L -39 -268 Q -37 -292 0 -296 Q 37 -292 39 -268 L 39 -212 Z' : 'M -39 -236 L -39 -268 Q -37 -292 0 -296 Q 37 -292 39 -268 L 39 -236 Z'} fill={C.dark2} />
    <path d={back ? 'M -39 -212 L -39 -268 Q -37 -292 0 -296 Q 37 -292 39 -268 L 39 -212 Z' : 'M -39 -236 L -39 -268 Q -37 -292 0 -296 Q 37 -292 39 -268 L 39 -236 Z'} fill="url(#gloss)" />
    <path d="M -30 -284 Q 0 -294 26 -286" stroke={C.light} strokeWidth={2.5} fill="none" opacity={0.45} />
    <path d="M 0 -296 V -268" stroke={C.dark4} strokeWidth={4} />
    {!back && (
      <g>
        <rect x={-30} y={-258} width={60} height={12} rx={4} fill="#010205" />
        <rect x={-4} y={-262} width={8} height={30} rx={2} fill={C.dark3} />
        <g filter="url(#glowRed)" opacity={0.6 + 0.4 * eyeGlow}>
          <rect x={-25} y={-255} width={16} height={6} rx={3} fill={C.accent} />
          <rect x={9} y={-255} width={16} height={6} rx={3} fill={C.accent} />
        </g>
        {eyeGlow > 0.01 && (
          <g opacity={eyeGlow}>
            <circle cx={-17} cy={-252} r={26} fill="url(#redGlow)" />
            <circle cx={17} cy={-252} r={26} fill="url(#redGlow)" />
            <rect x={-22} y={-254} width={10} height={3} rx={1.5} fill={C.light} />
            <rect x={12} y={-254} width={10} height={3} rx={1.5} fill={C.light} />
          </g>
        )}
        {expr === 'smirk' ? (
          <path d="M -10 -224 Q 4 -221 13 -230" stroke={C.dark} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        ) : (
          <path d="M -10 -226 H 10" stroke={C.dark} strokeWidth={3.5} strokeLinecap="round" />
        )}
      </g>
    )}
  </g>
);

export const BlockyAvatar: React.FC<AvatarProps> = ({
  x,
  y,
  s = 1,
  outfit,
  facing = 'front',
  turn = 1,
  headTilt = 0,
  headDrop = 0,
  lean = 0,
  armL = 4,
  armR = 4,
  legL = 0,
  legR = 0,
  expr = 'neutral',
  eyeGlow = 0,
  rim,
  rimSide = 1,
  bob = 0,
  coatWind = 0,
  dim = 0,
  fistR = false,
  fistL = false,
  shadow = true,
  faceY = 0,
}) => {
  const back = facing === 'back';
  const king = outfit === 'king';
  const rich = outfit === 'rich';
  const shirt = king ? '#0A0E18' : rich ? C.dark2 : C.dark5;
  const pants = king ? '#06080F' : rich ? C.dark1 : '#0B0F1B';
  const armFill = king ? '#0A0E18' : rich ? C.dark2 : SKIN;
  const armTop = outfit === 'outcast' ? C.dark5 : undefined;
  const cuff = king ? C.accent : undefined;
  const tx = Math.abs(turn) < 0.12 ? 0.12 * Math.sign(turn || 1) : turn;

  return (
    <g transform={`translate(${x} ${y})`} style={dim > 0 ? {filter: `brightness(${1 - dim})`} : undefined}>
      {shadow && <ellipse cx={0} cy={2} rx={110 * s} ry={18 * s} fill="url(#shadowBlob)" />}
      <g transform={`scale(${s * tx} ${s}) rotate(${lean}) translate(0 ${bob})`}>
        {/* legs */}
        <Limb px={-26} py={-100} angle={legL} fill={pants} rim={rim} rimSide={rimSide} />
        <Limb px={26} py={-100} angle={-legR} fill={pants} rim={rim} rimSide={rimSide} />
        {king && (
          <g>
            <rect x={-52} y={-16} width={50} height={16} rx={4} fill="#020306" transform={`rotate(${legL} -26 -100)`} />
            <rect x={2} y={-16} width={50} height={16} rx={4} fill="#020306" transform={`rotate(${-legR} 26 -100)`} />
          </g>
        )}
        {/* torso */}
        <Block x={-53} y={-210} w={106} h={108} fill={shirt} rim={rim} rimSide={rimSide} />
        {rich && !back && (
          <g>
            <path d="M -18 -210 L 0 -160 L 18 -210 Z" fill={C.light} opacity={0.9} />
            <path d="M -5 -196 L 0 -150 L 5 -196 Z" fill={C.dark} />
            <path d="M -53 -210 L -18 -210 L 0 -160 L -20 -120 L -40 -150 Z" fill={C.dark3} opacity={0.85} />
            <path d="M 53 -210 L 18 -210 L 0 -160 L 20 -120 L 40 -150 Z" fill={C.dark3} opacity={0.85} />
          </g>
        )}
        {outfit === 'outcast' && !back && (
          <path d="M -16 -210 Q 0 -196 16 -210" stroke={C.dark3} strokeWidth={4} fill="none" />
        )}
        {king && (
          <g>
            {/* coat skirt flaring in the wind */}
            <path
              d={`M -56 -118 L 56 -118 L ${70 + coatWind * 22} ${-16 + Math.abs(coatWind) * 6} L ${4 + coatWind * 8} -20 L ${-4 + coatWind * 8} -20 L ${-70 + coatWind * 22} ${-16 - coatWind * 4} Z`}
              fill="#0A0E18"
            />
            <path
              d={`M -56 -118 L 56 -118 L ${70 + coatWind * 22} ${-16 + Math.abs(coatWind) * 6} L ${4 + coatWind * 8} -20 L ${-4 + coatWind * 8} -20 L ${-70 + coatWind * 22} ${-16 - coatWind * 4} Z`}
              fill="url(#gloss)"
            />
            <path d={`M 0 -118 L ${coatWind * 8} -20`} stroke={C.accent} strokeWidth={2.5} opacity={0.75} filter="url(#glowSoft)" />
            <rect x={-54} y={-124} width={108} height={12} fill="#020306" />
            {!back && <rect x={-8} y={-126} width={16} height={16} rx={2} fill={C.accent} filter="url(#glowSoft)" />}
            {!back && <path d="M 0 -210 V -126" stroke={C.accent} strokeWidth={2.5} opacity={0.8} filter="url(#glowSoft)" />}
            {/* high collar */}
            <path d="M -52 -208 L -44 -236 L -20 -214 Z M 52 -208 L 44 -236 L 20 -214 Z" fill="#0E1322" />
            <path d="M -44 -236 L -20 -214 M 44 -236 L 20 -214" stroke={C.accent} strokeWidth={2} opacity={0.7} />
          </g>
        )}
        {/* arms */}
        <Limb px={-79} py={-200} angle={armL} fill={armFill} top={armTop} rim={rim} rimSide={rimSide} fist={fistL} cuff={cuff} />
        <Limb px={79} py={-200} angle={-armR} fill={armFill} top={armTop} rim={rim} rimSide={rimSide} fist={fistR} cuff={cuff} />
        {/* head */}
        <g transform={`translate(0 ${headDrop}) rotate(${headTilt} 0 -210)`}>
          <Block x={-34} y={-276} w={68} h={64} r={14} fill={SKIN} rim={rim} rimSide={rimSide} />
          {!back && !rich && !king && (
            <g transform={`translate(0 ${faceY})`}>
              <Face expr={expr} />
            </g>
          )}
          {outfit === 'outcast' && <BaconHair back={back} />}
          {rich && <Hood back={back} expr={expr} />}
          {king && <Helm back={back} eyeGlow={eyeGlow} expr={expr} />}
        </g>
      </g>
    </g>
  );
};
