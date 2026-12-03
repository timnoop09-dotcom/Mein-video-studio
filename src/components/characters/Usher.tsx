import React from "react";
import { useCurrentFrame } from "remotion";
import { C, amber, bg, cyan, fg, red, teal } from "../../theme";

/**
 * The Drowned Usher (M-08): a 1950s cinema usher, soaked through.
 * Pillbox hat (red velvet, gold band), double-breasted jacket with gold buttons
 * and epaulettes, pale blue-grey skin, hollow eyes with a cyan glint,
 * river weed on the shoulders, water dripping off every edge.
 * Origin = between the feet. Height ≈ 820 at scale 1.
 *
 * beam: flashlight on 0..1 (held in his right hand = screen right),
 * beamAngle: degrees, 0 = straight right, 90 = straight down.
 * reach: left arm extended forward/out (0..1). mode "shadow" = dark silhouette with glowing eyes.
 */
export const Usher: React.FC<{
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  beam?: number;
  beamAngle?: number;
  reach?: number;
  eyes?: number;
  mode?: "full" | "shadow";
  opacity?: number;
  puddle?: number;
  tilt?: number;
}> = ({ x, y, scale = 1, flip = false, beam = 0, beamAngle = 20, reach = 0, eyes = 0.6, mode = "full", opacity = 1, puddle = 1, tilt = 0 }) => {
  const f = useCurrentFrame();
  const sh = mode === "shadow";
  const breath = Math.sin(f * 0.09) * 3;
  const sway = Math.sin(f * 0.045) * 1.5 + tilt;
  const skin = sh ? C.bg : "#B8C9D6";
  const skinDark = sh ? C.bg : "#8EA3B4";
  const cloth = sh ? C.bg : "#141A2C";
  const gold = sh ? bg(1) : amber(0.95);
  const hat = sh ? C.bg : red(0.85);
  // left arm (screen left) pose
  const ra = (-25 - reach * 60) * (Math.PI / 180);
  const elx = -78 + Math.sin(ra) * 120;
  const ely = -540 + Math.cos(ra) * 120;
  const hlx = elx + Math.sin(ra - 0.2 - reach * 0.5) * 115;
  const hly = ely + Math.cos(ra - 0.2 - reach * 0.5) * 115;
  const drops = [
    [-60, -300], [55, -310], [-90, -470], [96, -470], [-30, -700], [30, -705], [0, -40], [-50, -40],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {/* puddle */}
      <ellipse cx={0} cy={4} rx={150 * puddle} ry={22 * puddle} fill={teal(0.35)} />
      <ellipse cx={0} cy={4} rx={(60 + ((f * 2) % 90)) * puddle} ry={(9 + ((f * 2) % 90) * 0.15) * puddle} fill="none" stroke={cyan(0.5 * (1 - ((f * 2) % 90) / 90))} strokeWidth={3} />
      {/* flashlight beam (behind body) */}
      {beam > 0 && (
        <g transform={`translate(120 -500) rotate(${beamAngle})`} opacity={beam}>
          <path d="M 20 -14 L 900 -170 L 900 170 L 20 14 Z" fill={cyan(0.18)} />
          <path d="M 20 -8 L 900 -80 L 900 80 L 20 8 Z" fill={cyan(0.2)} />
        </g>
      )}
      <g transform={`rotate(${sway} 0 -400)`} filter={sh ? "url(#rimScreen)" : "url(#rim)"}>
        {/* legs */}
        <path d="M -64 -320 L -4 -320 L -8 -6 L -60 -6 Z" fill={cloth} />
        <path d="M 4 -320 L 64 -320 L 60 -6 L 8 -6 Z" fill={cloth} />
        <path d="M -62 -300 L -58 -10" stroke={gold} strokeWidth={6} />
        <path d="M 62 -300 L 58 -10" stroke={gold} strokeWidth={6} />
        <path d="M -66 -10 L -6 -10 L -2 6 L -74 6 Z" fill={C.bg} />
        <path d="M 6 -10 L 66 -10 L 74 6 L 2 6 Z" fill={C.bg} />
        {/* left arm */}
        <path d={`M -78 ${-540 + breath} L ${elx} ${ely} L ${hlx} ${hly}`} stroke={cloth} strokeWidth={40} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={hlx} cy={hly} r={20} fill={skin} />
        {/* jacket */}
        <path d={`M -96 ${-560 + breath} C -110 -480 -112 -360 -110 -270 L -40 -282 L 0 -300 L 40 -282 L 110 -270 C 112 -360 110 -480 96 ${-560 + breath} Q 0 ${-590 + breath} -96 ${-560 + breath} Z`} fill={cloth} />
        {!sh && <path d={`M -96 ${-560 + breath} C -110 -480 -108 -380 -100 -300 L -70 -300 C -76 -400 -72 -500 -60 ${-570 + breath} Z`} fill={cyan(0.1)} />}
        {/* wet sheen streaks */}
        {!sh && [-60, -20, 30, 70].map((sx, i) => <path key={i} d={`M ${sx} -540 q ${6 - i * 3} 110 0 220`} stroke={cyan(0.16)} strokeWidth={6} fill="none" />)}
        {/* double-breasted buttons */}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <circle cx={-26} cy={-500 + i * 60 + breath * 0.5} r={8} fill={gold} />
            <circle cx={26} cy={-500 + i * 60 + breath * 0.5} r={8} fill={gold} />
          </g>
        ))}
        {/* epaulettes */}
        <rect x={-110} y={-574 + breath} width={56} height={16} rx={6} fill={gold} />
        <rect x={54} y={-574 + breath} width={56} height={16} rx={6} fill={gold} />
        {/* right arm holding the flashlight */}
        <path d={`M 80 ${-540 + breath} L 112 -440 L 116 -505`} stroke={cloth} strokeWidth={40} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x={100} y={-530} width={22} height={10} fill={gold} />
        <g transform={`translate(120 -500) rotate(${beamAngle})`}>
          <rect x={-34} y={-14} width={64} height={28} rx={6} fill={sh ? C.bg : fg(0.55)} />
          <rect x={26} y={-18} width={14} height={36} rx={4} fill={beam > 0 ? cyan(0.95) : fg(0.4)} />
        </g>
        <circle cx={118} cy={-500} r={18} fill={skin} />
        {/* river weed over the shoulders */}
        {!sh && (
          <g stroke={teal(0.9)} strokeWidth={7} fill="none" strokeLinecap="round">
            <path d={`M -90 ${-566 + breath} C -100 -520 -120 -480 -110 ${-430 + Math.sin(f * 0.07) * 6}`} />
            <path d={`M -70 ${-570 + breath} C -64 -530 -84 -500 -74 ${-462 + Math.sin(f * 0.08 + 1) * 5}`} />
            <path d={`M 84 ${-568 + breath} C 96 -520 92 -490 104 ${-450 + Math.sin(f * 0.06 + 2) * 6}`} />
          </g>
        )}
        {/* neck + head */}
        <path d={`M -18 ${-612 + breath} L 18 ${-612 + breath} L 22 ${-566 + breath} L -22 ${-566 + breath} Z`} fill={skin} />
        <path d={`M -30 ${-572 + breath} L 0 ${-548 + breath} L 30 ${-572 + breath}`} stroke={sh ? C.bg : fg(0.85)} strokeWidth={8} fill="none" />
        <g transform={`translate(0 ${-680 + breath}) rotate(${Math.sin(f * 0.03) * 3 - 4})`}>
          <ellipse cx={0} cy={0} rx={56} ry={70} fill={skin} />
          {!sh && <path d="M -56 0 C -50 50 -20 70 0 70 C -30 50 -44 20 -44 -10 Z" fill={skinDark} opacity={0.7} />}
          {/* wet hair strands under the hat */}
          <path d="M -54 -24 C -50 10 -58 30 -46 50 M 52 -22 C 56 4 48 30 58 46" stroke={sh ? C.bg : bg(0.85)} strokeWidth={9} fill="none" strokeLinecap="round" />
          {/* gaunt drowned face: sunken sockets, tiny cold glints */}
          {!sh && (
            <g>
              <ellipse cx={-20} cy={-8} rx={18} ry={14} fill={skinDark} />
              <ellipse cx={20} cy={-8} rx={18} ry={14} fill={skinDark} />
              <path d="M -38 -24 Q -20 -32 -4 -22 M 4 -22 Q 20 -32 38 -24" stroke={bg(0.75)} strokeWidth={5} fill="none" strokeLinecap="round" />
              <path d="M 0 -10 L -6 22 L 6 24" stroke={skinDark} strokeWidth={4} fill="none" strokeLinejoin="round" />
              <path d="M -40 14 Q -32 34 -22 40 M 40 14 Q 32 34 22 40" stroke={skinDark} strokeWidth={4} fill="none" />
            </g>
          )}
          <ellipse cx={-20} cy={-6} rx={10} ry={7} fill={C.bg} />
          <ellipse cx={20} cy={-6} rx={10} ry={7} fill={C.bg} />
          <circle cx={-18} cy={-6} r={8} fill={cyan(0.3 * eyes)} filter="url(#blur4)" />
          <circle cx={22} cy={-6} r={8} fill={cyan(0.3 * eyes)} filter="url(#blur4)" />
          <circle cx={-18} cy={-6} r={2.6} fill={cyan(0.5 + 0.5 * eyes)} />
          <circle cx={22} cy={-6} r={2.6} fill={cyan(0.5 + 0.5 * eyes)} />
          {/* slack mouth, water running from the corner */}
          <path d="M -16 40 Q 0 46 18 38" stroke={sh ? cyan(0.35) : bg(0.85)} strokeWidth={5} fill="none" strokeLinecap="round" />
          {!sh && <path d={`M 18 40 q 4 ${12 + (f % 20)} 0 ${30 + (f % 20)}`} stroke={cyan(0.7)} strokeWidth={4} fill="none" />}
          {/* pillbox hat */}
          <path d="M -50 -54 L -44 -100 L 44 -100 L 50 -54 Z" fill={hat} />
          <rect x={-50} y={-64} width={100} height={12} fill={gold} />
          <path d="M -50 -54 Q -60 0 -40 40" stroke={gold} strokeWidth={3} fill="none" />
        </g>
      </g>
      {/* drips falling off the body */}
      {drops.map(([dx, dy], i) => {
        const t = ((f + i * 11) % 34) / 34;
        const yy = dy + t * Math.min(320, -dy);
        return <ellipse key={i} cx={dx} cy={yy} rx={4} ry={7} fill={cyan(0.85 * (1 - t * 0.6))} />;
      })}
    </g>
  );
};
