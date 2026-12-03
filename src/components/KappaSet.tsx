import React from "react";
import { random, useCurrentFrame } from "remotion";
import { flicker } from "../lib/anim";

const amb = (a: number) => `rgba(255,176,80,${a})`;
const rainC = (a: number) => `rgba(190,215,240,${a})`;

export const JpSky: React.FC<{ night?: number }> = ({ night = 0 }) => (
  <g>
    <defs>
      <linearGradient id="kpDusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#141230" />
        <stop offset="45%" stopColor="#4A2E62" />
        <stop offset="75%" stopColor="#B4566A" />
        <stop offset="100%" stopColor="#F29A5E" />
      </linearGradient>
    </defs>
    <rect x={-1200} y={-600} width={3500} height={1900} fill="url(#kpDusk)" />
    <rect x={-1200} y={-600} width={3500} height={1900} fill="#05060C" opacity={night * 0.85} />
  </g>
);

/** layered green-blue mountains */
export const Mountains: React.FC<{ y: number; night?: number }> = ({ y, night = 0 }) => {
  const layer = (yy: number, amp: number, col: string, seed: number) => {
    let d = `M -1200 ${yy + 2000} L -1200 ${yy}`;
    for (let x = -1200; x <= 2300; x += 50) {
      const h = amp * (0.55 + 0.45 * Math.sin(x * 0.0042 + seed)) * (0.7 + 0.3 * Math.cos(x * 0.011 + seed * 3));
      d += ` L ${x} ${yy - h}`;
    }
    return <path d={d + ` L 2300 ${yy + 2000} Z`} fill={col} />;
  };
  return (
    <g>
      {layer(y - 80, 340, night ? "#141C2C" : "#4A4A78", 1)}
      {layer(y, 260, night ? "#101826" : "#34506A", 2.2)}
      {layer(y + 90, 170, night ? "#0C1420" : "#28463E", 3.7)}
    </g>
  );
};

/** traditional farmhouse (minka): dark timber, plaster panels, heavy tiled roof. Origin = bottom centre. */
export const Minka: React.FC<{ x: number; y: number; w?: number; lit?: number; night?: number; lanterns?: boolean }> = ({ x, y, w = 300, lit = 0, night = 0, lanterns = false }) => {
  const f = useCurrentFrame();
  const h = w * 0.42;
  const fl = flicker(f, x);
  const wood = night ? "#1E1812" : "#3A2A1E";
  const plaster = night ? "#4A4538" : "#D8CBB0";
  const roof = night ? "#181C24" : "#2E333C";
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={4} rx={w * 0.6} ry={w * 0.05} fill="#000" opacity={0.35} />
      <rect x={-w / 2} y={-h} width={w} height={h} fill={wood} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={-w / 2 + w * 0.04 + i * w * 0.24} y={-h + h * 0.12} width={w * 0.2} height={h * 0.5} fill={lit > 0 && i % 2 ? amb(0.55 + 0.35 * lit * fl) : plaster} />
      ))}
      {lit > 0 && [0, 1, 2, 3].map((i) => (i % 2 ? <rect key={"g" + i} x={-w / 2 + w * 0.04 + i * w * 0.24} y={-h + h * 0.12} width={w * 0.2} height={h * 0.5} fill="none" stroke={wood} strokeWidth={w * 0.008} strokeDasharray={`${w * 0.05} ${w * 0.05}`} /> : null))}
      <rect x={-w / 2 - w * 0.04} y={-h * 0.18} width={w * 1.08} height={h * 0.08} fill={wood} />
      {/* roof with curved eaves */}
      <path d={`M ${-w * 0.66} ${-h + w * 0.02} Q ${-w * 0.5} ${-h - w * 0.04} ${-w * 0.36} ${-h - w * 0.3} L ${w * 0.36} ${-h - w * 0.3} Q ${w * 0.5} ${-h - w * 0.04} ${w * 0.66} ${-h + w * 0.02} Z`} fill={roof} />
      <rect x={-w * 0.4} y={-h - w * 0.34} width={w * 0.8} height={w * 0.05} fill={night ? "#10141A" : "#22262E"} />
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M ${-w * 0.36 + i * w * 0.066} ${-h - w * 0.29} L ${-w * 0.62 + i * w * 0.112} ${-h + w * 0.01}`} stroke={night ? "#0E1218" : "#222730"} strokeWidth={Math.max(1.5, w * 0.008)} />
      ))}
      {lit > 0 && <ellipse cx={0} cy={-h * 0.4} rx={w * 0.7} ry={h * 0.8} fill={amb(0.1 * lit)} filter="url(#blur12)" />}
      {lanterns &&
        [-0.42, 0.42].map((p, i) => (
          <g key={i} transform={`translate(${w * p} ${-h + h * 0.08}) rotate(${Math.sin(f * 0.05 + i) * 4})`}>
            <path d={`M 0 0 L 0 ${w * 0.04}`} stroke="#1A120C" strokeWidth={2} />
            <ellipse cx={0} cy={w * 0.1} rx={w * 0.05} ry={w * 0.065} fill="#D63A2A" />
            <ellipse cx={0} cy={w * 0.1} rx={w * 0.05} ry={w * 0.065} fill={amb(0.4 * fl)} />
            <rect x={-w * 0.03} y={w * 0.03} width={w * 0.06} height={w * 0.012} fill="#1A120C" />
            <rect x={-w * 0.03} y={w * 0.158} width={w * 0.06} height={w * 0.012} fill="#1A120C" />
            <circle cx={0} cy={w * 0.1} r={w * 0.2} fill="url(#halo)" opacity={0.5 * fl} />
          </g>
        ))}
    </g>
  );
};

/** flooded rice paddies reflecting the sky, from yTop down */
export const Paddies: React.FC<{ y: number; rows?: number }> = ({ y, rows = 5 }) => (
  <g>
    {Array.from({ length: rows }).map((_, r) => {
      const yy = y + r * r * 18 + r * 50;
      const hh = 40 + r * 22;
      return (
        <g key={r}>
          <rect x={-1200} y={yy} width={3500} height={hh} fill="#3A5A3A" />
          {Array.from({ length: 8 }).map((_, c) => (
            <rect key={c} x={-1150 + c * 440 + (r % 2) * 120} y={yy + 6} width={400} height={hh - 12} fill="#C98A7A" opacity={0.35 + 0.1 * (c % 2)} />
          ))}
          {Array.from({ length: 30 }).map((_, k) => (
            <path key={k} d={`M ${-1100 + k * 120 + random("pd" + r + k) * 40} ${yy + hh - 8} l ${-4} ${-10 - r * 2} M ${-1092 + k * 120} ${yy + hh - 8} l 4 ${-10 - r * 2}`} stroke="#5E8A3A" strokeWidth={2 + r * 0.5} />
          ))}
        </g>
      );
    })}
  </g>
);

/** rain streaks across the whole frame (world space). amount 0..1 */
export const Rain: React.FC<{ amount?: number; seed?: string; x0?: number; x1?: number; y0?: number; y1?: number; heavy?: boolean }> = ({
  amount = 1,
  seed = "rn",
  x0 = -400,
  x1 = 1500,
  y0 = -400,
  y1 = 2300,
  heavy = false,
}) => {
  const f = useCurrentFrame();
  const n = Math.round((heavy ? 260 : 160) * amount);
  const parts: string[] = [];
  const H = y1 - y0;
  for (let i = 0; i < n; i++) {
    const sp = 70 + random(seed + "s" + i) * 40;
    const yy = y0 + ((random(seed + "y" + i) * H + f * sp) % H);
    const xx = x0 + random(seed + "x" + i) * (x1 - x0) - (yy - y0) * 0.12;
    const l = 40 + random(seed + "l" + i) * 50;
    parts.push(`M ${xx} ${yy} l ${-l * 0.12} ${l}`);
  }
  return <path d={parts.join(" ")} stroke={rainC(0.45)} strokeWidth={heavy ? 3 : 2.4} strokeLinecap="round" />;
};

/** splash rings where rain hits a surface at y */
export const RainSplashes: React.FC<{ y: number; x0?: number; x1?: number; n?: number; seed?: string }> = ({ y, x0 = -200, x1 = 1300, n = 30, seed = "sp" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const per = 12 + Math.floor(random(seed + "p" + i) * 10);
        const ph = ((f + Math.floor(random(seed + "o" + i) * per)) % per) / per;
        const x = x0 + random(seed + "x" + Math.floor((f + random(seed + "o" + i) * per) / per) + i) * (x1 - x0);
        return <ellipse key={i} cx={x} cy={y + random(seed + "y" + i) * 40} rx={4 + 20 * ph} ry={1.5 + 5 * ph} fill="none" stroke={rainC(0.6 * (1 - ph))} strokeWidth={2} />;
      })}
    </g>
  );
};

/** tatami room: shoji walls, wooden posts, tatami floor (floor top at fy). light 0..1 (warm lamp) */
export const TatamiRoom: React.FC<{ fy?: number; light?: number; night?: number; lamp?: boolean }> = ({ fy = 1350, light = 1, night = 0, lamp = true }) => {
  const f = useCurrentFrame();
  const fl = flicker(f, 2);
  return (
    <g>
      <rect x={-800} y={-600} width={2700} height={fy + 600} fill="#C9B894" />
      {/* shoji panels */}
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i} transform={`translate(${-560 + i * 300} 0)`}>
          <rect x={0} y={60} width={280} height={fy - 60} fill="#E9E0C8" />
          {Array.from({ length: 4 }).map((_, c) => (
            <path key={"c" + c} d={`M ${c * 70} 60 L ${c * 70} ${fy}`} stroke="#6A4A30" strokeWidth={6} />
          ))}
          {Array.from({ length: Math.ceil((fy - 60) / 110) }).map((_, r) => (
            <path key={"r" + r} d={`M 0 ${60 + r * 110} L 280 ${60 + r * 110}`} stroke="#6A4A30" strokeWidth={6} />
          ))}
          <rect x={0} y={60} width={280} height={fy - 60} fill="none" stroke="#4A3020" strokeWidth={12} />
        </g>
      ))}
      <rect x={-800} y={0} width={2700} height={60} fill="#4A3020" />
      {/* tatami */}
      <rect x={-800} y={fy} width={2700} height={1400} fill="#A8A066" />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M -800 ${fy + 40 + i * i * 14 + i * 40} L 1900 ${fy + 40 + i * i * 14 + i * 40}`} stroke="#6A5A30" strokeWidth={6} opacity={0.6} />
      ))}
      {Array.from({ length: 10 }).map((_, i) => (
        <path key={"v" + i} d={`M ${540 + (i - 5) * 300} ${fy} L ${540 + (i - 5) * 900} ${fy + 1400}`} stroke="#6A5A30" strokeWidth={5} opacity={0.5} />
      ))}
      {lamp && (
        <g transform="translate(540 -40)">
          <path d="M 0 -200 L 0 120" stroke="#1A120C" strokeWidth={4} />
          <path d="M -90 120 L 90 120 L 60 220 L -60 220 Z" fill={light > 0.3 ? "#F2DDA8" : "#6A6250"} />
          {light > 0.3 && <circle cx={0} cy={200} r={700} fill="url(#halo)" opacity={0.6 * light * fl} />}
        </g>
      )}
      <rect x={-800} y={-600} width={2700} height={3000} fill="#05070F" opacity={(1 - light) * 0.75} />
      {night > 0 && <rect x={-800} y={-600} width={2700} height={3000} fill="#1A2A55" opacity={0.2 * night} />}
    </g>
  );
};

/** entrance sliding door (genkan) seen from inside: wood frame, frosted paper panes. Origin = bottom centre, ≈ 520 × 1100.
 * open 0..1 slides the right leaf to the right; shadow 0..1 shows a small figure's shadow behind the paper. */
export const SlidingDoor: React.FC<{ x: number; y: number; open?: number; shadow?: number; knock?: number; outside?: React.ReactNode }> = ({
  x,
  y,
  open = 0,
  shadow = 0,
  knock = 0,
  outside,
}) => {
  const W = 520;
  const H = 1100;
  const leaf = (lx: number) => (
    <g transform={`translate(${lx} 0)`}>
      <rect x={0} y={-H} width={W / 2} height={H} fill="#DCD3BC" />
      {Array.from({ length: 3 }).map((_, c) => (
        <path key={c} d={`M ${(c + 1) * (W / 8)} ${-H} L ${(c + 1) * (W / 8)} 0`} stroke="#5A3A24" strokeWidth={7} />
      ))}
      {Array.from({ length: 7 }).map((_, r) => (
        <path key={"r" + r} d={`M 0 ${-H + (r + 1) * (H / 8)} L ${W / 2} ${-H + (r + 1) * (H / 8)}`} stroke="#5A3A24" strokeWidth={7} />
      ))}
      <rect x={0} y={-H} width={W / 2} height={H} fill="none" stroke="#3A2416" strokeWidth={16} />
      <rect x={0} y={-180} width={W / 2} height={180} fill="#4A3020" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* the opening behind */}
      <g>
        <clipPath id="doorOpening">
          <rect x={-W / 2} y={-H} width={W} height={H} />
        </clipPath>
        <g clipPath="url(#doorOpening)">
          <rect x={-W / 2} y={-H} width={W} height={H} fill="#0A1020" />
          {outside}
        </g>
      </g>
      <g transform={`translate(${-open * (W / 2 - 10)} 0)`}>{leaf(-W / 2)}</g>
      <g transform={`translate(${open * (W / 2 - 10)} 0)`}>{leaf(0)}</g>
      {/* shadow of a small figure cast on the right leaf's paper (only while closed) */}
      {shadow > 0 && open < 0.05 && (
        <g opacity={0.7 * shadow} transform={`translate(${W / 4} ${-180}) translate(${knock * 4} 0)`} style={{ mixBlendMode: "multiply" }}>
          <ellipse cx={0} cy={-330} rx={78} ry={70} fill="#2A2418" />
          <ellipse cx={0} cy={-392} rx={60} ry={16} fill="#2A2418" />
          <path d="M -70 -280 C -90 -200 -80 -100 -60 0 L 60 0 C 80 -100 90 -200 70 -280 Z" fill="#2A2418" />
          <path d={`M 60 -250 C 110 -260 ${130 - knock * 20} -330 ${120 - knock * 26} -380`} stroke="#2A2418" strokeWidth={30} fill="none" strokeLinecap="round" />
        </g>
      )}
      <rect x={-W / 2 - 30} y={-H - 30} width={W + 60} height={30} fill="#3A2416" />
      <rect x={-W / 2 - 30} y={-H - 30} width={30} height={H + 30} fill="#3A2416" />
      <rect x={W / 2} y={-H - 30} width={30} height={H + 30} fill="#3A2416" />
      <rect x={-W / 2 - 30} y={0} width={W + 60} height={20} fill="#2A1A10" />
    </g>
  );
};

/** low tea table (chabudai). Origin = floor centre. */
export const Chabudai: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={280} ry={30} fill="#000" opacity={0.3} />
    <path d="M -200 -10 L -190 -110 M 200 -10 L 190 -110 M -120 10 L -110 -100 M 120 10 L 110 -100" stroke="#3A2416" strokeWidth={18} />
    <ellipse cx={0} cy={-120} rx={290} ry={60} fill="#6A4026" />
    <ellipse cx={0} cy={-130} rx={290} ry={60} fill="#8A5634" />
    <path d="M -200 -140 Q 0 -170 200 -140" stroke="#A87048" strokeWidth={5} fill="none" opacity={0.6} />
  </g>
);

export { amb, rainC };
