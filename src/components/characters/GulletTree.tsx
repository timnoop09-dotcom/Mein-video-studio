import React from "react";
import { useCurrentFrame } from "remotion";
import { C, amber, bg, fg, moss, red } from "../../theme";

/**
 * The Gullet Tree (M-06): an ancient hollow oak whose trunk splits into a vertical throat
 * lined with bark teeth, glowing ember-red inside. Knot-eyes, branch-arms, root-fingers, moss.
 * Origin = base of the trunk. Height ≈ 1100, crown width ≈ 1000 at scale 1.
 * open 0..1: throat opening; glow 0..1: inner fire; eyes 0..1: knot eyes; reach 0..1: root fingers crawl outward.
 * mode "shadow": flat silhouette (distant hill).
 */
export const GulletTree: React.FC<{
  x: number;
  y: number;
  scale?: number;
  open?: number;
  glow?: number;
  eyes?: number;
  reach?: number;
  sway?: number;
  mode?: "full" | "shadow";
  opacity?: number;
  inside?: React.ReactNode;
}> = ({ x, y, scale = 1, open = 0.3, glow = 0.5, eyes = 0.5, reach = 0, sway = 1, mode = "full", opacity = 1, inside }) => {
  const f = useCurrentFrame();
  const sh = mode === "shadow";
  const bark = sh ? C.bg : "#2B2018";
  const barkL = sh ? C.bg : "#4A3828";
  const sw = Math.sin(f * 0.025) * 3 * sway;
  const w = 70 + open * 70; // throat half-width
  const breathe = Math.sin(f * 0.05) * 6 * open;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {/* roots / fingers */}
      {[-1, 1].map((s) =>
        [0, 1, 2].map((i) => {
          const L = 220 + i * 80 + reach * (260 + i * 60);
          return (
            <path
              key={`${s}${i}`}
              d={`M ${s * (60 + i * 30)} -20 C ${s * (140 + i * 40)} ${10 + i * 6} ${s * (L * 0.6)} ${-10 + i * 12} ${s * L} ${14 + i * 10 + Math.sin(f * 0.08 + i) * 6 * reach}`}
              stroke={bark}
              strokeWidth={34 - i * 7}
              fill="none"
              strokeLinecap="round"
            />
          );
        }),
      )}
      <g transform={`rotate(${sw * 0.3} 0 0)`} filter={sh ? undefined : "url(#rim)"}>
        {/* trunk */}
        <path d="M -230 0 C -200 -200 -170 -380 -150 -560 C -140 -640 -120 -700 -100 -760 L 100 -760 C 120 -700 140 -640 150 -560 C 170 -380 200 -200 230 0 Z" fill={bark} />
        {/* bark furrows */}
        {!sh &&
          [-150, -100, 100, 150, -190, 190].map((bx, i) => (
            <path key={i} d={`M ${bx} -20 C ${bx * 0.9} -200 ${bx * 0.85} -400 ${bx * 0.7} -700`} stroke={barkL} strokeWidth={8} fill="none" opacity={0.7} />
          ))}
        {/* branch arms */}
        {[
          `M -110 -720 C -260 -820 -380 -860 -500 -1000`,
          `M -90 -740 C -160 -900 -150 -1000 -220 -1120`,
          `M 100 -730 C 240 -800 380 -880 480 -1020`,
          `M 80 -750 C 140 -900 200 -980 180 -1130`,
          `M -300 -840 C -380 -820 -440 -780 -520 -790`,
          `M 300 -850 C 380 -840 450 -800 540 -830`,
        ].map((d, i) => (
          <path key={i} d={d} stroke={bark} strokeWidth={i < 4 ? 52 - i * 6 : 22} fill="none" strokeLinecap="round" transform={`rotate(${sw * (i % 2 ? 1 : -1)} 0 -760)`} />
        ))}
        {/* twig claws */}
        {[
          [-500, -1000], [-220, -1120], [480, -1020], [180, -1130], [-520, -790], [540, -830],
        ].map(([tx, ty], i) => (
          <g key={i} transform={`rotate(${sw * (i % 2 ? 1 : -1)} 0 -760)`}>
            {[-30, 0, 30].map((a) => (
              <path key={a} d={`M ${tx} ${ty} l ${Math.sin(((a + (tx > 0 ? 20 : -20)) * Math.PI) / 180) * 80} ${-Math.cos((a * Math.PI) / 180) * 80}`} stroke={bark} strokeWidth={9} strokeLinecap="round" />
            ))}
          </g>
        ))}
        {/* sparse moss clumps (no leaves) */}
        {!sh &&
          [[-180, -540], [160, -460], [-120, -260], [190, -220], [-60, -740], [70, -760]].map(([mx, my], i) => (
            <ellipse key={i} cx={mx} cy={my} rx={34} ry={14} fill={moss(0.55)} />
          ))}
        {/* the throat */}
        <path d={`M 0 -640 C ${w} -560 ${w + 16 + breathe} -300 ${w * 0.6} -60 C 30 -40 -30 -40 ${-w * 0.6} -60 C ${-w - 16 - breathe} -300 ${-w} -560 0 -640 Z`} fill={sh ? red(0.35 * glow) : bg(1)} />
        {!sh && (
          <g>
            <path d={`M 0 -600 C ${w * 0.7} -520 ${w * 0.7} -300 ${w * 0.4} -90 C 20 -80 -20 -80 ${-w * 0.4} -90 C ${-w * 0.7} -300 ${-w * 0.7} -520 0 -600 Z`} fill={red(0.25 + 0.45 * glow)} filter="url(#blur12)" />
            <ellipse cx={0} cy={-320} rx={w * 0.4} ry={200} fill={amber(0.3 * glow)} filter="url(#blur12)" />
            {inside}
            {/* bark teeth along both lips */}
            {Array.from({ length: 9 }).map((_, i) => {
              const t = i / 8;
              const yy = -600 + t * 520;
              const edge = Math.sin(Math.PI * (0.1 + t * 0.85)) * (w + 8);
              return (
                <g key={i}>
                  <path d={`M ${-edge - 4} ${yy - 16} L ${-edge + 26 + open * 8} ${yy} L ${-edge - 4} ${yy + 16} Z`} fill={fg(0.78)} />
                  <path d={`M ${edge + 4} ${yy - 16} L ${edge - 26 - open * 8} ${yy} L ${edge + 4} ${yy + 16} Z`} fill={fg(0.78)} />
                </g>
              );
            })}
          </g>
        )}
        {/* knot eyes */}
        {[-70, 70].map((ex) => (
          <g key={ex}>
            <ellipse cx={ex} cy={-700} rx={26} ry={18} fill={sh ? C.bg : barkL} />
            <ellipse cx={ex} cy={-700} rx={14} ry={9} fill={C.bg} />
            <circle cx={ex} cy={-700} r={14} fill={amber(0.4 * eyes)} filter="url(#blur4)" />
            <circle cx={ex} cy={-700} r={4.5} fill={amber(0.5 + 0.5 * eyes)} />
          </g>
        ))}
      </g>
    </g>
  );
};
