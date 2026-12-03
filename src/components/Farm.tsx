import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, fg, moon, red, violet } from "../theme";
import { flicker } from "../lib/anim";

/** Episode 4 (Knock-Back) set pieces: storm night, farmhouse, interior, door, note, candle, knocking hand. */

/** Jagged lightning bolt; on 0..1 (flash strength). */
export const Bolt: React.FC<{ x: number; y: number; scale?: number; on: number; seed?: string }> = ({ x, y, scale = 1, on, seed = "b" }) => {
  if (on <= 0.02) return null;
  let px = 0;
  let d = "M 0 0";
  for (let i = 1; i <= 9; i++) {
    px += (random(`${seed}${i}`) - 0.5) * 120;
    d += ` L ${px} ${i * 70}`;
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={on}>
      <path d={d} stroke={violet(0.6)} strokeWidth={22} fill="none" filter="url(#blur12)" />
      <path d={d} stroke={fg(0.95)} strokeWidth={6} fill="none" strokeLinejoin="round" />
    </g>
  );
};

/** Two-storey clapboard farmhouse with porch. window/porch: light 0..1. Origin: ground centre. Width ≈ 760. */
export const Farmhouse: React.FC<{ x: number; y: number; scale?: number; window?: number; porch?: number; flash?: number }> = ({
  x, y, scale = 1, window = 1, porch = 1, flash = 0,
}) => {
  const f = useCurrentFrame();
  const fl = flicker(f, 2);
  const wall = flash > 0 ? `rgba(${40 + 120 * flash},${40 + 120 * flash},${60 + 140 * flash},1)` : "#1B1A26";
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {window > 0 && <ellipse cx={130} cy={-430} rx={300 * fl} ry={220 * fl} fill="url(#halo)" opacity={0.8 * window} />}
      <g filter="url(#rim)">
        <path d="M -380 0 L -380 -560 L 0 -840 L 380 -560 L 380 0 Z" fill={wall} />
        {/* clapboard lines */}
        {Array.from({ length: 16 }).map((_, i) => (
          <path key={i} d={`M -380 ${-30 - i * 34} L 380 ${-30 - i * 34}`} stroke={bg(0.6)} strokeWidth={3} />
        ))}
        <path d="M -420 -540 L 0 -870 L 420 -540" stroke={fg(0.4)} strokeWidth={18} fill="none" strokeLinejoin="round" />
        <rect x={180} y={-930} width={60} height={160} fill={wall} stroke={fg(0.25)} strokeWidth={4} />
      </g>
      {/* upstairs windows */}
      {[-200, 200].map((wx, i) => (
        <g key={wx}>
          <rect x={wx - 60} y={-500} width={120} height={150} fill={i === 1 ? amber(0.25 + 0.6 * window * fl) : bg(1)} stroke={fg(0.4)} strokeWidth={6} />
          <path d={`M ${wx} -500 L ${wx} -350 M ${wx - 60} -425 L ${wx + 60} -425`} stroke={fg(0.4)} strokeWidth={5} />
        </g>
      ))}
      {/* attic round window */}
      <circle cx={0} cy={-640} r={46} fill={bg(1)} stroke={fg(0.4)} strokeWidth={6} />
      {/* porch */}
      <path d="M -400 -270 L 400 -270 L 380 -240 L -380 -240 Z" fill={fg(0.3)} />
      {[-360, -120, 120, 360].map((px) => (
        <rect key={px} x={px - 8} y={-240} width={16} height={240} fill={fg(0.25)} />
      ))}
      {/* front door + downstairs window */}
      <rect x={-60} y={-220} width={120} height={220} fill={bg(1)} stroke={fg(0.4)} strokeWidth={6} />
      <circle cx={36} cy={-110} r={7} fill={amber(0.9)} />
      <rect x={140} y={-200} width={150} height={120} fill={amber(0.15 + 0.45 * window * fl)} stroke={fg(0.4)} strokeWidth={6} />
      <rect x={-290} y={-200} width={150} height={120} fill={bg(1)} stroke={fg(0.4)} strokeWidth={6} />
      {/* porch lamp */}
      {porch > 0 && <ellipse cx={-110} cy={-200} rx={160 * fl} ry={120 * fl} fill="url(#halo)" opacity={porch} />}
      <circle cx={-110} cy={-200} r={12} fill={amber(0.4 + 0.6 * porch)} />
      {/* steps */}
      <rect x={-90} y={-14} width={180} height={14} fill={fg(0.2)} />
    </g>
  );
};

/** Old windmill silhouette, blades turning by rot. */
export const Windmill: React.FC<{ x: number; y: number; scale?: number; rot?: number }> = ({ x, y, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} filter="url(#rim)">
    <path d="M -30 0 L -8 -520 L 8 -520 L 30 0 Z M -30 0 L 8 -520 M 30 0 L -8 -520" stroke={fg(0.3)} strokeWidth={6} fill="none" />
    <g transform={`translate(0 -530) rotate(${rot})`}>
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d="M 0 0 L 14 -150 L -14 -150 Z" fill={fg(0.22)} stroke={fg(0.35)} strokeWidth={3} transform={`rotate(${i * 30})`} />
      ))}
      <circle r={16} fill={C.bg} stroke={fg(0.4)} strokeWidth={4} />
    </g>
  </g>
);

/** Farmhouse interior wall: plank wall, wainscot, rain window, picture frame, floorboards. lamp 0..1, flash 0..1 (lightning). */
export const Interior: React.FC<{ lamp?: number; flash?: number; window?: boolean; children?: React.ReactNode }> = ({ lamp = 1, flash = 0, window = true, children }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-600} y={200} width={2300} height={1700} fill="#17141D" />
      <rect x={-600} y={200} width={2300} height={1700} fill={amber(0.08 * lamp)} />
      {Array.from({ length: 22 }).map((_, i) => (
        <path key={i} d={`M ${-600 + i * 110} 200 L ${-600 + i * 110} 1500`} stroke={bg(0.55)} strokeWidth={5} />
      ))}
      <rect x={-600} y={1260} width={2300} height={24} fill={fg(0.12)} />
      <rect x={-600} y={1284} width={2300} height={220} fill={bg(0.45)} />
      {window && (
        <g>
          <rect x={620} y={560} width={360} height={460} fill={moon(0.12 + 0.6 * flash)} stroke={fg(0.4)} strokeWidth={10} />
          {Array.from({ length: 14 }).map((_, i) => {
            const yy = 560 + (((f * 9 + i * 53) % 460));
            return <path key={i} d={`M ${640 + ((i * 37) % 320)} ${yy} l -6 30`} stroke={moon(0.5)} strokeWidth={3} />;
          })}
          <path d="M 800 560 L 800 1020 M 620 790 L 980 790" stroke={fg(0.4)} strokeWidth={8} />
        </g>
      )}
      {/* framed old photo */}
      <rect x={60} y={620} width={220} height={260} fill={bg(1)} stroke={amber(0.5)} strokeWidth={10} />
      <circle cx={170} cy={720} r={40} fill={fg(0.12)} />
      <path d="M 100 860 C 110 790 230 790 240 860 Z" fill={fg(0.12)} />
      {/* floor */}
      <rect x={-600} y={1500} width={2300} height={600} fill="#120F16" />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M -600 ${1520 + i * 52} L 1700 ${1520 + i * 52}`} stroke={bg(0.8)} strokeWidth={4} />
      ))}
      {children}
      {flash > 0 && <rect x={-600} y={200} width={2300} height={1900} fill={moon(0.25 * flash)} />}
    </g>
  );
};

/** Heavy farmhouse front door (inside view) with three bolts. Origin bottom centre, 520×1000. light: line under the door. */
export const FrontDoor: React.FC<{ x: number; y: number; scale?: number; shake?: number; light?: number; bolts?: number }> = ({
  x, y, scale = 1, shake = 0, light = 0, bolts = 3,
}) => (
  <g transform={`translate(${x + shake} ${y}) scale(${scale})`}>
    <rect x={-290} y={-1040} width={580} height={1040} fill={bg(1)} stroke={fg(0.35)} strokeWidth={14} />
    <g filter="url(#rim)">
      <rect x={-260} y={-1010} width={520} height={1010} fill="#2A1E18" />
    </g>
    {Array.from({ length: 5 }).map((_, i) => (
      <path key={i} d={`M ${-260 + (i + 1) * 104} -1010 L ${-260 + (i + 1) * 104} 0`} stroke={bg(0.6)} strokeWidth={6} />
    ))}
    <path d="M -260 -820 L 260 -820 M -260 -200 L 260 -200 M -240 -800 L 240 -220" stroke="#3A2A20" strokeWidth={26} />
    {Array.from({ length: bolts }).map((_, i) => (
      <g key={i} transform={`translate(150 ${-760 + i * 240})`}>
        <rect x={-60} y={-14} width={120} height={28} rx={6} fill={fg(0.5)} />
        <rect x={-90} y={-8} width={150} height={16} rx={6} fill={fg(0.75)} />
        <circle cx={-20} cy={-22} r={8} fill={fg(0.75)} />
      </g>
    ))}
    <circle cx={-200} cy={-500} r={20} fill={amber(0.8)} />
    {light > 0 && <rect x={-250} y={-10} width={500} height={10} fill={amber(0.4 + 0.5 * light)} filter="url(#blur4)" />}
  </g>
);

/** The folded note. lines: which text lines to show (0..n). own: highlights the signature as the viewer's handwriting. */
export const Note: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rot?: number;
  write?: number;
  lines?: string[];
  mark?: number;
  sig?: string;
}> = ({ x, y, scale = 1, rot = 0, write = 1, lines = [], mark = -1, sig }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={-330} y={-420} width={660} height={840} rx={8} fill={bg(0.6)} transform="translate(14 18)" />
    <rect x={-330} y={-420} width={660} height={840} rx={8} fill="#EDE6D6" />
    <path d="M -330 0 L 330 0" stroke={bg(0.12)} strokeWidth={4} />
    {Array.from({ length: 14 }).map((_, i) => (
      <path key={i} d={`M -290 ${-340 + i * 56} L 290 ${-340 + i * 56}`} stroke={moon(0.35)} strokeWidth={2} />
    ))}
    <path d="M -250 -420 L -250 420" stroke={red(0.35)} strokeWidth={3} />
    {lines.map((l, i) => {
      const vis = Math.max(0, Math.min(1, write * lines.length - i));
      return (
        <text key={i} x={-232} y={-300 + i * 112} fontFamily={FONT} fontWeight={700} fontSize={44} fill={i === mark ? C.red : "#2A2230"} opacity={vis} transform={`rotate(${-1.2 + (i % 2) * 1.4})`}>
          {l}
        </text>
      );
    })}
    {sig && (
      <text x={70} y={360} fontFamily={FONT} fontWeight={600} fontSize={48} fill="#2A2230" transform="rotate(-4)">
        {sig}
      </text>
    )}
  </g>
);

/** Candle on a saucer. lit 0..1; lean pushes the flame (draught). */
export const Candle: React.FC<{ x: number; y: number; scale?: number; lit?: number; lean?: number; still?: boolean }> = ({ x, y, scale = 1, lit = 1, lean = 0, still = false }) => {
  const f = useCurrentFrame();
  const fl = still ? 1 : flicker(f, 7);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {lit > 0 && <ellipse cx={0} cy={-150} rx={330 * fl * lit} ry={300 * fl * lit} fill="url(#halo)" opacity={lit} />}
      <ellipse cx={0} cy={0} rx={70} ry={16} fill={fg(0.45)} />
      <rect x={-24} y={-120} width={48} height={120} rx={6} fill={fg(0.88)} />
      <path d="M -24 -112 q 6 28 0 46" stroke={fg(0.6)} strokeWidth={6} fill="none" />
      <path d="M 0 -120 L 0 -134" stroke={bg(0.9)} strokeWidth={4} />
      {lit > 0 && (
        <g transform={`translate(0 -136) rotate(${lean * 22 + (still ? 0 : Math.sin(f * 0.6) * 4)}) scale(${lit})`}>
          <path d="M 0 0 C -14 -16 -10 -40 0 -62 C 10 -40 14 -16 0 0 Z" fill={amber(0.95)} />
          <path d="M 0 -4 C -6 -14 -4 -28 0 -38 C 4 -28 6 -14 0 -4 Z" fill={fg(0.95)} />
        </g>
      )}
    </g>
  );
};

/** The viewer's fist (raincoat sleeve) knocking; press 0..1 moves it onto the surface. Points toward +x. */
export const KnockingFist: React.FC<{ x: number; y: number; scale?: number; press?: number; rot?: number }> = ({ x, y, scale = 1, press = 0, rot = 0 }) => (
  <g transform={`translate(${x + press * 40} ${y}) rotate(${rot}) scale(${scale})`} filter="url(#rim)">
    <path d="M -700 -90 L -150 -80 L -130 90 L -700 110 Z" fill="#1E3A4C" />
    <path d="M -170 -86 L -130 -86 L -120 96 L -160 96 Z" fill={fg(0.18)} />
    <rect x={-150} y={-90} width={180} height={170} rx={50} fill="#D6B49A" />
    {[-60, -18, 24].map((ky) => (
      <ellipse key={ky} cx={26} cy={ky} rx={20} ry={18} fill="#C49C82" />
    ))}
    <path d="M -110 -88 Q -40 -110 10 -60" stroke="#C49C82" strokeWidth={22} fill="none" strokeLinecap="round" />
  </g>
);

/** Expanding knock rings at the given frames (local). */
export const KnockRings: React.FC<{ x: number; y: number; at: number[]; color?: string; size?: number }> = ({ x, y, at, color = C.red, size = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {at.map((k, i) =>
        f >= k && f < k + 18 ? (
          <g key={i}>
            <circle cx={x} cy={y} r={(40 + (f - k) * 22) * size} fill="none" stroke={color} strokeWidth={9 * size} opacity={1 - (f - k) / 18} />
            <circle cx={x} cy={y} r={(20 + (f - k) * 12) * size} fill="none" stroke={fg(0.6)} strokeWidth={3 * size} opacity={1 - (f - k) / 18} />
          </g>
        ) : null,
      )}
    </g>
  );
};

/** Sum of decaying shakes at knock frames (px). */
export const knockShake = (f: number, at: number[], amp = 14) =>
  at.reduce((a, k) => a + (f >= k ? Math.sin((f - k) * 3) * amp * Math.exp(-(f - k) / 4) : 0), 0);

/** Cross-section of the farmhouse: rooms with thick walls whose hollow cavity glows where the knocking is. */
export const HouseSection: React.FC<{ x: number; y: number; scale?: number; cavity?: number; candle?: number; children?: React.ReactNode }> = ({
  x, y, scale = 1, cavity = 0, candle = 1, children,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M -460 0 L -460 -700 L 0 -1000 L 460 -700 L 460 0 Z" fill="#1B1824" stroke={fg(0.35)} strokeWidth={8} />
    {/* rooms */}
    <rect x={-420} y={-660} width={400} height={300} fill="#221D2B" />
    <rect x={20} y={-660} width={400} height={300} fill="#221D2B" />
    <rect x={-420} y={-320} width={840} height={300} fill={amber(0.06 + 0.1 * candle)} />
    {/* wall cavities (hollow) */}
    <rect x={-20} y={-660} width={40} height={640} fill={bg(1)} />
    <rect x={-420} y={-360} width={840} height={40} fill={bg(1)} />
    <rect x={-460} y={-700} width={40} height={700} fill={bg(1)} />
    <rect x={420} y={-700} width={40} height={700} fill={bg(1)} />
    {cavity > 0 && (
      <g opacity={cavity}>
        <rect x={-20} y={-660} width={40} height={640} fill={red(0.18)} />
        <rect x={-460} y={-700} width={40} height={700} fill={red(0.18)} />
        <rect x={420} y={-700} width={40} height={700} fill={red(0.18)} />
        <rect x={-420} y={-360} width={840} height={40} fill={red(0.18)} />
      </g>
    )}
    {/* labels */}
    <text x={-220} y={-610} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={3} fill={fg(0.45)}>FARMER</text>
    <text x={220} y={-610} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={3} fill={fg(0.45)}>ATTIC</text>
    <text x={-300} y={-270} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={3} fill={fg(0.45)}>YOU</text>
    {children}
  </g>
);
