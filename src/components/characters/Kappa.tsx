import React from "react";
import { useCurrentFrame } from "remotion";

/** Kappa episode palette */
export const KP = {
  skin: "#5E8A3A",
  skinD: "#3F6326",
  skinL: "#86B05A",
  belly: "#C9B37A",
  bellyD: "#A08A54",
  shell: "#5A4026",
  shellD: "#3A2816",
  shellL: "#7E5E3A",
  beak: "#D9A43A",
  beakD: "#A8741E",
  dish: "#D8D4C4",
  water: "#7FC3E0",
  hair: "#1C2418",
  eye: "#F2E36A",
  // people
  pskin: "#E6C2A0",
  pskinD: "#C99C78",
  white: "#ECEAE4",
  indigo: "#2C3A5E",
  indigoD: "#1E2844",
  shirt: "#C8352A",
  shirtD: "#962620",
  shorts: "#C9B48A",
  hairK: "#141210",
};

const water = (a: number) => `rgba(127,195,224,${a})`;

/* ------------------------------------------------------------------ the creature */

/**
 * Kappa, front view. Origin = between the feet, ≈ 520 tall at scale 1.
 * dish 0..1 water level in the head dish, smile 0..1, eyes 0..1 glow, reach 0..1 lifts the right hand.
 */
export const Kappa: React.FC<{
  x: number;
  y: number;
  scale?: number;
  dish?: number;
  smile?: number;
  eyes?: number;
  reach?: number;
  wet?: number;
  rim?: string;
  tilt?: number;
}> = ({ x, y, scale = 1, dish = 1, smile = 0, eyes = 0.6, reach = 0, wet = 1, rim = "rimR", tilt = 0 }) => {
  const f = useCurrentFrame();
  const br = Math.sin(f * 0.09) * 3;
  const hx = 150 + 40 * reach;
  const hy = -170 - 260 * reach;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={6} rx={150} ry={20} fill="#000" opacity={0.4} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`} transform={`rotate(${tilt} 0 -200)`}>
        {/* shell rim behind the body */}
        <ellipse cx={0} cy={-250 + br} rx={150} ry={160} fill={KP.shellD} />
        <path d={`M -150 ${-250 + br} C -160 -160 -120 -110 -80 -100 M 150 ${-250 + br} C 160 -160 120 -110 80 -100`} stroke={KP.shell} strokeWidth={16} fill="none" />
        {/* legs: short, webbed feet */}
        <path d="M -80 -130 C -90 -80 -84 -40 -90 -12 L -40 -12 C -40 -50 -36 -90 -30 -130 Z" fill={KP.skin} />
        <path d="M 80 -130 C 90 -80 84 -40 90 -12 L 40 -12 C 40 -50 36 -90 30 -130 Z" fill={KP.skinD} />
        <path d="M -110 0 L -96 -18 L -66 -20 L -36 -18 L -24 0 Q -40 -6 -52 4 Q -66 -6 -80 4 Q -96 -6 -110 0 Z" fill={KP.skin} />
        <path d="M 110 0 L 96 -18 L 66 -20 L 36 -18 L 24 0 Q 40 -6 52 4 Q 66 -6 80 4 Q 96 -6 110 0 Z" fill={KP.skinD} />
        {/* body + belly plate */}
        <path d={`M -110 ${-330 + br} C -130 -260 -120 -170 -90 -120 L 90 -120 C 120 -170 130 -260 110 ${-330 + br} Q 0 ${-360 + br} -110 ${-330 + br} Z`} fill={KP.skin} />
        <path d={`M -70 ${-310 + br} C -84 -250 -76 -170 -56 -132 L 56 -132 C 76 -170 84 -250 70 ${-310 + br} Q 0 ${-326 + br} -70 ${-310 + br} Z`} fill={KP.belly} />
        {[-270, -230, -190, -155].map((yy, i) => (
          <path key={i} d={`M ${-64 + i * 2} ${yy + br * 0.5} Q 0 ${yy + 10 + br * 0.5} ${64 - i * 2} ${yy + br * 0.5}`} stroke={KP.bellyD} strokeWidth={4} fill="none" />
        ))}
        <path d={`M 60 ${-330 + br} C 120 -260 116 -170 90 -120 L 110 -130 C 128 -180 130 -260 110 ${-330 + br} Z`} fill={KP.skinD} opacity={0.8} />
        {/* left arm hanging, webbed 3-finger hand */}
        <path d={`M -104 ${-310 + br} C -150 -260 -160 -210 -150 -170`} stroke={KP.skin} strokeWidth={36} fill="none" strokeLinecap="round" />
        <g transform="translate(-150 -160)">
          <path d="M -26 0 L -34 46 L -16 30 L -6 54 L 6 30 L 22 46 L 22 0 Z" fill={KP.skinL} />
          <path d="M -34 46 l -4 10 M -6 54 l 0 10 M 22 46 l 4 10" stroke="#E6E0C8" strokeWidth={4} strokeLinecap="round" />
        </g>
        {/* right arm (reach) */}
        <path d={`M 104 ${-310 + br} C ${150 + 20 * reach} ${-270 - 60 * reach} ${hx + 6} ${hy + 70} ${hx} ${hy + 10}`} stroke={KP.skinD} strokeWidth={36} fill="none" strokeLinecap="round" />
        <g transform={`translate(${hx} ${hy}) rotate(${-150 * reach})`}>
          <path d="M -22 0 L -30 46 L -14 30 L -4 54 L 8 30 L 24 46 L 24 0 Z" fill={KP.skin} />
          <path d="M -30 46 l -4 10 M -4 54 l 0 10 M 24 46 l 4 10" stroke="#E6E0C8" strokeWidth={4} strokeLinecap="round" />
        </g>
        {/* head */}
        <g transform={`translate(0 ${-410 + br}) rotate(${Math.sin(f * 0.035) * 2})`}>
          <ellipse cx={0} cy={0} rx={112} ry={100} fill={KP.skin} />
          <path d="M 50 -86 C 110 -60 120 20 80 70 C 100 20 96 -40 50 -86 Z" fill={KP.skinD} opacity={0.7} />
          {/* spots */}
          {[[-70, -10], [-56, 40], [70, 30], [40, 60]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={6 + (i % 2) * 3} fill={KP.skinD} opacity={0.7} />
          ))}
          {/* hair fringe + dish */}
          {Array.from({ length: 16 }).map((_, i) => {
            const a = Math.PI * (1.05 + (i / 15) * 0.9);
            return <path key={i} d={`M ${Math.cos(a) * 90} ${-60 + Math.sin(a) * 30} l ${Math.cos(a) * 26} ${16 + Math.abs(Math.cos(a)) * 10}`} stroke={KP.hair} strokeWidth={12} strokeLinecap="round" />;
          })}
          <ellipse cx={0} cy={-84} rx={76} ry={24} fill={KP.dish} />
          <ellipse cx={0} cy={-86} rx={64} ry={17} fill="#8E8A7C" />
          {dish > 0.02 && (
            <g>
              <ellipse cx={0} cy={-86} rx={62 * Math.sqrt(dish)} ry={15 * Math.sqrt(dish)} fill={KP.water} />
              <ellipse cx={-16} cy={-90} rx={18 * dish} ry={4 * dish} fill="#E6F6FF" opacity={0.8} />
            </g>
          )}
          {/* eyes */}
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${s * 44} -18)`}>
              <circle r={30} fill={KP.skinD} />
              <circle r={24} fill={KP.eye} />
              <circle r={36} fill={`rgba(242,227,106,${0.18 * eyes})`} filter="url(#blur12)" />
              <ellipse rx={5} ry={18} fill="#14120A" />
              <circle cx={-8} cy={-8} r={4} fill="#FFFBE0" />
            </g>
          ))}
          <path d="M -76 -46 Q -46 -56 -20 -44 M 20 -44 Q 46 -56 76 -46" stroke={KP.skinD} strokeWidth={8} fill="none" strokeLinecap="round" />
          {/* beak + smile */}
          <path d={`M -40 20 Q 0 0 40 20 Q 34 ${48 + smile * 10} 0 ${56 + smile * 6} Q -34 ${48 + smile * 10} -40 20 Z`} fill={KP.beak} />
          <path d={`M -40 20 Q 0 0 40 20`} stroke={KP.beakD} strokeWidth={4} fill="none" />
          <path
            d={`M ${-40 - 22 * smile} ${30 - 18 * smile} Q 0 ${44 + 20 * smile} ${40 + 22 * smile} ${30 - 18 * smile}`}
            stroke="#2A1608"
            strokeWidth={6}
            fill={smile > 0.3 ? "#2A1608" : "none"}
            strokeLinecap="round"
          />
          {smile > 0.3 &&
            Array.from({ length: 9 }).map((_, i) => {
              const tx = -44 + i * 11;
              const ty = 30 - 18 * smile + Math.abs(i - 4) * -1 + 10 * (1 - Math.abs(i - 4) / 4) * smile;
              return <path key={i} d={`M ${tx} ${ty} l 5 ${12 * smile} l 5 ${-12 * smile} Z`} fill="#EDE6CC" opacity={smile} />;
            })}
          <circle cx={-10} cy={18} r={3} fill={KP.beakD} />
          <circle cx={10} cy={18} r={3} fill={KP.beakD} />
        </g>
        {/* slime drips */}
        {wet > 0 &&
          [-90, -30, 40, 96].map((dx, i) => {
            const ph = (f * 0.022 + i * 0.31) % 1;
            const top = -300 + (i % 2) * 70;
            return (
              <g key={i} opacity={0.7 * wet}>
                <path d={`M ${dx - 4} ${top} L ${dx - 3} ${top + 20 + 50 * ph} Q ${dx} ${top + 30 + 50 * ph} ${dx + 3} ${top + 20 + 50 * ph} L ${dx + 4} ${top} Z`} fill={water(0.7)} />
              </g>
            );
          })}
      </g>
    </g>
  );
};

/**
 * Kappa side view, facing left. Origin = feet. bow 0..1 bends the upper body forward (≈75°).
 * dish 0..1; spill 0..1 draws the water stream pouring off the dish (world-down).
 */
export const KappaSide: React.FC<{ x: number; y: number; scale?: number; bow?: number; dish?: number; spill?: number; eyes?: number; rim?: string }> = ({
  x,
  y,
  scale = 1,
  bow = 0,
  dish = 1,
  spill = 0,
  eyes = 0.6,
  rim = "rimR",
}) => {
  const f = useCurrentFrame();
  const ang = -75 * bow;
  const hip = { x: 0, y: -130 };
  // dish world pos (local before rotation: (-10, -495))
  const rad = (ang * Math.PI) / 180;
  const lx = -10 - hip.x;
  const ly = -495 - hip.y;
  const dx = hip.x + lx * Math.cos(rad) - ly * Math.sin(rad);
  const dy = hip.y + lx * Math.sin(rad) + ly * Math.cos(rad);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={6} rx={130} ry={18} fill="#000" opacity={0.4} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        {/* legs */}
        <path d="M -30 -140 C -40 -80 -36 -40 -40 -12 L 10 -12 C 10 -50 14 -90 20 -140 Z" fill={KP.skin} />
        <path d="M -80 0 L -70 -18 L -10 -18 L 10 0 Q -14 -6 -30 4 Q -50 -6 -80 0 Z" fill={KP.skin} />
        <g transform={`rotate(${ang} ${hip.x} ${hip.y})`}>
          {/* shell on the back (right) */}
          <path d="M 30 -350 C 130 -350 150 -220 110 -140 C 80 -120 40 -126 30 -140 Z" fill={KP.shell} />
          <path d="M 50 -330 C 120 -320 130 -230 100 -160" stroke={KP.shellL} strokeWidth={6} fill="none" />
          <path d="M 70 -300 L 110 -280 M 66 -240 L 120 -230 M 64 -180 L 108 -180" stroke={KP.shellD} strokeWidth={5} />
          {/* torso */}
          <path d="M -80 -340 C -100 -260 -90 -180 -60 -130 L 40 -130 C 40 -200 40 -280 40 -350 Q -20 -370 -80 -340 Z" fill={KP.skin} />
          <path d="M -80 -330 C -96 -260 -88 -180 -62 -136 L -40 -136 C -60 -190 -66 -260 -54 -330 Z" fill={KP.belly} />
          {/* arm (hands at sides when bowing) */}
          <path d="M -20 -320 C -40 -260 -36 -210 -30 -170" stroke={KP.skinD} strokeWidth={30} fill="none" strokeLinecap="round" />
          <path d="M -40 -168 L -46 -130 L -30 -142 L -22 -120 L -14 -142 L 0 -132 L -6 -168 Z" fill={KP.skinD} />
          {/* head */}
          <g transform="translate(-10 -430)">
            <ellipse cx={0} cy={0} rx={96} ry={88} fill={KP.skin} />
            {Array.from({ length: 10 }).map((_, i) => (
              <path key={i} d={`M ${-70 + i * 15} -52 l ${(i - 4.5) * 3} 22`} stroke={KP.hair} strokeWidth={11} strokeLinecap="round" />
            ))}
            <ellipse cx={0} cy={-66} rx={70} ry={16} fill={KP.dish} />
            <ellipse cx={0} cy={-68} rx={58} ry={11} fill="#8E8A7C" />
            {dish > 0.02 && <ellipse cx={0} cy={-68} rx={56 * Math.sqrt(dish)} ry={10 * Math.sqrt(dish)} fill={KP.water} />}
            <circle cx={-46} cy={-14} r={24} fill={KP.skinD} />
            <circle cx={-48} cy={-14} r={18} fill={KP.eye} />
            <circle cx={-48} cy={-14} r={30} fill={`rgba(242,227,106,${0.18 * eyes})`} filter="url(#blur12)" />
            <ellipse cx={-52} cy={-14} rx={4} ry={13} fill="#14120A" />
            <path d="M -70 16 L -140 30 L -76 50 Q -60 46 -50 36 Z" fill={KP.beak} />
            <path d="M -70 34 L -134 32" stroke={KP.beakD} strokeWidth={4} />
          </g>
        </g>
      </g>
      {/* water stream from the dish (falls straight down) */}
      {spill > 0.01 && (
        <g>
          <path
            d={`M ${dx - 50} ${dy - 10} C ${dx - 80} ${dy + 40} ${dx - 70} ${dy + 160} ${dx - 76} 0 L ${dx - 50} 0 C ${dx - 48} ${dy + 160} ${dx - 40} ${dy + 40} ${dx - 30} ${dy}`}
            fill={water(0.75 * spill)}
          />
          {Array.from({ length: 8 }).map((_, i) => {
            const ph = (f * 0.09 + i / 8) % 1;
            return <circle key={i} cx={dx - 62 + Math.sin(i * 2.3) * 40 * ph} cy={-10 - 50 * Math.sin(ph * Math.PI)} r={6 * (1 - ph)} fill={water(0.8 * spill)} />;
          })}
          <ellipse cx={dx - 62} cy={0} rx={70 + 30 * spill} ry={10} fill={water(0.45 * spill)} />
        </g>
      )}
    </g>
  );
};

/* ------------------------------------------------------------------ people */

/** grandfather's head (front). Origin = chin. mood: smile | serious | whisper */
export const OjiiHead: React.FC<{ mood?: "smile" | "serious" | "whisper"; look?: number }> = ({ mood = "serious", look = 0 }) => {
  const f = useCurrentFrame();
  const blink = f % 101 > 96;
  return (
    <g>
      <ellipse cx={-62} cy={-84} rx={10} ry={18} fill={KP.pskinD} />
      <ellipse cx={62} cy={-84} rx={10} ry={18} fill={KP.pskinD} />
      <path d="M -60 -96 C -64 -150 -30 -170 0 -170 C 30 -170 64 -150 60 -96 C 58 -40 36 0 0 4 C -36 0 -58 -40 -60 -96 Z" fill={KP.pskin} />
      <path d="M 26 -160 C 58 -130 64 -80 48 -30 C 38 -8 20 2 4 4 C 32 -20 46 -70 26 -160 Z" fill={KP.pskinD} opacity={0.6} />
      {/* white side hair, bald crown with shine */}
      <path d="M -62 -120 C -76 -100 -72 -70 -62 -60 L -56 -110 Z M 62 -120 C 76 -100 72 -70 62 -60 L 56 -110 Z" fill={KP.white} />
      <ellipse cx={-18} cy={-150} rx={20} ry={8} fill="#FFFFFF" opacity={0.35} />
      {/* brows */}
      <path d={mood === "smile" ? "M -44 -112 Q -28 -122 -12 -114 M 12 -114 Q 28 -122 44 -112" : "M -46 -114 Q -28 -114 -10 -106 M 10 -106 Q 28 -114 46 -114"} stroke={KP.white} strokeWidth={9} fill="none" strokeLinecap="round" />
      {/* round glasses + eyes */}
      {blink ? (
        <path d="M -38 -90 Q -28 -86 -18 -90 M 18 -90 Q 28 -86 38 -90" stroke="#1A120C" strokeWidth={4} fill="none" />
      ) : (
        <g>
          <ellipse cx={-28} cy={-90} rx={8} ry={mood === "smile" ? 3 : 6} fill="#1A120C" transform={`translate(${look * 4} 0)`} />
          <ellipse cx={28} cy={-90} rx={8} ry={mood === "smile" ? 3 : 6} fill="#1A120C" transform={`translate(${look * 4} 0)`} />
        </g>
      )}
      <g stroke="#3A2A1A" strokeWidth={4} fill="rgba(220,230,240,0.12)">
        <circle cx={-28} cy={-90} r={20} />
        <circle cx={28} cy={-90} r={20} />
        <path d="M -8 -92 L 8 -92 M -48 -94 L -62 -98 M 48 -94 L 62 -98" fill="none" />
      </g>
      <path d="M -2 -80 C -6 -66 -10 -58 -6 -54 C 0 -52 6 -52 10 -56" stroke={KP.pskinD} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M -50 -66 L -58 -60 M 50 -66 L 58 -60" stroke={KP.pskinD} strokeWidth={3} />
      {/* moustache + short beard */}
      <path d="M -34 -42 Q -18 -54 0 -44 Q 18 -54 34 -42 Q 20 -36 0 -38 Q -20 -36 -34 -42 Z" fill={KP.white} />
      <path d="M -26 -14 Q 0 12 26 -14 Q 14 6 0 8 Q -14 6 -26 -14 Z" fill={KP.white} />
      {mood === "smile" && <path d="M -16 -30 Q 0 -20 16 -30" stroke="#4A2A1A" strokeWidth={4} fill="none" strokeLinecap="round" />}
      {mood === "serious" && <path d="M -14 -28 L 14 -28" stroke="#4A2A1A" strokeWidth={4} strokeLinecap="round" />}
      {mood === "whisper" && <ellipse cx={0} cy={-28} rx={8} ry={5} fill="#3A1A10" />}
    </g>
  );
};

/** boy's head (front). Origin = chin. mood: smile | curious | neutral | tense | scared */
export const BoyHead: React.FC<{ mood?: "smile" | "curious" | "neutral" | "tense" | "scared"; look?: number; lookY?: number }> = ({ mood = "neutral", look = 0, lookY = 0 }) => {
  const f = useCurrentFrame();
  const wide = mood === "scared" || mood === "tense";
  const blink = !wide && f % 89 > 85;
  const er = wide ? 15 : 12;
  return (
    <g>
      <ellipse cx={-70} cy={-88} rx={10} ry={16} fill={KP.pskinD} />
      <ellipse cx={70} cy={-88} rx={10} ry={16} fill={KP.pskinD} />
      <path d="M -68 -92 C -72 -150 -36 -170 0 -170 C 36 -170 72 -150 68 -92 C 66 -36 40 0 0 2 C -40 0 -66 -36 -68 -92 Z" fill={KP.pskin} />
      <path d="M 30 -160 C 66 -140 72 -80 54 -34 C 42 -10 24 0 6 2 C 38 -26 52 -80 30 -160 Z" fill={KP.pskinD} opacity={0.5} />
      {/* black bowl-cut hair */}
      <path d="M -76 -96 C -84 -170 -40 -192 0 -192 C 40 -192 84 -170 76 -96 L 64 -100 L 58 -124 L 40 -118 L 30 -130 L 14 -120 L 0 -132 L -16 -120 L -30 -130 L -42 -118 L -58 -124 L -64 -100 Z" fill={KP.hairK} />
      <path d="M -40 -176 Q 0 -186 30 -176" stroke="#3A3430" strokeWidth={6} fill="none" />
      <path
        d={wide ? "M -48 -126 Q -32 -136 -16 -128 M 16 -128 Q 32 -136 48 -126" : mood === "curious" ? "M -46 -124 Q -32 -136 -18 -126 M 18 -122 Q 32 -126 46 -120" : "M -46 -120 Q -32 -126 -18 -120 M 18 -120 Q 32 -126 46 -120"}
        stroke={KP.hairK}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      {blink ? (
        <path d="M -44 -98 Q -32 -92 -20 -98 M 20 -98 Q 32 -92 44 -98" stroke="#1A0F0A" strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <ellipse cx={-32} cy={-98} rx={er + 2} ry={er} fill="#F6F1EA" />
          <ellipse cx={32} cy={-98} rx={er + 2} ry={er} fill="#F6F1EA" />
          <circle cx={-32 + look * 7} cy={-98 + lookY * 5} r={wide ? 6.5 : 8} fill="#1A0F0A" />
          <circle cx={32 + look * 7} cy={-98 + lookY * 5} r={wide ? 6.5 : 8} fill="#1A0F0A" />
          <circle cx={-29 + look * 7} cy={-101 + lookY * 5} r={2.4} fill="#FFFFFF" />
          <circle cx={35 + look * 7} cy={-101 + lookY * 5} r={2.4} fill="#FFFFFF" />
        </g>
      )}
      <path d="M -2 -84 C -4 -72 -8 -66 -6 -62 C 0 -58 6 -58 10 -62" stroke={KP.pskinD} strokeWidth={4} fill="none" strokeLinecap="round" />
      {mood === "smile" && <path d="M -22 -40 Q 0 -24 22 -40" stroke="#5A2A1A" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {mood === "curious" && <ellipse cx={4} cy={-36} rx={8} ry={6} fill="#5A2A1A" />}
      {mood === "neutral" && <path d="M -14 -36 Q 0 -34 14 -36" stroke="#5A2A1A" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {mood === "tense" && <path d="M -18 -34 Q -6 -40 0 -36 Q 8 -32 18 -38" stroke="#5A2A1A" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {mood === "scared" && <ellipse cx={0} cy={-36} rx={11} ry={14} fill="#3A0E0A" />}
    </g>
  );
};

/** grandfather, front 3/4. Origin = feet, ≈ 620 tall. hold: none | cucumber | finger */
export const Ojii: React.FC<{ x: number; y: number; scale?: number; mood?: "smile" | "serious" | "whisper"; hold?: "none" | "cucumber" | "finger"; look?: number; rim?: string }> = ({
  x,
  y,
  scale = 1,
  mood = "serious",
  hold = "none",
  look = 0,
  rim = "rim",
}) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.07) * 2.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={110} ry={16} fill="#000" opacity={0.4} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        {/* geta sandals */}
        <rect x={-70} y={-14} width={56} height={14} fill="#6A4A30" />
        <rect x={14} y={-14} width={56} height={14} fill="#6A4A30" />
        <path d="M -60 -14 L -24 -14 L -26 -26 L -58 -26 Z M 24 -14 L 60 -14 L 58 -26 L 26 -26 Z" fill={KP.pskinD} />
        {/* trousers */}
        <path d="M -70 -240 L -8 -240 L -16 -26 L -64 -26 Z" fill={KP.indigoD} />
        <path d="M 8 -240 L 70 -240 L 64 -26 L 16 -26 Z" fill={KP.indigo} />
        {/* jinbei top with crossed collar */}
        <path d={`M -84 ${-440 + b} C -96 -380 -92 -300 -80 -220 L 80 -220 C 92 -300 96 -380 84 ${-440 + b} Q 0 ${-466 + b} -84 ${-440 + b} Z`} fill={KP.indigo} />
        <path d={`M -40 ${-448 + b} L 30 -300 L 50 -300 L -14 ${-452 + b} Z`} fill={KP.white} opacity={0.85} />
        <path d={`M 40 ${-448 + b} L -6 -360 L 8 -350 L 54 ${-444 + b} Z`} fill={KP.indigoD} />
        <path d="M -82 -250 L 82 -250 L 82 -226 L -82 -226 Z" fill={KP.indigoD} />
        {[-300, -340, -380].map((yy, i) => (
          <path key={i} d={`M -70 ${yy} l 20 0 M 40 ${yy + 10} l 20 0`} stroke="#3E4E76" strokeWidth={4} />
        ))}
        {/* arms */}
        <path d={`M -84 ${-430 + b} C -112 -350 -106 -280 -96 -220`} stroke={KP.indigo} strokeWidth={44} fill="none" strokeLinecap="round" />
        <circle cx={-96} cy={-208} r={20} fill={KP.pskin} />
        {hold === "finger" ? (
          <g>
            <path d={`M 84 ${-430 + b} C 136 -420 150 -500 132 -560`} stroke={KP.indigo} strokeWidth={44} fill="none" strokeLinecap="round" />
            <ellipse cx={130} cy={-570} rx={20} ry={24} fill={KP.pskin} />
            <path d="M 134 -586 L 138 -634" stroke={KP.pskin} strokeWidth={13} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d={`M 84 ${-430 + b} C 112 -350 106 -280 96 -220`} stroke={KP.indigoD} strokeWidth={44} fill="none" strokeLinecap="round" />
            <circle cx={96} cy={-208} r={20} fill={KP.pskin} />
            {hold === "cucumber" && <Cucumber x={110} y={-200} rot={-30} s={0.9} />}
          </g>
        )}
        <path d={`M -22 ${-480 + b} L 22 ${-480 + b} L 24 ${-444 + b} L -24 ${-444 + b} Z`} fill={KP.pskinD} />
        <g transform={`translate(0 ${-470 + b}) rotate(${Math.sin(f * 0.03) * 2})`}>
          <OjiiHead mood={mood} look={look} />
        </g>
      </g>
    </g>
  );
};

/** boy, front. Origin = feet, ≈ 460 tall. */
export const Boy: React.FC<{ x: number; y: number; scale?: number; mood?: "smile" | "curious" | "neutral" | "tense" | "scared"; look?: number; rim?: string }> = ({
  x,
  y,
  scale = 1,
  mood = "smile",
  look = 0,
  rim = "rimR",
}) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.09 + 1) * 2.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={86} ry={14} fill="#000" opacity={0.4} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        <path d="M -56 -18 L -8 -18 L -6 4 L -62 4 Z M 8 -18 L 56 -18 L 62 4 L 6 4 Z" fill="#F0ECE4" />
        <path d="M -50 -120 L -10 -120 L -12 -18 L -44 -18 Z M 10 -120 L 50 -120 L 44 -18 L 12 -18 Z" fill={KP.pskin} />
        <path d="M -58 -210 L 58 -210 L 62 -110 L 6 -110 L 0 -130 L -6 -110 L -62 -110 Z" fill={KP.shorts} />
        <path d={`M -62 ${-330 + b} C -68 -280 -64 -240 -58 -200 L 58 -200 C 64 -240 68 -280 62 ${-330 + b} Q 0 ${-346 + b} -62 ${-330 + b} Z`} fill={KP.shirt} />
        <path d={`M 30 ${-336 + b} C 60 -290 64 -240 58 -200 L 58 -200 C 64 -240 68 -280 62 ${-330 + b} Z`} fill={KP.shirtD} />
        <circle cx={0} cy={-270 + b} r={24} fill="none" stroke={KP.white} strokeWidth={6} />
        <path d={`M -62 ${-320 + b} L -84 -250`} stroke={KP.shirt} strokeWidth={30} strokeLinecap="round" />
        <path d="M -84 -250 L -88 -184" stroke={KP.pskin} strokeWidth={22} strokeLinecap="round" />
        <path d={`M 62 ${-320 + b} L 84 -250`} stroke={KP.shirtD} strokeWidth={30} strokeLinecap="round" />
        <path d="M 84 -250 L 88 -184" stroke={KP.pskin} strokeWidth={22} strokeLinecap="round" />
        <path d={`M -18 ${-350 + b} L 18 ${-350 + b} L 20 ${-326 + b} L -20 ${-326 + b} Z`} fill={KP.pskinD} />
        <g transform={`translate(0 ${-342 + b}) scale(0.9)`}>
          <BoyHead mood={mood} look={look} />
        </g>
      </g>
    </g>
  );
};

/** generic person, side view facing `dir` (1 = right). kind: ojii | boy. bow 0..1 bends at the hip. Origin = feet. */
export const PersonSide: React.FC<{ x: number; y: number; scale?: number; kind: "ojii" | "boy"; bow?: number; dir?: 1 | -1; tremble?: number; rim?: string }> = ({
  x,
  y,
  scale = 1,
  kind,
  bow = 0,
  dir = 1,
  tremble = 0,
  rim = "rim",
}) => {
  const f = useCurrentFrame();
  const o = kind === "ojii";
  const H = o ? 1 : 0.76;
  const top = o ? KP.indigo : KP.shirt;
  const topD = o ? KP.indigoD : KP.shirtD;
  const leg = o ? KP.indigoD : KP.pskin;
  const j = tremble * Math.sin(f * 2.1) * 2;
  return (
    <g transform={`translate(${x + j} ${y}) scale(${dir * scale * H} ${scale * H})`}>
      <ellipse cx={0} cy={4} rx={90} ry={14} fill="#000" opacity={0.4} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        <path d="M -20 -250 L 20 -250 L 18 -14 L -18 -14 Z" fill={leg} />
        {!o && <path d="M -30 -270 L 30 -270 L 28 -150 L -28 -150 Z" fill={KP.shorts} />}
        <path d="M -24 -14 L 50 -14 L 54 4 L -26 4 Z" fill={o ? "#6A4A30" : "#F0ECE4"} />
        <g transform={`rotate(${80 * bow} 0 -250)`}>
          <path d="M -40 -520 C -50 -440 -44 -330 -34 -240 L 40 -240 C 46 -330 48 -440 36 -520 Q 0 -536 -40 -520 Z" fill={top} />
          <path d="M 10 -500 C 30 -440 30 -330 28 -250 L 40 -240 C 46 -330 48 -440 36 -520 Z" fill={topD} />
          {/* arm straight down at the side */}
          <path d="M 0 -500 C 6 -420 8 -340 6 -270" stroke={topD} strokeWidth={30} fill="none" strokeLinecap="round" />
          <circle cx={6} cy={-262} r={16} fill={o ? KP.pskinD : KP.pskin} />
          {/* head (profile) */}
          <g transform="translate(6 -590)">
            <path d="M -50 0 C -54 -60 -20 -84 10 -84 C 46 -84 64 -50 62 -10 L 74 4 L 62 10 C 60 40 40 60 14 60 C -20 60 -46 40 -50 0 Z" fill={o ? KP.pskin : KP.pskin} />
            {o ? (
              <g>
                <path d="M -52 -10 C -56 -30 -50 -44 -40 -50 L -30 -10 Z" fill={KP.white} />
                <path d="M 30 24 Q 50 26 62 20 Q 52 46 30 44 Z" fill={KP.white} />
                <circle cx={42} cy={-14} r={16} fill="none" stroke="#3A2A1A" strokeWidth={4} />
              </g>
            ) : (
              <path d="M -56 10 C -64 -60 -20 -96 20 -92 C 54 -88 70 -60 66 -30 L 50 -34 L 40 -20 L 30 -34 L -20 -30 L -40 10 Z" fill={KP.hairK} />
            )}
            <circle cx={40} cy={-14} r={4.5} fill="#1A0F0A" />
            <ellipse cx={-14} cy={-4} rx={9} ry={14} fill={KP.pskinD} />
          </g>
        </g>
      </g>
    </g>
  );
};

/** a cucumber. Origin = centre. */
export const Cucumber: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -90 0 C -90 -26 90 -30 96 -4 C 100 22 -90 28 -90 0 Z" fill="#3E7A2E" />
    <path d="M -80 -8 C -40 -20 40 -22 86 -12" stroke="#6EA84A" strokeWidth={6} fill="none" />
    {[-60, -30, 0, 30, 60].map((dx, i) => (
      <circle key={i} cx={dx} cy={4 + (i % 2) * 4} r={2.5} fill="#2A5A1E" />
    ))}
    <path d="M 96 -4 l 16 -6" stroke="#6A5A2A" strokeWidth={6} strokeLinecap="round" />
  </g>
);
