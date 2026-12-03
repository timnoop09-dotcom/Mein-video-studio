import React from "react";
import { random, useCurrentFrame } from "remotion";

/** Tokoloshe episode palette (requested by the user: warm village colours + cold night) */
export const TK = {
  skin: "#6B4430",
  skinD: "#4A2D1F",
  skinL: "#8F5E42",
  grey: "#C9C4BC",
  greyD: "#8E8880",
  dress: "#2F64B0",
  dressL: "#E8F0FA",
  shawl: "#8C3A26",
  shawlD: "#62261A",
  hairK: "#16100E",
  shirt: "#F2C230",
  shirtD: "#C99A1A",
  sun: "#E5761B",
  jeans: "#2F5A9E",
  jeansD: "#21447A",
  fur: "#2A1D16",
  furM: "#3D2B20",
  furL: "#5C4434",
  eye: "#FFD23A",
  slime: "#9FC7B8",
  brick: "#B5492C",
  brickD: "#7E2F1B",
  brickL: "#D2694A",
  warn: "#F5C518",
  ice: "#BFE6FF",
};

const ey = (a: number) => `rgba(255,210,58,${a})`;

/* ------------------------------------------------------------------ heads */

/** Gogo's head (front 3/4). Origin = chin centre, head ≈ 150 tall at scale 1. mood: smile | serious | whisper | blow */
export const GogoHead: React.FC<{ mood?: "smile" | "serious" | "whisper" | "blow"; look?: number; blink?: boolean }> = ({ mood = "serious", look = 0, blink }) => {
  const f = useCurrentFrame();
  const blinkNow = blink ?? (f % 97 > 92);
  return (
    <g>
      {/* grey curly hair: cluster of curls */}
      {Array.from({ length: 26 }).map((_, i) => {
        const a = Math.PI * (0.95 + (i / 25) * 1.1);
        const r = 72 + (i % 3) * 6;
        return <circle key={i} cx={Math.cos(a) * r * 0.95} cy={-82 + Math.sin(a) * r * 0.9} r={18 + (i % 4) * 2} fill={i % 2 ? TK.grey : TK.greyD} />;
      })}
      {/* face */}
      <path d="M -62 -90 C -66 -140 -30 -158 0 -158 C 34 -158 66 -140 62 -90 C 60 -40 38 0 0 4 C -38 0 -60 -40 -62 -90 Z" fill={TK.skin} />
      <path d="M 26 -150 C 60 -130 66 -80 50 -30 C 40 -8 22 2 4 4 C 34 -20 48 -70 26 -150 Z" fill={TK.skinD} opacity={0.6} />
      {/* ears + earrings */}
      <ellipse cx={-64} cy={-84} rx={10} ry={18} fill={TK.skinD} />
      <ellipse cx={64} cy={-84} rx={10} ry={18} fill={TK.skinD} />
      <circle cx={-64} cy={-62} r={5} fill={TK.warn} />
      <circle cx={64} cy={-62} r={5} fill={TK.warn} />
      {/* hair front curls */}
      {Array.from({ length: 9 }).map((_, i) => (
        <circle key={i} cx={-52 + i * 13} cy={-150 + Math.abs(i - 4) * 3} r={14} fill={i % 2 ? TK.grey : "#B5AFA6"} />
      ))}
      {/* brows (serious = drawn together) */}
      <path d={mood === "smile" ? "M -42 -110 Q -28 -118 -14 -112 M 14 -112 Q 28 -118 42 -110" : "M -44 -112 Q -30 -114 -12 -106 M 12 -106 Q 30 -114 44 -112"} stroke={TK.greyD} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* eyes */}
      {blinkNow ? (
        <path d="M -38 -92 Q -28 -88 -18 -92 M 18 -92 Q 28 -88 38 -92" stroke="#1A0F0A" strokeWidth={4} fill="none" />
      ) : (
        <g>
          <ellipse cx={-28} cy={-92} rx={11} ry={mood === "serious" || mood === "whisper" ? 7 : 8} fill="#F3EDE4" />
          <ellipse cx={28} cy={-92} rx={11} ry={mood === "serious" || mood === "whisper" ? 7 : 8} fill="#F3EDE4" />
          <circle cx={-28 + look * 4} cy={-92} r={5.5} fill="#1A0F0A" />
          <circle cx={28 + look * 4} cy={-92} r={5.5} fill="#1A0F0A" />
          <circle cx={-26 + look * 4} cy={-94} r={1.8} fill="#FFFFFF" />
          <circle cx={30 + look * 4} cy={-94} r={1.8} fill="#FFFFFF" />
        </g>
      )}
      {/* wrinkles + nose */}
      <path d="M -46 -84 L -54 -80 M 46 -84 L 54 -80 M -44 -78 L -52 -72 M 44 -78 L 52 -72" stroke={TK.skinD} strokeWidth={3} />
      <path d="M -4 -86 C -6 -70 -14 -60 -12 -52 C -4 -48 6 -48 14 -52" stroke={TK.skinD} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M -30 -46 Q -36 -36 -32 -26 M 30 -46 Q 36 -36 32 -26" stroke={TK.skinD} strokeWidth={3} fill="none" />
      {/* mouth */}
      {mood === "smile" && <path d="M -24 -32 Q 0 -14 24 -32" stroke="#3A1D14" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {mood === "serious" && <path d="M -20 -28 Q 0 -32 20 -28" stroke="#3A1D14" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {mood === "whisper" && <ellipse cx={0} cy={-28} rx={10} ry={6} fill="#2A120C" />}
      {mood === "blow" && <circle cx={0} cy={-28} r={7} fill="#2A120C" stroke={TK.skinD} strokeWidth={4} />}
    </g>
  );
};

/** Child's head. Origin = chin, ≈ 170 tall. mood: smile | laugh | neutral | tense | scared */
export const KidHead: React.FC<{ mood?: "smile" | "laugh" | "neutral" | "tense" | "scared"; look?: number; lookY?: number; eyes?: number }> = ({
  mood = "neutral",
  look = 0,
  lookY = 0,
  eyes = 1,
}) => {
  const f = useCurrentFrame();
  const wide = mood === "scared" || mood === "tense";
  const blink = mood !== "scared" && mood !== "laugh" && f % 83 > 79;
  const er = wide ? 15 : 12;
  return (
    <g>
      {/* two hair buns */}
      <circle cx={-52} cy={-170} r={30} fill={TK.hairK} />
      <circle cx={52} cy={-170} r={30} fill={TK.hairK} />
      <circle cx={-46} cy={-178} r={10} fill="#2A201C" />
      <circle cx={58} cy={-178} r={10} fill="#2A201C" />
      {/* face */}
      <path d="M -70 -90 C -74 -150 -36 -170 0 -170 C 36 -170 74 -150 70 -90 C 68 -36 40 0 0 2 C -40 0 -68 -36 -70 -90 Z" fill={TK.skin} />
      <path d="M -70 -110 C -66 -160 -30 -174 0 -174 C 30 -174 66 -160 70 -110 C 54 -140 28 -150 0 -150 C -28 -150 -54 -140 -70 -110 Z" fill={TK.hairK} />
      <path d="M 30 -160 C 68 -140 74 -80 56 -34 C 44 -10 24 0 6 2 C 40 -26 54 -80 30 -160 Z" fill={TK.skinD} opacity={0.55} />
      <ellipse cx={-72} cy={-86} rx={10} ry={16} fill={TK.skinD} />
      <ellipse cx={72} cy={-86} rx={10} ry={16} fill={TK.skinD} />
      {/* brows */}
      <path
        d={wide ? "M -48 -126 Q -32 -136 -16 -128 M 16 -128 Q 32 -136 48 -126" : mood === "laugh" ? "M -46 -122 Q -32 -132 -18 -124 M 18 -124 Q 32 -132 46 -122" : "M -46 -120 Q -32 -126 -18 -120 M 18 -120 Q 32 -126 46 -120"}
        stroke={TK.hairK}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      {/* eyes */}
      {mood === "laugh" ? (
        <path d="M -44 -96 Q -32 -110 -20 -96 M 20 -96 Q 32 -110 44 -96" stroke="#1A0F0A" strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : blink || eyes <= 0.05 ? (
        <path d="M -44 -98 Q -32 -92 -20 -98 M 20 -98 Q 32 -92 44 -98" stroke="#1A0F0A" strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <ellipse cx={-32} cy={-98} rx={er + 2} ry={er * eyes} fill="#F6F1EA" />
          <ellipse cx={32} cy={-98} rx={er + 2} ry={er * eyes} fill="#F6F1EA" />
          <circle cx={-32 + look * 7} cy={-98 + lookY * 5} r={wide ? 6.5 : 8} fill="#1A0F0A" />
          <circle cx={32 + look * 7} cy={-98 + lookY * 5} r={wide ? 6.5 : 8} fill="#1A0F0A" />
          <circle cx={-29 + look * 7} cy={-101 + lookY * 5} r={2.4} fill="#FFFFFF" />
          <circle cx={35 + look * 7} cy={-101 + lookY * 5} r={2.4} fill="#FFFFFF" />
        </g>
      )}
      <path d="M -4 -84 C -6 -72 -10 -66 -8 -62 C -2 -58 6 -58 10 -62" stroke={TK.skinD} strokeWidth={4} fill="none" strokeLinecap="round" />
      {mood === "laugh" && (
        <g>
          <path d="M -30 -46 Q 0 -6 30 -46 Z" fill="#3A140E" />
          <path d="M -26 -44 L 26 -44 L 22 -38 L -22 -38 Z" fill="#F6F1EA" />
          <ellipse cx={-46} cy={-62} rx={10} ry={6} fill="#C0504A" opacity={0.35} />
          <ellipse cx={46} cy={-62} rx={10} ry={6} fill="#C0504A" opacity={0.35} />
        </g>
      )}
      {mood === "smile" && <path d="M -22 -40 Q 0 -24 22 -40" stroke="#3A140E" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {mood === "neutral" && <path d="M -14 -36 Q 0 -34 14 -36" stroke="#3A140E" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {mood === "tense" && <path d="M -18 -34 Q -6 -40 0 -36 Q 8 -32 18 -38" stroke="#3A140E" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {mood === "scared" && <ellipse cx={0} cy={-36} rx={11} ry={14} fill="#2A0E0A" />}
    </g>
  );
};

/* ------------------------------------------------------------------ full bodies */

const DressPattern: React.FC = () => (
  <defs>
    <pattern id="gogoDress" width={44} height={44} patternUnits="userSpaceOnUse">
      <rect width={44} height={44} fill={TK.dress} />
      <path d="M 0 22 L 11 11 L 22 22 L 33 11 L 44 22" stroke={TK.dressL} strokeWidth={3} fill="none" />
      <circle cx={11} cy={34} r={4} fill={TK.dressL} />
      <circle cx={33} cy={34} r={4} fill={TK.dressL} />
      <circle cx={22} cy={4} r={2.5} fill={TK.dressL} />
    </pattern>
  </defs>
);

/** Gogo (grandmother), front 3/4 view. Origin = between feet. ≈ 600 tall. hold: none | brick | finger. */
export const Gogo: React.FC<{
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  hold?: "none" | "brick" | "finger";
  raise?: number;
  mood?: "smile" | "serious" | "whisper" | "blow";
  look?: number;
  rim?: string;
}> = ({ x, y, scale = 1, flip = false, hold = "none", raise = 1, mood = "serious", look = 0, rim = "rim" }) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.07) * 2.5;
  const fingerY = -480 - 70 * raise;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <DressPattern />
      <ellipse cx={0} cy={4} rx={130} ry={18} fill="#000" opacity={0.4} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        {/* feet + sandals */}
        <path d="M -60 -22 L -12 -22 L -10 0 L -70 0 Z M 12 -22 L 60 -22 L 70 0 L 10 0 Z" fill={TK.skinD} />
        <path d="M -72 -4 L -8 -4 L -8 4 L -74 4 Z M 8 -4 L 72 -4 L 74 4 L 8 4 Z" fill="#3A2416" />
        {/* dress */}
        <path d={`M -86 ${-400 + b} C -100 -300 -122 -140 -128 -26 L 128 -26 C 122 -140 100 -300 86 ${-400 + b} Z`} fill="url(#gogoDress)" />
        <path d={`M 40 ${-400 + b} C 70 -300 96 -140 104 -26 L 128 -26 C 122 -140 100 -300 86 ${-400 + b} Z`} fill="#000" opacity={0.25} />
        <path d="M -128 -40 L 128 -40 L 128 -26 L -128 -26 Z" fill={TK.dressL} opacity={0.8} />
        {/* shawl */}
        <path d={`M -96 ${-430 + b} C -40 ${-380 + b} 40 ${-380 + b} 96 ${-430 + b} L 110 ${-300 + b} C 50 ${-260 + b} -50 ${-260 + b} -110 ${-300 + b} Z`} fill={TK.shawl} />
        <path d={`M -110 ${-300 + b} L -120 ${-200 + b} L -92 ${-290 + b} Z M 110 ${-300 + b} L 122 ${-196 + b} L 92 ${-290 + b} Z`} fill={TK.shawlD} />
        <path d={`M -80 ${-312 + b} C -30 ${-286 + b} 30 ${-286 + b} 80 ${-312 + b}`} stroke={TK.warn} strokeWidth={4} fill="none" opacity={0.7} strokeDasharray="8 10" />
        {/* arms */}
        {hold === "brick" ? (
          <g>
            <path d={`M -96 ${-410 + b} C -130 -330 -110 -280 -40 -270`} stroke={TK.shawl} strokeWidth={42} fill="none" strokeLinecap="round" />
            <path d={`M 96 ${-410 + b} C 130 -330 110 -280 40 -270`} stroke={TK.shawl} strokeWidth={42} fill="none" strokeLinecap="round" />
            <Brick x={0} y={-262} w={120} h={56} />
            <ellipse cx={-56} cy={-262} rx={20} ry={24} fill={TK.skin} />
            <ellipse cx={56} cy={-262} rx={20} ry={24} fill={TK.skin} />
          </g>
        ) : hold === "finger" ? (
          <g>
            <path d={`M -96 ${-410 + b} C -124 -320 -116 -240 -104 -180`} stroke={TK.shawl} strokeWidth={40} fill="none" strokeLinecap="round" />
            <circle cx={-104} cy={-170} r={20} fill={TK.skin} />
            <path d={`M 96 ${-410 + b} C ${150 - 20 * raise} ${-360 - 30 * raise} ${150} ${fingerY + 80} 136 ${fingerY + 30}`} stroke={TK.shawl} strokeWidth={40} fill="none" strokeLinecap="round" />
            <ellipse cx={136} cy={fingerY + 20} rx={20} ry={24} fill={TK.skin} />
            <path d={`M 140 ${fingerY + 4} L 144 ${fingerY - 44}`} stroke={TK.skin} strokeWidth={13} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d={`M -96 ${-410 + b} C -124 -320 -116 -240 -104 -180`} stroke={TK.shawl} strokeWidth={40} fill="none" strokeLinecap="round" />
            <path d={`M 96 ${-410 + b} C 124 -320 116 -240 104 -180`} stroke={TK.shawl} strokeWidth={40} fill="none" strokeLinecap="round" />
            <circle cx={-104} cy={-170} r={20} fill={TK.skin} />
            <circle cx={104} cy={-170} r={20} fill={TK.skin} />
          </g>
        )}
        {/* neck + head */}
        <path d={`M -24 ${-440 + b} L 24 ${-440 + b} L 26 ${-404 + b} L -26 ${-404 + b} Z`} fill={TK.skinD} />
        <g transform={`translate(0 ${-432 + b}) rotate(${Math.sin(f * 0.03) * 2})`}>
          <GogoHead mood={mood} look={look} />
        </g>
      </g>
    </g>
  );
};

/** Child, front view. Origin = between feet. ≈ 470 tall. */
export const Kid: React.FC<{ x: number; y: number; scale?: number; mood?: "smile" | "laugh" | "neutral" | "tense" | "scared"; look?: number; wave?: number; rim?: string }> = ({
  x,
  y,
  scale = 1,
  mood = "smile",
  look = 0,
  wave = 0,
  rim = "rimR",
}) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.09 + 1) * 2.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={90} ry={14} fill="#000" opacity={0.4} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        {/* shoes */}
        <path d="M -58 -18 L -8 -18 L -6 4 L -64 4 Z M 8 -18 L 58 -18 L 64 4 L 6 4 Z" fill="#E9E4DA" />
        <path d="M -64 0 L -6 0 L -6 6 L -64 6 Z M 6 0 L 64 0 L 64 6 L 6 6 Z" fill="#B23A2A" />
        {/* trousers */}
        <path d="M -54 -200 L -4 -200 L -8 -16 L -52 -16 Z" fill={TK.jeans} />
        <path d="M 4 -200 L 54 -200 L 52 -16 L 8 -16 Z" fill={TK.jeansD} />
        {/* T-shirt with sun motif */}
        <path d={`M -64 ${-330 + b} C -70 -280 -66 -230 -60 -190 L 60 -190 C 66 -230 70 -280 64 ${-330 + b} Q 0 ${-346 + b} -64 ${-330 + b} Z`} fill={TK.shirt} />
        <path d={`M 30 ${-336 + b} C 60 -290 64 -230 60 -190 L 60 -190 C 66 -230 70 -280 64 ${-330 + b} Z`} fill={TK.shirtD} />
        <g transform={`translate(0 ${-262 + b})`}>
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <path key={i} d={`M ${Math.cos(a) * 26} ${Math.sin(a) * 26} L ${Math.cos(a) * 40} ${Math.sin(a) * 40}`} stroke={TK.sun} strokeWidth={6} strokeLinecap="round" />;
          })}
          <circle r={19} fill={TK.sun} />
        </g>
        {/* arms */}
        <path d={`M -62 ${-320 + b} L -86 -250`} stroke={TK.shirt} strokeWidth={32} strokeLinecap="round" />
        <path d={`M -86 -250 L -90 -180`} stroke={TK.skin} strokeWidth={24} strokeLinecap="round" />
        <path d={`M 62 ${-320 + b} L 86 -250`} stroke={TK.shirtD} strokeWidth={32} strokeLinecap="round" />
        <path d={`M 86 -250 L ${90 + wave * 30} ${-180 - wave * 130}`} stroke={TK.skin} strokeWidth={24} strokeLinecap="round" />
        {/* neck + head */}
        <path d={`M -18 ${-350 + b} L 18 ${-350 + b} L 20 ${-326 + b} L -20 ${-326 + b} Z`} fill={TK.skinD} />
        <g transform={`translate(0 ${-342 + b}) scale(0.9)`}>
          <KidHead mood={mood} look={look} />
        </g>
      </g>
    </g>
  );
};

/** A clay brick seen from the front/side. Origin = centre. */
export const Brick: React.FC<{ x: number; y: number; w?: number; h?: number; rot?: number; top?: number }> = ({ x, y, w = 160, h = 70, rot = 0, top = 0.28 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M ${-w / 2} ${-h / 2} L ${-w / 2 + h * top} ${-h / 2 - h * top} L ${w / 2 + h * top} ${-h / 2 - h * top} L ${w / 2} ${-h / 2} Z`} fill={TK.brickL} />
    <path d={`M ${w / 2} ${-h / 2} L ${w / 2 + h * top} ${-h / 2 - h * top} L ${w / 2 + h * top} ${h / 2 - h * top} L ${w / 2} ${h / 2} Z`} fill={TK.brickD} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={TK.brick} />
    <path d={`M ${-w / 2 + 10} ${-h / 2 + 12} L ${-w / 2 + 30} ${-h / 2 + 16} M ${w / 2 - 40} ${h / 2 - 14} L ${w / 2 - 18} ${h / 2 - 18} M ${-w * 0.1} ${0} L ${w * 0.04} ${4}`} stroke={TK.brickD} strokeWidth={3} opacity={0.7} />
    {[0.2, 0.5, 0.75].map((p, i) => (
      <circle key={i} cx={-w / 2 + w * p} cy={(i - 1) * h * 0.18} r={2.5} fill={TK.brickD} opacity={0.6} />
    ))}
  </g>
);

/* ------------------------------------------------------------------ the creature */

/** fur fringe: deterministic tapered strands along an ellipse */
const Fur: React.FC<{ cx: number; cy: number; rx: number; ry: number; n: number; len: number; seed: string; col: string; from?: number; to?: number; sway?: number }> = ({
  cx,
  cy,
  rx,
  ry,
  n,
  len,
  seed,
  col,
  from = 0,
  to = Math.PI * 2,
  sway = 0,
}) => {
  const f = useCurrentFrame();
  const parts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * (i + random(seed + i) * 0.6)) / n;
    const l = len * (0.6 + random(seed + "l" + i) * 0.8);
    const px = cx + Math.cos(a) * rx;
    const py = cy + Math.sin(a) * ry;
    const s = Math.sin(f * 0.08 + i) * sway;
    const tx = px + Math.cos(a) * l + s + (random(seed + "x" + i) - 0.5) * 12;
    const ty = py + Math.sin(a) * l + Math.abs(Math.cos(a)) * l * 0.4;
    const w = 6 + random(seed + "w" + i) * 6;
    const nx = -Math.sin(a) * w;
    const ny = Math.cos(a) * w;
    parts.push(`M ${px - nx} ${py - ny} Q ${(px + tx) / 2 + s} ${(py + ty) / 2} ${tx} ${ty} Q ${(px + tx) / 2 + s} ${(py + ty) / 2} ${px + nx} ${py + ny} Z`);
  }
  return <path d={parts.join(" ")} fill={col} />;
};

/** glowing creature eyes. Origin = midpoint between eyes. open 0..1 */
export const TokoEyes: React.FC<{ x: number; y: number; scale?: number; open?: number; glow?: number; gap?: number }> = ({ x, y, scale = 1, open = 1, glow = 1, gap = 46 }) => {
  const f = useCurrentFrame();
  const pulse = 0.85 + 0.15 * Math.sin(f * 0.2);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={0} rx={gap * 2.6} ry={gap * 1.3} fill={ey(0.18 * glow * open * pulse)} filter="url(#blur30)" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * gap} 0) rotate(${s * 12})`}>
          <ellipse rx={28} ry={Math.max(0.5, 19 * open)} fill={TK.eye} opacity={0.35 * glow} filter="url(#blur12)" />
          <ellipse rx={22} ry={Math.max(0.5, 15 * open)} fill={TK.eye} />
          <ellipse rx={4} ry={Math.max(0.3, 13 * open)} fill="#1A0D00" />
          <circle cx={-7} cy={-5 * open} r={3 * open} fill="#FFF8D8" />
        </g>
      ))}
    </g>
  );
};

/**
 * The Tokoloshe: squat, very hairy dwarf-creature with a big head, pointed ears, long arms and claws,
 * glowing yellow eyes and slimy river drips. Front view. Origin = between feet. ≈ 560 tall at scale 1.
 * eyes 0..1 opens/glows the eyes, mouth 0..1 opens the grin, reach 0..1 raises the right arm.
 */
export const Tokoloshe: React.FC<{ x: number; y: number; scale?: number; eyes?: number; mouth?: number; reach?: number; wet?: number; rim?: string; flip?: boolean }> = ({
  x,
  y,
  scale = 1,
  eyes = 1,
  mouth = 0,
  reach = 0,
  wet = 1,
  rim = "rimR",
  flip = false,
}) => {
  const f = useCurrentFrame();
  const br = Math.sin(f * 0.1) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        {/* legs: short, bowed */}
        <path d="M -90 -150 C -120 -90 -110 -40 -120 0 L -40 0 C -50 -50 -40 -100 -30 -150 Z" fill={TK.fur} />
        <path d="M 90 -150 C 120 -90 110 -40 120 0 L 40 0 C 50 -50 40 -100 30 -150 Z" fill={TK.fur} />
        <path d="M -130 0 L -150 12 M -112 2 L -122 16 M 130 0 L 150 12 M 112 2 L 122 16" stroke="#C8BFA8" strokeWidth={6} strokeLinecap="round" />
        {/* body */}
        <ellipse cx={0} cy={-240 + br} rx={150} ry={150} fill={TK.fur} />
        <Fur cx={0} cy={-240 + br} rx={140} ry={140} n={46} len={46} seed="body" col={TK.fur} sway={3} />
        <Fur cx={0} cy={-220 + br} rx={90} ry={100} n={34} len={34} seed="bodyin" col={TK.furM} from={0.2} to={Math.PI - 0.2} />
        <Fur cx={-30} cy={-280 + br} rx={60} ry={50} n={18} len={30} seed="chest" col={TK.furL} from={0.3} to={Math.PI - 0.3} />
        {/* left arm (long, hanging, claws) */}
        <path d={`M -130 ${-300 + br} C -200 -220 -210 -120 -200 -40`} stroke={TK.fur} strokeWidth={46} fill="none" strokeLinecap="round" />
        <Fur cx={-180} cy={-160} rx={26} ry={110} n={18} len={22} seed="larm" col={TK.fur} from={Math.PI * 0.5} to={Math.PI * 1.5} />
        {[-22, -8, 6, 20].map((dx, i) => (
          <path key={i} d={`M ${-200 + dx} -40 q ${dx * 0.4} 40 ${dx * 0.8 - 6} 64`} stroke="#D8CFB4" strokeWidth={7} fill="none" strokeLinecap="round" />
        ))}
        {/* right arm (reach) */}
        <path d={`M 130 ${-300 + br} C ${200 + 20 * reach} ${-240 - 90 * reach} ${210 + 30 * reach} ${-130 - 240 * reach} ${200 + 40 * reach} ${-40 - 330 * reach}`} stroke={TK.fur} strokeWidth={46} fill="none" strokeLinecap="round" />
        {[-22, -8, 6, 20].map((dx, i) => (
          <path
            key={i}
            d={`M ${200 + 40 * reach + dx} ${-40 - 330 * reach} q ${dx * 0.4 + 10 * reach} ${40 - 100 * reach} ${dx * 0.8 + 20 * reach} ${64 - 130 * reach}`}
            stroke="#D8CFB4"
            strokeWidth={7}
            fill="none"
            strokeLinecap="round"
          />
        ))}
        {/* head: big, low on the shoulders */}
        <g transform={`translate(0 ${-390 + br}) rotate(${Math.sin(f * 0.04) * 3})`}>
          {/* pointed ears */}
          <path d="M -100 -40 L -210 -120 L -120 -2 Z" fill={TK.furM} />
          <path d="M -110 -34 L -180 -96 L -122 -12 Z" fill="#6E3F33" />
          <path d="M 100 -40 L 210 -120 L 120 -2 Z" fill={TK.furM} />
          <path d="M 110 -34 L 180 -96 L 122 -12 Z" fill="#6E3F33" />
          <ellipse cx={0} cy={0} rx={120} ry={110} fill={TK.fur} />
          <Fur cx={0} cy={-10} rx={112} ry={100} n={40} len={40} seed="head" col={TK.fur} from={Math.PI * 0.9} to={Math.PI * 2.1} sway={2} />
          <Fur cx={0} cy={40} rx={100} ry={60} n={30} len={50} seed="beard" col={TK.furM} from={0.15} to={Math.PI - 0.15} sway={2} />
          {/* face: wrinkled, sunken */}
          <ellipse cx={0} cy={10} rx={78} ry={66} fill="#3B2A22" />
          <path d="M -60 -26 Q -30 -44 -8 -24 M 8 -24 Q 30 -44 60 -26" stroke={TK.fur} strokeWidth={14} fill="none" strokeLinecap="round" />
          <TokoEyes x={0} y={-6} scale={0.8} open={eyes} glow={eyes} gap={38} />
          <path d="M -8 14 C -12 30 -4 40 0 40 C 4 40 12 30 8 14" fill={TK.furM} />
          {/* grin with teeth */}
          <path d={`M -44 52 Q 0 ${64 + 30 * mouth} 44 52 Q 0 ${70 + 46 * mouth} -44 52 Z`} fill="#120706" />
          {Array.from({ length: 7 }).map((_, i) => (
            <path key={i} d={`M ${-36 + i * 12} ${54 + Math.abs(i - 3) * -1.5} l 5 ${9 + 8 * mouth} l 5 ${-9 - 8 * mouth} Z`} fill="#E8DFC4" />
          ))}
          <path d="M -50 -60 Q -30 -70 -14 -62 M 50 -60 Q 30 -70 14 -62 M -40 32 Q -54 44 -50 60 M 40 32 Q 54 44 50 60" stroke="#24180F" strokeWidth={3} fill="none" />
        </g>
        {/* slime drips */}
        {wet > 0 &&
          [-120, -60, 20, 90, 140, -170].map((dx, i) => {
            const ph = ((f * 0.02 + i * 0.37) % 1) * wet;
            const top = -200 + (i % 3) * 60;
            const l = 20 + 70 * ph;
            return (
              <g key={i} opacity={0.75}>
                <path d={`M ${dx - 4} ${top} L ${dx - 3} ${top + l} Q ${dx} ${top + l + 10} ${dx + 3} ${top + l} L ${dx + 4} ${top} Z`} fill={TK.slime} />
                <circle cx={dx} cy={top + l + 8 + 60 * ph} r={4 * (1 - ph)} fill={TK.slime} />
              </g>
            );
          })}
      </g>
    </g>
  );
};

/** dark clawed hand, palm down, fingers pointing toward -y (up). Origin = wrist. */
export const TokoHand: React.FC<{ x: number; y: number; scale?: number; rot?: number; curl?: number; wet?: number }> = ({ x, y, scale = 1, rot = 0, curl = 0, wet = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} filter="url(#rimR)">
      <path d="M -60 160 C -70 80 -66 30 -56 0 L 56 0 C 66 30 70 80 60 160 Z" fill={TK.fur} />
      <Fur cx={0} cy={90} rx={60} ry={70} n={22} len={24} seed="wrist" col={TK.fur} from={Math.PI * 0.6} to={Math.PI * 1.4} />
      <Fur cx={0} cy={90} rx={60} ry={70} n={22} len={24} seed="wrist2" col={TK.fur} from={-Math.PI * 0.4} to={Math.PI * 0.4} />
      <ellipse cx={0} cy={-10} rx={70} ry={52} fill="#2E211A" />
      {[-48, -18, 14, 44].map((dx, i) => {
        const len = [120, 150, 146, 112][i] * (1 - 0.35 * curl);
        const bend = (dx * 0.35) + Math.sin(f * 0.15 + i) * 3;
        return (
          <g key={i}>
            <path d={`M ${dx} -40 Q ${dx + bend * 0.6} ${-40 - len * 0.6} ${dx + bend} ${-40 - len}`} stroke="#2E211A" strokeWidth={24 - i} fill="none" strokeLinecap="round" />
            <path d={`M ${dx + bend - 8} ${-40 - len} Q ${dx + bend + 2} ${-40 - len - 44} ${dx + bend + 14} ${-40 - len - 58} Q ${dx + bend + 4} ${-40 - len - 30} ${dx + bend + 8} ${-40 - len} Z`} fill="#D9CFB2" />
          </g>
        );
      })}
      <path d="M 66 -6 Q 110 -30 120 -70" stroke="#2E211A" strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d="M 114 -70 Q 126 -110 142 -118 Q 130 -94 128 -70 Z" fill="#D9CFB2" />
      {wet > 0 && <path d="M -30 0 C -32 30 -24 50 -28 70 M 20 -10 C 22 20 18 34 22 52" stroke={TK.slime} strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />}
    </g>
  );
};
