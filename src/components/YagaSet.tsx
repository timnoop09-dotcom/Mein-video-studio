import React from "react";
import { random, useCurrentFrame } from "remotion";
import { BY } from "./characters/BabaYaga";
import { FONT } from "../theme";

/** dusk / night sky over the Russian forest. night 0..1 */
export const RusSky: React.FC<{ night?: number; dawn?: boolean }> = ({ night = 0.6, dawn = false }) => {
  const id = dawn ? "rsd" : night > 0.5 ? "rsn" : "rse";
  const [a, b, c] = dawn ? ["#3A4A7A", "#C88A9A", "#F4C48A"] : night > 0.5 ? ["#06081A", "#141A36", "#2A2A4A"] : ["#1E1A3A", "#6A3A5A", "#D8704A"];
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="0.65" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
      </defs>
      <rect x={-1200} y={-600} width={3500} height={2400} fill={`url(#${id})`} />
    </g>
  );
};

/** a single birch: white trunk with black marks, sparse dark crown. Origin = base. */
export const Birch: React.FC<{ x: number; y: number; h?: number; w?: number; dark?: number; seed?: string; lean?: number }> = ({ x, y, h = 1200, w = 44, dark = 0, seed = "b", lean = 0 }) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f * 0.03 + x * 0.02) * 0.6;
  const trunk = dark > 0.5 ? "#5A5E6A" : "#E4E0D6";
  const mark = dark > 0.5 ? "#1A1C22" : "#2A2622";
  return (
    <g transform={`translate(${x} ${y}) rotate(${lean + sw})`}>
      <path d={`M ${-w / 2} 0 L ${-w * 0.3} ${-h} L ${w * 0.3} ${-h} L ${w / 2} 0 Z`} fill={trunk} />
      <path d={`M ${w * 0.1} 0 L ${w * 0.15} ${-h} L ${w * 0.3} ${-h} L ${w / 2} 0 Z`} fill="#000" opacity={0.18} />
      {Array.from({ length: Math.floor(h / 90) }).map((_, i) => {
        const yy = -40 - i * 90 - random(seed + i) * 50;
        const ww = w * (0.3 + random(seed + "w" + i) * 0.5);
        return <rect key={i} x={-w / 2 + random(seed + "x" + i) * (w - ww)} y={yy} width={ww} height={6 + random(seed + "h" + i) * 8} rx={3} fill={mark} />;
      })}
      {Array.from({ length: 4 }).map((_, i) => {
        const yy = -h * (0.55 + i * 0.12);
        const s = i % 2 ? 1 : -1;
        return <path key={"br" + i} d={`M 0 ${yy} q ${s * 60} -40 ${s * 130} -50`} stroke={mark} strokeWidth={6} fill="none" />;
      })}
      {[[-1.6, -0.2, 1.3], [1.4, -0.5, 1.1], [0, -1.2, 1.2], [-0.8, 0.9, 0.9], [1.0, 0.8, 0.8]].map(([cx, cy, r], i) => (
        <circle key={"c" + i} cx={cx * w} cy={-h + cy * w} r={r * w * 1.1} fill={dark > 0.5 ? "#0C140E" : i % 2 ? "#3E5A2A" : "#4A6A30"} opacity={0.8} />
      ))}
    </g>
  );
};

/** a row of birches and dark spruces on baseline y */
export const Woods: React.FC<{ y: number; x0?: number; x1?: number; n?: number; h?: number; dark?: number; seed?: string; gap?: [number, number] }> = ({
  y,
  x0 = -300,
  x1 = 1400,
  n = 10,
  h = 1200,
  dark = 0,
  seed = "wd",
  gap,
}) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x = x0 + ((i + 0.5) / n) * (x1 - x0) + (random(seed + i) - 0.5) * ((x1 - x0) / n) * 0.7;
      if (gap && x > gap[0] && x < gap[1]) return null;
      const hh = h * (0.7 + random(seed + "h" + i) * 0.5);
      if (random(seed + "k" + i) < 0.35) {
        // dark spruce
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            {[0, 1, 2, 3, 4].map((t) => (
              <path key={t} d={`M ${-hh * 0.2 * (1 - t * 0.16)} ${-hh * 0.12 - t * hh * 0.16} L 0 ${-hh * 0.42 - t * hh * 0.16} L ${hh * 0.2 * (1 - t * 0.16)} ${-hh * 0.12 - t * hh * 0.16} Z`} fill={dark > 0.5 ? "#060A08" : "#14221A"} />
            ))}
          </g>
        );
      }
      return <Birch key={i} x={x} y={y} h={hh} w={30 + hh * 0.02} dark={dark} seed={seed + "b" + i} lean={(random(seed + "l" + i) - 0.5) * 6} />;
    })}
  </g>
);

/** mossy forest floor from y down with ferns */
export const ForestFloor: React.FC<{ y: number; night?: number; seed?: string }> = ({ y, night = 0.6, seed = "ff" }) => {
  const c = night > 0.5 ? "#141A12" : "#2A3420";
  return (
    <g>
      <path d={`M -1200 ${y} C -400 ${y - 30} 200 ${y + 20} 700 ${y - 10} C 1200 ${y - 30} 1700 ${y + 10} 2300 ${y} L 2300 ${y + 2400} L -1200 ${y + 2400} Z`} fill={c} />
      {Array.from({ length: 26 }).map((_, i) => {
        const x = -300 + random(seed + i) * 1700;
        const yy = y + 20 + random(seed + "y" + i) * 700;
        const s = 0.6 + random(seed + "s" + i) * 0.8;
        return (
          <g key={i} transform={`translate(${x} ${yy}) scale(${s})`}>
            {[-40, -20, 0, 20, 40].map((a) => (
              <path key={a} d={`M 0 0 Q ${a * 1.5} -50 ${a * 2.4} -40`} stroke={night > 0.5 ? "#1E2A1A" : "#3E5A2A"} strokeWidth={8} fill="none" strokeLinecap="round" />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** fireflies / spores drifting */
export const Spores: React.FC<{ n?: number; seed?: string; col?: string }> = ({ n = 30, seed = "sp", col = "#E8F0A0" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x = random(seed + i) * 1080 + Math.sin(f * 0.03 + i) * 40;
        const y = 400 + random(seed + "y" + i) * 1400 + Math.cos(f * 0.025 + i * 2) * 30;
        const a = 0.3 + 0.7 * Math.abs(Math.sin(f * 0.07 + i));
        return <circle key={i} cx={x} cy={y} r={4} fill={col} opacity={a} />;
      })}
    </g>
  );
};

/** Baba Yaga's izba interior. fy = floor line, stove at sx. fire 0..1 */
export const IzbaRoom: React.FC<{ fy?: number; sx?: number | null; fire?: number; shelves?: boolean }> = ({ fy = 1560, sx = 760, fire = 1, shelves = true }) => {
  const f = useCurrentFrame();
  const fl = 0.8 + 0.2 * Math.sin(f * 0.45) * Math.sin(f * 0.17 + 1);
  return (
    <g>
      <rect x={-800} y={-600} width={2700} height={fy + 600} fill="#3A2414" />
      {Array.from({ length: 30 }).map((_, i) => (
        <rect key={i} x={-800} y={-600 + i * 72} width={2700} height={66} rx={30} fill={i % 2 ? "#4A2E1A" : "#3E2616"} />
      ))}
      <rect x={-800} y={fy} width={2700} height={1400} fill="#2A1A0E" />
      {Array.from({ length: 10 }).map((_, i) => (
        <path key={i} d={`M ${-800 + i * 300} ${fy} L ${-1400 + i * 420} ${fy + 1400}`} stroke="#1A0E06" strokeWidth={6} />
      ))}
      {/* hanging herbs */}
      {Array.from({ length: 7 }).map((_, i) => {
        const x = -40 + i * 170;
        const sw = Math.sin(f * 0.04 + i) * 3;
        return (
          <g key={"h" + i} transform={`translate(${x} 120) rotate(${sw})`}>
            <path d="M 0 0 L 0 120" stroke="#2A1A0E" strokeWidth={4} />
            <path d="M -20 120 L 0 220 L 20 120 Z" fill={i % 3 ? "#4A5A2A" : "#6A4A2A"} />
          </g>
        );
      })}
      {shelves && (
        <g>
          {[520, 760].map((yy, k) => (
            <g key={yy}>
              <rect x={-60} y={yy} width={540} height={20} fill="#5E3A1E" />
              {Array.from({ length: 6 }).map((_, i) => {
                const x = -20 + i * 84;
                const kind = (i + k) % 4;
                return kind === 0 ? (
                  <g key={i} transform={`translate(${x} ${yy})`}>
                    <ellipse cx={20} cy={-30} rx={24} ry={28} fill="#E4DCC8" />
                    <circle cx={12} cy={-34} r={6} fill="#1A120C" />
                    <circle cx={28} cy={-34} r={6} fill="#1A120C" />
                  </g>
                ) : (
                  <g key={i} transform={`translate(${x} ${yy})`}>
                    <rect x={0} y={-70} width={44} height={70} rx={8} fill={["#4A7A6A", "#7A4A6A", "#8A7A3A"][kind - 1]} opacity={0.8} />
                    <rect x={8} y={-82} width={28} height={14} fill="#5E3A1E" />
                  </g>
                );
              })}
            </g>
          ))}
        </g>
      )}
      {/* big white Russian stove */}
      {sx !== null && (
        <g transform={`translate(${sx} ${fy})`}>
          <circle cx={0} cy={-200} r={560} fill="url(#halo)" opacity={0.6 * fire * fl} />
          <path d="M -260 0 L -260 -560 L 260 -560 L 260 0 Z" fill="#D8D0C0" />
          <path d="M 120 -560 L 260 -560 L 260 0 L 160 0 Z" fill="#B8B0A0" />
          <rect x={-120} y={-860} width={160} height={300} fill="#C8C0B0" />
          <path d="M -280 -560 L 280 -560 L 270 -590 L -270 -590 Z" fill="#A8A090" />
          <path d="M -150 -100 L -150 -300 Q 0 -380 150 -300 L 150 -100 Z" fill="#120A06" />
          {fire > 0 && (
            <g opacity={fire}>
              <ellipse cx={0} cy={-130} rx={130} ry={50} fill="#FF8A2A" opacity={0.6 * fl} filter="url(#blur12)" />
              {[-70, -25, 20, 65].map((x2, i) => {
                const hh = (90 + 50 * Math.sin(f * 0.5 + i * 1.7)) * fire;
                return <path key={i} d={`M ${x2 - 30} -110 Q ${x2 - 10} ${-110 - hh * 0.6} ${x2 + Math.sin(f * 0.3 + i) * 10} ${-110 - hh} Q ${x2 + 14} ${-110 - hh * 0.5} ${x2 + 30} -110 Z`} fill={i % 2 ? "#FFB23A" : "#FF6A1A"} />;
              })}
            </g>
          )}
          {/* big pot */}
          <g transform="translate(-10 -110)">
            <ellipse cx={0} cy={-20} rx={100} ry={24} fill="#1A1614" />
            <path d="M -100 -20 C -110 60 -60 100 0 100 C 60 100 110 60 100 -20 Z" fill="#2A2622" />
            {Array.from({ length: 4 }).map((_, i) => {
              const ph = ((f + i * 9) % 36) / 36;
              return <circle key={i} cx={-50 + i * 34} cy={-30 - ph * 160} r={14 + ph * 30} fill="rgba(230,230,220,0.18)" opacity={1 - ph} filter="url(#blur4)" />;
            })}
          </g>
        </g>
      )}
    </g>
  );
};

/** kid's bedroom at night. bed at bx, shelf at sx, window at wx. moon 0..1 */
export const Bedroom: React.FC<{ fy?: number; moon?: number; lamp?: number; children?: React.ReactNode }> = ({ fy = 1560, moon = 1, lamp = 0, children }) => (
  <g>
    <rect x={-800} y={-600} width={2700} height={fy + 600} fill="#2A3048" />
    {Array.from({ length: 14 }).map((_, i) => (
      <path key={i} d={`M ${-600 + i * 180} -600 L ${-600 + i * 180} ${fy}`} stroke="#323A56" strokeWidth={30} />
    ))}
    <rect x={-800} y={fy} width={2700} height={1400} fill="#3A2A22" />
    {Array.from({ length: 10 }).map((_, i) => (
      <path key={i} d={`M ${-800 + i * 300} ${fy} L ${-1400 + i * 420} ${fy + 1400}`} stroke="#2A1C16" strokeWidth={6} />
    ))}
    {/* window with moon */}
    <g transform="translate(820 620)">
      <rect x={-170} y={-220} width={340} height={400} fill="#0A1230" />
      <circle cx={60} cy={-100} r={50} fill="#E8ECF4" opacity={moon} />
      <rect x={-170} y={-220} width={340} height={400} fill="none" stroke="#1A1E30" strokeWidth={22} />
      <path d="M 0 -220 L 0 180 M -170 -20 L 170 -20" stroke="#1A1E30" strokeWidth={14} />
    </g>
    {/* moonbeam on the floor */}
    <path d={`M 650 800 L 990 800 L 760 ${fy + 300} L 240 ${fy + 300} Z`} fill={`rgba(200,214,240,${0.1 * moon})`} />
    {lamp > 0 && <circle cx={200} cy={1100} r={400} fill="url(#halo)" opacity={0.5 * lamp} />}
    {children}
  </g>
);

/** bed seen from the side; kid's head on the pillow. Origin = bed foot-left floor. awake 0..1 */
export const Bed: React.FC<{ x: number; y: number; scale?: number; children?: React.ReactNode }> = ({ x, y, scale = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x={0} y={-260} width={30} height={260} fill="#5E3A22" />
    <rect x={620} y={-360} width={30} height={360} fill="#5E3A22" />
    <rect x={0} y={-180} width={650} height={60} fill="#6E4A2A" />
    <ellipse cx={520} cy={-220} rx={110} ry={46} fill="#E8E4DC" />
    {children}
    <path d="M 10 -190 C 60 -280 360 -290 470 -230 L 520 -180 L 10 -180 Z" fill="#3E6AA8" />
    <path d="M 60 -250 C 160 -270 300 -270 420 -240" stroke="#2A4A7A" strokeWidth={6} fill="none" />
  </g>
);

/** phone with NO SIGNAL screen. Origin = centre. */
export const Phone: React.FC<{ x: number; y: number; s?: number; rot?: number; o?: number; bars?: number }> = ({ x, y, s = 1, rot = 0, o = 1, bars = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`} opacity={o}>
    <rect x={-120} y={-230} width={240} height={460} rx={36} fill="#14161C" />
    <rect x={-104} y={-200} width={208} height={400} rx={20} fill="#1E2A44" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-40 + i * 22} y={-60 - i * 18} width={14} height={20 + i * 18} rx={3} fill={i < bars ? "#E8ECF4" : "#3A4660"} />
    ))}
    <path d="M -50 -110 L 50 -10" stroke="#DC2626" strokeWidth={10} strokeLinecap="round" />
    <text x={0} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#E8ECF4" letterSpacing={2}>
      NO SIGNAL
    </text>
    <circle cx={0} cy={186} r={10} fill="#3A4660" />
  </g>
);

/** gold "employee of the month" plaque with a portrait slot */
export const Plaque: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode }> = ({ x, y, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-380} width={600} height={760} rx={24} fill="#5E3A1E" />
    <rect x={-270} y={-350} width={540} height={700} rx={16} fill="#E0B23A" />
    <rect x={-250} y={-330} width={500} height={660} rx={12} fill="none" stroke="#A8741E" strokeWidth={6} />
    <text x={0} y={-262} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#3A2410" letterSpacing={3}>
      EMPLOYEE
    </text>
    <text x={0} y={-212} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#5E3A1E" letterSpacing={6}>
      OF THE MONTH
    </text>
    <rect x={-170} y={-180} width={340} height={360} rx={10} fill="#2A3048" />
    <svg x={-170} y={-180} width={340} height={360} viewBox="-170 -180 340 360" overflow="hidden">
      {children}
    </svg>
    <rect x={-170} y={-180} width={340} height={360} rx={10} fill="none" stroke="#A8741E" strokeWidth={8} />
    <text x={0} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#3A2410" letterSpacing={2}>
      BABA YAGA'S HUT
    </text>
  </g>
);

export { BY };
