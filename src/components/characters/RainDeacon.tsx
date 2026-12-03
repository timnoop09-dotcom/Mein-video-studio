import React from "react";
import { useCurrentFrame } from "remotion";
import { C, bg, fg, moon, red } from "../../theme";

/**
 * Black umbrella. Origin = canopy apex. r = canopy radius. open 0..1 (closed = furled spike).
 * holes 0..1 burn-through pinholes; hiss 0..1 glowing impact sparks on top; shaft = shaft length below apex.
 */
export const Umbrella: React.FC<{ x: number; y: number; r?: number; open?: number; tilt?: number; holes?: number; hiss?: number; shaft?: number; under?: boolean }> = ({
  x, y, r = 360, open = 1, tilt = 0, holes = 0, hiss = 0, shaft = 520, under = false,
}) => {
  const f = useCurrentFrame();
  const w = r * (0.12 + 0.88 * open);
  const h = r * (0.42 * open + 0.9 * (1 - open));
  const ribs = 8;
  const edge = Array.from({ length: ribs + 1 }).map((_, i) => {
    const t = i / ribs;
    return { x: -w + 2 * w * t, y: h - Math.sin(Math.PI * t) * h * 0.08 };
  });
  const scallop = edge.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `Q ${(edge[i - 1].x + p.x) / 2} ${p.y - 26 * open} ${p.x} ${p.y}`)).join(" ");
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      {/* shaft + J handle */}
      <path d={`M 0 -30 L 0 ${shaft}`} stroke="#18161C" strokeWidth={12} />
      <path d={`M 0 ${shaft} q 0 50 -40 50 q -30 0 -34 -30`} stroke="#3A2A20" strokeWidth={16} fill="none" strokeLinecap="round" />
      <g filter="url(#rim)">
        <path d={`M 0 0 C ${-w * 0.5} ${h * 0.05} ${-w * 0.95} ${h * 0.5} ${-w} ${h} ${scallop.replace(/^M [^ ]+ [^ ]+/, "")} C ${w * 0.95} ${h * 0.5} ${w * 0.5} ${h * 0.05} 0 0 Z`} fill={under ? "#1E1C28" : "#0E0D12"} />
      </g>
      {under &&
        edge.map((p, i) => <path key={i} d={`M 0 ${h * 0.25} L ${p.x} ${p.y}`} stroke={fg(0.22)} strokeWidth={5} />)}
      {!under &&
        edge.slice(1, -1).map((p, i) => <path key={i} d={`M 0 0 Q ${p.x * 0.6} ${h * 0.25} ${p.x} ${p.y}`} stroke={fg(0.1)} strokeWidth={3} fill="none" />)}
      <path d="M 0 0 L 0 -46" stroke="#18161C" strokeWidth={10} strokeLinecap="round" />
      {/* burn holes: light leaking through */}
      {holes > 0 &&
        Array.from({ length: 14 }).map((_, i) => {
          const t = (i * 0.618) % 1;
          const hx = (-0.8 + 1.6 * t) * w;
          const hy = h * (0.2 + 0.7 * ((i * 0.37) % 1));
          const s = Math.max(0, holes * 14 - i) / 1;
          if (s <= 0) return null;
          const rr = Math.min(1, s) * (6 + (i % 3) * 4);
          return (
            <g key={i}>
              <circle cx={hx} cy={hy} r={rr * 2.4} fill={red(0.35)} filter="url(#blur4)" />
              <circle cx={hx} cy={hy} r={rr} fill={moon(0.9)} />
            </g>
          );
        })}
      {/* hiss sparks where drops hit */}
      {hiss > 0 &&
        Array.from({ length: 10 }).map((_, i) => {
          const ph = (f * 0.11 + i * 0.37) % 1;
          const hx = (-0.85 + 1.7 * ((i * 0.43) % 1)) * w;
          const hy = h * 0.15 + Math.abs(hx / w) * h * 0.6 - 10;
          return (
            <g key={i} opacity={hiss * (1 - ph)}>
              <circle cx={hx} cy={hy} r={6 + ph * 18} fill="none" stroke={red(0.9)} strokeWidth={4} />
              <circle cx={hx} cy={hy} r={5 * (1 - ph)} fill={red(0.9)} />
              <path d={`M ${hx} ${hy} q ${8 - ph * 16} ${-30 * ph} ${0} ${-60 * ph}`} stroke={fg(0.35)} strokeWidth={4} fill="none" />
            </g>
          );
        })}
    </g>
  );
};

/**
 * The Rain Deacon (M-10): an impossibly tall churchman in a soaked black cassock and wide-brimmed hat.
 * His face is a hollow of shadow with two pale pinpoint eyes; long black gloves; always carries a huge umbrella.
 * Front view. Origin = between the feet. Height ≈ 1060 (hat top) at scale 1.
 * umbrella 0..1 open (held in his right hand = screen left), reach 0..1 (left hand reaching forward/up), smoke 0..1 (glove smokes).
 */
export const RainDeacon: React.FC<{
  x: number;
  y: number;
  scale?: number;
  umbrella?: number;
  holdUmbrella?: boolean;
  reach?: number;
  eyes?: number;
  smoke?: number;
  mode?: "full" | "shadow";
  opacity?: number;
  tilt?: number;
  drip?: boolean;
}> = ({ x, y, scale = 1, umbrella = 1, holdUmbrella = true, reach = 0, eyes = 0.7, smoke = 0, mode = "full", opacity = 1, tilt = 0, drip = true }) => {
  const f = useCurrentFrame();
  const sh = mode === "shadow";
  const cloth = sh ? C.bg : "#121117";
  const clothL = sh ? C.bg : "#24222C";
  const br = Math.sin(f * 0.05) * 3;
  const lh = { x: -120 - 40 * reach, y: -470 - 220 * reach };
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {!sh && <ellipse cx={0} cy={6} rx={170} ry={20} fill={bg(0.6)} />}
      <g transform={`rotate(${tilt} 0 -500)`}>
        {/* umbrella held overhead in his right hand (screen left) */}
        {holdUmbrella && <Umbrella x={-40} y={-1180} r={400} open={umbrella} shaft={560} />}
        <g filter={sh ? undefined : "url(#rimR)"}>
          {/* cassock */}
          <path d={`M -86 ${-860 + br} C -110 -640 -150 -300 -170 0 L 170 0 C 150 -300 110 -640 86 ${-860 + br} Q 0 ${-890 + br} -86 ${-860 + br} Z`} fill={cloth} />
          {/* arms */}
          <path d={`M -76 ${-840 + br} Q -120 -760 -60 ${-640}`} stroke={cloth} strokeWidth={46} fill="none" strokeLinecap="round" />
          <path d={`M 76 ${-840 + br} Q ${100 + 20 * reach} ${-720 - 60 * reach} ${-lh.x * 0.2 + 40} ${lh.y + 40}`} stroke={cloth} strokeWidth={46} fill="none" strokeLinecap="round" />
          {/* gloved hands */}
          <g transform={`translate(-46 -630)`}>
            <ellipse cx={0} cy={0} rx={26} ry={30} fill={sh ? C.bg : "#08080B"} />
          </g>
          <g transform={`translate(${-lh.x * 0.2 + 40} ${lh.y + 40}) rotate(${-30 * reach})`}>
            <ellipse cx={0} cy={0} rx={26} ry={30} fill={sh ? C.bg : "#08080B"} />
            {[-14, -5, 5, 14].map((dx, i) => (
              <path key={i} d={`M ${dx} 18 l ${dx * 0.4} ${60 + (i === 1 || i === 2 ? 14 : 0)}`} stroke={sh ? C.bg : "#08080B"} strokeWidth={10} strokeLinecap="round" />
            ))}
          </g>
          {/* head + hat */}
          <ellipse cx={0} cy={-930 + br} rx={58} ry={70} fill={sh ? C.bg : "#050508"} />
          <ellipse cx={0} cy={-978 + br} rx={170} ry={26} fill={cloth} />
          <path d={`M -80 ${-984 + br} L -70 ${-1060 + br} Q 0 ${-1076 + br} 70 ${-1060 + br} L 80 ${-984 + br} Z`} fill={cloth} />
        </g>
        {!sh && (
          <g>
            {/* white collar band */}
            <rect x={-24} y={-866 + br} width={48} height={14} fill={fg(0.85)} />
            {/* buttons */}
            {Array.from({ length: 12 }).map((_, i) => (
              <circle key={i} cx={0} cy={-820 + i * 64 + br * 0.5} r={6} fill={clothL} />
            ))}
            <path d={`M 0 ${-850 + br} L 0 0`} stroke={clothL} strokeWidth={3} />
            {/* hat band shine */}
            <path d={`M -70 ${-1000 + br} Q 0 ${-1012 + br} 70 ${-1000 + br}`} stroke={fg(0.18)} strokeWidth={6} fill="none" />
            {/* pinpoint eyes in the shadow */}
            {[-18, 18].map((ex) => (
              <g key={ex}>
                <circle cx={ex} cy={-930 + br} r={10} fill={moon(0.3 * eyes)} filter="url(#blur4)" />
                <circle cx={ex} cy={-930 + br} r={3.5} fill={moon(0.4 + 0.6 * eyes)} />
              </g>
            ))}
            {/* water dripping from the hem */}
            {drip &&
              [-140, -60, 40, 120].map((dx, i) => {
                const ph = (f * 0.04 + i * 0.27) % 1;
                return <ellipse key={i} cx={dx} cy={-4 + ph * 40} rx={3} ry={6} fill={moon(0.6 * (1 - ph))} />;
              })}
            {/* glove smoke */}
            {smoke > 0 &&
              [0, 1, 2, 3].map((i) => {
                const ph = (f * 0.03 + i * 0.25) % 1;
                return (
                  <ellipse key={i} cx={-lh.x * 0.2 + 40 + Math.sin(ph * 6 + i) * 20} cy={lh.y + 20 - ph * 220} rx={20 + ph * 40} ry={14 + ph * 26} fill={fg(0.22 * smoke * (1 - ph))} filter="url(#blur4)" />
                );
              })}
            {smoke > 0 && <circle cx={-lh.x * 0.2 + 40} cy={lh.y + 40} r={10} fill={red(0.8 * smoke)} />}
          </g>
        )}
      </g>
    </g>
  );
};
