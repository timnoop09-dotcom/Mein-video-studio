import React from 'react';

/**
 * Young man walking toward camera, hood up, hands in the hoodie pocket,
 * handgun tucked in the waistband. Local units: feet (0,0), hood top y = -206.
 */
export const WalkerFront: React.FC<{
  phase: number;
  rimLeft: string;
  rimRight: string;
  rimL?: number;
  rimR?: number;
  top?: string; // overhead light colour
  topK?: number;
  glint?: number;
  eyeGlint?: number;
}> = ({phase, rimLeft, rimRight, rimL = 0.5, rimR = 0.5, top = '#ffb35a', topK = 0, glint = 0, eyeGlint = 0}) => {
  const s = Math.sin(phase);
  const liftL = Math.max(0, s) * 7;
  const liftR = Math.max(0, -s) * 7;
  const sway = s * 1.2;
  const hemLift = Math.max(0, s) * 9; // the step pulls the hem up on his right side (screen left)
  const body = '#0b0c11';
  return (
    <g>
      {/* legs */}
      <path d={`M -25 -96 L -2 -96 L -3 -52 L -5 ${-9 - liftL} L -21 ${-9 - liftL} L -23 -52 Z`} fill="#0d1016" />
      <path d={`M 2 -96 L 25 -96 L 23 -52 L 21 ${-9 - liftR} L 5 ${-9 - liftR} L 3 -52 Z`} fill="#0d1016" />
      <path d="M -13 -96 L -13 -20 M 13 -96 L 13 -20" stroke="#11141b" strokeWidth={4} opacity={0.6} />
      <path d={`M -24 -94 L -20 ${-10 - liftL}`} stroke={rimLeft} strokeWidth={1} opacity={rimL} />
      <path d={`M 24 -94 L 20 ${-10 - liftR}`} stroke={rimRight} strokeWidth={1} opacity={rimR} />
      <path d={`M -14 -70 Q -12 -60 -14 -50 M 14 -70 Q 12 -60 14 -50`} stroke="#05060a" strokeWidth={1.2} fill="none" />
      {/* sneakers */}
      {[
        [-13, liftL],
        [13, liftR],
      ].map(([x, l], i) => (
        <g key={i}>
          <ellipse cx={x} cy={-6 - l} rx={12} ry={6.5 - l * 0.3} fill="#15171c" />
          <path d={`M ${x - 11} ${-3 - l} Q ${x} ${0 - l} ${x + 11} ${-3 - l}`} stroke="#9aa3ae" strokeWidth={1.6} fill="none" opacity={0.7} />
        </g>
      ))}
      {/* waistband + tucked handgun (his right, screen left) */}
      <rect x={-25} y={-99} width={50} height={5} fill="#07080b" />
      <g transform="translate(-14 -97) rotate(-14)">
        <path d="M -6 -5 L 6 -6 L 7 7 L -5 8 Z" fill="#16181d" stroke="#2b3038" strokeWidth={0.6} />
        <path d="M -5 -4 L 5 -5" stroke="#c9d3df" strokeWidth={0.9} opacity={0.4 + glint * 0.6} />
        <path d="M -4 -2 L 4 -2.6 M -4 0 L 4.4 -0.6 M -3.8 2 L 4.6 1.4" stroke="#07080a" strokeWidth={0.6} />
      </g>
      {/* hoodie body */}
      <path
        d={`M -22 -170 C -34 -168, -40 -158, -40 -144 L -35 ${-94} Q -18 ${-92 - hemLift} -6 ${-93 - hemLift * 0.6} Q 10 -90 35 -94 L 40 -144 C 40 -158, 34 -168, 22 -170 Z`}
        fill={body}
        transform={`translate(${sway} 0)`}
      />
      <path d={`M -35 -94 Q -18 ${-92 - hemLift} -6 ${-93 - hemLift * 0.6} Q 10 -90 35 -94`} stroke="#1c1f27" strokeWidth={3} fill="none" transform={`translate(${sway} 0)`} />
      {/* arms bent, hands buried in the pocket */}
      <g transform={`translate(${sway} 0)`} fill="none" strokeLinecap="round">
        <path d="M -33 -160 Q -42 -138 -34 -124 Q -26 -116 -14 -116" stroke="#0c0d12" strokeWidth={13} />
        <path d="M 33 -160 Q 42 -138 34 -124 Q 26 -116 14 -116" stroke="#0c0d12" strokeWidth={13} />
        <path d="M -39 -158 Q -47 -138 -39 -122" stroke={rimLeft} strokeWidth={1.4} opacity={rimL} />
        <path d="M 39 -158 Q 47 -138 39 -122" stroke={rimRight} strokeWidth={1.4} opacity={rimR} />
        {/* kangaroo pocket */}
        <path d="M -22 -128 Q 0 -132 22 -128 L 25 -106 Q 0 -102 -25 -106 Z" fill="#0b0c11" stroke="#14161d" strokeWidth={0.8} />
        {/* chain */}
        <path d="M -12 -162 Q 0 -146 12 -162" stroke="#aab4c0" strokeWidth={1.6} strokeDasharray="1.6 1.2" opacity={0.55 + glint * 0.3} />
        {/* drawstrings */}
        <path d="M -6 -164 L -7 -142 M 6 -164 L 7 -142" stroke="#20242c" strokeWidth={1.5} />
      </g>
      {/* hood + shadowed face */}
      <g transform={`translate(${sway * 1.2} 0)`}>
        <path d="M -21 -160 C -26 -190, -13 -207, 0 -207 C 13 -207, 26 -190, 21 -160 Q 0 -153 -21 -160 Z" fill={body} />
        <ellipse cx={0} cy={-175} rx={11.5} ry={15.5} fill="#020203" />
        <path d="M -9 -176 Q -10 -162 0 -159 Q 10 -162 9 -176 Q 0 -180 -9 -176 Z" fill="#2a1a1b" />
        <path d="M -8 -170 Q -7 -162 0 -160" stroke={rimLeft} strokeWidth={0.9} fill="none" opacity={rimL * 0.8} />
        <path d="M 8 -170 Q 7 -162 0 -160" stroke={rimRight} strokeWidth={0.9} fill="none" opacity={rimR * 0.8} />
        <ellipse cx={0.5} cy={-170.5} rx={1.6} ry={1.1} fill="#7a5048" opacity={0.6 + topK * 0.4} />
        <path d="M -3 -164.5 Q 0 -165.5 3 -164.5" stroke="#0a0606" strokeWidth={0.9} fill="none" />
        <path d="M -11 -186 Q 0 -191 11 -186 L 11 -176 Q 0 -179 -11 -176 Z" fill="#020203" opacity={0.85} />
        <circle cx={-4.5} cy={-178} r={0.9} fill="#fff" opacity={eyeGlint} />
        <circle cx={4.5} cy={-178} r={0.9} fill="#fff" opacity={eyeGlint} />
        <path d="M -21 -160 C -26 -190, -13 -207, 0 -207" stroke={rimLeft} strokeWidth={1.4} fill="none" opacity={rimL} />
        <path d="M 21 -160 C 26 -190, 13 -207, 0 -207" stroke={rimRight} strokeWidth={1.4} fill="none" opacity={rimR} />
        <path d="M -14 -200 Q 0 -210 14 -200" stroke={top} strokeWidth={2.4} fill="none" opacity={topK} />
      </g>
      {/* overhead light on the shoulders */}
      <g transform={`translate(${sway} 0)`} opacity={topK}>
        <path d="M -38 -150 C -36 -162, -30 -167, -20 -169" stroke={top} strokeWidth={2.2} fill="none" />
        <path d="M 38 -150 C 36 -162, 30 -167, 20 -169" stroke={top} strokeWidth={2.2} fill="none" />
      </g>
      {/* glint on the tucked gun */}
      {glint > 0.05 ? (
        <g transform="translate(-16 -102)" opacity={glint}>
          <path d="M -9 0 L 0 -0.6 L 9 0 L 0 0.6 Z" fill="#fff" />
          <path d="M 0 -6 L 0.6 0 L 0 6 L -0.6 0 Z" fill="#fff" />
          <circle r={3.5} fill="#ffe2b8" opacity={0.35} />
        </g>
      ) : null}
    </g>
  );
};
