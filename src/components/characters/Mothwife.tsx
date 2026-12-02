import React from "react";
import { useCurrentFrame } from "remotion";
import { C, amber, bg, cyan, fg, red, violet } from "../../theme";
import { wobble } from "../../lib/anim";

/**
 * The Mothwife (M-03): tall veiled woman with four great moth wings covered in eye-spots,
 * feathered antennae, a pale fur collar. Origin at feet; height ≈ 800, wingspan up to ≈ 1100.
 * spread 0 = wings folded against the body, 1 = fully open.
 * mode "shadow" draws her as a dark shape (for curtains/walls) with only the eye-spots glowing.
 */
export const Mothwife: React.FC<{
  x: number;
  y: number;
  scale?: number;
  spread?: number;
  eyes?: number;
  look?: number; // -1..1 head tilt
  mode?: "full" | "shadow";
  opacity?: number;
}> = ({ x, y, scale = 1, spread = 1, eyes = 1, look = 0, mode = "full", opacity = 1 }) => {
  const f = useCurrentFrame();
  const sh = mode === "shadow";
  const flap = Math.sin(f * 0.18) * 0.05;
  const sx = Math.max(0.12, spread + flap * spread);
  const breath = wobble(f, 21, 0.8) * 4;
  const wingFill = sh ? bg(0.92) : "url(#wingGrad)";
  const vein = sh ? bg(0.95) : bg(0.55);
  const EyeSpot: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
    <g>
      {eyes > 0 && <circle cx={cx} cy={cy} r={r * 2.4} fill="url(#haloCyan)" opacity={eyes * (sh ? 0.9 : 0.6)} />}
      <circle cx={cx} cy={cy} r={r} fill={sh ? cyan(0.25 + 0.6 * eyes) : amber(0.95)} />
      <circle cx={cx} cy={cy} r={r * 0.7} fill={sh ? bg(0.9) : cyan(0.9)} />
      <circle cx={cx} cy={cy} r={r * 0.4} fill={C.bg} />
      <circle cx={cx + r * 0.08} cy={cy} r={r * 0.14} fill={red(0.4 + 0.6 * eyes)} />
      <circle cx={cx - r * 0.15} cy={cy - r * 0.15} r={r * 0.09} fill={fg(0.9)} opacity={sh ? eyes : 1} />
    </g>
  );
  const Wing: React.FC = () => (
    <g>
      {/* upper wing */}
      <path d="M 20 -600 C 120 -760 360 -900 540 -880 C 600 -760 560 -560 440 -470 C 320 -430 160 -480 20 -560 Z" fill={wingFill} stroke={C.bg} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 30 -580 C 200 -700 380 -800 520 -850 M 40 -570 C 220 -620 400 -640 520 -620 M 40 -565 C 200 -540 340 -520 440 -480" stroke={vein} strokeWidth={4} fill="none" />
      {/* scalloped dark margin */}
      <path d="M 540 -880 C 600 -760 560 -560 440 -470" stroke={C.bg} strokeWidth={26} fill="none" strokeDasharray="22 14" />
      <EyeSpot cx={330} cy={-700} r={62} />
      {/* lower wing */}
      <path d="M 30 -540 C 150 -500 330 -450 400 -330 C 430 -240 360 -170 270 -200 C 160 -250 60 -380 30 -500 Z" fill={wingFill} stroke={C.bg} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 40 -520 C 140 -440 260 -330 330 -230" stroke={vein} strokeWidth={4} fill="none" />
      <EyeSpot cx={300} cy={-320} r={34} />
      {/* tail of the lower wing */}
      <path d="M 300 -200 C 330 -120 300 -60 260 -40" stroke={sh ? bg(0.92) : violet(0.9)} strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {/* wings behind the body */}
      <g transform={`translate(0 ${breath}) scale(${sx} 1)`}>
        <Wing />
      </g>
      <g transform={`translate(0 ${breath}) scale(${-sx} 1)`}>
        <Wing />
      </g>
      <g filter={sh ? undefined : "url(#rim)"}>
        {/* gown with ragged hem */}
        <path
          d="M -46 -620 C -70 -500 -90 -300 -120 -40 L -96 0 L -70 -30 L -44 6 L -18 -26 L 8 8 L 34 -24 L 62 4 L 90 -28 L 118 -4 C 96 -260 76 -480 50 -620 Z"
          fill={sh ? bg(0.95) : C.bg}
        />
        {/* long arms */}
        <path d={`M -44 -600 C -90 -480 -110 -360 -104 ${-250 + breath}`} stroke={sh ? bg(0.95) : C.bg} strokeWidth={16} fill="none" strokeLinecap="round" />
        <path d={`M 44 -600 C 90 -480 110 -360 104 ${-250 + breath}`} stroke={sh ? bg(0.95) : C.bg} strokeWidth={16} fill="none" strokeLinecap="round" />
        {[-1, 1].map((s) => (
          <path key={s} d={`M ${104 * s} ${-250 + breath} l ${-6 * s} 60 M ${104 * s} ${-250 + breath} l ${6 * s} 64 M ${104 * s} ${-250 + breath} l ${18 * s} 54`} stroke={sh ? bg(0.95) : C.bg} strokeWidth={6} strokeLinecap="round" />
        ))}
      </g>
      {/* fur collar */}
      <path d="M -80 -630 Q -60 -600 -40 -625 Q -20 -598 0 -626 Q 20 -598 40 -625 Q 60 -600 80 -630 Q 70 -670 0 -672 Q -70 -670 -80 -630 Z" fill={sh ? bg(0.95) : "#F3E6CC"} opacity={sh ? 1 : 0.9} />
      {/* head */}
      <g transform={`translate(0 ${-700 + breath}) rotate(${look * 14})`}>
        <ellipse cx={0} cy={0} rx={36} ry={48} fill={sh ? bg(0.95) : fg(0.88)} />
        {!sh && (
          <g>
            <ellipse cx={-14} cy={-2} rx={11} ry={15} fill={C.bg} />
            <ellipse cx={14} cy={-2} rx={11} ry={15} fill={C.bg} />
            <circle cx={-13} cy={0} r={3.2} fill={C.red} />
            <circle cx={15} cy={0} r={3.2} fill={C.red} />
            <path d="M -8 28 Q 0 31 8 28" stroke={bg(0.8)} strokeWidth={3} fill="none" />
            {/* veil */}
            <path d="M -46 -30 C -40 -70 40 -70 46 -30 L 52 40 C 20 30 -20 30 -52 40 Z" fill={violet(0.28)} />
          </g>
        )}
        {/* feathered antennae */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M ${8 * s} -44 C ${30 * s} -110 ${70 * s} -150 ${110 * s} -160`} stroke={sh ? bg(0.95) : amber(0.95)} strokeWidth={5} fill="none" strokeLinecap="round" />
            {Array.from({ length: 7 }).map((_, i) => {
              const t = (i + 1) / 8;
              const px = (8 + (110 - 8) * t) * s;
              const py = -44 - 116 * Math.sin(t * 1.4);
              return <path key={i} d={`M ${px} ${py} l ${-10 * s} -16 M ${px} ${py} l ${12 * s} 6`} stroke={sh ? bg(0.95) : amber(0.8)} strokeWidth={3} strokeLinecap="round" />;
            })}
          </g>
        ))}
      </g>
    </g>
  );
};
