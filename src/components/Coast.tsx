import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, fg, moon, red } from "../theme";

/** Episode 9 (Salt Choir) set pieces: night sea, cliff, doorless chapel, salt line, voice lanes, recorder phone, folded robe. */

/** Moonlit sea from horizon y down; with moon glitter path at mx. */
export const NightSea: React.FC<{ y: number; mx?: number; moonY?: number; glow?: number }> = ({ y, mx = 760, moonY, glow = 0 }) => {
  const f = useCurrentFrame();
  const my = moonY ?? y - 520;
  return (
    <g>
      <rect x={-600} y={-300} width={2300} height={y + 300} fill="#0C1220" />
      <rect x={-600} y={-300} width={2300} height={y + 300} fill="url(#sky)" opacity={0.5} />
      {Array.from({ length: 40 }).map((_, i) => (
        <circle key={i} cx={-200 + random(`ns${i}`) * 1500} cy={random(`ny${i}`) * (y - 100)} r={1.5 + random(`nr${i}`) * 2} fill={fg(0.6)} />
      ))}
      <circle cx={mx} cy={my} r={70} fill="#DCE6F2" />
      <circle cx={mx} cy={my} r={260} fill="url(#haloCold)" opacity={0.7} />
      <rect x={-600} y={y} width={2300} height={2000} fill="#0A1420" />
      {Array.from({ length: 22 }).map((_, i) => {
        const yy = y + 10 + i * i * 3.2;
        const w = 30 + i * 9;
        const off = Math.sin(f * 0.06 + i * 1.7) * (10 + i * 2);
        return <rect key={i} x={mx - w / 2 + off} y={yy} width={w} height={3 + i * 0.25} fill={moon(0.55 - i * 0.02)} />;
      })}
      {Array.from({ length: 10 }).map((_, i) => (
        <path key={i} d={`M -600 ${y + 30 + i * i * 12} Q 540 ${y + 22 + i * i * 12 + Math.sin(f * 0.04 + i) * 6} 1700 ${y + 30 + i * i * 12}`} stroke={moon(0.07)} strokeWidth={3} fill="none" />
      ))}
      {glow > 0 && <ellipse cx={540} cy={y + 120} rx={700} ry={140} fill={moon(0.25 * glow)} filter="url(#blur30)" />}
    </g>
  );
};

/** Cliff mass rising at the left with a flat top at cy. */
export const Cliff: React.FC<{ cx?: number; cy: number; edge?: number }> = ({ cy, edge = 620 }) => (
  <g filter="url(#rim)">
    <path d={`M -600 ${cy} L ${edge - 60} ${cy} C ${edge} ${cy + 40} ${edge - 10} ${cy + 200} ${edge + 40} ${cy + 340} C ${edge + 90} ${cy + 520} ${edge + 60} ${cy + 800} ${edge + 140} ${cy + 1400} L -600 ${cy + 1400} Z`} fill="#141A1E" />
  </g>
);

/** Small white chapel with NO door (blank wall where it should be). Origin = bottom centre. */
export const Chapel: React.FC<{ x: number; y: number; scale?: number; glow?: number }> = ({ x, y, scale = 1, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {glow > 0 && <ellipse cx={0} cy={-200} rx={400} ry={300} fill="url(#haloCold)" opacity={glow} />}
    <g filter="url(#rim)">
      <rect x={-160} y={-300} width={320} height={300} fill="#C9D2D6" />
      <path d="M -190 -290 L 0 -460 L 190 -290 Z" fill="#8A969C" />
      <rect x={-40} y={-560} width={80} height={140} fill="#C9D2D6" />
      <path d="M -56 -550 L 0 -640 L 56 -550 Z" fill="#8A969C" />
    </g>
    <path d="M 0 -640 L 0 -690 M -20 -670 L 20 -670" stroke={fg(0.6)} strokeWidth={6} />
    {/* where the door should be: bricked-up arch outline */}
    <path d="M -50 0 L -50 -140 Q 0 -200 50 -140 L 50 0" fill="none" stroke={bg(0.25)} strokeWidth={5} strokeDasharray="10 8" />
    {[-120, 120].map((wx) => (
      <path key={wx} d={`M ${wx - 18} -170 L ${wx - 18} -230 Q ${wx} -256 ${wx + 18} -230 L ${wx + 18} -170 Z`} fill={moon(0.35)} />
    ))}
  </g>
);

/** Salt line from x0 to x1 at y. gap 0..1 opens a hole at gx; blow 0..1 scatters grains sideways. */
export const SaltLine: React.FC<{ x0: number; x1: number; y: number; gap?: number; gx?: number; blow?: number; thick?: number }> = ({ x0, x1, y, gap = 0, gx, blow = 0, thick = 18 }) => {
  const g = gx ?? (x0 + x1) / 2;
  const n = Math.floor((x1 - x0) / 7);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const px = x0 + i * 7 + random(`sl${i}`) * 5;
        const dist = Math.abs(px - g);
        const hole = gap > 0 && dist < 70 * gap;
        const by = (random(`sy${i}`) - 0.5) * thick;
        const drift = blow * (60 + random(`sd${i}`) * 200) * (hole ? 2.5 : 0.15);
        const fade = hole ? Math.max(0, 1 - gap * 1.4) : 1;
        return <circle key={i} cx={px + drift} cy={y + by - blow * random(`su${i}`) * 20} r={2.2 + random(`sr${i}`) * 2.5} fill={fg(0.85 * fade)} />;
      })}
    </g>
  );
};

/** Stacked voice lanes (recording view). you = index of your lane; lit 0..1 highlights it. */
export const VoiceLanes: React.FC<{ x: number; y: number; w: number; lanes?: number; you?: number; lit?: number; play?: number }> = ({ x, y, w, lanes = 8, you = 5, lit = 0, play = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: lanes }).map((_, l) => {
        const isYou = l === you;
        const col = isYou && lit > 0 ? red(0.5 + 0.5 * lit) : fg(0.45);
        return (
          <g key={l}>
            {Array.from({ length: 48 }).map((__, i) => {
              const a = Math.abs(Math.sin(i * 0.7 + l * 1.3 + f * 0.15 * play)) * (0.4 + random(`vl${l}-${i}`) * 0.6);
              const h = 6 + a * 34;
              return <rect key={i} x={x + i * (w / 48)} y={y + l * 70 - h / 2} width={w / 48 - 4} height={h} rx={2} fill={col} />;
            })}
            {isYou && lit > 0 && (
              <text x={x + w + 16} y={y + l * 70 + 10} fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={3} fill={C.red} opacity={lit}>
                YOU
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Phone held up showing a voice memo. Origin = centre. */
export const RecorderPhone: React.FC<{ x: number; y: number; scale?: number; progress?: number; title?: string }> = ({ x, y, scale = 1, progress = 0, title = "Voice memo · 00:00" }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={0} rx={420} ry={520} fill="url(#haloCold)" opacity={0.4} />
      <rect x={-200} y={-380} width={400} height={760} rx={50} fill="#0B0B10" stroke={fg(0.25)} strokeWidth={6} filter="url(#rim)" />
      <rect x={-176} y={-350} width={352} height={700} rx={34} fill="#1A2030" />
      <text x={-150} y={-280} fontFamily={FONT} fontWeight={800} fontSize={28} fill={fg(0.9)}>
        {title}
      </text>
      <text x={-150} y={-240} fontFamily={FONT} fontWeight={600} fontSize={22} fill={fg(0.5)}>
        05:12 · cliff cottage
      </text>
      {Array.from({ length: 30 }).map((_, i) => {
        const h = 10 + Math.abs(Math.sin(i * 0.9 + f * 0.2 * (progress > 0 ? 1 : 0))) * 90 * (0.4 + random(`rp${i}`) * 0.6);
        return <rect key={i} x={-150 + i * 10} y={-60 - h / 2} width={6} height={h} rx={3} fill={i / 30 < progress ? red(0.85) : fg(0.5)} />;
      })}
      <rect x={-150} y={60} width={300} height={6} rx={3} fill={fg(0.25)} />
      <rect x={-150} y={60} width={300 * progress} height={6} rx={3} fill={C.red} />
      <circle cx={0} cy={200} r={56} fill={fg(0.9)} />
      {progress > 0 ? <path d="M -16 180 L -16 220 M 16 180 L 16 220" stroke={C.bg} strokeWidth={12} /> : <path d="M -14 176 L 22 200 L -14 224 Z" fill={C.bg} />}
    </g>
  );
};

/** Folded white robe on a rock with a red stitched name tag. */
export const FoldedRobe: React.FC<{ x: number; y: number; scale?: number; name?: string; glow?: number }> = ({ x, y, scale = 1, name = "YOU", glow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {glow > 0 && <ellipse cx={0} cy={-60} rx={300} ry={160} fill="url(#haloCold)" opacity={glow} />}
    <path d="M -260 60 C -240 -40 -120 -60 0 -60 C 140 -60 250 -30 270 60 Z" fill="#2A3034" filter="url(#rim)" />
    <path d="M -180 -50 L 180 -50 L 200 -120 L -200 -120 Z" fill="#DCE3E6" filter="url(#rim)" />
    <path d="M -200 -120 L 200 -120 L 180 -170 L -180 -170 Z" fill="#E8EEF0" />
    <path d="M -180 -170 L 180 -170" stroke={moon(0.5)} strokeWidth={3} />
    <rect x={-70} y={-110} width={140} height={44} rx={4} fill={fg(0.95)} stroke={red(0.85)} strokeWidth={3} strokeDasharray="6 4" />
    <text x={0} y={-80} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} letterSpacing={3} fill={C.red}>
      {name}
    </text>
  </g>
);

/** Wet footprints walking toward (x1,y1); n prints shown progressively by t 0..1. */
export const Footprints: React.FC<{ x0: number; y0: number; x1: number; y1: number; t: number; n?: number }> = ({ x0, y0, x1, y1, t, n = 6 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      if (i / n > t) return null;
      const k = i / (n - 1);
      const px = x0 + (x1 - x0) * k + (i % 2 ? 26 : -26);
      const py = y0 + (y1 - y0) * k;
      const s = 0.6 + 0.6 * k;
      return (
        <g key={i} transform={`translate(${px} ${py}) scale(${s})`}>
          <ellipse cx={0} cy={0} rx={22} ry={40} fill={moon(0.28)} />
          {[-14, -5, 4, 13].map((dx) => (
            <circle key={dx} cx={dx} cy={-50} r={6} fill={moon(0.28)} />
          ))}
        </g>
      );
    })}
  </g>
);

/** amber window light spilling (helper for interior scenes) */
export const WarmSpill: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => <rect x={x} y={y} width={w} height={h} fill={amber(0.12)} />;
