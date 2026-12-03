import React from 'react';

/**
 * Hooded figure seen from behind, walking. Local units: feet at (0,0), head top at y = -200.
 * Rim light comes in two colours (left / right) from the neon ahead.
 */
export type WalkPose = {phase: number; holdRight?: boolean};

const Shape: React.FC<{pose: WalkPose; fill: string; stroke?: string}> = ({pose, fill, stroke}) => {
  const s = Math.sin(pose.phase);
  const liftL = Math.max(0, s) * 9;
  const liftR = Math.max(0, -s) * 9;
  const armL = -s * 7;
  const armR = pose.holdRight ? 0 : s * 7;
  const sw = stroke ? 3 : 0;
  return (
    <g fill={fill} stroke={stroke} strokeWidth={sw}>
      {/* legs */}
      <path d={`M -24 -98 L -4 -98 L -6 ${-6 - liftL} L -22 ${-6 - liftL} Z`} />
      <path d={`M 4 -98 L 24 -98 L 22 ${-6 - liftR} L 6 ${-6 - liftR} Z`} />
      {/* boots */}
      <ellipse cx={-14} cy={-4 - liftL} rx={12} ry={6 - liftL * 0.25} />
      <ellipse cx={14} cy={-4 - liftR} rx={12} ry={6 - liftR * 0.25} />
      {/* arms */}
      <path d={`M -33 -152 Q -42 -126 ${-38} ${-98 + armL} L ${-26} ${-98 + armL} Q -28 -126 -22 -148 Z`} />
      <path d={`M 33 -152 Q 42 -126 ${38} ${-98 + armR} L ${26} ${-98 + armR} Q 28 -126 22 -148 Z`} />
      <ellipse cx={-32} cy={-94 + armL} rx={6} ry={7} />
      <ellipse cx={32} cy={-94 + armR} rx={6} ry={7} />
      {/* oversized hoodie */}
      <path d="M -20 -166 C -30 -164, -38 -158, -36 -146 L -30 -96 Q 0 -90 30 -96 L 36 -146 C 38 -158, 30 -164, 20 -166 Z" />
      {/* hood */}
      <path d="M -19 -158 C -24 -184, -13 -203, 0 -203 C 13 -203, 24 -184, 19 -158 Q 0 -150 -19 -158 Z" />
    </g>
  );
};

export const HoodedFigureBack: React.FC<{
  pose: WalkPose;
  rimLeft: string;
  rimRight: string;
  rim?: number;
  body?: string;
  children?: React.ReactNode; // e.g. a revolver in the right hand
}> = ({pose, rimLeft, rimRight, rim = 1, body = '#0b0e13', children}) => (
  <g>
    <g transform="translate(-1.5 -0.8)" opacity={0.9 * rim}>
      <Shape pose={pose} fill={rimLeft} />
    </g>
    <g transform="translate(1.5 -0.8)" opacity={0.9 * rim}>
      <Shape pose={pose} fill={rimRight} />
    </g>
    <Shape pose={pose} fill={body} />
    {/* fabric folds + wet sheen on the hood */}
    <path d="M -8 -196 Q 0 -200 8 -196" stroke="#8ea4c0" strokeWidth={1.6} fill="none" opacity={0.5 * rim} />
    <path d="M -12 -150 Q -6 -126 -10 -102" stroke="#1d242e" strokeWidth={1.4} fill="none" />
    <path d="M 12 -150 Q 8 -126 12 -102" stroke="#1d242e" strokeWidth={1.4} fill="none" />
    {children}
  </g>
);

/**
 * Hooded figure in profile (facing +x), standing. Local units as above.
 * `aim` 0..1 raises the right arm to point a gun downward-forward.
 */
export const HoodedFigureProfile: React.FC<{
  fill?: string;
  rim?: string;
  rimOpacity?: number;
  aim?: number;
  tremble?: number;
  lean?: number;
  children?: React.ReactNode; // rendered at the hand, in hand space
}> = ({fill = '#05070a', rim = '#b9cde4', rimOpacity = 0.6, aim = 0, tremble = 0, lean = 0, children}) => {
  // shoulder at (6,-152); arm angle from straight down (0) to forward-down (~55deg)
  const ang = ((10 + aim * 52) * Math.PI) / 180 + tremble * 0.02;
  const len = 66;
  const hx = 6 + Math.sin(ang) * len;
  const hy = -152 + Math.cos(ang) * len;
  const deg = (-ang * 180) / Math.PI + 90;
  return (
    <g transform={`rotate(${lean} 0 0)`}>
      <g fill={fill}>
        {/* back leg / front leg */}
        <path d="M -16 -98 L 2 -98 L -10 -4 L -26 -4 Z" />
        <path d="M 0 -98 L 18 -98 L 22 -4 L 6 -4 Z" />
        <path d="M -30 -8 L -6 -8 Q -4 2 -10 2 L -34 2 Q -36 -4 -30 -8 Z" />
        <path d="M 4 -8 L 30 -8 Q 38 -4 34 2 L 4 2 Z" />
        {/* body: oversized hoodie */}
        <path d="M -22 -160 C -34 -150, -36 -120, -30 -94 L 22 -94 C 28 -120, 26 -150, 18 -162 Z" />
        {/* hood, peak forward */}
        <path d="M -20 -158 C -26 -186, -10 -206, 8 -204 C 22 -202, 28 -186, 24 -170 L 18 -160 Z" />
        {/* arm */}
        <path
          d={`M 0 -156 L 14 -152 L ${hx + 6 * Math.cos(ang)} ${hy - 6 * Math.sin(ang)} L ${hx - 6 * Math.cos(ang)} ${hy + 6 * Math.sin(ang)} Z`}
        />
        <circle cx={hx} cy={hy} r={6.5} />
      </g>
      {/* rim light on back / hood */}
      <path
        d="M -20 -158 C -26 -186, -10 -206, 8 -204 C 22 -202, 28 -186, 24 -170"
        stroke={rim}
        strokeWidth={2}
        fill="none"
        opacity={rimOpacity}
      />
      <path d="M -22 -160 C -34 -150, -36 -120, -30 -94" stroke={rim} strokeWidth={1.6} fill="none" opacity={rimOpacity * 0.7} />
      <path d={`M 4 -158 L ${hx} ${hy - 5}`} stroke={rim} strokeWidth={1.4} fill="none" opacity={rimOpacity * 0.8} />
      <path d="M 22 -184 Q 26 -176 22 -166 L 16 -162" stroke={rim} strokeWidth={1.2} fill="none" opacity={rimOpacity * 0.5} />
      <g transform={`translate(${hx} ${hy}) rotate(${deg})`}>{children}</g>
    </g>
  );
};
