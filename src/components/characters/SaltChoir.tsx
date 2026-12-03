import React from "react";
import { useCurrentFrame } from "remotion";
import { C, bg, fg, moon, red, teal } from "../../theme";

/**
 * A singer of the Salt Choir (M-01): drowned choristers crusted in sea salt, in white robes that never dry.
 * Chalk-white crystalline skin, wet black hair with kelp, eyes sealed with salt, a round black singing mouth.
 * Front view. Origin = between the feet (hidden under the robe). Height ≈ 760 at scale 1.
 * mouth 0..1 (open O), eyes "sealed" | "hollow", sway: phase offset, wet: drips.
 */
export const SaltSinger: React.FC<{
  x: number;
  y: number;
  scale?: number;
  mouth?: number;
  eyes?: "sealed" | "hollow";
  phase?: number;
  mode?: "full" | "shadow";
  opacity?: number;
  wet?: boolean;
  arms?: number;
  rim?: string;
}> = ({ x, y, scale = 1, mouth = 0.7, eyes = "sealed", phase = 0, mode = "full", opacity = 1, wet = true, arms = 0, rim = "rimR" }) => {
  const f = useCurrentFrame();
  const sh = mode === "shadow";
  const sway = Math.sin(f * 0.04 + phase) * 3;
  const skin = sh ? C.bg : "#E8EEF0";
  const skinD = sh ? C.bg : "#B8C6CC";
  const robe = sh ? C.bg : "#DCE3E6";
  const robeD = sh ? C.bg : "#9FB0B8";
  const hair = sh ? C.bg : "#0C1416";
  const mo = 0.35 + 0.65 * mouth * (0.85 + 0.15 * Math.sin(f * 0.12 + phase));
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <g transform={`rotate(${sway} 0 -300)`} filter={sh || rim === "none" ? undefined : `url(#${rim})`}>
        {/* robe */}
        <path d="M -80 -560 C -120 -400 -150 -200 -170 0 L 170 0 C 150 -200 120 -400 80 -560 Q 0 -590 -80 -560 Z" fill={robe} />
        {!sh &&
          [-110, -50, 10, 70, 120].map((rx, i) => (
            <path key={i} d={`M ${rx * 0.4} -540 C ${rx * 0.6} -360 ${rx * 0.85} -180 ${rx} 0`} stroke={robeD} strokeWidth={4} fill="none" />
          ))}
        {/* sleeves + hands clasped (or raised) */}
        <path d={`M -76 -540 Q -120 -420 ${-40 - 60 * arms} ${-330 - 200 * arms}`} stroke={robe} strokeWidth={40} fill="none" strokeLinecap="round" />
        <path d={`M 76 -540 Q 120 -420 ${40 + 60 * arms} ${-330 - 200 * arms}`} stroke={robe} strokeWidth={40} fill="none" strokeLinecap="round" />
        <circle cx={-34 - 60 * arms} cy={-320 - 200 * arms} r={18} fill={skin} />
        <circle cx={34 + 60 * arms} cy={-320 - 200 * arms} r={18} fill={skin} />
        {/* neck + head */}
        <rect x={-18} y={-620} width={36} height={70} fill={skinD} />
        <g transform={`translate(0 -680) rotate(${-8 + Math.sin(f * 0.03 + phase) * 3})`}>
          <path d="M -70 -10 C -80 -90 -40 -120 0 -120 C 40 -120 80 -90 70 -10 L 76 120 L 50 60 L 40 140 L 20 70 L -10 150 L -30 70 L -50 130 L -60 60 L -78 110 Z" fill={hair} />
          <ellipse cx={0} cy={0} rx={56} ry={72} fill={skin} />
          {!sh && (
            <g>
              {/* salt crystals */}
              {[[-30, -44], [26, -50], [-40, 20], [36, 26], [0, -60], [-14, 48], [20, 52]].map(([cx, cy], i) => (
                <path key={i} d={`M ${cx} ${cy - 6} l 5 6 l -5 6 l -5 -6 Z`} fill={fg(0.9)} />
              ))}
              <path d="M -56 -14 C -40 -40 -10 -50 0 -46 C 10 -50 40 -40 56 -14 C 50 -64 30 -86 0 -86 C -30 -86 -50 -64 -56 -14 Z" fill={hair} />
              {/* kelp strand */}
              <path d="M 40 -60 q 30 40 10 90 q -14 40 14 90" stroke={teal(0.6)} strokeWidth={6} fill="none" />
              {eyes === "sealed"
                ? [-22, 22].map((ex) => <path key={ex} d={`M ${ex - 14} -6 Q ${ex} 2 ${ex + 14} -6`} stroke={skinD} strokeWidth={4} fill="none" strokeLinecap="round" />)
                : [-22, 22].map((ex) => (
                    <g key={ex}>
                      <ellipse cx={ex} cy={-6} rx={12} ry={14} fill={C.bg} />
                      <circle cx={ex} cy={-4} r={3} fill={moon(0.9)} />
                    </g>
                  ))}
              {/* singing mouth */}
              <ellipse cx={0} cy={36} rx={12 + 6 * mo} ry={10 + 22 * mo} fill={"#050608"} />
              <ellipse cx={0} cy={36} rx={14 + 6 * mo} ry={12 + 22 * mo} fill="none" stroke={fg(0.85)} strokeWidth={3} />
              {/* drips */}
              {wet &&
                [-40, 0, 44].map((dx, i) => {
                  const ph = (f * 0.03 + i * 0.33 + phase) % 1;
                  return <ellipse key={i} cx={dx} cy={70 + ph * 80} rx={2.5} ry={5} fill={moon(0.7 * (1 - ph))} />;
                })}
            </g>
          )}
        </g>
        {!sh && wet && <path d="M -170 0 Q 0 20 170 0" stroke={teal(0.4)} strokeWidth={8} fill="none" />}
      </g>
      {!sh && <ellipse cx={0} cy={4} rx={180} ry={18} fill={bg(0.4)} />}
    </g>
  );
};

/** Three singers grouped (wheel rise / verdict). */
export const SaltChoir: React.FC<{ x: number; y: number; scale?: number; mouth?: number; eyes?: "sealed" | "hollow" }> = ({ x, y, scale = 1, mouth = 0.8, eyes = "sealed" }) => (
  <g>
    <SaltSinger x={x - 250 * scale} y={y - 40 * scale} scale={scale * 0.85} mouth={mouth} eyes={eyes} phase={1.3} />
    <SaltSinger x={x + 250 * scale} y={y - 40 * scale} scale={scale * 0.85} mouth={mouth} eyes={eyes} phase={2.6} />
    <SaltSinger x={x} y={y} scale={scale} mouth={mouth} eyes={eyes} />
    {eyes === "hollow" && <ellipse cx={x} cy={y - 650 * scale} rx={260 * scale} ry={200 * scale} fill={red(0.08)} />}
  </g>
);
