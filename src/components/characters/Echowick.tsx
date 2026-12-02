import React from "react";
import { useCurrentFrame } from "remotion";
import { C, fg, red } from "../../theme";
import { wobble } from "../../lib/anim";

/**
 * The Echowick: impossibly tall, thin, long-armed; its head is a long hooked wick
 * with a smouldering Blood Red ember at the tip and a thread of smoke.
 * Origin at feet; height ≈ 900 units. Faces RIGHT by default.
 */
export const Echowick: React.FC<{
  x: number;
  y: number;
  scale?: number;
  phase?: number;
  stride?: number;
  reach?: number;
  ember?: number;
  flip?: boolean;
  rim?: string;
  opacity?: number;
}> = ({ x, y, scale = 1, phase = 0, stride = 0, reach = 0, ember = 1, flip, rim = "rim", opacity = 1 }) => {
  const f = useCurrentFrame();
  const sw = Math.sin(phase) * 16 * stride;
  const sway = wobble(f, 11, 0.6) * 3;
  const legPath = (ang: number) => {
    const a = (ang * Math.PI) / 180;
    const kx = Math.sin(a) * 200 + 18;
    const ky = Math.cos(a) * 200;
    const fx = kx - 30 + Math.sin(a) * 60;
    const fy = 400;
    return `M0 0 L ${kx} ${ky} L ${fx} ${fy}`;
  };
  const reachA = reach * 60;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      <g transform={`rotate(${sway} 0 -400)`} filter={rim === "none" ? undefined : `url(#${rim})`}>
        <g transform="translate(0 -400)">
          <path d={legPath(sw)} stroke={C.bg} strokeWidth={20} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d={legPath(-sw)} stroke={C.bg} strokeWidth={20} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        </g>
        {/* ragged long torso, hunched */}
        <path d="M -26 -400 C -34 -520 -30 -620 -6 -720 C 10 -760 40 -770 56 -740 C 52 -640 40 -520 30 -400 L 22 -372 L 8 -396 L -6 -368 L -14 -398 Z" fill={C.bg} />
        {/* back arm hanging to the knees */}
        <path d={`M 34 -700 C 60 -600 66 ${-470 + sw} 58 ${-330 + sw}`} stroke={C.bg} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d={`M 58 ${-330 + sw} l -8 46 M 58 ${-330 + sw} l 6 50 M 58 ${-330 + sw} l 18 40`} stroke={C.bg} strokeWidth={6} strokeLinecap="round" />
        {/* neck → hooked wick head */}
        <path
          d="M 30 -740 C 50 -800 60 -860 96 -890 C 140 -924 190 -910 200 -864 C 206 -836 190 -810 170 -808"
          stroke={C.bg}
          strokeWidth={30}
          fill="none"
          strokeLinecap="round"
        />
        <path d="M 170 -808 C 160 -806 154 -800 156 -792" stroke={C.bg} strokeWidth={14} fill="none" strokeLinecap="round" />
        {/* front arm, can reach forward */}
        <g transform="translate(40 -716)">
          <path
            d={`M0 0 C ${30 + reachA} 100 ${50 + reachA * 2} ${210 - reachA} ${30 + reachA * 3.2} ${330 - reachA * 2.4 - sw}`}
            stroke={C.bg}
            strokeWidth={14}
            fill="none"
            strokeLinecap="round"
          />
          <g transform={`translate(${30 + reachA * 3.2} ${330 - reachA * 2.4 - sw})`}>
            <path d="M0 0 l -6 54 M0 0 l 8 58 M0 0 l 22 48 M0 0 l 30 34" stroke={C.bg} strokeWidth={6} strokeLinecap="round" />
          </g>
        </g>
      </g>
      {/* ember + smoke (outside rim filter so they stay crisp) */}
      <g transform={`rotate(${sway} 0 -400)`}>
        <circle cx={156} cy={-790} r={34 * ember} fill="url(#haloRed)" />
        <circle cx={156} cy={-790} r={7} fill={C.red} opacity={0.6 + 0.4 * ember} />
        <circle cx={156} cy={-790} r={3} fill={fg(0.9)} opacity={ember} />
        <path
          d={`M 156 -796 C ${146 + wobble(f, 2) * 10} -840 ${170 + wobble(f, 4) * 12} -880 ${150 + wobble(f, 6) * 14} -930 C ${136 + wobble(f, 8) * 10} -970 ${160} -1000 ${150 + wobble(f, 9) * 16} -1040`}
          stroke={fg(0.35)}
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
          filter="url(#blur4)"
        />
      </g>
    </g>
  );
};
