import React from "react";
import { tone } from "./tone";
import { C, fgA, PAL } from "../../theme";
import { YOU_COLORS } from "../../scenes";

// Head & neck in profile, facing right; origin at the base of the neck.
const HEAD =
  "M-34,6 C-42,-20 -54,-56 -52,-92 C-50,-130 -20,-152 14,-148 C42,-144 56,-122 55,-96 L57,-82 C58,-78 56,-75 57,-71 L66,-57 C68,-53 64,-50 59,-50 L60,-44 C62,-41 59,-39 60,-36 L58,-30 C57,-23 51,-19 43,-19 C35,-19 26,-14 22,-4 L22,8 Z";
const HAIR = "M-52,-90 C-52,-132 -20,-156 16,-150 C44,-146 58,-124 56,-104 C40,-118 18,-122 -6,-116 C-20,-110 -30,-96 -34,-74 C-42,-70 -50,-78 -52,-90 Z";
const SHOULDERS = "M-150,160 L-150,70 C-120,36 -70,20 -40,2 L24,2 C44,22 80,34 112,66 L112,160 Z";

/**
 * Close-up of the protagonist in profile, glancing down at a phone.
 * `down` 0..1 tilts the head and raises the phone; the screen lights the face with a rim of cold white.
 */
export const ProfileHead: React.FC<{ x: number; y: number; s: number; down: number; glow: number }> = ({ x, y, s, down, glow }) => {
  const tilt = 20 * down;
  const handY = 150 * (1 - down);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id="rimFace" x1="-50" x2="70" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0.35" stopColor={C.fg} stopOpacity={0} />
          <stop offset="1" stopColor={PAL.phone} stopOpacity={0.95 * glow} />
        </linearGradient>
        <radialGradient id="screenGlow">
          <stop offset="0" stopColor={PAL.phoneGlow} stopOpacity={0.6} />
          <stop offset="1" stopColor={PAL.phoneGlow} stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d={SHOULDERS} fill={YOU_COLORS.top} />
      <path d="M-40,2 C-60,30 -70,60 -60,160" stroke="#8A6A2A" strokeWidth={2} fill="none" />
      <g transform={`rotate(${tilt} 0 0)`}>
        <path d={HEAD} fill={YOU_COLORS.skin} />
        <path d={HAIR} fill={YOU_COLORS.hair} />
        <path d={HEAD} fill="none" stroke="url(#rimFace)" strokeWidth={2.4} />
        {/* closed-ish eye looking down */}
        <path d="M40,-82 Q46,-79 50,-82" stroke="#3A2416" strokeWidth={2} fill="none" />
        <path d="M-10,-95 C-6,-82 -12,-70 -20,-64" stroke="#A8704C" strokeWidth={2} fill="none" />
      </g>
      {/* hand + phone */}
      <g transform={`translate(0 ${handY})`}>
        <circle cx={92} cy={-40} r={70 * glow + 1} fill="url(#screenGlow)" />
        <path d="M78,170 L96,-2" stroke={YOU_COLORS.top} strokeWidth={30} strokeLinecap="round" />
        <g transform="rotate(-28 98 -30)">
          <rect x={84} y={-62} width={30} height={56} rx={5} fill="#111216" stroke="#3A3E48" strokeWidth={1.5} />
          <rect x={87} y={-58} width={24} height={46} rx={2} fill={PAL.phone} opacity={0.35 + 0.65 * glow} />
          <rect x={90} y={-52} width={14} height={3} fill={PAL.blue} opacity={glow} />
          <rect x={90} y={-46} width={18} height={2} fill={PAL.phoneGlow} opacity={glow} />
        </g>
        <ellipse cx={100} cy={-14} rx={14} ry={18} fill={YOU_COLORS.skin} />
        <path d="M86,-24 Q80,-36 88,-44" stroke={YOU_COLORS.skin} strokeWidth={9} strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
};
