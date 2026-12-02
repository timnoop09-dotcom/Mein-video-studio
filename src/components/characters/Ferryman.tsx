import React from "react";
import { C, fg, red } from "../../theme";

/**
 * NPC: the old ferryman. Flat cap, heavy beard, pea coat, pipe. Faces LEFT by default.
 * Origin at feet. Height ≈ 440. point: 0..1 raises the warning finger.
 * lit: 0..1 how much warm firelight falls on his face (rendered in Cold White).
 */
export const Ferryman: React.FC<{
  x: number;
  y: number;
  scale?: number;
  point?: number;
  lean?: number;
  breath?: number;
  smile?: number;
  lit?: number;
  seated?: boolean;
  rim?: string;
  flip?: boolean;
}> = ({ x, y, scale = 1, point = 0, lean = 0, breath = 0, smile = 0, lit = 0.35, seated, rim = "rimR", flip }) => {
  const armA = -20 - point * 95; // degrees from hanging
  const a = (armA * Math.PI) / 180;
  const ex = Math.sin(a) * 78;
  const ey = Math.cos(a) * 78;
  const b = a - point * 0.5;
  const hx = ex + Math.sin(b) * 72;
  const hy = ey + Math.cos(b) * 72;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <g transform={`rotate(${-lean} 0 -190)`} filter={rim === "none" ? undefined : `url(#${rim})`}>
        {/* legs */}
        {seated ? (
          <g>
            <path d="M -10 -200 L -90 -196 L -96 -40" stroke={C.bg} strokeWidth={36} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M 14 -196 L -70 -186 L -64 -40" stroke={C.bg} strokeWidth={36} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M -120 -28 l 40 0 M -92 -28 l 40 0" stroke={C.bg} strokeWidth={24} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d="M -18 -190 L -22 -12" stroke={C.bg} strokeWidth={36} strokeLinecap="round" />
            <path d="M 18 -190 L 20 -12" stroke={C.bg} strokeWidth={36} strokeLinecap="round" />
            <path d="M -50 -8 l 36 0 M -12 -8 l 36 0" stroke={C.bg} strokeWidth={24} strokeLinecap="round" />
          </g>
        )}
        {/* pea coat */}
        <path
          d={`M -50 ${-360 + breath} C -66 -300 -64 -230 -62 -170 L 60 -170 C 62 -230 64 -300 50 ${-360 + breath} Q 0 ${-378 + breath} -50 ${-360 + breath} Z`}
          fill={C.bg}
        />
        {/* coat buttons + lapel lines */}
        <path d="M -10 -350 L -2 -250 M 10 -350 L 2 -250" stroke={fg(0.22)} strokeWidth={3} />
        {[-320, -290, -260, -230].map((yy) => (
          <circle key={yy} cx={-14} cy={yy} r={4} fill={fg(0.35)} />
        ))}
        {/* back arm */}
        <path d="M 40 -340 L 52 -262 L 46 -196" stroke={C.bg} strokeWidth={28} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* head */}
        <g transform={`translate(-6 ${-372 + breath})`}>
          <path d="M -30 -10 C -40 -50 -26 -88 8 -88 C 38 -88 46 -56 40 -20 C 36 0 22 8 -2 8 C -18 8 -26 2 -30 -10 Z" fill={C.bg} />
          {/* face plane (left-facing profile) catching light */}
          <path d="M -30 -66 C -36 -60 -38 -52 -36 -46 L -46 -38 L -36 -34 C -36 -24 -34 -16 -26 -10 L -10 -14 C -14 -30 -14 -52 -12 -66 Z" fill={fg(0.12 + lit * 0.5)} />
          {/* eye: deep set, glints */}
          <path d="M -30 -54 q 6 -4 12 0" stroke={C.bg} strokeWidth={4} fill="none" />
          <circle cx={-25} cy={-50} r={2.6} fill={smile > 0.5 ? C.red : C.bg} />
          {/* bushy brow */}
          <path d="M -36 -60 q 10 -8 22 -2" stroke={fg(0.55)} strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* beard */}
          <path d="M -40 -34 C -46 -10 -40 20 -18 34 C 0 44 22 34 24 10 C 18 -6 8 -20 -10 -24 Z" fill={fg(0.28)} />
          <path d="M -36 -26 C -34 0 -24 22 -10 30 M -26 -24 C -22 0 -16 16 -4 26 M -16 -22 C -10 -4 -2 10 8 18" stroke={fg(0.4)} strokeWidth={2.5} fill="none" />
          {/* mouth / smile */}
          <path d={`M -38 ${-28 + 0} q 9 ${4 + smile * 8} 20 ${-2 - smile * 4}`} stroke={C.bg} strokeWidth={4} fill="none" strokeLinecap="round" />
          {/* flat cap */}
          <path d="M -34 -70 C -32 -100 30 -104 44 -76 C 44 -66 30 -62 0 -64 C -16 -64 -28 -66 -34 -70 Z" fill={C.bg} stroke={fg(0.35)} strokeWidth={2.5} />
          <path d="M -34 -70 L -58 -64 L -30 -60 Z" fill={C.bg} stroke={fg(0.35)} strokeWidth={2.5} />
          {/* pipe */}
          <path d="M -36 -28 L -56 -22 L -58 -36 L -66 -36 L -64 -18 L -50 -16" stroke={fg(0.55)} strokeWidth={4} fill="none" strokeLinejoin="round" />
          <circle cx={-62} cy={-38} r={3} fill={red(0.9)} />
        </g>
        {/* front arm (pointing) */}
        <g transform="translate(-34 -338)">
          <path d={`M0 0 L ${ex} ${ey} L ${hx} ${hy}`} stroke={C.bg} strokeWidth={28} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={hx} cy={hy} r={14} fill={C.bg} />
          {point > 0.3 && (
            <path d={`M ${hx} ${hy} l ${Math.sin(b) * 26} ${Math.cos(b) * 26}`} stroke={C.bg} strokeWidth={9} strokeLinecap="round" />
          )}
        </g>
      </g>
    </g>
  );
};
