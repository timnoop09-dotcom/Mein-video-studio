import React from "react";
import { useCurrentFrame } from "remotion";
import { C, amber, bg, fg } from "../../theme";

/**
 * Generic NPC for later episodes (landlord, parents, villagers, priest…).
 * 3/4 view facing LEFT (flip to face right). Origin at feet; height ≈ 440.
 * hair: "bald" | "short" | "bun" | "long" | "cap"; top/bottom colours; optional glasses, beard, apron, collar.
 * hold: "keys" | "phone" | "book" | "none" (front hand). reach 0..1 extends the front hand. look: -1..1 eye direction.
 */
export const Person: React.FC<{
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  hair?: "bald" | "short" | "bun" | "long" | "cap";
  hairColor?: string;
  skin?: string;
  top?: string;
  bottom?: string;
  dress?: boolean;
  glasses?: boolean;
  beard?: boolean;
  collar?: boolean;
  heavy?: number;
  hold?: "keys" | "phone" | "book" | "none";
  reach?: number;
  smile?: number;
  eyesClosed?: boolean;
  rim?: string;
}> = ({
  x, y, scale = 1, flip = false, hair = "short", hairColor = "#3A2C20", skin = "#D9B79A", top = "#3B4A6B", bottom = "#1F2433",
  dress = false, glasses = false, beard = false, collar = false, heavy = 0, hold = "none", reach = 0, smile = 0, eyesClosed = false, rim = "rim",
}) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.08) * 2.5;
  const w = 58 + heavy * 22;
  const hx = -70 - heavy * 16 - reach * 120;
  const hy = -230 - reach * 50;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <g filter={`url(#${rim})`}>
        {dress ? (
          <path d={`M ${-w} -200 L ${w} -200 L ${w + 26} -40 L ${-w - 26} -40 Z`} fill={top} />
        ) : (
          <>
            <path d="M -40 -190 L -6 -190 L -10 -8 L -44 -8 Z" fill={bottom} />
            <path d="M 6 -190 L 40 -190 L 36 -8 L 2 -8 Z" fill={bottom} />
          </>
        )}
        {dress && <path d="M -30 -40 L -26 -8 M 26 -40 L 30 -8" stroke={skin} strokeWidth={14} />}
        <path d="M -64 -14 L -6 -14 L -6 4 L -70 4 Z M 0 -14 L 52 -14 L 56 4 L 0 4 Z" fill={C.bg} />
        {/* torso */}
        <path d={`M ${-w} ${-350 + b} C ${-w - 8} -300 ${-w - 4} -240 ${-w + 4} -186 L ${w - 4} -186 C ${w + 4} -240 ${w + 6} -300 ${w - 2} ${-350 + b} Q 0 ${-372 + b} ${-w} ${-350 + b} Z`} fill={top} />
        {collar && <path d={`M -24 ${-356 + b} L 0 ${-330 + b} L 24 ${-356 + b}`} stroke={fg(0.9)} strokeWidth={10} fill="none" />}
        {collar && <rect x={-10} y={-352 + b} width={20} height={14} fill={fg(0.95)} />}
        {/* back arm */}
        <path d={`M ${w - 8} ${-340 + b} Q ${w + 12} -280 ${w - 2} -220`} stroke={top} strokeWidth={26} fill="none" strokeLinecap="round" />
        <circle cx={w - 2} cy={-212} r={13} fill={skin} />
        {/* front arm */}
        <path d={`M ${-w + 8} ${-340 + b} Q ${-w - 12 - reach * 30} -290 ${hx + 6} ${hy - 6}`} stroke={top} strokeWidth={26} fill="none" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={14} fill={skin} />
        {/* head */}
        <g transform={`translate(-6 ${-404 + b})`}>
          {hair === "long" && <path d="M -44 -40 C -50 -80 40 -86 44 -40 L 50 40 L -48 40 Z" fill={hairColor} />}
          <path d="M -36 -20 C -38 -60 -14 -76 6 -74 C 30 -72 42 -50 40 -18 C 38 14 22 34 0 36 C -22 34 -36 14 -36 -20 Z" fill={skin} />
          <path d="M -40 -16 L -48 -4 L -38 0" fill={skin} />
          {eyesClosed ? (
            <path d="M -24 -16 Q -16 -12 -8 -16" stroke={bg(0.85)} strokeWidth={3} fill="none" />
          ) : (
            <ellipse cx={-17} cy={-16} rx={4} ry={3.5} fill={C.bg} />
          )}
          <path d="M -26 -27 Q -16 -32 -6 -27" stroke={hairColor} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d={`M -26 14 Q -16 ${18 + smile * 6} -4 14`} stroke={bg(0.6)} strokeWidth={3} fill="none" />
          {glasses && (
            <g stroke={amber(0.85)} strokeWidth={3} fill="none">
              <circle cx={-17} cy={-16} r={11} />
              <path d="M -6 -16 L 30 -20" />
            </g>
          )}
          {beard && <path d="M -38 -6 C -40 30 -24 56 -2 60 C 20 56 34 34 36 4 C 20 18 6 22 -6 20 C -20 18 -30 10 -38 -6 Z" fill={hairColor} />}
          {hair === "short" && <path d="M -38 -30 C -40 -80 40 -86 42 -30 C 30 -54 0 -60 -38 -30 Z" fill={hairColor} />}
          {hair === "bald" && <path d="M 30 -50 C 44 -40 46 -20 40 -10 L 34 -12 C 36 -24 34 -36 26 -44 Z" fill={hairColor} />}
          {hair === "bun" && (
            <g fill={hairColor}>
              <path d="M -38 -26 C -40 -80 40 -86 42 -26 C 30 -50 0 -56 -38 -26 Z" />
              <circle cx={26} cy={-72} r={20} />
            </g>
          )}
          {hair === "long" && <path d="M -40 -28 C -42 -82 42 -86 44 -28 C 30 -52 -6 -56 -40 -28 Z" fill={hairColor} />}
          {hair === "cap" && (
            <g>
              <path d="M -44 -48 C -40 -86 36 -90 46 -50 L 40 -42 L -40 -44 Z" fill={hairColor} />
              <path d="M -60 -44 L 40 -46 L 44 -38 L -58 -36 Z" fill={hairColor} />
            </g>
          )}
        </g>
      </g>
      {hold === "keys" && (
        <g transform={`translate(${hx - 10} ${hy + 14})`}>
          <circle r={12} fill="none" stroke={amber(0.9)} strokeWidth={4} />
          <path d="M -6 10 L -10 44 M -10 30 L -2 30 M 4 10 L 10 40 M 10 30 L 16 30" stroke={amber(0.9)} strokeWidth={5} />
          <rect x={-30} y={12} width={22} height={14} rx={3} fill={fg(0.85)} />
        </g>
      )}
      {hold === "phone" && <rect x={hx - 12} y={hy - 30} width={24} height={44} rx={5} fill={C.bg} stroke={fg(0.6)} strokeWidth={3} />}
      {hold === "book" && <rect x={hx - 34} y={hy - 30} width={44} height={56} rx={4} fill="#2A1E18" stroke={amber(0.7)} strokeWidth={3} />}
    </g>
  );
};
