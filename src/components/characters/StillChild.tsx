import React from "react";
import { useCurrentFrame } from "remotion";
import { C, bg, fg, red } from "../../theme";

/**
 * The Still Child (M-09): a small girl in a white nightgown with a blunt black bob and porcelain skin.
 * She plays statues. Front view. Origin = between the feet. Height ≈ 580 at scale 1.
 * pose 0..1: stand → frozen mid-step (one leg back, arms out like a dancer).
 * spin 0..1: squashes horizontally as if turning. eyes "doll" | "black". tilt: head tilt in degrees.
 * smile 0..1 (1 = too-wide grin). mode "shadow": flat silhouette.
 */
export const StillChild: React.FC<{
  x: number;
  y: number;
  scale?: number;
  pose?: number;
  spin?: number;
  eyes?: "doll" | "black";
  tilt?: number;
  smile?: number;
  mode?: "full" | "shadow";
  opacity?: number;
  breathe?: boolean;
  rim?: string;
}> = ({ x, y, scale = 1, pose = 0, spin = 0, eyes = "doll", tilt = 0, smile = 0.4, mode = "full", opacity = 1, breathe = true, rim = "rimR" }) => {
  const f = useCurrentFrame();
  const sh = mode === "shadow";
  const br = breathe && pose < 0.5 ? Math.sin(f * 0.08) * 2 : 0;
  const skin = sh ? C.bg : "#F1E6DA";
  const skinD = sh ? C.bg : "#D9C7B6";
  const gown = sh ? C.bg : "#E7E2D8";
  const gownD = sh ? C.bg : "#BDB6AA";
  const hair = sh ? C.bg : "#0E0D10";
  const sx = Math.max(0.25, Math.abs(Math.cos(spin * Math.PI * 2)));
  // arms: hanging → out like a dancer
  const lh = { x: -86 - 150 * pose, y: -210 - 230 * pose };
  const rh = { x: 86 + 140 * pose, y: -210 - 170 * pose };
  // legs: standing → left leg kicked back/out
  const ll = { x: -30 - 130 * pose, y: -2 - 120 * pose };
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * sx} ${scale})`} opacity={opacity}>
      {!sh && <ellipse cx={0} cy={6} rx={110} ry={14} fill={bg(0.55)} />}
      <g filter={sh || rim === "none" ? undefined : `url(#${rim})`}>
        {/* legs */}
        <path d={`M -22 -150 L ${ll.x} ${ll.y}`} stroke={skinD} strokeWidth={20} strokeLinecap="round" />
        <path d="M 22 -150 L 26 -4" stroke={skinD} strokeWidth={20} strokeLinecap="round" />
        <ellipse cx={ll.x - 4} cy={ll.y + 4} rx={20} ry={11} fill={hair} transform={`rotate(${-40 * pose} ${ll.x} ${ll.y})`} />
        <ellipse cx={32} cy={0} rx={20} ry={11} fill={hair} />
        {/* arms */}
        <path d={`M -62 ${-372 + br} Q ${-90 - 40 * pose} ${-300 - 80 * pose} ${lh.x} ${lh.y}`} stroke={gown} strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d={`M 62 ${-372 + br} Q ${90 + 40 * pose} ${-300 - 60 * pose} ${rh.x} ${rh.y}`} stroke={gown} strokeWidth={22} fill="none" strokeLinecap="round" />
        <circle cx={lh.x} cy={lh.y} r={13} fill={skin} />
        <circle cx={rh.x} cy={rh.y} r={13} fill={skin} />
        {/* nightgown */}
        <path d={`M -58 ${-388 + br} C -80 -320 -110 -220 -128 -146 L 128 -146 C 110 -220 80 -320 58 ${-388 + br} Q 0 ${-404 + br} -58 ${-388 + br} Z`} fill={gown} />
        {!sh && (
          <g>
            <path d={`M -40 -320 C -60 -260 -76 -200 -84 -150 M 40 -320 C 60 -260 76 -200 84 -150`} stroke={gownD} strokeWidth={4} fill="none" />
            {Array.from({ length: 9 }).map((_, i) => (
              <path key={i} d={`M ${-128 + i * 32} -146 q 16 16 32 0`} stroke={gownD} strokeWidth={4} fill={gown} />
            ))}
            {/* lace collar */}
            <path d={`M -44 ${-386 + br} Q -22 ${-350 + br} 0 ${-372 + br} Q 22 ${-350 + br} 44 ${-386 + br}`} stroke={fg(0.9)} strokeWidth={6} fill="none" />
            <path d={`M 0 ${-372 + br} l -8 14 l 8 6 l 8 -6 Z`} fill={red(0.85)} />
          </g>
        )}
        {/* neck */}
        <rect x={-14} y={-410 + br} width={28} height={30} fill={skinD} />
        {/* head */}
        <g transform={`translate(0 ${-480 + br}) rotate(${tilt + (pose < 0.5 ? Math.sin(f * 0.04) * 2 : 0)})`}>
          {/* hair back */}
          <path d="M -88 30 C -98 -60 -60 -100 0 -100 C 60 -100 98 -60 88 30 L 88 46 L -88 46 Z" fill={hair} />
          <ellipse cx={0} cy={0} rx={70} ry={78} fill={skin} />
          {/* blunt bangs */}
          <path d="M -74 -18 C -76 -78 -36 -92 0 -92 C 36 -92 76 -78 74 -18 L 74 -24 L -74 -24 Z" fill={hair} />
          {!sh && <path d="M -60 -26 L 60 -26" stroke={fg(0.12)} strokeWidth={3} />}
          {!sh &&
            (eyes === "doll" ? (
              [-26, 26].map((ex) => (
                <g key={ex}>
                  <ellipse cx={ex} cy={6} rx={13} ry={16} fill={C.bg} />
                  <circle cx={ex - 4} cy={0} r={4} fill={fg(0.95)} />
                  <circle cx={ex + 4} cy={11} r={1.8} fill={fg(0.7)} />
                  <path d={`M ${ex - 14} -12 l -5 -6 M ${ex} -14 l 0 -7 M ${ex + 14} -12 l 5 -6`} stroke={C.bg} strokeWidth={2.5} strokeLinecap="round" />
                </g>
              ))
            ) : (
              [-26, 26].map((ex) => (
                <g key={ex}>
                  <ellipse cx={ex} cy={6} rx={17} ry={20} fill={"#000"} />
                  <circle cx={ex} cy={6} r={2.2} fill={fg(1)} />
                </g>
              ))
            ))}
          {!sh && <ellipse cx={-42} cy={30} rx={12} ry={7} fill={red(0.22)} />}
          {!sh && <ellipse cx={42} cy={30} rx={12} ry={7} fill={red(0.22)} />}
          {!sh &&
            (smile > 0.8 ? (
              <g>
                <path d={`M -44 34 Q 0 ${70 + 20 * (smile - 0.8)} 44 34 Q 0 52 -44 34 Z`} fill={C.bg} />
                {Array.from({ length: 6 }).map((_, i) => (
                  <path key={i} d={`M ${-32 + i * 13} 40 l 5 8 l 5 -8`} fill={fg(0.9)} />
                ))}
              </g>
            ) : (
              <path d={`M -14 40 Q 0 ${40 + 12 * smile} 14 40`} stroke={red(0.6)} strokeWidth={4} fill="none" strokeLinecap="round" />
            ))}
        </g>
      </g>
    </g>
  );
};
