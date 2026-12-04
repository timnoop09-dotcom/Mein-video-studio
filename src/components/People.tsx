import React from "react";
import { useCurrentFrame } from "remotion";
import { C, N, amber, bg, cool, fg } from "../theme";
import { wobble } from "../lib/anim";

/**
 * Full-body 2D silhouette in a long coat. (x, y) = feet, h = height.
 * walk: phase in cycles (0 = standing). view: "side" walks to the right, "back" walks into depth.
 */
export const Figure: React.FC<{
  x: number;
  y: number;
  h: number;
  walk?: number;
  view?: "side" | "back" | "front";
  fill?: string;
  rim?: string;
  rimSide?: 1 | -1;
  head?: number;
  opacity?: number;
  hair?: boolean;
  umbrella?: boolean;
}> = ({ x, y, h, walk = 0, view = "front", fill = N.n0, rim = amber(0.9), rimSide = 1, head = 0, opacity = 1, hair = false, umbrella = false }) => {
  const f = useCurrentFrame();
  const s = h / 100;
  const ph = walk * Math.PI * 2;
  const moving = walk !== 0;
  const leg = moving ? Math.sin(ph) * (view === "side" ? 16 : 5) : 0;
  const bob = moving ? Math.abs(Math.cos(ph)) * 1.2 : wobble(f, x, 0.6) * 0.4;
  const breathe = 1 + Math.sin(f * 0.07 + x) * 0.006;
  const armSw = moving ? Math.sin(ph) * (view === "side" ? 14 : 4) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <ellipse cx={0} cy={0} rx={18} ry={3} fill={bg(0.6)} />
      <g transform={`translate(0 ${-bob})`}>
        {/* legs */}
        <g transform={`rotate(${leg} 0 -48)`}>
          <path d="M -7 -50 L -9 -2 L -2 -1 L 0 -50 Z" fill={fill} />
        </g>
        <g transform={`rotate(${-leg} 0 -48)`}>
          <path d="M 0 -50 L 2 -1 L 9 -2 L 7 -50 Z" fill={fill} />
        </g>
        {/* coat */}
        <g transform={`scale(${breathe})`} style={{ transformOrigin: "0px -60px" }}>
          <path d="M -13 -80 C -15 -70 -16 -55 -17 -40 L 17 -40 C 16 -55 15 -70 13 -80 C 8 -84 -8 -84 -13 -80 Z" fill={fill} />
          {/* arms */}
          <g transform={`rotate(${armSw} -12 -78)`}>
            <path d="M -13 -80 C -17 -70 -18 -58 -17 -46 L -12 -46 C -12 -58 -11 -68 -9 -78 Z" fill={fill} />
          </g>
          <g transform={`rotate(${-armSw} 12 -78)`}>
            <path d="M 13 -80 C 17 -70 18 -58 17 -46 L 12 -46 C 12 -58 11 -68 9 -78 Z" fill={fill} />
          </g>
          {/* rim light on one side */}
          <path d={rimSide > 0 ? "M 13 -80 C 15 -70 16 -55 17 -40" : "M -13 -80 C -15 -70 -16 -55 -17 -40"} fill="none" stroke={rim}
            strokeWidth={1.6} strokeLinecap="round" />
          {/* neck + head */}
          <rect x={-3.2} y={-88} width={6.4} height={8} fill={fill} />
          <g transform={`rotate(${head} 0 -90)`}>
            <ellipse cx={0} cy={-94} rx={7} ry={8.2} fill={fill} />
            {hair && <path d="M -7 -95 C -8 -84 -6 -78 -3 -76 L 3 -76 C 6 -78 8 -84 7 -95 Z" fill={fill} />}
            <path d={rimSide > 0 ? "M 3 -101 A 7 8.2 0 0 1 6.6 -90" : "M -3 -101 A 7 8.2 0 0 0 -6.6 -90"} fill="none" stroke={rim}
              strokeWidth={1.4} strokeLinecap="round" />
          </g>
          {umbrella && (
            <g>
              <line x1={10} y1={-66} x2={8} y2={-120} stroke={fill} strokeWidth={1.6} />
              <path d="M -22 -112 Q 8 -142 38 -112 Q 30 -116 23 -112 Q 15 -116 8 -112 Q 0 -116 -7 -112 Q -15 -116 -22 -112 Z" fill={fill} />
              <path d="M -22 -112 Q 8 -142 38 -112" fill="none" stroke={rim} strokeWidth={1.4} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/** Person sitting behind the table (seen from the front), forearms on the table. */
export const SeatedPerson: React.FC<{ x: number; y: number; s: number; gaze?: number }> = ({ x, y, s, gaze = 0 }) => {
  const f = useCurrentFrame();
  const br = Math.sin(f * 0.06) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* torso */}
      <path d={`M -170 220 C -170 120 -130 60 -60 40 L 60 40 C 130 60 170 120 170 220 Z`} fill={N.n1} transform={`translate(0 ${br * 0.3})`} />
      <path d="M 60 40 C 130 60 170 120 170 220" fill="none" stroke={amber(0.7)} strokeWidth={5} />
      <path d="M -60 40 C -130 60 -170 120 -170 220" fill="none" stroke={cool(0.55)} strokeWidth={4} />
      {/* neck */}
      <rect x={-26} y={0} width={52} height={50} fill={N.n1} />
      {/* head */}
      <g transform={`translate(${gaze * 8} ${br * 0.5}) rotate(${gaze * 4})`}>
        <ellipse cx={0} cy={-50} rx={62} ry={76} fill={N.n1} />
        <path d="M -62 -60 C -60 -130 60 -140 64 -60 C 50 -100 -40 -110 -62 -60 Z" fill={N.n0} />
        <path d="M 30 -118 A 62 76 0 0 1 62 -40" fill="none" stroke={amber(0.8)} strokeWidth={5} strokeLinecap="round" />
        <path d="M -36 -116 A 62 76 0 0 0 -62 -40" fill="none" stroke={cool(0.6)} strokeWidth={4} strokeLinecap="round" />
        {/* faint face hints catching the lamp */}
        <path d="M 22 -40 Q 30 -20 18 -8" fill="none" stroke={amber(0.35)} strokeWidth={3} />
      </g>
    </g>
  );
};

/**
 * Close-up face, stylised 2D (Fern/Vox look). Split lighting: amber key from the left (the watch / past),
 * cool rim from the right (the mirror / future). gaze: -1 (looks left) .. 1 (looks right).
 * tear: 0..1 progress of a tear rolling down the right cheek.
 */
export const Face: React.FC<{
  gaze: number;
  tension?: number;
  tear?: number;
  warm?: number;
  coolAmt?: number;
  blinkAt?: number[];
}> = ({ gaze, tension = 0.6, tear = 0, warm = 0.55, coolAmt = 0.45, blinkAt = [] }) => {
  const f = useCurrentFrame();
  const br = Math.sin(f * 0.055) * 4;
  const blink = Math.max(0, ...blinkAt.map((b) => 1 - Math.min(1, Math.abs(f - b) / 3)));
  const eyeOpen = 1 - blink * 0.92;
  const gx = gaze * 20 + wobble(f, 2, 1.4) * 1.4;
  const gy = wobble(f, 5, 1.2) * 1;
  const headTurn = gaze * 10 + wobble(f, 8, 0.5) * 2;
  const face = "M 540 860 C 705 860 765 990 760 1130 C 756 1262 700 1365 622 1418 C 592 1438 488 1438 458 1418 C 380 1365 324 1262 320 1130 C 315 990 375 860 540 860 Z";
  const tearY = 1158 + tear * 170;
  const tearX = 628 + tear * 18;
  const Eye = ({ cx, side }: { cx: number; side: number }) => (
    <g>
      <clipPath id={`eye${side}`}>
        <path d={`M ${cx - 52} 1122 Q ${cx} ${1122 - 34 * eyeOpen} ${cx + 52} 1122 Q ${cx} ${1122 + 26 * eyeOpen} ${cx - 52} 1122 Z`} />
      </clipPath>
      <path d={`M ${cx - 52} 1122 Q ${cx} ${1122 - 34 * eyeOpen} ${cx + 52} 1122 Q ${cx} ${1122 + 26 * eyeOpen} ${cx - 52} 1122 Z`}
        fill={fg(0.86)} />
      <g clipPath={`url(#eye${side})`}>
        <circle cx={cx + gx} cy={1120 + gy} r={21} fill={N.n2} />
        <circle cx={cx + gx} cy={1120 + gy} r={21} fill="none" stroke={amber(0.5)} strokeWidth={3} />
        <circle cx={cx + gx} cy={1120 + gy} r={10} fill={C.bg} />
        <circle cx={cx + gx - 8} cy={1112 + gy} r={5} fill={gaze < 0 ? C.amber : N.n7} />
        <circle cx={cx + gx + 8} cy={1127 + gy} r={2.5} fill={fg(0.8)} />
        <path d={`M ${cx - 56} 1100 Q ${cx} 1092 ${cx + 56} 1100 L ${cx + 56} 1112 Q ${cx} 1104 ${cx - 56} 1112 Z`} fill={bg(0.35)} />
      </g>
      {/* upper lid + crease */}
      <path d={`M ${cx - 56} 1124 Q ${cx} ${1122 - 38 * eyeOpen} ${cx + 56} 1122`} fill="none" stroke={C.bg} strokeWidth={7} strokeLinecap="round" />
      <path d={`M ${cx - 46} 1100 Q ${cx} ${1078} ${cx + 48} 1098`} fill="none" stroke={bg(0.5)} strokeWidth={3} />
      <path d={`M ${cx - 40} 1142 Q ${cx} 1152 ${cx + 40} 1140`} fill="none" stroke={bg(0.45)} strokeWidth={3} />
    </g>
  );
  return (
    <g transform={`translate(0 ${br}) rotate(${headTurn * 0.3} 540 1500)`}>
      <defs>
        <clipPath id="faceclip">
          <path d={face} />
          <path d="M 470 1380 L 610 1380 L 620 1560 L 460 1560 Z" />
        </clipPath>
        <linearGradient id="warmkey" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={C.amber} stopOpacity={warm} />
          <stop offset="55%" stopColor={C.amber} stopOpacity={warm * 0.35} />
          <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="coolrim" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor={N.n6} stopOpacity={coolAmt} />
          <stop offset="40%" stopColor={N.n5} stopOpacity={coolAmt * 0.3} />
          <stop offset="100%" stopColor={N.n5} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* coat + shoulders */}
      <path d="M 120 1920 C 130 1700 220 1560 400 1520 L 680 1520 C 860 1560 950 1700 960 1920 Z" fill={N.n1} />
      <path d="M 680 1520 C 860 1560 950 1700 960 1920" fill="none" stroke={cool(0.7 * coolAmt + 0.15)} strokeWidth={6} />
      <path d="M 400 1520 C 220 1560 130 1700 120 1920" fill="none" stroke={amber(0.8 * warm + 0.1)} strokeWidth={6} />
      <path d="M 430 1520 L 540 1680 L 650 1520" fill="none" stroke={bg(0.8)} strokeWidth={10} />
      {/* ears */}
      <ellipse cx={318} cy={1150} rx={26} ry={52} fill={N.n3} />
      <ellipse cx={762} cy={1150} rx={26} ry={52} fill={N.n3} />
      {/* skin */}
      <g clipPath="url(#faceclip)">
        <rect x={300} y={840} width={480} height={740} fill={N.n3} />
        <rect x={300} y={840} width={480} height={740} fill="url(#warmkey)" />
        <rect x={300} y={840} width={480} height={740} fill="url(#coolrim)" />
        {/* neck shadow under jaw */}
        <path d="M 440 1395 Q 540 1460 640 1395 L 640 1460 L 440 1460 Z" fill={bg(0.55)} />
        {/* nose shadow (light from left) */}
        <path d="M 548 1120 L 566 1250 Q 552 1262 534 1256" fill={bg(0.25)} />
        {/* cheek bones */}
        <ellipse cx={440} cy={1215} rx={60} ry={30} fill={amber(0.05)} />
        {/* neck in shadow */}
        <rect x={440} y={1400} width={200} height={180} fill={bg(0.45)} />
      </g>
      <path d="M 540 860 C 375 860 315 990 320 1130 C 324 1262 380 1365 458 1418" fill="none" stroke={amber(0.3 + warm * 0.5)} strokeWidth={5} />
      <path d="M 540 860 C 705 860 765 990 760 1130 C 756 1262 700 1365 622 1418" fill="none" stroke={cool(0.25 + coolAmt * 0.5)} strokeWidth={4} />
      {/* hair */}
      <path d="M 312 1130 C 290 900 410 790 548 792 C 700 794 800 900 768 1130 C 752 1020 712 960 640 936 C 590 968 470 962 400 996 C 360 1030 330 1080 312 1130 Z"
        fill={N.n0} />
      <path d="M 548 792 C 700 794 800 900 768 1130" fill="none" stroke={cool(0.5 * coolAmt + 0.1)} strokeWidth={5} />
      <path d="M 312 1130 C 300 1000 330 900 420 830" fill="none" stroke={amber(0.6 * warm)} strokeWidth={4} />
      {/* brows (tension pulls them in) */}
      <path d={`M 400 ${1072 - tension * 4} Q 450 ${1050 - tension * 2} 505 ${1066 + tension * 10}`} fill="none" stroke={C.bg} strokeWidth={13} strokeLinecap="round" />
      <path d={`M 575 ${1066 + tension * 10} Q 630 ${1050 - tension * 2} 680 ${1072 - tension * 4}`} fill="none" stroke={C.bg} strokeWidth={13} strokeLinecap="round" />
      <Eye cx={455} side={0} />
      <Eye cx={625} side={1} />
      {/* nose */}
      <path d="M 548 1128 Q 556 1200 566 1246 Q 552 1262 530 1256" fill="none" stroke={bg(0.75)} strokeWidth={5} strokeLinecap="round" />
      <path d="M 512 1250 Q 520 1262 534 1258" fill="none" stroke={bg(0.6)} strokeWidth={4} strokeLinecap="round" />
      {/* mouth: pressed lips */}
      <path d={`M 488 1322 Q 540 ${1316 + tension * 4} 594 1322`} fill="none" stroke={C.bg} strokeWidth={7} strokeLinecap="round" />
      <path d="M 500 1340 Q 540 1350 582 1340" fill="none" stroke={amber(0.25)} strokeWidth={3} strokeLinecap="round" />
      {/* tear */}
      {tear > 0 && (
        <g opacity={Math.min(1, tear * 6)}>
          <path d={`M ${tearX - 1} ${1150} Q ${tearX - 4} ${(1150 + tearY) / 2} ${tearX} ${tearY - 8}`} fill="none" stroke={fg(0.35)} strokeWidth={4} />
          <path d={`M ${tearX} ${tearY - 14} C ${tearX + 8} ${tearY - 2} ${tearX + 7} ${tearY + 8} ${tearX} ${tearY + 9} C ${tearX - 7} ${tearY + 8} ${tearX - 8} ${tearY - 2} ${tearX} ${tearY - 14} Z`}
            fill={fg(0.75)} />
          <circle cx={tearX - 2} cy={tearY + 1} r={2.6} fill={C.amber} />
        </g>
      )}
    </g>
  );
};

/**
 * A hand seen from above, palm down, fingers pointing up the screen (away from us), coming from a
 * sleeve at the bottom. The thumb sits on the inner side. mirror = true for the right hand.
 * tremble adds nervous micro-motion; curl bends the fingers slightly down (shortens them).
 */
export const Hand: React.FC<{ x: number; y: number; s: number; mirror?: boolean; tremble?: number; light?: string; seed?: number; curl?: number }> = ({
  x, y, s, mirror = false, tremble = 1, light = amber(0.6), seed = 0, curl = 0,
}) => {
  const f = useCurrentFrame();
  const tx = wobble(f, seed + 1, 3.2) * 3 * tremble;
  const ty = wobble(f, seed + 4, 2.7) * 3 * tremble;
  const rot = wobble(f, seed + 9, 2.2) * 1.2 * tremble;
  // pinky .. index (thumb side is +x)
  const fingers = [
    { x: -48, base: 8, len: 92, w: 30, a: -7 },
    { x: -16, base: -2, len: 122, w: 34, a: -2.5 },
    { x: 18, base: -6, len: 132, w: 35, a: 1.5 },
    { x: 52, base: 0, len: 116, w: 34, a: 6 },
  ];
  const skin = N.n4;
  return (
    <g transform={`translate(${x + tx} ${y + ty}) rotate(${rot}) scale(${mirror ? -s : s} ${s})`}>
      {/* sleeve */}
      <path d="M -105 420 L -92 165 Q 0 140 96 165 L 108 420 Z" fill={N.n1} />
      <path d="M -92 165 Q 0 140 96 165" fill="none" stroke={light} strokeWidth={5} />
      {/* thumb: from the inner wrist, angled up and inward */}
      <g transform={`rotate(${-4 + curl * 6} 70 110)`}>
        <path d="M 58 140 C 84 120 104 84 118 46 C 124 28 112 14 98 22 C 84 32 72 66 50 92 Z" fill={skin} />
        <path d="M 98 22 C 112 14 124 28 118 46 C 110 70 98 92 84 112" fill="none" stroke={light} strokeWidth={4} strokeLinecap="round" />
        <ellipse cx={108} cy={34} rx={9} ry={11} fill={fg(0.12)} transform="rotate(25 108 34)" />
      </g>
      {/* back of the hand */}
      <path d="M -74 160 C -84 110 -80 50 -66 12 C -40 -8 40 -12 70 4 C 82 40 84 110 72 162 Z" fill={skin} />
      {fingers.map((fi, i) => {
        const L = fi.len * (1 - curl * 0.2);
        const wig = Math.sin(f * 0.23 + i * 1.7 + seed) * 0.9 * tremble;
        return (
          <g key={i} transform={`rotate(${fi.a + wig} ${fi.x} ${fi.base + 10})`}>
            <rect x={fi.x - fi.w / 2} y={fi.base - L} width={fi.w} height={L + 22} rx={fi.w / 2} fill={skin} />
            {/* separation from the neighbour, rim light on the tip, nail and knuckle creases */}
            <path d={`M ${fi.x - fi.w / 2} ${fi.base + 6} L ${fi.x - fi.w / 2} ${fi.base - L + fi.w / 2}`} stroke={bg(0.45)} strokeWidth={2.5} />
            <path d={`M ${fi.x - fi.w / 2 + 3} ${fi.base - L + fi.w / 2} A ${fi.w / 2 - 3} ${fi.w / 2 - 3} 0 0 1 ${fi.x + fi.w / 2 - 3} ${fi.base - L + fi.w / 2}`}
              fill="none" stroke={light} strokeWidth={3.5} />
            <rect x={fi.x - fi.w * 0.27} y={fi.base - L + 7} width={fi.w * 0.54} height={fi.w * 0.62} rx={fi.w * 0.22} fill={fg(0.13)} />
            <path d={`M ${fi.x - fi.w * 0.28} ${fi.base - L * 0.36} Q ${fi.x} ${fi.base - L * 0.4} ${fi.x + fi.w * 0.28} ${fi.base - L * 0.36}`} fill="none" stroke={bg(0.4)} strokeWidth={2.5} />
            <path d={`M ${fi.x - fi.w * 0.25} ${fi.base - L * 0.68} Q ${fi.x} ${fi.base - L * 0.71} ${fi.x + fi.w * 0.25} ${fi.base - L * 0.68}`} fill="none" stroke={bg(0.3)} strokeWidth={2} />
          </g>
        );
      })}
      {/* knuckles + tendons */}
      {fingers.map((fi, i) => (
        <ellipse key={i} cx={fi.x} cy={fi.base + 14} rx={fi.w * 0.38} ry={9} fill={fg(0.1)} />
      ))}
      <path d="M -44 140 L -48 30 M -14 145 L -16 22 M 18 145 L 18 18 M 46 140 L 50 26" stroke={bg(0.18)} strokeWidth={4} fill="none" />
      <path d="M -74 160 C -84 110 -80 50 -66 12" fill="none" stroke={cool(0.4)} strokeWidth={4} />
    </g>
  );
};
