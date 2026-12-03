import React from 'react';

/**
 * Matte black 9mm, side view, muzzle pointing +x.
 * Origin roughly at the top of the grip. Length ≈ 420 units.
 */
export const Pistol: React.FC<{
  id: string;
  slideBack?: number; // 0..48
  magOut?: number; // distance the magazine sits out of the well (0 = seated)
  glint?: number; // -1..1 position of the light band along the slide, NaN = none
  rim?: number; // rim light strength 0..1
  rimColor?: string;
}> = ({id, slideBack = 0, magOut = 0, glint = NaN, rim = 0.7, rimColor = '#c9d3dd'}) => {
  const ax = -0.179;
  const ay = 0.984;
  const slidePath =
    'M -172 -10 L -166 -60 Q -164 -66 -156 -66 L 214 -66 Q 232 -66 234 -50 L 236 -18 Q 236 -8 226 -8 L -150 -8 Z';
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b424b" />
          <stop offset="0.18" stopColor="#1b1f25" />
          <stop offset="1" stopColor="#0b0d10" />
        </linearGradient>
        <linearGradient id={`${id}-grip`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1c2026" />
          <stop offset="1" stopColor="#08090b" />
        </linearGradient>
        <pattern id={`${id}-stipple`} width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.3" fill="#2c323a" />
          <circle cx="6.5" cy="6.5" r="1.1" fill="#050607" />
        </pattern>
        <linearGradient id={`${id}-glint`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#f4f8ff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-slideclip`}>
          <path d={slidePath} transform={`translate(${-slideBack} 0)`} />
        </clipPath>
      </defs>

      {/* magazine (behind the grip, visible below the well) */}
      <g transform={`translate(${ax * magOut} ${ay * magOut})`}>
        <path d="M -150 40 L -34 40 L -70 246 L -186 246 Z" fill="#14171b" />
        <ellipse cx="-95" cy="36" rx="34" ry="9" fill="#a8925c" opacity={magOut > 30 ? 0.9 : 0} />
        <path d="M -196 244 L -60 244 L -62 262 Q -64 268 -72 268 L -192 268 Q -200 268 -199 260 Z" fill="#1d2127" />
        <path d="M -196 245 L -60 245" stroke={rimColor} strokeWidth={2} opacity={rim * 0.6} />
      </g>

      {/* barrel peeking out when the slide is back */}
      <rect x={186} y={-54} width={50} height={32} rx={5} fill="#262b31" />
      <circle cx={234} cy={-38} r={7} fill="#050607" />

      {/* frame / dust cover with rail */}
      <path d="M -150 -10 L 228 -10 L 228 22 L -4 22 L -150 22 Z" fill={`url(#${id}-metal)`} />
      {[30, 70, 110, 150, 190].map((x) => (
        <rect key={x} x={x} y={2} width={14} height={8} rx={2} fill="#07080a" />
      ))}
      {/* trigger guard */}
      <path
        fillRule="evenodd"
        d="M 4 20 L 132 20 L 128 70 Q 124 92 98 92 L 58 92 Q 18 90 14 52 Z M 24 30 L 116 30 L 113 66 Q 110 80 94 80 L 60 80 Q 30 78 27 50 Z"
        fill="#111317"
      />
      <path d="M 66 30 Q 76 54 62 74" stroke="#2a3038" strokeWidth={10} fill="none" strokeLinecap="round" />

      {/* grip */}
      <path
        d="M -166 22 L -4 22 L -8 40 L -48 248 L -200 248 L -176 54 Q -190 30 -196 14 Q -178 18 -166 22 Z"
        fill={`url(#${id}-grip)`}
      />
      <path d="M -150 50 L -26 50 L -58 232 L -178 232 Z" fill={`url(#${id}-stipple)`} opacity={0.9} />
      <path d="M -196 14 Q -186 36 -176 54 L -200 248" stroke={rimColor} strokeWidth={2} fill="none" opacity={rim * 0.35} />

      {/* slide */}
      <g transform={`translate(${-slideBack} 0)`}>
        <path d={slidePath} fill={`url(#${id}-metal)`} />
        {Array.from({length: 9}).map((_, i) => (
          <line key={i} x1={-150 + i * 7} y1={-58} x2={-154 + i * 7} y2={-16} stroke="#06070a" strokeWidth={3} />
        ))}
        {/* ejection port */}
        <rect x={10} y={-58} width={80} height={22} rx={3} fill="#07080a" />
        <rect x={12} y={-56} width={76} height={4} fill="#3c434c" opacity={0.6} />
        {/* sights */}
        <rect x={-150} y={-76} width={22} height={12} rx={2} fill="#0d0f12" />
        <rect x={204} y={-74} width={10} height={10} rx={2} fill="#0d0f12" />
        <circle cx={209} cy={-71} r={2} fill="#dfe8f2" opacity={0.6} />
        {/* rim light along the top edge */}
        <path d="M -164 -64 L 214 -66 Q 230 -66 233 -52" stroke={rimColor} strokeWidth={2.5} fill="none" opacity={rim} />
        <path d="M -150 -9 L 226 -9" stroke={rimColor} strokeWidth={1.2} opacity={rim * 0.35} />
      </g>
      {!Number.isNaN(glint) ? (
        <g clipPath={`url(#${id}-slideclip)`}>
          <rect
            x={-260 + (glint + 1) * 260}
            y={-90}
            width={70}
            height={100}
            fill={`url(#${id}-glint)`}
            transform={`skewX(-28)`}
          />
        </g>
      ) : null}
    </g>
  );
};

/** Dark steel revolver, side view, muzzle +x. Origin at the cylinder. */
export const Revolver: React.FC<{id: string; wet?: number; light?: string}> = ({
  id,
  wet = 1,
  light = '#b9c7d6',
}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#59636f" />
        <stop offset="0.25" stopColor="#2a3039" />
        <stop offset="1" stopColor="#0e1115" />
      </linearGradient>
    </defs>
    {/* grip */}
    <path d="M -58 4 Q -70 60 -112 138 Q -122 156 -142 150 Q -160 144 -150 120 Q -120 60 -112 6 Z" fill="#0b0b0c" />
    <path d="M -112 30 Q -125 80 -140 120" stroke="#2c2420" strokeWidth={3} fill="none" />
    {/* frame */}
    <path d="M -116 -30 L 60 -30 L 60 18 L 20 18 Q 12 52 -18 54 L -40 54 Q -58 40 -58 14 L -112 10 Z" fill={`url(#${id}-steel)`} />
    {/* trigger guard */}
    <path d="M -46 18 Q -40 64 -4 60 Q 22 58 20 18" stroke="#1a1e24" strokeWidth={8} fill="none" />
    <path d="M -22 20 Q -16 38 -26 50" stroke="#3a424c" strokeWidth={6} fill="none" strokeLinecap="round" />
    {/* hammer */}
    <path d="M -110 -28 L -128 -50 Q -134 -58 -124 -58 L -100 -32 Z" fill="#1b1f25" />
    {/* cylinder */}
    <rect x={-50} y={-48} width={96} height={64} rx={10} fill={`url(#${id}-steel)`} />
    {[-30, -8, 14].map((x) => (
      <rect key={x} x={x} y={-42} width={12} height={52} rx={6} fill="#0b0d10" opacity={0.75} />
    ))}
    {/* barrel with top rib */}
    <rect x={56} y={-40} width={230} height={30} rx={4} fill={`url(#${id}-steel)`} />
    <rect x={56} y={-48} width={230} height={9} rx={3} fill="#2f363f" />
    <rect x={268} y={-62} width={12} height={16} rx={2} fill="#1d2228" />
    <path d="M 56 -10 L 200 -10 L 200 4 Q 120 8 56 6 Z" fill="#161a1f" />
    {/* specular edges – wet steel */}
    <path d="M 58 -47 L 284 -47" stroke={light} strokeWidth={2.5} opacity={0.75 * wet} />
    <path d="M -48 -46 L 44 -46" stroke={light} strokeWidth={2} opacity={0.6 * wet} />
    <path d="M -114 -29 L 58 -29" stroke={light} strokeWidth={1.5} opacity={0.4 * wet} />
    {/* beads of water */}
    {[
      [100, -38],
      [150, -36],
      [212, -33],
      [0, -30],
      [250, -20],
    ].map(([x, y], i) => (
      <g key={i} opacity={wet}>
        <ellipse cx={x} cy={y} rx={4.5} ry={3.5} fill="#0e1115" stroke={light} strokeWidth={1} strokeOpacity={0.5} />
        <circle cx={x - 1.5} cy={y - 1.5} r={1.3} fill="#f2f6fb" />
      </g>
    ))}
  </g>
);
